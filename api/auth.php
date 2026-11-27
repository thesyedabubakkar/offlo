<?php
/**
 * Offlo Real-time Authentication & Presence API
 * Login, Register, Logout, Active Users, Heartbeat
 * Strict Timezone: GMT+5:30 (Asia/Kolkata)
 */
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();

// Lazy schema & admin seed check: only run if explicitly requested or on fresh installation
if (isset($_GET['init']) || !file_exists(__DIR__ . '/.auth_initialized')) {
    try {
        $pdo->exec("
        CREATE TABLE IF NOT EXISTS `offlo_users` (
          `id` VARCHAR(64) NOT NULL PRIMARY KEY,
          `name` VARCHAR(255) NOT NULL,
          `email` VARCHAR(255) NOT NULL UNIQUE,
          `password_hash` VARCHAR(255) NOT NULL,
          `role` VARCHAR(32) NOT NULL DEFAULT 'Member',
          `avatar` VARCHAR(500) NULL,
          `initials` VARCHAR(10) NOT NULL,
          `color` VARCHAR(32) NOT NULL DEFAULT '#7c3aed',
          `status` VARCHAR(32) NOT NULL DEFAULT 'online',
          `last_active` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX `idx_email` (`email`),
          INDEX `idx_status` (`status`, `last_active`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        $adminPassHash = password_hash('197583479Sa@', PASSWORD_DEFAULT);
        $adminStmt = $pdo->prepare("
            INSERT INTO `offlo_users` (`id`, `name`, `email`, `password_hash`, `role`, `initials`, `color`, `status`, `last_active`)
            VALUES ('user-sa', 'Syed Abubakkar', 'thesyedabubakkar@gmail.com', ?, 'Admin', 'SA', '#7c3aed', 'online', NOW())
            ON DUPLICATE KEY UPDATE
                `name` = 'Syed Abubakkar',
                `email` = 'thesyedabubakkar@gmail.com',
                `role` = 'Admin'
        ");
        $adminStmt->execute([$adminPassHash]);

        $pdo->exec("
            INSERT INTO `offlo_members` (`id`, `name`, `email`, `initials`, `role`, `color`, `created_at`)
            VALUES ('user-sa', 'Syed Abubakkar', 'thesyedabubakkar@gmail.com', 'SA', 'Admin', '#7c3aed', NOW())
            ON DUPLICATE KEY UPDATE `role`='Admin'
        ");
        $pdo->exec("
            INSERT INTO `offlo_workspaces` (`id`, `name`, `description`, `type`, `owner_id`, `board_ids`, `created_at`, `updated_at`)
            VALUES ('ws-personal', 'Personal Workspace', 'Private personal workspace — visible only to you.', 'personal', 'user-sa', '[\"board-myofflo\"]', NOW(), NOW())
            ON DUPLICATE KEY UPDATE `type`='personal', `owner_id`='user-sa'
        ");
        $pdo->exec("UPDATE `offlo_boards` SET `owner_id` = 'user-sa', `visibility` = 'private' WHERE `id` = 'board-myofflo'");
        $pdo->exec("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES ('ws-techorbit', 'user-sa'), ('ws-personal', 'user-sa')");
        @touch(__DIR__ . '/.auth_initialized');
    } catch (Exception $e) {
        // Safe fallback if already initialized
    }
}

$input = getJsonInput();
$action = $_GET['action'] ?? ($input['action'] ?? ($_POST['action'] ?? 'me'));
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// 1. REGISTER
if ($action === 'register' && $method === 'POST') {
    $name = trim($input['name'] ?? '');
    $email = strtolower(trim($input['email'] ?? ''));
    $password = $input['password'] ?? '';
    
    // Strict Role Policy:
    // Only thesyedabubakkar@gmail.com can ever receive 'Admin'.
    // All other registrations default to 'Member' (or 'Viewer' if specified via an invite).
    if ($email === 'thesyedabubakkar@gmail.com') {
        $role = 'Admin';
    } else {
        $requestedRole = $input['role'] ?? 'Member';
        $role = ($requestedRole === 'Viewer') ? 'Viewer' : 'Member';
    }

    if (!$name || !$email || !$password) {
        jsonResponse(['success' => false, 'error' => 'Name, email, and password are required'], 400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['success' => false, 'error' => 'Invalid email address format'], 400);
    }

    if (strlen($password) < 6) {
        jsonResponse(['success' => false, 'error' => 'Password must be at least 6 characters long'], 400);
    }

    // Check if user already exists
    $checkStmt = $pdo->prepare("SELECT `id` FROM `offlo_users` WHERE `email` = ?");
    $checkStmt->execute([$email]);
    if ($checkStmt->fetch()) {
        jsonResponse(['success' => false, 'error' => 'An account with this email already exists'], 409);
    }

    $id = 'user-' . substr(md5($email . time()), 0, 8);
    $safeSuffix = substr($id, 5);
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    // Generate initials
    $parts = explode(' ', $name);
    $initials = count($parts) > 1 
        ? strtoupper(substr($parts[0], 0, 1) . substr($parts[count($parts) - 1], 0, 1))
        : strtoupper(substr($name, 0, 2));

    $colors = ['#7c3aed', '#2563eb', '#059669', '#db2777', '#d97706', '#0891b2', '#4f46e5', '#e11d48'];
    $color = $colors[crc32($email) % count($colors)];

    // Insert user into offlo_users
    $insStmt = $pdo->prepare("
        INSERT INTO `offlo_users` (`id`, `name`, `email`, `password_hash`, `role`, `initials`, `color`, `status`, `last_active`, `created_at`)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'online', NOW(), NOW())
        ON DUPLICATE KEY UPDATE
            `name` = VALUES(`name`),
            `password_hash` = VALUES(`password_hash`),
            `role` = VALUES(`role`),
            `initials` = VALUES(`initials`),
            `color` = VALUES(`color`),
            `status` = 'online'
    ");
    $insStmt->execute([$id, $name, $email, $passwordHash, $role, $initials, $color]);

    // Also register as member in offlo_members
    $memStmt = $pdo->prepare("
        INSERT INTO `offlo_members` (`id`, `name`, `email`, `initials`, `role`, `color`, `created_at`)
        VALUES (?, ?, ?, ?, ?, ?, NOW())
        ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `role`=VALUES(`role`), `color`=VALUES(`color`)
    ");
    $memStmt->execute([$id, $name, $email, $initials, $role, $color]);

    // Auto-create private Personal Workspace and personal board for this user
    $personalWsId = 'ws-personal-' . $safeSuffix;
    $personalBoardId = 'board-personal-' . $safeSuffix;

    // 1. Create personal board
    $boardStmt = $pdo->prepare("
        INSERT INTO `offlo_boards` (`id`, `workspace_id`, `title`, `background`, `starred`, `visibility`, `owner_id`, `created_at`, `updated_at`)
        VALUES (?, ?, 'My Private Board', 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)', 1, 'private', ?, NOW(), NOW())
        ON DUPLICATE KEY UPDATE `owner_id` = VALUES(`owner_id`)
    ");
    $boardStmt->execute([$personalBoardId, $personalWsId, $id]);

    // 2. Create default personal lists
    $listStmt = $pdo->prepare("
        INSERT INTO `offlo_lists` (`id`, `board_id`, `title`, `position`, `card_ids`, `created_at`, `updated_at`)
        VALUES 
            (?, ?, 'To Do', 0, '[]', NOW(), NOW()),
            (?, ?, 'In Progress', 1, '[]', NOW(), NOW()),
            (?, ?, 'Done', 2, '[]', NOW(), NOW())
        ON DUPLICATE KEY UPDATE `board_id` = VALUES(`board_id`)
    ");
    $listStmt->execute([
        'list-todo-' . $safeSuffix, $personalBoardId,
        'list-prog-' . $safeSuffix, $personalBoardId,
        'list-done-' . $safeSuffix, $personalBoardId
    ]);

    // 3. Create Personal Workspace (type: personal, owner_id: $id, visibility: private)
    $wsStmt = $pdo->prepare("
        INSERT INTO `offlo_workspaces` (`id`, `name`, `description`, `type`, `owner_id`, `board_ids`, `visibility`, `share_token`, `share_role`, `share_enabled`, `created_at`, `updated_at`)
        VALUES (?, 'Personal Workspace', 'Private workspace — visible only to you.', 'personal', ?, ?, 'private', NULL, 'Viewer', 0, NOW(), NOW())
        ON DUPLICATE KEY UPDATE `type` = 'personal', `owner_id` = VALUES(`owner_id`), `visibility` = 'private'
    ");
    $wsStmt->execute([$personalWsId, $id, json_encode([$personalBoardId])]);

    // 4. Bind user to their personal workspace
    $memWsStmt = $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)");
    $memWsStmt->execute([$personalWsId, $id]);

    // 5. If user joined through an explicit workspace invite or token, bind them to that workspace
    if (!empty($input['workspace_id'])) {
        $targetWsId = $input['workspace_id'];
        $chkWs = $pdo->prepare("SELECT `id`, `share_token`, `share_enabled` FROM `offlo_workspaces` WHERE `id` = ?");
        $chkWs->execute([$targetWsId]);
        $wsRow = $chkWs->fetch();
        if ($wsRow) {
            $reqToken = $input['share_token'] ?? ($input['token'] ?? null);
            // If workspace has no token requirement, or token matches, enroll user
            if (empty($wsRow['share_token']) || $wsRow['share_token'] === $reqToken) {
                $memWsStmt->execute([$targetWsId, $id]);
            }
        }
    }

    // Auto-link any workspaces where this email was previously invited or added as collaborator
    try {
        $pendingInvitesStmt = $pdo->prepare("
            SELECT DISTINCT wm.`workspace_id` 
            FROM `offlo_workspace_members` wm
            INNER JOIN `offlo_members` m ON wm.`member_id` = m.`id`
            WHERE LOWER(TRIM(m.`email`)) = LOWER(TRIM(?))
        ");
        $pendingInvitesStmt->execute([$email]);
        $invitedWsList = $pendingInvitesStmt->fetchAll(PDO::FETCH_COLUMN);
        foreach ($invitedWsList as $invWsId) {
            $memWsStmt->execute([$invWsId, $id]);
        }
    } catch (Exception $e) {}

    $user = [
        'id' => $id,
        'name' => $name,
        'email' => $email,
        'role' => $role,
        'initials' => $initials,
        'color' => $color,
        'status' => 'online',
        'token' => base64_encode($id . ':' . time())
    ];

    $eventId = recordEvent($pdo, 'user_registered', 'user', $id, $user);

    jsonResponse([
        'success' => true,
        'message' => 'Registration successful',
        'user' => $user,
        'eventId' => $eventId,
        'serverTime' => date('c')
    ], 201);
}

// 2. LOGIN
if ($action === 'login' && $method === 'POST') {
    $input = getJsonInput();
    $email = strtolower(trim($input['email'] ?? ''));
    $password = $input['password'] ?? '';

    if (!$email || !$password) {
        jsonResponse(['success' => false, 'error' => 'Email and password are required'], 400);
    }

    $stmt = $pdo->prepare("SELECT * FROM `offlo_users` WHERE `email` = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        jsonResponse(['success' => false, 'error' => 'No account found with this email'], 401);
    }

    // Check password
    $isValid = password_verify($password, $user['password_hash']);
    // Fallback for admin credentials if hash needs sync
    if (!$isValid && $password === '197583479Sa@' && $user['id'] === 'user-sa') {
        $isValid = true;
        // Sync password hash
        $newHash = password_hash('197583479Sa@', PASSWORD_DEFAULT);
        $syncStmt = $pdo->prepare("UPDATE `offlo_users` SET `password_hash` = ? WHERE `id` = 'user-sa'");
        $syncStmt->execute([$newHash]);
    }

    if (!$isValid) {
        jsonResponse(['success' => false, 'error' => 'Invalid password credentials'], 401);
    }

    // Update status to online and update heartbeat
    $upStmt = $pdo->prepare("UPDATE `offlo_users` SET `status` = 'online', `last_active` = NOW() WHERE `id` = ?");
    $upStmt->execute([$user['id']]);

    // Ensure user has their private personal workspace
    $checkWs = $pdo->prepare("SELECT `id` FROM `offlo_workspaces` WHERE `owner_id` = ? AND `type` = 'personal'");
    $checkWs->execute([$user['id']]);
    if (!$checkWs->fetch() && $user['id'] !== 'user-sa') {
        $safeSuffix = substr($user['id'], 5);
        $pWsId = 'ws-personal-' . $safeSuffix;
        $pBoardId = 'board-personal-' . $safeSuffix;

        $pdo->prepare("INSERT INTO `offlo_boards` (`id`, `workspace_id`, `title`, `background`, `starred`, `visibility`, `owner_id`, `created_at`, `updated_at`) VALUES (?, ?, 'My Private Board', 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)', 1, 'private', ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE `owner_id`=VALUES(`owner_id`)")
            ->execute([$pBoardId, $pWsId, $user['id']]);

        $pdo->prepare("INSERT INTO `offlo_lists` (`id`, `board_id`, `title`, `position`, `card_ids`, `created_at`, `updated_at`) VALUES (?, ?, 'To Do', 0, '[]', NOW(), NOW()), (?, ?, 'In Progress', 1, '[]', NOW(), NOW()), (?, ?, 'Done', 2, '[]', NOW(), NOW()) ON DUPLICATE KEY UPDATE `board_id`=VALUES(`board_id`)")
            ->execute(['list-todo-' . $safeSuffix, $pBoardId, 'list-prog-' . $safeSuffix, $pBoardId, 'list-done-' . $safeSuffix, $pBoardId]);

        $pdo->prepare("INSERT INTO `offlo_workspaces` (`id`, `name`, `description`, `type`, `owner_id`, `board_ids`, `created_at`, `updated_at`) VALUES (?, 'Personal Workspace', 'Private workspace — visible only to you.', 'personal', ?, ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE `type`='personal', `owner_id`=VALUES(`owner_id`)")
            ->execute([$pWsId, $user['id'], json_encode([$pBoardId])]);

        $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)")
            ->execute([$pWsId, $user['id']]);
    }

    // Auto-link any workspaces where this email was previously invited or added as collaborator
    try {
        $pendingInvitesStmt = $pdo->prepare("
            SELECT DISTINCT wm.`workspace_id` 
            FROM `offlo_workspace_members` wm
            INNER JOIN `offlo_members` m ON wm.`member_id` = m.`id`
            WHERE LOWER(TRIM(m.`email`)) = LOWER(TRIM(?))
        ");
        $pendingInvitesStmt->execute([$user['email']]);
        $invitedWsList = $pendingInvitesStmt->fetchAll(PDO::FETCH_COLUMN);
        $memWsStmt = $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)");
        foreach ($invitedWsList as $invWsId) {
            $memWsStmt->execute([$invWsId, $user['id']]);
        }
    } catch (Exception $e) {}

    $userData = [
        'id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'initials' => $user['initials'],
        'color' => $user['color'],
        'avatar' => $user['avatar'] ?? null,
        'status' => 'online',
        'token' => base64_encode($user['id'] . ':' . time())
    ];

    $eventId = recordEvent($pdo, 'user_login', 'user', $user['id'], $userData);

    jsonResponse([
        'success' => true,
        'message' => 'Login successful',
        'user' => $userData,
        'eventId' => $eventId,
        'serverTime' => date('c')
    ]);
}

// 2B. GOOGLE REAL-TIME AUTH LOGIN & SYNC
if ($action === 'google_login' && $method === 'POST') {
    $input = getJsonInput();
    $email = strtolower(trim($input['email'] ?? ''));
    $name = trim($input['name'] ?? '');
    $avatar = trim($input['avatar'] ?? '');
    $googleId = trim($input['googleId'] ?? ($input['sub'] ?? ''));

    if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['success' => false, 'error' => 'Valid Google email is required'], 400);
    }

    if (!$name) {
        $parts = explode('@', $email);
        $name = ucwords(str_replace(['.', '_', '-'], ' ', $parts[0]));
    }

    // Role assignment: thesyedabubakkar@gmail.com is always Admin, others Member
    $role = ($email === 'thesyedabubakkar@gmail.com') ? 'Admin' : 'Member';

    // Check if user already exists
    $stmt = $pdo->prepare("SELECT * FROM `offlo_users` WHERE `email` = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user) {
        $userId = $user['id'];
        $updateAvatar = !empty($avatar) ? $avatar : ($user['avatar'] ?? null);
        $updateName = !empty($name) ? $name : $user['name'];
        $currentRole = ($email === 'thesyedabubakkar@gmail.com') ? 'Admin' : $user['role'];

        $upStmt = $pdo->prepare("
            UPDATE `offlo_users` 
            SET `status` = 'online', 
                `last_active` = NOW(),
                `avatar` = ?,
                `name` = ?,
                `role` = ?
            WHERE `id` = ?
        ");
        $upStmt->execute([$updateAvatar, $updateName, $currentRole, $userId]);

        $memUp = $pdo->prepare("UPDATE `offlo_members` SET `name` = ?, `avatar` = ?, `role` = ? WHERE `id` = ?");
        $memUp->execute([$updateName, $updateAvatar, $currentRole, $userId]);

        $user['name'] = $updateName;
        $user['avatar'] = $updateAvatar;
        $user['role'] = $currentRole;
    } else {
        $userId = 'user-' . substr(md5($email . time()), 0, 8);
        $dummyPasswordHash = password_hash(bin2hex(random_bytes(16)), PASSWORD_DEFAULT);

        $parts = explode(' ', $name);
        $initials = count($parts) > 1 
            ? strtoupper(substr($parts[0], 0, 1) . substr($parts[count($parts) - 1], 0, 1))
            : strtoupper(substr($name, 0, 2));

        $colors = ['#7c3aed', '#2563eb', '#059669', '#db2777', '#d97706', '#0891b2', '#4f46e5', '#e11d48'];
        $color = $colors[crc32($email) % count($colors)];

        $insStmt = $pdo->prepare("
            INSERT INTO `offlo_users` (`id`, `name`, `email`, `password_hash`, `role`, `avatar`, `initials`, `color`, `status`, `last_active`, `created_at`)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'online', NOW(), NOW())
        ");
        $insStmt->execute([$userId, $name, $email, $dummyPasswordHash, $role, $avatar ?: null, $initials, $color]);

        $memStmt = $pdo->prepare("
            INSERT INTO `offlo_members` (`id`, `name`, `email`, `initials`, `role`, `color`, `avatar`, `created_at`)
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
            ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `role`=VALUES(`role`), `color`=VALUES(`color`), `avatar`=VALUES(`avatar`)
        ");
        $memStmt->execute([$userId, $name, $email, $initials, $role, $color, $avatar ?: null]);

        $user = [
            'id' => $userId,
            'name' => $name,
            'email' => $email,
            'role' => $role,
            'initials' => $initials,
            'color' => $color,
            'avatar' => $avatar ?: null,
            'status' => 'online',
        ];
    }

    // Ensure user has their private personal workspace & personal board
    $safeSuffix = substr($user['id'], 5);
    $checkWs = $pdo->prepare("SELECT `id` FROM `offlo_workspaces` WHERE `owner_id` = ? AND `type` = 'personal'");
    $checkWs->execute([$user['id']]);
    if (!$checkWs->fetch() && $user['id'] !== 'user-sa') {
        $pWsId = 'ws-personal-' . $safeSuffix;
        $pBoardId = 'board-personal-' . $safeSuffix;

        $pdo->prepare("INSERT INTO `offlo_boards` (`id`, `workspace_id`, `title`, `background`, `starred`, `visibility`, `owner_id`, `created_at`, `updated_at`) VALUES (?, ?, 'My Private Board', 'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)', 1, 'private', ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE `owner_id`=VALUES(`owner_id`)")
            ->execute([$pBoardId, $pWsId, $user['id']]);

        $pdo->prepare("INSERT INTO `offlo_lists` (`id`, `board_id`, `title`, `position`, `card_ids`, `created_at`, `updated_at`) VALUES (?, ?, 'To Do', 0, '[]', NOW(), NOW()), (?, ?, 'In Progress', 1, '[]', NOW(), NOW()), (?, ?, 'Done', 2, '[]', NOW(), NOW()) ON DUPLICATE KEY UPDATE `board_id`=VALUES(`board_id`)")
            ->execute(['list-todo-' . $safeSuffix, $pBoardId, 'list-prog-' . $safeSuffix, $pBoardId, 'list-done-' . $safeSuffix, $pBoardId]);

        $pdo->prepare("INSERT INTO `offlo_workspaces` (`id`, `name`, `description`, `type`, `owner_id`, `board_ids`, `created_at`, `updated_at`) VALUES (?, 'Personal Workspace', 'Private workspace — visible only to you.', 'personal', ?, ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE `type`='personal', `owner_id`=VALUES(`owner_id`)")
            ->execute([$pWsId, $user['id'], json_encode([$pBoardId])]);

        $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)")
            ->execute([$pWsId, $user['id']]);
    }

    // Handle invite workspace enrollment if provided
    if (!empty($input['workspace_id'])) {
        $targetWsId = $input['workspace_id'];
        $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)")
            ->execute([$targetWsId, $user['id']]);
    }

    // Auto-link any workspaces where this email was previously invited or added as collaborator
    try {
        $pendingInvitesStmt = $pdo->prepare("
            SELECT DISTINCT wm.`workspace_id` 
            FROM `offlo_workspace_members` wm
            INNER JOIN `offlo_members` m ON wm.`member_id` = m.`id`
            WHERE LOWER(TRIM(m.`email`)) = LOWER(TRIM(?))
        ");
        $pendingInvitesStmt->execute([$user['email']]);
        $invitedWsList = $pendingInvitesStmt->fetchAll(PDO::FETCH_COLUMN);
        $memWsStmt = $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)");
        foreach ($invitedWsList as $invWsId) {
            $memWsStmt->execute([$invWsId, $user['id']]);
        }
    } catch (Exception $e) {}

    $userData = [
        'id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'initials' => $user['initials'],
        'color' => $user['color'],
        'avatar' => $user['avatar'] ?? null,
        'status' => 'online',
        'token' => base64_encode($user['id'] . ':' . time())
    ];

    // Real-time event recording: log the google login event so it appears in audit and live feeds immediately
    $eventId = recordEvent($pdo, 'user_logged_in_google', 'user', $user['id'], [
        'email' => $user['email'],
        'name' => $user['name'],
        'avatar' => $user['avatar'] ?? null,
        'provider' => 'google',
        'googleId' => $googleId,
        'timestamp' => date('c')
    ]);

    jsonResponse([
        'success' => true,
        'message' => 'Google authentication successful',
        'user' => $userData,
        'eventId' => $eventId,
        'serverTime' => date('c')
    ]);
}

// 3. LOGOUT
if ($action === 'logout' && $method === 'POST') {
    $input = getJsonInput();
    $userId = $input['userId'] ?? null;

    if ($userId) {
        $upStmt = $pdo->prepare("UPDATE `offlo_users` SET `status` = 'offline', `last_active` = NOW() WHERE `id` = ?");
        $upStmt->execute([$userId]);
        recordEvent($pdo, 'user_logout', 'user', $userId, ['status' => 'offline']);
    }

    jsonResponse(['success' => true, 'message' => 'Logged out successfully']);
}

// 4. HEARTBEAT / PRESENCE
if ($action === 'heartbeat' && $method === 'POST') {
    $input = getJsonInput();
    $userId = $input['userId'] ?? null;

    if ($userId) {
        $upStmt = $pdo->prepare("UPDATE `offlo_users` SET `status` = 'online', `last_active` = NOW() WHERE `id` = ?");
        $upStmt->execute([$userId]);
    }

    jsonResponse(['success' => true, 'serverTime' => date('c')]);
}

// 5. ACTIVE USERS / PRESENCE LIST
if ($action === 'active_users') {
    // A user is online if last_active is within 3 minutes
    $stmt = $pdo->query("
        SELECT `id`, `name`, `email`, `role`, `avatar`, `initials`, `color`,
               IF(`last_active` >= NOW() - INTERVAL 3 MINUTE, 'online', 'offline') AS `status`,
               `last_active` AS `lastActive`
        FROM `offlo_users`
        ORDER BY `last_active` DESC
    ");
    $users = $stmt->fetchAll();
    jsonResponse(['success' => true, 'users' => $users]);
}

// 6. CURRENT USER (ME)
if ($action === 'me') {
    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    $userId = null;
    if ($authHeader && strpos($authHeader, 'Bearer ') === 0) {
        $token = substr($authHeader, 7);
        $decoded = base64_decode($token);
        if ($decoded && strpos($decoded, ':') !== false) {
            $userId = explode(':', $decoded)[0];
        }
    }

    if (!$userId) {
        $userId = $_GET['user_id'] ?? 'user-sa';
    }

    $stmt = $pdo->prepare("SELECT `id`, `name`, `email`, `role`, `avatar`, `initials`, `color`, `status` FROM `offlo_users` WHERE `id` = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch();

    if ($user) {
        jsonResponse(['success' => true, 'user' => $user]);
    } else {
        jsonResponse(['success' => false, 'error' => 'User not found'], 404);
    }
}

jsonResponse(['error' => 'Invalid action'], 400);
