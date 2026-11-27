<?php
/**
 * Offlo Files API Endpoint
 * High-performance chunked file upload, streaming download, thumbnail generation,
 * shareable links, and file management for workspaces and cards.
 *
 * Strict Timezone: GMT+5:30 (Asia/Kolkata)
 *
 * Actions (via GET param ?action=...):
 *   init      POST  - Initialise a chunked upload session
 *   chunk     POST  - Upload a single chunk (GET: file_id, chunk_index)
 *   list      GET   - List ready files for a workspace / card
 *   download  GET   - Stream a file (supports HTTP Range / partial content)
 *   thumb     GET   - Serve the JPEG thumbnail for an image file
 *   share     POST  - Enable / disable the public share link for a file
 *   delete    DELETE/POST - Permanently delete a file
 *   move      POST  - Move a file to a different virtual folder
 */
require_once __DIR__ . '/db.php';

// --- Bootstrap ---------------------------------------------------------------

$pdo    = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? ($_POST['action'] ?? '');

// --- Directory Bootstrap -----------------------------------------------------

$uploadBaseDir = __DIR__ . '/../uploads/';
$uploadTmpDir  = $uploadBaseDir . 'tmp/';

if (!is_dir($uploadBaseDir)) {
    mkdir($uploadBaseDir, 0755, true);
}
if (!is_dir($uploadTmpDir)) {
    mkdir($uploadTmpDir, 0755, true);
}

// --- Table Auto-Create -------------------------------------------------------

$pdo->exec("
CREATE TABLE IF NOT EXISTS `offlo_files` (
  `id`             VARCHAR(64)  NOT NULL PRIMARY KEY,
  `workspace_id`   VARCHAR(64)  NOT NULL,
  `uploader_id`    VARCHAR(64)  NOT NULL,
  `card_id`        VARCHAR(64)  NULL,
  `original_name`  VARCHAR(500) NOT NULL,
  `stored_name`    VARCHAR(500) NOT NULL,
  `mime_type`      VARCHAR(128) NOT NULL,
  `size_bytes`     BIGINT       NOT NULL DEFAULT 0,
  `chunk_count`    INT          NOT NULL DEFAULT 1,
  `chunks_done`    INT          NOT NULL DEFAULT 0,
  `status`         VARCHAR(32)  NOT NULL DEFAULT 'uploading',
  `share_token`    VARCHAR(64)  NULL UNIQUE,
  `share_enabled`  TINYINT(1)   NOT NULL DEFAULT 0,
  `download_count` INT          NOT NULL DEFAULT 0,
  `folder`         VARCHAR(255) NOT NULL DEFAULT '/',
  `created_at`     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_file_workspace` (`workspace_id`),
  INDEX `idx_file_card`      (`card_id`),
  INDEX `idx_file_uploader`  (`uploader_id`),
  INDEX `idx_file_token`     (`share_token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
");

// --- MIME Whitelist ----------------------------------------------------------

const ALLOWED_MIMES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'video/mp4',
    'video/webm',
    'video/avi',
    'video/quicktime',
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
    'audio/mp4',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/zip',
    'application/x-zip-compressed',
    'text/plain',
    'text/csv',
    'application/json',
];

// --- Helpers -----------------------------------------------------------------

/**
 * Resolve the authenticated user ID from the request.
 * Checks (in order):
 *   1. Authorization: Bearer <token>  (token IS the user-id in this app)
 *   2. GET/POST user_id / userId parameter
 *
 * Returns null when no identity can be resolved.
 */
function resolveUserId(): ?string
{
    // 1. Bearer token header
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if ($authHeader && stripos($authHeader, 'Bearer ') === 0) {
        $token = trim(substr($authHeader, 7));
        if ($token !== '') {
            return $token;
        }
    }

    // 2. Fallback: explicit user_id / userId query / body param
    if (!empty($_GET['user_id']))   return $_GET['user_id'];
    if (!empty($_GET['userId']))    return $_GET['userId'];
    if (!empty($_POST['user_id']))  return $_POST['user_id'];
    if (!empty($_POST['userId']))   return $_POST['userId'];

    return null;
}

/**
 * Check whether $userId is a member or owner of $workspaceId.
 * Returns the workspace row on success, or calls jsonResponse() on failure.
 */
function requireWorkspaceMember(PDO $pdo, string $workspaceId, string $userId): array
{
    $ws = $pdo->prepare("SELECT `id`, `owner_id` FROM `offlo_workspaces` WHERE `id` = ?");
    $ws->execute([$workspaceId]);
    $workspace = $ws->fetch();

    if (!$workspace) {
        jsonResponse(['success' => false, 'error' => 'Workspace not found'], 404);
    }

    // Owner is always allowed
    if ($workspace['owner_id'] === $userId) {
        return $workspace;
    }

    // Check membership table
    $mem = $pdo->prepare(
        "SELECT 1 FROM `offlo_workspace_members` WHERE `workspace_id` = ? AND `member_id` = ?"
    );
    $mem->execute([$workspaceId, $userId]);
    if (!$mem->fetch()) {
        jsonResponse(['success' => false, 'error' => 'Access denied: not a workspace member'], 403);
    }

    return $workspace;
}

/**
 * Derive the sharded storage directory and absolute path for a file.
 *
 * Shard formula:
 *   uploads/<sha256_ws[0:2]>/<sha256_ws[2:4]>/<stored_name>
 *
 * Returns ['relDir' => '...', 'absDir' => '...', 'absPath' => '...', 'relPath' => '...']
 */
function buildFilePaths(string $workspaceId, string $storedName): array
{
    $hash   = hash('sha256', $workspaceId);
    $shard1 = substr($hash, 0, 2);
    $shard2 = substr($hash, 2, 2);

    $relDir  = 'uploads/' . $shard1 . '/' . $shard2 . '/';
    $absDir  = __DIR__ . '/../' . $relDir;
    $absPath = $absDir . $storedName;
    $relPath = $relDir . $storedName;

    return compact('relDir', 'absDir', 'absPath', 'relPath');
}

/**
 * Reassemble ordered chunk files into the final sharded output file.
 * Optionally generates a JPEG thumbnail for image uploads using GD.
 * Updates offlo_files status to 'ready' on completion.
 */
function reassembleFile(PDO $pdo, array $file): void
{
    $fileId      = $file['id'];
    $workspaceId = $file['workspace_id'];
    $storedName  = $file['stored_name'];
    $chunkCount  = (int)$file['chunk_count'];
    $mimeType    = $file['mime_type'];

    $tmpDir = __DIR__ . '/../uploads/tmp/' . $fileId . '/';

    // Collect and sort chunk files by numeric index
    $chunkFiles = glob($tmpDir . 'chunk_*.bin');
    if (!$chunkFiles) {
        return; // Nothing to reassemble
    }

    usort($chunkFiles, static function (string $a, string $b): int {
        preg_match('/chunk_(\d+)\.bin$/', $a, $ma);
        preg_match('/chunk_(\d+)\.bin$/', $b, $mb);
        return (int)($ma[1] ?? 0) <=> (int)($mb[1] ?? 0);
    });

    // Build sharded output directory
    $paths = buildFilePaths($workspaceId, $storedName);
    if (!is_dir($paths['absDir'])) {
        mkdir($paths['absDir'], 0755, true);
    }

    $outPath = $paths['absPath'];

    // Write final file by streaming each chunk
    $outFp = fopen($outPath, 'wb');
    if (!$outFp) {
        error_log("[offlo/files] Failed to open output file for writing: {$outPath}");
        return;
    }

    foreach ($chunkFiles as $chunkPath) {
        $chunkFp = fopen($chunkPath, 'rb');
        if ($chunkFp) {
            while (!feof($chunkFp)) {
                fwrite($outFp, fread($chunkFp, 1048576)); // 1 MB blocks
            }
            fclose($chunkFp);
        }
        @unlink($chunkPath); // Delete processed chunk immediately
    }

    fclose($outFp);

    // Remove the now-empty tmp directory
    @rmdir($tmpDir);

    $actualSize = file_exists($outPath) ? filesize($outPath) : 0;

    // --- Thumbnail generation (GD) ------------------------------------------
    $imageMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

    if (in_array($mimeType, $imageMimes, true) && function_exists('imagecreatefromstring')) {
        try {
            $imgData = file_get_contents($outPath);
            if ($imgData !== false) {
                $srcImg = @imagecreatefromstring($imgData);
                if ($srcImg !== false) {
                    $origW = imagesx($srcImg);
                    $origH = imagesy($srcImg);

                    // Scale to max 400 px width, preserving aspect ratio
                    $maxW   = 400;
                    $scaleW = min($origW, $maxW);
                    $scaleH = (int)round($origH * ($scaleW / $origW));

                    $thumbImg = imagescale($srcImg, $scaleW, $scaleH, IMG_BICUBIC);

                    if ($thumbImg !== false) {
                        $thumbPath = $outPath . '.thumb.jpg';
                        imagejpeg($thumbImg, $thumbPath, 85);
                        imagedestroy($thumbImg);
                    }
                    imagedestroy($srcImg);
                }
            }
        } catch (Throwable $e) {
            error_log("[offlo/files] Thumbnail generation failed for {$fileId}: " . $e->getMessage());
        }
    }

    // Update DB: mark file as ready with accurate size
    $upd = $pdo->prepare("
        UPDATE `offlo_files`
        SET `status`      = 'ready',
            `chunks_done` = ?,
            `size_bytes`  = ?
        WHERE `id` = ?
    ");
    $upd->execute([$chunkCount, $actualSize, $fileId]);
}

// --- Routing -----------------------------------------------------------------

// =============================================================================
// ACTION: init - Initialise a new chunked upload session
// POST /api/files.php?action=init
// Body: { workspace_id, original_name, mime_type, size_bytes, chunk_count, card_id? }
// =============================================================================
if ($action === 'init') {
    if ($method !== 'POST') {
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
    }

    $userId = resolveUserId();
    if (!$userId) {
        jsonResponse(['success' => false, 'error' => 'Unauthorized: user identity required'], 401);
    }

    $input = getJsonInput();

    $workspaceId  = trim($input['workspace_id']  ?? '');
    $originalName = trim($input['original_name'] ?? '');
    $mimeType     = trim($input['mime_type']     ?? '');
    $sizeBytes    = (int)($input['size_bytes']   ?? 0);
    $chunkCount   = max(1, (int)($input['chunk_count'] ?? 1));
    $cardId       = !empty($input['card_id']) ? trim($input['card_id']) : null;

    if (!$workspaceId || !$originalName || !$mimeType) {
        jsonResponse(['success' => false, 'error' => 'workspace_id, original_name, and mime_type are required'], 400);
    }

    // Auth + workspace membership
    requireWorkspaceMember($pdo, $workspaceId, $userId);

    // MIME whitelist check
    if (!in_array($mimeType, ALLOWED_MIMES, true)) {
        jsonResponse(['success' => false, 'error' => "File type '{$mimeType}' is not allowed"], 415);
    }

    // Build stored_name: sanitised file_id + sanitised extension
    $fileId     = uniqid('file-', true);
    $rawExt     = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
    $extension  = preg_replace('/[^a-z0-9]/', '', $rawExt); // only [a-z0-9]
    $storedName = preg_replace('/[^a-z0-9]/', '', $fileId) . ($extension !== '' ? '.' . $extension : '');

    // Create the per-file tmp directory for chunk staging
    $chunkTmpDir = __DIR__ . '/../uploads/tmp/' . $fileId . '/';
    if (!is_dir($chunkTmpDir)) {
        mkdir($chunkTmpDir, 0755, true);
    }

    // Persist the upload record
    $stmt = $pdo->prepare("
        INSERT INTO `offlo_files`
            (`id`, `workspace_id`, `uploader_id`, `card_id`, `original_name`, `stored_name`,
             `mime_type`, `size_bytes`, `chunk_count`, `chunks_done`, `status`)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'uploading')
    ");
    $stmt->execute([
        $fileId,
        $workspaceId,
        $userId,
        $cardId,
        $originalName,
        $storedName,
        $mimeType,
        $sizeBytes,
        $chunkCount,
    ]);

    jsonResponse([
        'success'    => true,
        'file_id'    => $fileId,
        'chunk_size' => 5242880, // 5 MB recommended chunk size
    ]);
}

// =============================================================================
// ACTION: chunk - Receive one chunk of a file upload
// POST /api/files.php?action=chunk&file_id=<id>&chunk_index=<n>
// Body: raw binary data (php://input)
// =============================================================================
if ($action === 'chunk') {
    if ($method !== 'POST') {
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
    }

    $userId = resolveUserId();
    if (!$userId) {
        jsonResponse(['success' => false, 'error' => 'Unauthorized: user identity required'], 401);
    }

    $fileId     = trim($_GET['file_id']      ?? '');
    $chunkIndex = (int)($_GET['chunk_index'] ?? -1);

    if (!$fileId || $chunkIndex < 0) {
        jsonResponse(['success' => false, 'error' => 'file_id and chunk_index are required'], 400);
    }

    // Fetch the upload record
    $stmt = $pdo->prepare("SELECT * FROM `offlo_files` WHERE `id` = ?");
    $stmt->execute([$fileId]);
    $file = $stmt->fetch();

    if (!$file) {
        jsonResponse(['success' => false, 'error' => 'Upload session not found'], 404);
    }

    if ($file['status'] !== 'uploading') {
        jsonResponse(['success' => false, 'error' => 'Upload session is not active'], 409);
    }

    // Auth: validate the requester belongs to the workspace
    requireWorkspaceMember($pdo, $file['workspace_id'], $userId);

    // Read raw chunk body
    $rawBody = file_get_contents('php://input');
    if ($rawBody === false || $rawBody === '') {
        jsonResponse(['success' => false, 'error' => 'Empty chunk body received'], 400);
    }

    // Persist chunk to tmp directory
    $chunkTmpDir = __DIR__ . '/../uploads/tmp/' . $fileId . '/';
    if (!is_dir($chunkTmpDir)) {
        mkdir($chunkTmpDir, 0755, true);
    }

    $chunkPath = $chunkTmpDir . 'chunk_' . $chunkIndex . '.bin';
    if (file_put_contents($chunkPath, $rawBody) === false) {
        jsonResponse(['success' => false, 'error' => 'Failed to write chunk to disk'], 500);
    }

    // Count how many chunks have arrived so far
    $existingChunks = glob($chunkTmpDir . '*.bin') ?: [];
    $chunksDone     = count($existingChunks);
    $chunkCount     = (int)$file['chunk_count'];
    $isLastChunk    = ($chunksDone >= $chunkCount);

    // Update DB: only every 10 chunks OR when this is the final chunk
    if ($isLastChunk || ($chunksDone % 10 === 0)) {
        $upd = $pdo->prepare("UPDATE `offlo_files` SET `chunks_done` = ? WHERE `id` = ?");
        $upd->execute([$chunksDone, $fileId]);
    }

    // Reassemble if we have all chunks
    if ($isLastChunk) {
        // Re-fetch latest DB state before reassembling
        $stmt->execute([$fileId]);
        $file = $stmt->fetch();
        reassembleFile($pdo, $file);
    }

    jsonResponse([
        'success'     => true,
        'chunk_index' => $chunkIndex,
        'chunks_done' => $chunksDone,
    ]);
}

// =============================================================================
// ACTION: list - List ready files for a workspace (optionally filtered by folder / card)
// GET /api/files.php?action=list&workspace_id=<id>[&folder=<path>][&card_id=<id>]
// =============================================================================
if ($action === 'list') {
    if ($method !== 'GET') {
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
    }

    $userId = resolveUserId();
    if (!$userId) {
        jsonResponse(['success' => false, 'error' => 'Unauthorized: user identity required'], 401);
    }

    $workspaceId = trim($_GET['workspace_id'] ?? '');
    $folder      = $_GET['folder']  ?? null;
    $cardId      = $_GET['card_id'] ?? null;

    if (!$workspaceId) {
        jsonResponse(['success' => false, 'error' => 'workspace_id is required'], 400);
    }

    requireWorkspaceMember($pdo, $workspaceId, $userId);

    // Build dynamic query
    $sql    = "SELECT * FROM `offlo_files` WHERE `workspace_id` = ? AND `status` = 'ready'";
    $params = [$workspaceId];

    if ($folder !== null && $folder !== '') {
        $sql     .= " AND `folder` = ?";
        $params[] = $folder;
    }

    if ($cardId !== null && $cardId !== '') {
        $sql     .= " AND `card_id` = ?";
        $params[] = $cardId;
    }

    $sql .= " ORDER BY `created_at` DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    // Annotate each file with thumbnail availability
    $files = [];
    foreach ($rows as $row) {
        $paths            = buildFilePaths($row['workspace_id'], $row['stored_name']);
        $row['has_thumb'] = file_exists($paths['absPath'] . '.thumb.jpg');
        $files[]          = $row;
    }

    jsonResponse(['success' => true, 'files' => $files]);
}

// =============================================================================
// ACTION: download - Stream a file to the client with HTTP Range support
// GET /api/files.php?action=download&file_id=<id>
// GET /api/files.php?action=download&token=<share_token>   (no auth needed)
// =============================================================================
if ($action === 'download') {
    if ($method !== 'GET') {
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
    }

    $token  = trim($_GET['token']   ?? '');
    $fileId = trim($_GET['file_id'] ?? '');
    $file   = null;

    if ($token !== '') {
        // Public share token path - no auth required
        $stmt = $pdo->prepare(
            "SELECT * FROM `offlo_files` WHERE `share_token` = ? AND `share_enabled` = 1 AND `status` = 'ready'"
        );
        $stmt->execute([$token]);
        $file = $stmt->fetch();

        if (!$file) {
            jsonResponse(['success' => false, 'error' => 'Invalid or expired share link'], 404);
        }
    } elseif ($fileId !== '') {
        // Authenticated path
        $userId = resolveUserId();
        if (!$userId) {
            jsonResponse(['success' => false, 'error' => 'Unauthorized: user identity required'], 401);
        }

        $stmt = $pdo->prepare("SELECT * FROM `offlo_files` WHERE `id` = ? AND `status` = 'ready'");
        $stmt->execute([$fileId]);
        $file = $stmt->fetch();

        if (!$file) {
            jsonResponse(['success' => false, 'error' => 'File not found'], 404);
        }

        requireWorkspaceMember($pdo, $file['workspace_id'], $userId);
    } else {
        jsonResponse(['success' => false, 'error' => 'file_id or token is required'], 400);
    }

    $paths    = buildFilePaths($file['workspace_id'], $file['stored_name']);
    $filePath = $paths['absPath'];

    if (!file_exists($filePath)) {
        jsonResponse(['success' => false, 'error' => 'Physical file not found on server'], 404);
    }

    $fileSize = filesize($filePath);
    $start    = 0;
    $end      = $fileSize - 1;

    // --- HTTP Range / Partial Content support --------------------------------
    if (isset($_SERVER['HTTP_RANGE'])) {
        preg_match('/bytes=(\d+)-(\d*)/', $_SERVER['HTTP_RANGE'], $m);
        $start = (int)($m[1] ?? 0);
        $end   = isset($m[2]) && $m[2] !== '' ? (int)$m[2] : $fileSize - 1;
        $end   = min($end, $fileSize - 1); // Clamp to file boundary

        header('HTTP/1.1 206 Partial Content');
        header("Content-Range: bytes {$start}-{$end}/{$fileSize}");
    } else {
        header('HTTP/1.1 200 OK');
    }

    $contentLength = $end - $start + 1;
    $safeFilename  = addslashes(basename($file['original_name']));

    // --- Zero-buffer streaming setup -----------------------------------------
    while (ob_get_level()) {
        ob_end_clean();
    }
    ob_implicit_flush(true);
    set_time_limit(0);
    ignore_user_abort(false);

    // --- Response headers ----------------------------------------------------
    header('Content-Type: '        . $file['mime_type']);
    header('Content-Disposition: attachment; filename="' . $safeFilename . '"');
    header('Content-Length: '      . $contentLength);
    header('Accept-Ranges: bytes');
    header('Cache-Control: no-store, no-cache, must-revalidate');

    // --- Stream the file -----------------------------------------------------
    $fp = fopen($filePath, 'rb');
    if (!$fp) {
        exit;
    }

    if ($start > 0) {
        fseek($fp, $start);
    }

    $remaining = $contentLength;
    $blockSize = 1048576; // 1 MB per read

    while ($remaining > 0 && !feof($fp) && !connection_aborted()) {
        $read  = min($blockSize, $remaining);
        $chunk = fread($fp, $read);
        if ($chunk === false) {
            break;
        }
        echo $chunk;
        flush();
        $remaining -= strlen($chunk);
    }

    fclose($fp);

    // Increment download counter after streaming completes
    try {
        $inc = $pdo->prepare("UPDATE `offlo_files` SET `download_count` = `download_count` + 1 WHERE `id` = ?");
        $inc->execute([$file['id']]);
    } catch (Throwable $e) {
        // Non-critical - do not break stream on counter failure
    }

    exit;
}

// =============================================================================
// ACTION: thumb - Serve the JPEG thumbnail for an image file
// GET /api/files.php?action=thumb&file_id=<id>
// GET /api/files.php?action=thumb&token=<share_token>
// =============================================================================
if ($action === 'thumb') {
    if ($method !== 'GET') {
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
    }

    $token  = trim($_GET['token']   ?? '');
    $fileId = trim($_GET['file_id'] ?? '');
    $file   = null;

    if ($token !== '') {
        // Public token path - no auth required
        $stmt = $pdo->prepare(
            "SELECT * FROM `offlo_files` WHERE `share_token` = ? AND `share_enabled` = 1 AND `status` = 'ready'"
        );
        $stmt->execute([$token]);
        $file = $stmt->fetch();

        if (!$file) {
            jsonResponse(['success' => false, 'error' => 'Invalid or expired share link'], 404);
        }
    } elseif ($fileId !== '') {
        $userId = resolveUserId();
        if (!$userId) {
            jsonResponse(['success' => false, 'error' => 'Unauthorized: user identity required'], 401);
        }

        $stmt = $pdo->prepare("SELECT * FROM `offlo_files` WHERE `id` = ? AND `status` = 'ready'");
        $stmt->execute([$fileId]);
        $file = $stmt->fetch();

        if (!$file) {
            jsonResponse(['success' => false, 'error' => 'File not found'], 404);
        }

        requireWorkspaceMember($pdo, $file['workspace_id'], $userId);
    } else {
        jsonResponse(['success' => false, 'error' => 'file_id or token is required'], 400);
    }

    $paths     = buildFilePaths($file['workspace_id'], $file['stored_name']);
    $thumbPath = $paths['absPath'] . '.thumb.jpg';

    if (!file_exists($thumbPath)) {
        http_response_code(404);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => false, 'error' => 'Thumbnail not available']);
        exit;
    }

    $thumbSize = filesize($thumbPath);

    while (ob_get_level()) {
        ob_end_clean();
    }

    header('Content-Type: image/jpeg');
    header('Content-Length: ' . $thumbSize);
    header('Cache-Control: public, max-age=604800, immutable'); // Cache 7 days
    header('Accept-Ranges: none');

    readfile($thumbPath);
    exit;
}

// =============================================================================
// ACTION: share - Enable or disable the public share link for a file
// POST /api/files.php?action=share
// Body: { file_id, enabled: true|false }
// =============================================================================
if ($action === 'share') {
    if ($method !== 'POST') {
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
    }

    $userId = resolveUserId();
    if (!$userId) {
        jsonResponse(['success' => false, 'error' => 'Unauthorized: user identity required'], 401);
    }

    $input   = getJsonInput();
    $fileId  = trim($input['file_id'] ?? '');
    $enabled = !empty($input['enabled']);

    if (!$fileId) {
        jsonResponse(['success' => false, 'error' => 'file_id is required'], 400);
    }

    $stmt = $pdo->prepare("SELECT * FROM `offlo_files` WHERE `id` = ?");
    $stmt->execute([$fileId]);
    $file = $stmt->fetch();

    if (!$file) {
        jsonResponse(['success' => false, 'error' => 'File not found'], 404);
    }

    requireWorkspaceMember($pdo, $file['workspace_id'], $userId);

    // Generate a share token if enabling and one does not yet exist
    $shareToken = $file['share_token'];
    if ($enabled && !$shareToken) {
        $shareToken = bin2hex(random_bytes(32));
    }

    $upd = $pdo->prepare("
        UPDATE `offlo_files`
        SET `share_enabled` = ?,
            `share_token`   = ?
        WHERE `id` = ?
    ");
    $upd->execute([(int)$enabled, $shareToken, $fileId]);

    // Build the public download URL
    $scheme   = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host     = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $shareUrl = $enabled && $shareToken
        ? "{$scheme}://{$host}/offlo/api/files.php?action=download&token={$shareToken}"
        : null;

    jsonResponse([
        'success'     => true,
        'share_token' => $enabled ? $shareToken : null,
        'share_url'   => $shareUrl,
    ]);
}

// =============================================================================
// ACTION: delete - Permanently delete a file and its physical data
// DELETE /api/files.php?action=delete  OR  POST /api/files.php?action=delete
// Body: { file_id }
// =============================================================================
if ($action === 'delete') {
    if ($method !== 'DELETE' && $method !== 'POST') {
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
    }

    $userId = resolveUserId();
    if (!$userId) {
        jsonResponse(['success' => false, 'error' => 'Unauthorized: user identity required'], 401);
    }

    $input  = getJsonInput();
    $fileId = trim($input['file_id'] ?? ($_GET['file_id'] ?? ''));

    if (!$fileId) {
        jsonResponse(['success' => false, 'error' => 'file_id is required'], 400);
    }

    $stmt = $pdo->prepare("SELECT * FROM `offlo_files` WHERE `id` = ?");
    $stmt->execute([$fileId]);
    $file = $stmt->fetch();

    if (!$file) {
        jsonResponse(['success' => false, 'error' => 'File not found'], 404);
    }

    requireWorkspaceMember($pdo, $file['workspace_id'], $userId);

    // Permission check: only the uploader OR a workspace Admin may delete
    if ($file['uploader_id'] !== $userId) {
        $roleSt = $pdo->prepare("SELECT `role` FROM `offlo_members` WHERE `id` = ?");
        $roleSt->execute([$userId]);
        $member = $roleSt->fetch();

        if (!$member || strtolower($member['role']) !== 'admin') {
            jsonResponse(['success' => false, 'error' => 'Permission denied: only the uploader or an Admin can delete this file'], 403);
        }
    }

    // Remove the physical file and any thumbnail
    if ($file['status'] === 'ready') {
        $paths     = buildFilePaths($file['workspace_id'], $file['stored_name']);
        $filePath  = $paths['absPath'];
        $thumbPath = $filePath . '.thumb.jpg';

        if (file_exists($filePath))  @unlink($filePath);
        if (file_exists($thumbPath)) @unlink($thumbPath);
    }

    // Also clean up any orphaned tmp chunks (e.g. incomplete upload)
    $tmpDir = __DIR__ . '/../uploads/tmp/' . $fileId . '/';
    if (is_dir($tmpDir)) {
        foreach (glob($tmpDir . '*') as $orphan) {
            @unlink($orphan);
        }
        @rmdir($tmpDir);
    }

    // Remove DB record
    $del = $pdo->prepare("DELETE FROM `offlo_files` WHERE `id` = ?");
    $del->execute([$fileId]);

    jsonResponse(['success' => true]);
}

// =============================================================================
// ACTION: move - Move a file to a different virtual folder
// POST /api/files.php?action=move
// Body: { file_id, folder }
// =============================================================================
if ($action === 'move') {
    if ($method !== 'POST') {
        jsonResponse(['success' => false, 'error' => 'Method not allowed'], 405);
    }

    $userId = resolveUserId();
    if (!$userId) {
        jsonResponse(['success' => false, 'error' => 'Unauthorized: user identity required'], 401);
    }

    $input  = getJsonInput();
    $fileId = trim($input['file_id'] ?? '');
    $folder = $input['folder'] ?? '/';

    if (!$fileId) {
        jsonResponse(['success' => false, 'error' => 'file_id is required'], 400);
    }

    // Sanitise folder path: allow only alphanumeric, slash, dash, and underscore
    $folder = preg_replace('/[^a-zA-Z0-9\/\-_]/', '', (string)$folder);
    if ($folder === '' || $folder[0] !== '/') {
        $folder = '/' . $folder;
    }

    $stmt = $pdo->prepare("SELECT * FROM `offlo_files` WHERE `id` = ?");
    $stmt->execute([$fileId]);
    $file = $stmt->fetch();

    if (!$file) {
        jsonResponse(['success' => false, 'error' => 'File not found'], 404);
    }

    requireWorkspaceMember($pdo, $file['workspace_id'], $userId);

    $upd = $pdo->prepare("UPDATE `offlo_files` SET `folder` = ? WHERE `id` = ?");
    $upd->execute([$folder, $fileId]);

    jsonResponse(['success' => true, 'folder' => $folder]);
}

// --- Catch-all: unknown or missing action ------------------------------------

jsonResponse([
    'success' => false,
    'error'   => 'Unknown or missing action. Valid actions: init, chunk, list, download, thumb, share, delete, move',
], 400);
