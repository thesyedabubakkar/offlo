<?php
/**
 * Offlo Members & Workspaces Endpoint
 * Strict Timezone: GMT+5:30
 */
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $email = $_GET['email'] ?? null;
    if ($email) {
        $stmt = $pdo->prepare("SELECT `id`, `name`, `email`, `avatar`, `initials`, `role`, `color` FROM `offlo_users` WHERE LOWER(`email`) = LOWER(?) LIMIT 1");
        $stmt->execute([trim($email)]);
        $u = $stmt->fetch();
        if (!$u) {
            $stmt2 = $pdo->prepare("SELECT `id`, `name`, `email`, `avatar`, `initials`, `role`, `color` FROM `offlo_members` WHERE LOWER(`email`) = LOWER(?) LIMIT 1");
            $stmt2->execute([trim($email)]);
            $u = $stmt2->fetch();
        }
        jsonResponse(['success' => true, 'member' => $u ?: null]);
    }

    $userId = $_GET['user_id'] ?? ($_GET['userId'] ?? null);
    $wsId = $_GET['workspace_id'] ?? ($_GET['workspaceId'] ?? null);

    if ($wsId) {
        $stmt = $pdo->prepare("
            SELECT m.`id`, m.`name`, m.`email`, m.`avatar`, m.`initials`, m.`role`, m.`color`
            FROM `offlo_members` m
            INNER JOIN `offlo_workspace_members` wm ON m.`id` = wm.`member_id`
            WHERE wm.`workspace_id` = ?
        ");
        $stmt->execute([$wsId]);
        jsonResponse(['success' => true, 'members' => $stmt->fetchAll()]);
    }

    if ($userId) {
        $stmt = $pdo->prepare("
            SELECT DISTINCT m.`id`, m.`name`, m.`email`, m.`avatar`, m.`initials`, m.`role`, m.`color`
            FROM `offlo_members` m
            LEFT JOIN `offlo_workspace_members` wm ON m.`id` = wm.`member_id`
            WHERE wm.`workspace_id` IN (
                SELECT `workspace_id` FROM `offlo_workspace_members` WHERE `member_id` = ?
            ) OR m.`id` = ?
        ");
        $stmt->execute([$userId, $userId]);
        jsonResponse(['success' => true, 'members' => $stmt->fetchAll()]);
    }

    $stmt = $pdo->query("SELECT `id`, `name`, `email`, `avatar`, `initials`, `role`, `color` FROM `offlo_members`");
    jsonResponse(['success' => true, 'members' => $stmt->fetchAll()]);
}

if ($method === 'POST' || $method === 'PUT') {
    $input = getJsonInput();

    // Workspaces update
    if (isset($input['workspaces']) && is_array($input['workspaces'])) {
        $wsStmt = $pdo->prepare("
            INSERT INTO `offlo_workspaces` (`id`, `name`, `description`, `board_ids`, `created_at`, `updated_at`)
            VALUES (?, ?, ?, ?, NOW(), NOW())
            ON DUPLICATE KEY UPDATE
                `name` = VALUES(`name`),
                `description` = VALUES(`description`),
                `board_ids` = VALUES(`board_ids`),
                `updated_at` = NOW()
        ");

        $memberWsStmt = $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)");

        foreach ($input['workspaces'] as $ws) {
            $wsStmt->execute([
                $ws['id'],
                $ws['name'],
                $ws['description'] ?? '',
                json_encode($ws['boardIds'] ?? [])
            ]);

            if (!empty($ws['members'])) {
                foreach ($ws['members'] as $m) {
                    $memberWsStmt->execute([$ws['id'], $m['id']]);
                }
            }
        }

        $eventId = recordEvent($pdo, 'workspaces_updated', 'workspace', 'bulk', $input);
        jsonResponse(['success' => true, 'eventId' => $eventId]);
    }

    // Members list update
    if (isset($input['members']) && is_array($input['members'])) {
        $stmt = $pdo->prepare("
            INSERT INTO `offlo_members` (`id`, `name`, `email`, `avatar`, `initials`, `role`, `color`, `created_at`)
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
            ON DUPLICATE KEY UPDATE
                `name` = VALUES(`name`),
                `email` = VALUES(`email`),
                `role` = VALUES(`role`),
                `color` = VALUES(`color`)
        ");

        foreach ($input['members'] as $m) {
            $stmt->execute([
                $m['id'],
                $m['name'],
                $m['email'],
                $m['avatar'] ?? null,
                $m['initials'],
                $m['role'] ?? 'Member',
                $m['color'] ?? '#7c3aed'
            ]);
        }

        $eventId = recordEvent($pdo, 'members_updated', 'members', 'bulk', $input);
        jsonResponse(['success' => true, 'eventId' => $eventId]);
    }

    if (empty($input['id']) || empty($input['name'])) {
        jsonResponse(['error' => 'Member id and name are required'], 400);
    }

    $stmt = $pdo->prepare("
        INSERT INTO `offlo_members` (`id`, `name`, `email`, `avatar`, `initials`, `role`, `color`, `created_at`)
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
        ON DUPLICATE KEY UPDATE
            `name` = VALUES(`name`),
            `email` = VALUES(`email`),
            `role` = VALUES(`role`),
            `color` = VALUES(`color`)
    ");

    $stmt->execute([
        $input['id'],
        $input['name'],
        $input['email'] ?? '',
        $input['avatar'] ?? null,
        $input['initials'] ?? 'SA',
        $input['role'] ?? 'Member',
        $input['color'] ?? '#7c3aed'
    ]);

    $eventId = recordEvent($pdo, 'member_updated', 'member', $input['id'], $input);
    jsonResponse(['success' => true, 'eventId' => $eventId, 'member' => $input]);
}
