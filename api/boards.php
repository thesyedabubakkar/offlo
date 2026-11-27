<?php
/**
 * Offlo Boards Endpoint
 * CRUD operations for boards & workspaces
 * Strict Timezone: GMT+5:30
 */
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

$action = $_GET['action'] ?? '';
$input = ($method === 'POST' || $method === 'PUT') ? getJsonInput() : [];
if (empty($action) && isset($input['action'])) {
    $action = $input['action'];
}

// Ensure board_members table exists
$pdo->exec("CREATE TABLE IF NOT EXISTS `offlo_board_members` (
  `board_id` VARCHAR(64) NOT NULL,
  `member_id` VARCHAR(64) NOT NULL,
  `role` VARCHAR(32) NOT NULL DEFAULT 'Member',
  PRIMARY KEY (`board_id`, `member_id`),
  INDEX `idx_bm_board` (`board_id`),
  INDEX `idx_bm_member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

// ACTION: JOIN BOARD (enrolls user specifically into this board and workspace)
if ($action === 'join') {
    $boardId = $_GET['board_id'] ?? ($_GET['bid'] ?? ($input['board_id'] ?? ($input['boardId'] ?? ($input['bid'] ?? null))));
    $wsId = $_GET['workspace_id'] ?? ($_GET['ws'] ?? ($input['workspace_id'] ?? ($input['workspaceId'] ?? ($input['ws'] ?? null))));
    $userId = $_GET['user_id'] ?? ($_GET['userId'] ?? ($input['user_id'] ?? ($input['userId'] ?? null)));
    $role = $_GET['role'] ?? ($input['role'] ?? 'Member');
    $token = $_GET['token'] ?? ($input['token'] ?? null);

    if (!$boardId || !$userId) {
        jsonResponse(['success' => false, 'error' => 'Board ID and User ID are required to join.'], 400);
    }

    $bStmt = $pdo->prepare("SELECT `id`, `workspace_id`, `title`, `background`, `starred`, `visibility`, `owner_id`, `share_token`, `share_enabled` FROM `offlo_boards` WHERE `id` = ?");
    $bStmt->execute([$boardId]);
    $board = $bStmt->fetch();

    if (!$board) {
        jsonResponse(['success' => false, 'error' => 'Board not found.'], 404);
    }

    if (isset($board['share_enabled']) && !$board['share_enabled']) {
        jsonResponse(['success' => false, 'error' => 'Sharing is disabled for this board.'], 403);
    }

    if (!empty($board['share_token']) && $token && $token !== $board['share_token']) {
        jsonResponse(['success' => false, 'error' => 'Invalid board invite token.'], 403);
    }

    // 1. Enroll user specifically into this board
    $bmIns = $pdo->prepare("INSERT INTO `offlo_board_members` (`board_id`, `member_id`, `role`) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE `role` = VALUES(`role`)");
    $bmIns->execute([$boardId, $userId, $role ?: 'Member']);

    $targetWsId = !empty($board['workspace_id']) ? $board['workspace_id'] : $wsId;

    if ($targetWsId) {
        // Enroll user into workspace members envelope
        $ins = $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)");
        $ins->execute([$targetWsId, $userId]);
    }

    // If board was private, promote visibility to workspace so collaborators can access it
    if ($board['visibility'] === 'private') {
        try {
            $updVis = $pdo->prepare("UPDATE `offlo_boards` SET `visibility` = 'workspace' WHERE `id` = ?");
            $updVis->execute([$boardId]);
        } catch (Exception $e) {}
    }

    // Ensure joining user is in offlo_members
    try {
        $uChk = $pdo->prepare("SELECT `id`, `name`, `email`, `avatar`, `initials`, `role`, `color` FROM `offlo_users` WHERE `id` = ?");
        $uChk->execute([$userId]);
        $uData = $uChk->fetch();
        if ($uData) {
            $mIns = $pdo->prepare("INSERT INTO `offlo_members` (`id`, `name`, `email`, `avatar`, `initials`, `role`, `color`, `created_at`) VALUES (?, ?, ?, ?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE `name`=VALUES(`name`)");
            $mIns->execute([$uData['id'], $uData['name'], $uData['email'], $uData['avatar'] ?? null, $uData['initials'], $role ?: 'Member', $uData['color']]);
        }
    } catch (Exception $e) {}

    recordEvent($pdo, 'board_member_joined', 'board', $boardId, [
        'boardId' => $boardId,
        'workspaceId' => $targetWsId,
        'userId' => $userId,
        'role' => $role
    ]);

    jsonResponse([
        'success' => true,
        'message' => "Successfully joined {$board['title']}!",
        'boardId' => $board['id'],
        'boardTitle' => $board['title'],
        'workspaceId' => $targetWsId,
        'role' => $role
    ]);
}

if ($method === 'GET') {
    $id = $_GET['id'] ?? null;
    $userId = $_GET['user_id'] ?? ($_GET['userId'] ?? null);

    $isEnrolledInWs = function($wId, $uId) use ($pdo) {
        if (!$wId || !$uId) return false;
        try {
            $chk = $pdo->prepare("SELECT 1 FROM `offlo_workspace_members` WHERE `workspace_id` = ? AND `member_id` = ?");
            $chk->execute([$wId, $uId]);
            return (bool)$chk->fetchColumn();
        } catch (Exception $e) {
            return false;
        }
    };

    if ($id) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_boards` WHERE `id` = ?");
        $stmt->execute([$id]);
        $board = $stmt->fetch();
        if (!$board) jsonResponse(['error' => 'Board not found'], 404);
        if (!empty($board['owner_id']) && $board['visibility'] === 'private') {
            $isOwner = ($userId && $board['owner_id'] === $userId) || ($userId === 'user-sa' && $board['owner_id'] === 'user-sa');
            if (!$isOwner && !$isEnrolledInWs($board['workspace_id'], $userId)) {
                jsonResponse(['error' => 'Access denied to private board'], 403);
            }
        }
        jsonResponse(['success' => true, 'board' => $board]);
    }

    $stmt = $pdo->query("SELECT * FROM `offlo_boards`");
    $rawBoards = $stmt->fetchAll();
    $boards = [];
    foreach ($rawBoards as $b) {
        if (!empty($b['owner_id']) && $b['visibility'] === 'private') {
            $isOwner = ($userId && $b['owner_id'] === $userId) || ($userId === 'user-sa' && $b['owner_id'] === 'user-sa');
            if (!$isOwner && !$isEnrolledInWs($b['workspace_id'], $userId)) {
                continue;
            }
        }
        $boards[] = $b;
    }
    jsonResponse(['success' => true, 'boards' => $boards]);
}

if ($method === 'POST' || $method === 'PUT') {
    $input = getJsonInput();

    $boardColsStmt = $pdo->query("SHOW COLUMNS FROM `offlo_boards`");
    $bCols = $boardColsStmt->fetchAll(PDO::FETCH_COLUMN);
    $hasShareCols = in_array('share_token', $bCols);

    // Batch update boards
    if (isset($input['boards']) && is_array($input['boards'])) {
        $sql = $hasShareCols
            ? "INSERT INTO `offlo_boards` (`id`, `workspace_id`, `title`, `background`, `starred`, `visibility`, `owner_id`, `share_token`, `share_role`, `share_enabled`, `created_at`, `updated_at`)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
               ON DUPLICATE KEY UPDATE
                   `title` = VALUES(`title`),
                   `background` = VALUES(`background`),
                   `starred` = VALUES(`starred`),
                   `visibility` = VALUES(`visibility`),
                   `owner_id` = VALUES(`owner_id`),
                   `share_token` = COALESCE(VALUES(`share_token`), `share_token`),
                   `share_role` = VALUES(`share_role`),
                   `share_enabled` = VALUES(`share_enabled`),
                   `updated_at` = NOW()"
            : "INSERT INTO `offlo_boards` (`id`, `workspace_id`, `title`, `background`, `starred`, `visibility`, `owner_id`, `created_at`, `updated_at`)
               VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
               ON DUPLICATE KEY UPDATE
                   `title` = VALUES(`title`),
                   `background` = VALUES(`background`),
                   `starred` = VALUES(`starred`),
                   `visibility` = VALUES(`visibility`),
                   `owner_id` = VALUES(`owner_id`),
                   `updated_at` = NOW()";

        $stmt = $pdo->prepare($sql);

        foreach ($input['boards'] as $b) {
            $params = [
                $b['id'],
                $b['workspaceId'] ?? 'ws-techorbit',
                $b['title'],
                $b['background'] ?? 'linear-gradient(135deg, #0b5c82 0%, #0d5475 45%, #083c54 100%)',
                !empty($b['starred']) ? 1 : 0,
                $b['visibility'] ?? 'workspace',
                $b['ownerId'] ?? null
            ];
            if ($hasShareCols) {
                $params[] = $b['shareToken'] ?? ($b['share_token'] ?? null);
                $params[] = $b['shareRole'] ?? ($b['share_role'] ?? 'Member');
                $params[] = isset($b['shareEnabled']) ? ($b['shareEnabled'] ? 1 : 0) : (isset($b['share_enabled']) ? ($b['share_enabled'] ? 1 : 0) : 1);
            }
            $stmt->execute($params);
        }

        $eventId = recordEvent($pdo, 'boards_batch_updated', 'boards', 'bulk', $input);
        jsonResponse(['success' => true, 'eventId' => $eventId]);
    }

    if (empty($input['id']) || empty($input['title'])) {
        jsonResponse(['error' => 'Board id and title are required'], 400);
    }

    $singleSql = $hasShareCols
        ? "INSERT INTO `offlo_boards` (`id`, `workspace_id`, `title`, `background`, `starred`, `visibility`, `owner_id`, `share_token`, `share_role`, `share_enabled`, `created_at`, `updated_at`)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
           ON DUPLICATE KEY UPDATE
               `title` = VALUES(`title`),
               `background` = VALUES(`background`),
               `starred` = VALUES(`starred`),
               `visibility` = VALUES(`visibility`),
               `owner_id` = VALUES(`owner_id`),
               `share_token` = COALESCE(VALUES(`share_token`), `share_token`),
               `share_role` = VALUES(`share_role`),
               `share_enabled` = VALUES(`share_enabled`),
               `updated_at` = NOW()"
        : "INSERT INTO `offlo_boards` (`id`, `workspace_id`, `title`, `background`, `starred`, `visibility`, `owner_id`, `created_at`, `updated_at`)
           VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
           ON DUPLICATE KEY UPDATE
               `title` = VALUES(`title`),
               `background` = VALUES(`background`),
               `starred` = VALUES(`starred`),
               `visibility` = VALUES(`visibility`),
               `owner_id` = VALUES(`owner_id`),
               `updated_at` = NOW()";

    $stmt = $pdo->prepare($singleSql);

    $singleParams = [
        $input['id'],
        $input['workspaceId'] ?? 'ws-techorbit',
        $input['title'],
        $input['background'] ?? 'linear-gradient(135deg, #0b5c82 0%, #0d5475 45%, #083c54 100%)',
        !empty($input['starred']) ? 1 : 0,
        $input['visibility'] ?? 'workspace',
        $input['ownerId'] ?? null
    ];
    if ($hasShareCols) {
        $singleParams[] = $input['shareToken'] ?? ($input['share_token'] ?? null);
        $singleParams[] = $input['shareRole'] ?? ($input['share_role'] ?? 'Member');
        $singleParams[] = isset($input['shareEnabled']) ? ($input['shareEnabled'] ? 1 : 0) : (isset($input['share_enabled']) ? ($input['share_enabled'] ? 1 : 0) : 1);
    }

    $stmt->execute($singleParams);

    $eventId = recordEvent($pdo, 'board_updated', 'board', $input['id'], $input);

    jsonResponse(['success' => true, 'eventId' => $eventId, 'board' => $input]);
    // Duplicate board action
    if (($input['action'] ?? '') === 'duplicate' || ($_GET['action'] ?? '') === 'duplicate') {
        $sourceBoardId = $input['sourceBoardId'] ?? ($input['id'] ?? '');
        $newTitle = trim($input['newTitle'] ?? '');

        if (!$sourceBoardId) {
            jsonResponse(['error' => 'sourceBoardId is required for duplicate'], 400);
        }

        // 1. Fetch source board
        $bStmt = $pdo->prepare("SELECT * FROM `offlo_boards` WHERE `id` = ?");
        $bStmt->execute([$sourceBoardId]);
        $srcBoard = $bStmt->fetch();
        if (!$srcBoard) {
            jsonResponse(['error' => 'Source board not found'], 404);
        }

        $newBoardId = 'board-' . substr(md5(uniqid('', true)), 0, 8);
        $finalTitle = $newTitle ?: ($srcBoard['title'] . ' (Copy)');
        $targetWorkspaceId = $input['workspaceId'] ?? $srcBoard['workspace_id'];

        // 2. Insert new board
        $insB = $pdo->prepare("
            INSERT INTO `offlo_boards` (`id`, `workspace_id`, `title`, `background`, `starred`, `visibility`, `created_at`, `updated_at`)
            VALUES (?, ?, ?, ?, 0, ?, NOW(), NOW())
        ");
        $insB->execute([$newBoardId, $targetWorkspaceId, $finalTitle, $srcBoard['background'], $srcBoard['visibility']]);

        // 3. Fetch and duplicate lists and cards
        $lstStmt = $pdo->prepare("SELECT * FROM `offlo_lists` WHERE `board_id` = ? ORDER BY `position` ASC");
        $lstStmt->execute([$sourceBoardId]);
        $srcLists = $lstStmt->fetchAll();

        $insList = $pdo->prepare("
            INSERT INTO `offlo_lists` (`id`, `board_id`, `title`, `position`, `card_ids`, `created_at`, `updated_at`)
            VALUES (?, ?, ?, ?, ?, NOW(), NOW())
        ");
        $insCard = $pdo->prepare("
            INSERT INTO `offlo_cards` (`id`, `list_id`, `title`, `description`, `label_ids`, `member_ids`, `due_date`, `due_complete`, `cover_color`, `checklists`, `comments`, `dedicated_board`, `position`, `created_at`, `updated_at`)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        ");

        $duplicatedLists = [];
        foreach ($srcLists as $lst) {
            $newListId = 'list-' . substr(md5(uniqid('', true)), 0, 8);
            $rawCardIds = json_decode($lst['card_ids'] ?? '[]', true) ?: [];
            $newCardIds = [];

            if (!empty($rawCardIds)) {
                $placeholders = str_repeat('?,', count($rawCardIds) - 1) . '?';
                $cStmt = $pdo->prepare("SELECT * FROM `offlo_cards` WHERE `id` IN ($placeholders)");
                $cStmt->execute($rawCardIds);
                $cardsToCopy = $cStmt->fetchAll();

                foreach ($cardsToCopy as $c) {
                    $newCardId = 'card-' . substr(md5(uniqid('', true)), 0, 8);
                    $newCardIds[] = $newCardId;
                    $insCard->execute([
                        $newCardId,
                        $newListId,
                        $c['title'],
                        $c['description'],
                        $c['label_ids'],
                        $c['member_ids'],
                        $c['due_date'],
                        $c['due_complete'],
                        $c['cover_color'],
                        $c['checklists'],
                        $c['comments'],
                        $c['dedicated_board'],
                        $c['position']
                    ]);
                }
            }

            $insList->execute([
                $newListId,
                $newBoardId,
                $lst['title'],
                $lst['position'],
                json_encode($newCardIds)
            ]);

            $duplicatedLists[] = [
                'id' => $newListId,
                'boardId' => $newBoardId,
                'title' => $lst['title'],
                'cardIds' => $newCardIds
            ];
        }

        // 4. Update workspace board_ids
        $wsStmt = $pdo->prepare("SELECT `board_ids` FROM `offlo_workspaces` WHERE `id` = ?");
        $wsStmt->execute([$targetWorkspaceId]);
        $wsRow = $wsStmt->fetch();
        if ($wsRow) {
            $bIds = json_decode($wsRow['board_ids'] ?? '[]', true) ?: [];
            if (!in_array($newBoardId, $bIds)) {
                $bIds[] = $newBoardId;
                $upWs = $pdo->prepare("UPDATE `offlo_workspaces` SET `board_ids` = ?, `updated_at` = NOW() WHERE `id` = ?");
                $upWs->execute([json_encode($bIds), $targetWorkspaceId]);
            }
        }

        $duplicatedBoard = [
            'id' => $newBoardId,
            'workspaceId' => $targetWorkspaceId,
            'title' => $finalTitle,
            'background' => $srcBoard['background'],
            'starred' => false,
            'visibility' => $srcBoard['visibility'],
            'lists' => $duplicatedLists,
            'labels' => []
        ];

        $eventId = recordEvent($pdo, 'board_duplicated', 'board', $newBoardId, $duplicatedBoard);

        jsonResponse([
            'success' => true,
            'board' => $duplicatedBoard,
            'eventId' => $eventId
        ], 201);
    }
}

// DELETE BOARD (CASCADING CLEANUP)
if ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    if (!$id) {
        jsonResponse(['success' => false, 'error' => 'Board id is required for deletion'], 400);
    }

    // 1. Delete cards belonging to this board's lists
    $delCards = $pdo->prepare("DELETE FROM `offlo_cards` WHERE `list_id` IN (SELECT `id` FROM `offlo_lists` WHERE `board_id` = ?)");
    $delCards->execute([$id]);

    // 2. Delete lists belonging to this board
    $delLists = $pdo->prepare("DELETE FROM `offlo_lists` WHERE `board_id` = ?");
    $delLists->execute([$id]);

    // 3. Delete labels belonging to this board
    $delLabels = $pdo->prepare("DELETE FROM `offlo_labels` WHERE `board_id` = ?");
    $delLabels->execute([$id]);

    // 4. Delete the board record
    $delBoard = $pdo->prepare("DELETE FROM `offlo_boards` WHERE `id` = ?");
    $delBoard->execute([$id]);

    // 5. Clean board ID from all workspaces
    $wsStmt = $pdo->query("SELECT `id`, `board_ids` FROM `offlo_workspaces`");
    $upWs = $pdo->prepare("UPDATE `offlo_workspaces` SET `board_ids` = ?, `updated_at` = NOW() WHERE `id` = ?");
    foreach ($wsStmt->fetchAll() as $ws) {
        $bIds = json_decode($ws['board_ids'] ?? '[]', true) ?: [];
        if (in_array($id, $bIds)) {
            $newBIds = array_values(array_filter($bIds, fn($bid) => $bid !== $id));
            $upWs->execute([json_encode($newBIds), $ws['id']]);
        }
    }

    $eventId = recordEvent($pdo, 'board_deleted', 'board', $id);

    jsonResponse([
        'success' => true,
        'id' => $id,
        'eventId' => $eventId,
        'message' => 'Board and all associated lists and cards deleted cleanly'
    ]);
}

