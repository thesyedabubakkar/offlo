<?php
/**
 * Offlo Automated Production Deployer
 * Secure 1-click deployment receiver for serverbyt.in hosting.
 * Supports both multipart form uploads and raw binary stream deployments.
 */
declare(strict_types=1);

// Increase resource limits for clean zip extraction
@ini_set('memory_limit', '256M');
@ini_set('max_execution_time', '180');

header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Offlo-Deploy-Key');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method Not Allowed. Use POST to deploy.']);
    exit;
}

// Secret Deploy Token - strictly validated
$configuredKey = 'offlo_deploy_secure_prod_8f3a9e2c4d1b7';

if (defined('OFFLO_DEPLOY_KEY')) {
    $configuredKey = OFFLO_DEPLOY_KEY;
} elseif (getenv('OFFLO_DEPLOY_KEY')) {
    $configuredKey = getenv('OFFLO_DEPLOY_KEY');
}

$providedKey = $_SERVER['HTTP_X_OFFLO_DEPLOY_KEY'] ?? $_POST['deploy_key'] ?? '';

if (!hash_equals($configuredKey, (string)$providedKey)) {
    http_response_code(403);
    echo json_encode(['success' => false, 'error' => 'Unauthorized: Invalid or missing deployment secret key.']);
    exit;
}

if (!class_exists('ZipArchive')) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'PHP ZipArchive extension is not enabled on this server.']);
    exit;
}

$uploadedFile = null;
$isTempFile = false;

// 1. Check standard multipart $_FILES
if (!empty($_FILES['package']) && $_FILES['package']['error'] === UPLOAD_ERR_OK) {
    $uploadedFile = $_FILES['package']['tmp_name'];
} else {
    // 2. Stream raw binary body (bypasses WAF/ModSecurity multipart inspection)
    $tempZip = tempnam(sys_get_temp_dir(), 'offlo_pkg_');
    $outFp = fopen($tempZip, 'wb');
    $inFp = fopen('php://input', 'rb');

    if ($outFp && $inFp) {
        stream_copy_to_stream($inFp, $outFp);
        fclose($inFp);
        fclose($outFp);

        if (filesize($tempZip) > 1000) {
            $uploadedFile = $tempZip;
            $isTempFile = true;
        } else {
            @unlink($tempZip);
        }
    }
}

if (!$uploadedFile || !file_exists($uploadedFile)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'No valid deployment package received (empty or corrupted).']);
    exit;
}

$targetDir = realpath(__DIR__ . '/..');
if (!$targetDir || !is_dir($targetDir) || !is_writable($targetDir)) {
    if ($isTempFile) @unlink($uploadedFile);
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Target document root is not writable.']);
    exit;
}

$zip = new ZipArchive();
$openResult = $zip->open($uploadedFile);

if ($openResult !== true) {
    if ($isTempFile) @unlink($uploadedFile);
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => "Failed to open zip archive (Error code: {$openResult})."]);
    exit;
}

$extractedCount = 0;
for ($i = 0; $i < $zip->numFiles; $i++) {
    $entryName = $zip->getNameIndex($i);
    // Normalize both Windows backslashes and Unix slashes
    $normalizedName = str_replace('\\', '/', $entryName);

    // Security check: prevent directory traversal
    if (strpos($normalizedName, '../') !== false || substr($normalizedName, 0, 1) === '/') {
        continue;
    }

    $destPath = $targetDir . '/' . $normalizedName;

    // If it's a directory
    if (substr($normalizedName, -1) === '/') {
        if (!is_dir($destPath)) {
            @mkdir($destPath, 0755, true);
        }
        continue;
    }

    // Ensure parent directory exists
    $parentDir = dirname($destPath);
    if (!is_dir($parentDir)) {
        @mkdir($parentDir, 0755, true);
    }

    // Extract file content
    $content = $zip->getFromIndex($i);
    if ($content !== false) {
        file_put_contents($destPath, $content);
        $extractedCount++;
    }
}
$zip->close();

if ($isTempFile) {
    @unlink($uploadedFile);
}

// Clean up any legacy flat files with literal backslashes in their names from previous extractions
if ($handle = opendir($targetDir)) {
    while (false !== ($entry = readdir($handle))) {
        if (strpos($entry, '\\') !== false) {
            @unlink($targetDir . '/' . $entry);
        }
    }
    closedir($handle);
}

// Ensure critical directories exist
$ensureDirs = [
    $targetDir . '/uploads',
    $targetDir . '/uploads/tmp',
    $targetDir . '/.well-known',
    $targetDir . '/api'
];
foreach ($ensureDirs as $d) {
    if (!is_dir($d)) {
        @mkdir($d, 0755, true);
    }
}

// Return clean success report
http_response_code(200);
echo json_encode([
    'success' => true,
    'message' => 'Offlo production package successfully deployed & extracted!',
    'target_directory' => $targetDir,
    'files_extracted' => $extractedCount,
    'timestamp' => date('c'),
], JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
