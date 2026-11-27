<?php
/**
 * Offlo Workspaces API Endpoint
 * Full CRUD for workspaces, members binding, and real-time sync
 * Strict Timezone: GMT+5:30 (Asia/Kolkata)
 */
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? ($_POST['action'] ?? '');

// Ensure workspaces tables exist
$pdo->exec("
CREATE TABLE IF NOT EXISTS `offlo_workspaces` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `type` VARCHAR(32) NOT NULL DEFAULT 'team',
  `owner_id` VARCHAR(64) NULL,
  `board_ids` JSON NULL,
  `visibility` VARCHAR(32) NOT NULL DEFAULT 'private',
  `share_token` VARCHAR(64) NULL,
  `share_role` VARCHAR(32) NOT NULL DEFAULT 'Member',
  `share_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_ws_owner` (`owner_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `offlo_workspace_members` (
  `workspace_id` VARCHAR(64) NOT NULL,
  `member_id` VARCHAR(64) NOT NULL,
  PRIMARY KEY (`workspace_id`, `member_id`),
  INDEX `idx_member` (`member_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
");

// ACTION: JOIN WORKSPACE (via invite link or token)
if ($action === 'join') {
    $input = getJsonInput();
    $wsId = $_GET['workspace_id'] ?? ($_GET['ws'] ?? ($input['workspace_id'] ?? ($input['workspaceId'] ?? ($input['ws'] ?? ''))));
    $token = $_GET['token'] ?? ($input['token'] ?? null);
    $userId = $_GET['user_id'] ?? ($_GET['userId'] ?? ($input['user_id'] ?? ($input['userId'] ?? null)));
    $role = $_GET['role'] ?? ($input['role'] ?? null);

    if (!$wsId || !$userId) {
        jsonResponse(['success' => false, 'error' => 'Workspace ID and User ID are required to join.'], 400);
    }

    $chk = $pdo->prepare("SELECT `id`, `name`, `type`, `owner_id`, `visibility`, `share_token`, `share_role`, `share_enabled` FROM `offlo_workspaces` WHERE `id` = ?");
    $chk->execute([$wsId]);
    $ws = $chk->fetch();

    if (!$ws) {
        jsonResponse(['success' => false, 'error' => 'Workspace not found.'], 404);
    }

    // Check if sharing is enabled
    if (isset($ws['share_enabled']) && !$ws['share_enabled']) {
        jsonResponse(['success' => false, 'error' => 'Joining via link is currently disabled for this workspace.'], 403);
    }

    // If share_token is set on workspace, verify token match
    if (!empty($ws['share_token']) && $token !== $ws['share_token']) {
        jsonResponse(['success' => false, 'error' => 'Invalid or expired workspace invite link/token.'], 403);
    }

    // Add user to offlo_workspace_members
    $ins = $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)");
    $ins->execute([$wsId, $userId]);

    $assignedRole = $role ?: ($ws['share_role'] ?: 'Member');

    // Ensure user is present in offlo_members
    $uChk = $pdo->prepare("SELECT `id`, `name`, `email`, `avatar`, `initials`, `role`, `color` FROM `offlo_users` WHERE `id` = ?");
    $uChk->execute([$userId]);
    $uData = $uChk->fetch();
    if ($uData) {
        $mIns = $pdo->prepare("INSERT INTO `offlo_members` (`id`, `name`, `email`, `avatar`, `initials`, `role`, `color`, `created_at`) VALUES (?, ?, ?, ?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `role`=VALUES(`role`)");
        $mIns->execute([$uData['id'], $uData['name'], $uData['email'], $uData['avatar'] ?? null, $uData['initials'], $assignedRole, $uData['color']]);
    }

    recordEvent($pdo, 'workspace_member_joined', 'workspace', $wsId, [
        'workspaceId' => $wsId,
        'userId' => $userId,
        'role' => $assignedRole
    ]);

    jsonResponse([
        'success' => true,
        'message' => "Successfully joined {$ws['name']}!",
        'workspaceId' => $wsId,
        'workspaceName' => $ws['name'],
        'role' => $assignedRole
    ]);
}

// ACTION: RESET SHARE TOKEN
if ($action === 'reset_token') {
    $input = getJsonInput();
    $wsId = $_GET['id'] ?? ($_GET['workspace_id'] ?? ($input['id'] ?? ($input['workspace_id'] ?? null)));

    if (!$wsId) {
        jsonResponse(['success' => false, 'error' => 'Workspace ID is required.'], 400);
    }

    $newToken = bin2hex(random_bytes(12));
    $upd = $pdo->prepare("UPDATE `offlo_workspaces` SET `share_token` = ? WHERE `id` = ?");
    $upd->execute([$newToken, $wsId]);

    jsonResponse([
        'success' => true,
        'shareToken' => $newToken,
        'message' => 'Invite link reset successfully'
    ]);
}

// 1. GET WORKSPACES
if ($method === 'GET') {
    $id = $_GET['id'] ?? null;
    $userId = $_GET['user_id'] ?? ($_GET['userId'] ?? null);
    $userEmail = $_GET['email'] ?? ($_GET['userEmail'] ?? null);
    
    // Fetch members map
    $membersStmt = $pdo->query("SELECT `id`, `name`, `email`, `avatar`, `initials`, `role`, `color` FROM `offlo_members`");
    $membersMap = [];
    foreach ($membersStmt->fetchAll() as $m) {
        $membersMap[$m['id']] = $m;
    }

    if (!$userEmail && $userId && isset($membersMap[$userId]['email'])) {
        $userEmail = $membersMap[$userId]['email'];
    }
    $normalizedUserEmail = $userEmail ? strtolower(trim($userEmail)) : null;

    $wsMembersStmt = $pdo->query("SELECT `workspace_id`, `member_id` FROM `offlo_workspace_members`");
    $wsMembersGroup = [];
    $userEnrolledWs = [];
    foreach ($wsMembersStmt->fetchAll() as $row) {
        $mId = $row['member_id'];
        if (isset($membersMap[$mId])) {
            $wsMembersGroup[$row['workspace_id']][] = $membersMap[$mId];
        }
        $isMatch = false;
        if ($userId && $mId === $userId) {
            $isMatch = true;
        } elseif ($normalizedUserEmail && isset($membersMap[$mId]['email'])) {
            if (strtolower(trim($membersMap[$mId]['email'])) === $normalizedUserEmail) {
                $isMatch = true;
                if ($userId && $mId !== $userId) {
                    try {
                        $reconcileStmt = $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)");
                        $reconcileStmt->execute([$row['workspace_id'], $userId]);
                    } catch (Exception $e) {}
                }
            }
        }
        if ($isMatch) {
            $userEnrolledWs[$row['workspace_id']] = true;
        }
    }

    if ($id) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_workspaces` WHERE `id` = ?");
        $stmt->execute([$id]);
        $ws = $stmt->fetch();
        if (!$ws) {
            jsonResponse(['success' => false, 'error' => 'Workspace not found'], 404);
        }
        $wsType = $ws['type'] ?? 'team';
        $ownerId = $ws['owner_id'] ?? null;

        // Strict isolation for personal workspace UNLESS user is explicitly enrolled
        if ($wsType === 'personal' || strpos($ws['id'], 'ws-personal') === 0) {
            if (!$userId || ($ownerId !== $userId && !($userId === 'user-sa' && $ws['id'] === 'ws-personal'))) {
                if (!isset($userEnrolledWs[$id])) {
                    jsonResponse(['success' => false, 'error' => 'Access denied to personal workspace'], 403);
                }
            }
        } else {
            // Team / Shared workspace isolation: must be owner or enrolled member
            $isOwner = ($userId && $ownerId === $userId) || ($userId === 'user-sa' && $ws['id'] === 'ws-techorbit');
            $isEnrolled = isset($userEnrolledWs[$id]);
            if (!$isOwner && !$isEnrolled) {
                jsonResponse(['success' => false, 'error' => 'Access denied to workspace'], 403);
            }
        }

        $ws['type'] = $wsType;
        $ws['ownerId'] = $ownerId;
        $ws['visibility'] = $ws['visibility'] ?? 'private';
        $ws['shareToken'] = $ws['share_token'] ?? null;
        $ws['shareRole'] = $ws['share_role'] ?? 'Member';
        $ws['shareEnabled'] = isset($ws['share_enabled']) ? (bool)$ws['share_enabled'] : true;
        $ws['boardIds'] = json_decode($ws['board_ids'] ?? '[]', true) ?: [];
        $ws['members'] = $wsMembersGroup[$id] ?? [];
        jsonResponse(['success' => true, 'workspace' => $ws]);
    }

    $stmt = $pdo->query("SELECT * FROM `offlo_workspaces` ORDER BY `created_at` ASC");
    $rawList = $stmt->fetchAll();
    $workspaces = [];
    foreach ($rawList as $ws) {
        $wsType = $ws['type'] ?? 'team';
        $ownerId = $ws['owner_id'] ?? null;
        $wsId = $ws['id'];

        // Strict isolation: hide personal workspaces of other users unless enrolled
        if ($wsType === 'personal' || strpos($wsId, 'ws-personal') === 0) {
            if (!$userId) {
                continue;
            }
            if ($ownerId !== $userId && !($userId === 'user-sa' && $wsId === 'ws-personal')) {
                if (!isset($userEnrolledWs[$wsId])) {
                    continue;
                }
            }
        } else {
            // Team workspace isolation: visible ONLY to owner or enrolled member
            $isOwner = ($userId && $ownerId === $userId) || ($userId === 'user-sa' && $wsId === 'ws-techorbit');
            $isEnrolled = isset($userEnrolledWs[$wsId]);
            if (!$isOwner && !$isEnrolled) {
                continue;
            }
        }

        $workspaces[] = [
            'id' => $wsId,
            'name' => $ws['name'],
            'description' => $ws['description'] ?? '',
            'type' => $wsType,
            'ownerId' => $ownerId,
            'visibility' => $ws['visibility'] ?? 'private',
            'shareToken' => $ws['share_token'] ?? null,
            'shareRole' => $ws['share_role'] ?? 'Member',
            'shareEnabled' => isset($ws['share_enabled']) ? (bool)$ws['share_enabled'] : true,
            'boardIds' => json_decode($ws['board_ids'] ?? '[]', true) ?: [],
            'members' => $wsMembersGroup[$wsId] ?? []
        ];
    }

    jsonResponse(['success' => true, 'workspaces' => $workspaces]);
}

// 2. CREATE OR UPDATE WORKSPACE
if ($method === 'POST' || $method === 'PUT') {
    $input = getJsonInput();

    // Batch update workspaces
    if (isset($input['workspaces']) && is_array($input['workspaces'])) {
        $wsStmt = $pdo->prepare("
            INSERT INTO `offlo_workspaces` (`id`, `name`, `description`, `type`, `owner_id`, `board_ids`, `visibility`, `share_token`, `share_role`, `share_enabled`, `created_at`, `updated_at`)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
            ON DUPLICATE KEY UPDATE
                `name` = VALUES(`name`),
                `description` = VALUES(`description`),
                `type` = VALUES(`type`),
                `owner_id` = VALUES(`owner_id`),
                `board_ids` = VALUES(`board_ids`),
                `visibility` = VALUES(`visibility`),
                `share_token` = COALESCE(VALUES(`share_token`), `share_token`),
                `share_role` = VALUES(`share_role`),
                `share_enabled` = VALUES(`share_enabled`),
                `updated_at` = NOW()
        ");
        $memberWsStmt = $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)");

        foreach ($input['workspaces'] as $ws) {
            $wsType = $ws['type'] ?? 'team';
            $ownerId = $ws['ownerId'] ?? null;
            $visibility = $ws['visibility'] ?? 'private';
            $shareRole = $ws['shareRole'] ?? ($ws['share_role'] ?? 'Member');
            $shareEnabled = isset($ws['shareEnabled']) ? ($ws['shareEnabled'] ? 1 : 0) : 1;
            $shareToken = $ws['shareToken'] ?? ($ws['share_token'] ?? null);
            if (!$shareToken && $wsType !== 'personal') {
                $shareToken = bin2hex(random_bytes(12));
            }

            $wsStmt->execute([
                $ws['id'],
                $ws['name'],
                $ws['description'] ?? '',
                $wsType,
                $ownerId,
                json_encode($ws['boardIds'] ?? []),
                $visibility,
                $shareToken,
                $shareRole,
                $shareEnabled
            ]);
            if ($ownerId) {
                $memberWsStmt->execute([$ws['id'], $ownerId]);
            }
            if (!empty($ws['members'])) {
                foreach ($ws['members'] as $m) {
                    $mId = is_array($m) ? ($m['id'] ?? '') : $m;
                    if ($mId) $memberWsStmt->execute([$ws['id'], $mId]);
                }
            }
        }

        $eventId = recordEvent($pdo, 'workspaces_batch_updated', 'workspace', 'bulk', $input);
        jsonResponse(['success' => true, 'eventId' => $eventId]);
    }

    $id = $input['id'] ?? ('ws-' . substr(md5(uniqid('', true)), 0, 8));
    $name = trim($input['name'] ?? '');
    $description = trim($input['description'] ?? '');
    $wsType = $input['type'] ?? 'team';
    $ownerId = $input['ownerId'] ?? null;
    $boardIds = $input['boardIds'] ?? [];
    $members = $input['members'] ?? [];
    $visibility = $input['visibility'] ?? 'private';
    $shareRole = $input['shareRole'] ?? ($input['share_role'] ?? 'Member');
    $shareEnabled = isset($input['shareEnabled']) ? ($input['shareEnabled'] ? 1 : 0) : (isset($input['share_enabled']) ? ($input['share_enabled'] ? 1 : 0) : 1);
    $shareToken = $input['shareToken'] ?? ($input['share_token'] ?? null);

    if (!$shareToken && $wsType !== 'personal') {
        // Fetch existing token if exists
        $tokenChk = $pdo->prepare("SELECT `share_token` FROM `offlo_workspaces` WHERE `id` = ?");
        $tokenChk->execute([$id]);
        $existingToken = $tokenChk->fetchColumn();
        $shareToken = $existingToken ?: bin2hex(random_bytes(12));
    }

    if (!$name) {
        jsonResponse(['success' => false, 'error' => 'Workspace name is required'], 400);
    }

    $stmt = $pdo->prepare("
        INSERT INTO `offlo_workspaces` (`id`, `name`, `description`, `type`, `owner_id`, `board_ids`, `visibility`, `share_token`, `share_role`, `share_enabled`, `created_at`, `updated_at`)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        ON DUPLICATE KEY UPDATE
            `name` = VALUES(`name`),
            `description` = VALUES(`description`),
            `type` = VALUES(`type`),
            `owner_id` = VALUES(`owner_id`),
            `board_ids` = VALUES(`board_ids`),
            `visibility` = VALUES(`visibility`),
            `share_token` = COALESCE(VALUES(`share_token`), `share_token`),
            `share_role` = VALUES(`share_role`),
            `share_enabled` = VALUES(`share_enabled`),
            `updated_at` = NOW()
    ");
    $stmt->execute([
        $id,
        $name,
        $description,
        $wsType,
        $ownerId,
        json_encode($boardIds),
        $visibility,
        $shareToken,
        $shareRole,
        $shareEnabled
    ]);

    // Handle members association
    if (!empty($members)) {
        $delMems = $pdo->prepare("DELETE FROM `offlo_workspace_members` WHERE `workspace_id` = ?");
        $delMems->execute([$id]);

        $insMem = $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)");
        foreach ($members as $m) {
            $mId = is_array($m) ? ($m['id'] ?? '') : $m;
            if ($mId) {
                $insMem->execute([$id, $mId]);
            }
        }
    }

    // Ensure owner is member of their own workspace
    if ($ownerId) {
        $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)")->execute([$id, $ownerId]);
    }

    $workspace = [
        'id' => $id,
        'name' => $name,
        'description' => $description,
        'type' => $wsType,
        'ownerId' => $ownerId,
        'visibility' => $visibility,
        'shareToken' => $shareToken,
        'shareRole' => $shareRole,
        'shareEnabled' => (bool)$shareEnabled,
        'boardIds' => $boardIds,
        'members' => $members
    ];

    $eventId = recordEvent($pdo, 'workspace_saved', 'workspace', $id, $workspace);

    jsonResponse([
        'success' => true,
        'workspace' => $workspace,
        'eventId' => $eventId
    ]);
}

// 3. DELETE WORKSPACE
if ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    if (!$id) {
        jsonResponse(['success' => false, 'error' => 'Workspace id is required'], 400);
    }

    // Safety check: Don't allow deleting if it's the only workspace
    $count = (int)$pdo->query("SELECT COUNT(*) FROM `offlo_workspaces`")->fetchColumn();
    if ($count <= 1) {
        jsonResponse(['success' => false, 'error' => 'Cannot delete the only remaining workspace.'], 400);
    }

    // Remove workspace members binding
    $delMems = $pdo->prepare("DELETE FROM `offlo_workspace_members` WHERE `workspace_id` = ?");
    $delMems->execute([$id]);

    // Delete workspace record
    $delWs = $pdo->prepare("DELETE FROM `offlo_workspaces` WHERE `id` = ?");
    $delWs->execute([$id]);

    $eventId = recordEvent($pdo, 'workspace_deleted', 'workspace', $id);

    jsonResponse([
        'success' => true,
        'id' => $id,
        'eventId' => $eventId,
        'message' => 'Workspace deleted successfully'
    ]);
}
