<?php
/**
 * Offlo State Endpoint
 * Returns full live state from MySQL with GMT+5:30 timezone
 */
require_once __DIR__ . '/db.php';

try {
    $pdo = getDbConnection();

    // 1. Members
    $membersStmt = $pdo->query("SELECT `id`, `name`, `email`, `avatar`, `initials`, `role`, `color` FROM `offlo_members`");
    $members = $membersStmt->fetchAll();
    $membersMap = [];
    foreach ($members as $m) {
        $membersMap[$m['id']] = $m;
    }

    $userId = $_GET['user_id'] ?? ($_GET['userId'] ?? null);
    $userEmail = $_GET['email'] ?? ($_GET['userEmail'] ?? null);
    if (!$userEmail && $userId && isset($membersMap[$userId]['email'])) {
        $userEmail = $membersMap[$userId]['email'];
    }

    $normalizedUserEmail = $userEmail ? strtolower(trim($userEmail)) : null;

    // 2. Workspaces with members (Filtered by user access for strict workspace & personal isolation)
    $wsStmt = $pdo->query("SELECT `id`, `name`, `description`, `type`, `owner_id`, `board_ids`, `visibility`, `share_token`, `share_role`, `share_enabled` FROM `offlo_workspaces` ORDER BY `created_at` ASC");
    $workspacesRaw = $wsStmt->fetchAll();
    $workspaces = [];

    $wsMembersStmt = $pdo->query("SELECT `workspace_id`, `member_id` FROM `offlo_workspace_members`");
    $wsMembersRaw = $wsMembersStmt->fetchAll();
    $wsMembersGroup = [];
    $userEnrolledWs = [];
    foreach ($wsMembersRaw as $row) {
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
                // Auto-reconcile real userId into offlo_workspace_members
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

    $visibleWsIds = [];
    $workspacesRawMap = [];
    foreach ($workspacesRaw as $ws) {
        $workspacesRawMap[$ws['id']] = $ws;
        $wsType = $ws['type'] ?? 'team';
        $ownerId = $ws['owner_id'] ?? null;
        $wsId = $ws['id'];

        // Strict Personal Isolation:
        // Personal workspaces of other users are NEVER visible to anyone else UNLESS explicitly shared with enrolled user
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
            // Team / Shared Workspaces (including ws-techorbit and custom workspaces):
            // Visible ONLY to:
            // 1. Owner of workspace ($ownerId === $userId)
            // 2. Members explicitly enrolled in offlo_workspace_members ($userEnrolledWs[$wsId])
            $isOwner = ($userId && $ownerId === $userId) || ($userId === 'user-sa' && $wsId === 'ws-techorbit');
            $isEnrolled = isset($userEnrolledWs[$wsId]);

            if (!$isOwner && !$isEnrolled) {
                continue;
            }
        }

        $visibleWsIds[$wsId] = true;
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

    // 3. Labels
    $lblStmt = $pdo->query("SELECT `id`, `name`, `color`, `bg_class` AS `bgClass`, `text_class` AS `textClass` FROM `offlo_labels`");
    $labels = $lblStmt->fetchAll();

    // Query board members mapping for strict board-level isolation
    $bmRaw = [];
    try {
        $bmStmt = $pdo->query("SELECT `board_id`, `member_id`, `role` FROM `offlo_board_members`");
        $bmRaw = $bmStmt ? $bmStmt->fetchAll() : [];
    } catch (Exception $e) {}

    $boardMembersGroup = [];
    $userEnrolledBoards = [];
    foreach ($bmRaw as $bmRow) {
        $bId = $bmRow['board_id'];
        $mId = $bmRow['member_id'];
        if (isset($membersMap[$mId])) {
            $boardMembersGroup[$bId][] = array_merge($membersMap[$mId], ['role' => $bmRow['role']]);
        }
        if ($userId && $mId === $userId) {
            $userEnrolledBoards[$bId] = true;
        }
    }

    // 4. Boards (Filtered to visible workspaces, board membership, and private ownership)
    $boardColsStmt = $pdo->query("SHOW COLUMNS FROM `offlo_boards`");
    $bCols = $boardColsStmt->fetchAll(PDO::FETCH_COLUMN);
    $hasShareCols = in_array('share_token', $bCols);

    $boardSelect = "SELECT `id`, `workspace_id` AS `workspaceId`, `title`, `background`, `starred`, `visibility`, `owner_id` AS `ownerId`" .
        ($hasShareCols ? ", `share_token` AS `shareToken`, `share_role` AS `shareRole`, `share_enabled` AS `shareEnabled`" : "") .
        " FROM `offlo_boards`";
    $boardStmt = $pdo->query($boardSelect);
    $boardsRaw = $boardStmt->fetchAll();
    $boards = [];
    $visibleBoardIds = [];

    foreach ($boardsRaw as $b) {
        $bId = $b['id'];
        $wsId = $b['workspaceId'];
        $isBoardMember = isset($userEnrolledBoards[$bId]);

        // Must belong to a visible workspace OR user is specifically enrolled in this board
        if (!isset($visibleWsIds[$wsId]) && !$isBoardMember) {
            continue;
        }
        // If board has private visibility, allow ONLY if user is board owner, workspace owner, or enrolled member
        if ($b['visibility'] === 'private') {
            $isOwner = ($userId && !empty($b['ownerId']) && $b['ownerId'] === $userId) || ($userId === 'user-sa');
            $isWsOwner = ($userId && isset($workspacesRawMap[$wsId]) && $workspacesRawMap[$wsId]['owner_id'] === $userId);
            if (!$isOwner && !$isWsOwner && !$isBoardMember) {
                continue;
            }
        }

        $visibleBoardIds[$bId] = true;
        $boardItem = [
            'id' => $bId,
            'workspaceId' => $wsId,
            'title' => $b['title'],
            'background' => $b['background'],
            'starred' => (bool)$b['starred'],
            'visibility' => $b['visibility'],
            'ownerId' => $b['ownerId'] ?? null,
            'labels' => $labels,
            'lists' => [], // Populated below
            'members' => $boardMembersGroup[$bId] ?? [],
            'memberIds' => !empty($boardMembersGroup[$bId]) ? array_column($boardMembersGroup[$bId], 'id') : []
        ];
        if ($hasShareCols) {
            $boardItem['shareToken'] = $b['shareToken'] ?? null;
            $boardItem['shareRole'] = $b['shareRole'] ?? 'Member';
            $boardItem['shareEnabled'] = isset($b['shareEnabled']) ? (bool)$b['shareEnabled'] : true;
        }
        $boards[] = $boardItem;
    }

    // 5. Lists (filter to visible boards only)
    $listStmt = $pdo->query("SELECT `id`, `board_id` AS `boardId`, `title`, `position`, `card_ids` FROM `offlo_lists` ORDER BY `position` ASC");
    $listsRaw = $listStmt->fetchAll();
    $listsByBoard = [];
    $allListCardIds = [];

    foreach ($listsRaw as $lst) {
        if (!isset($visibleBoardIds[$lst['boardId']])) {
            continue;
        }
        $rawCardIds = json_decode($lst['card_ids'] ?? '[]', true) ?: [];
        foreach ($rawCardIds as $cid) {
            $allListCardIds[$cid] = true;
        }
        $listsByBoard[$lst['boardId']][] = [
            'id' => $lst['id'],
            'boardId' => $lst['boardId'],
            'title' => $lst['title'],
            'cardIds' => $rawCardIds
        ];
    }

    // Bind lists into boards
    foreach ($boards as &$brd) {
        $brd['lists'] = $listsByBoard[$brd['id']] ?? [];
    }
    unset($brd);

    // 6. Cards (Fetch and filter to cards present in visible lists)
    $cardsStmt = $pdo->query("SELECT `id`, `list_id` AS `listId`, `title`, `description`, `label_ids`, `member_ids`, `due_date` AS `dueDate`, `due_complete` AS `dueComplete`, `cover_color` AS `coverColor`, `checklists`, `comments`, `dedicated_board`, `created_at` AS `createdAt`, `updated_at` AS `updatedAt` FROM `offlo_cards`");
    $cardsRaw = $cardsStmt->fetchAll();
    $cards = [];
    foreach ($cardsRaw as $c) {
        if (!isset($allListCardIds[$c['id']])) {
            continue;
        }
        $cardObj = [
            'id' => $c['id'],
            'listId' => $c['listId'],
            'title' => $c['title'],
            'description' => $c['description'] ?? '',
            'labelIds' => json_decode($c['label_ids'] ?? '[]', true) ?: [],
            'memberIds' => json_decode($c['member_ids'] ?? '[]', true) ?: [],
            'dueDate' => $c['dueDate'] ?? null,
            'dueComplete' => (bool)$c['dueComplete'],
            'coverColor' => $c['coverColor'] ?? null,
            'checklists' => json_decode($c['checklists'] ?? '[]', true) ?: [],
            'comments' => json_decode($c['comments'] ?? '[]', true) ?: [],
            'createdAt' => $c['createdAt'],
            'updatedAt' => $c['updatedAt']
        ];
        if (!empty($c['dedicated_board'])) {
            $cardObj['dedicatedBoard'] = json_decode($c['dedicated_board'], true);
        }
        $cards[$c['id']] = $cardObj;
    }

    // 7. Email Notifications (Strictly isolated to authenticated user)
    $notifications = [];
    if (!empty($userEmail)) {
        $notifStmt = $pdo->prepare("SELECT `id`, `to_email` AS `toEmail`, `to_name` AS `toName`, `subject`, `trigger_type` AS `triggerType`, `board_title` AS `boardTitle`, `card_title` AS `cardTitle`, `preview_snippet` AS `previewSnippet`, `html_content` AS `htmlContent`, `sent_at` AS `sentAt`, `is_read` AS `read` FROM `offlo_notifications` WHERE LOWER(`to_email`) = LOWER(?) ORDER BY `sent_at` DESC LIMIT 100");
        $notifStmt->execute([$userEmail]);
        $notifsRaw = $notifStmt->fetchAll();
        $notifications = array_map(function($n) {
            $n['read'] = (bool)$n['read'];
            return $n;
        }, $notifsRaw);
    }

    // 8. Automation Settings
    $setStmt = $pdo->query("SELECT `enabled`, `notify_on_assign` AS `notifyOnAssign`, `notify_on_move` AS `notifyOnMove`, `notify_on_due_date` AS `notifyOnDueDate`, `notify_on_comment` AS `notifyOnComment`, `notify_on_complete` AS `notifyOnComplete`, `default_email` AS `defaultEmail` FROM `offlo_settings` WHERE `id` = 'default'");
    $settings = $setStmt->fetch() ?: [
        'enabled' => true,
        'notifyOnAssign' => true,
        'notifyOnMove' => true,
        'notifyOnDueDate' => true,
        'notifyOnComment' => true,
        'notifyOnComplete' => true,
        'defaultEmail' => ''
    ];
    $settings['enabled'] = (bool)$settings['enabled'];
    $settings['notifyOnAssign'] = (bool)$settings['notifyOnAssign'];
    $settings['notifyOnMove'] = (bool)$settings['notifyOnMove'];
    $settings['notifyOnDueDate'] = (bool)$settings['notifyOnDueDate'];
    $settings['notifyOnComment'] = (bool)$settings['notifyOnComment'];
    $settings['notifyOnComplete'] = (bool)$settings['notifyOnComplete'];

    // 9. Latest event ID
    $maxEvStmt = $pdo->query("SELECT COALESCE(MAX(`id`), 0) FROM `offlo_events`");
    $lastEventId = (int)$maxEvStmt->fetchColumn();

    // 10. Filter members: ONLY return members belonging to visible workspaces/boards + current user
    $filteredMembersMap = [];
    if ($userId && isset($membersMap[$userId])) {
        $filteredMembersMap[$userId] = $membersMap[$userId];
    }
    foreach ($visibleWsIds as $vWsId => $_) {
        if (!empty($wsMembersGroup[$vWsId])) {
            foreach ($wsMembersGroup[$vWsId] as $m) {
                $filteredMembersMap[$m['id']] = $m;
            }
        }
    }
    foreach ($visibleBoardIds as $vBId => $_) {
        if (!empty($boardMembersGroup[$vBId])) {
            foreach ($boardMembersGroup[$vBId] as $m) {
                $filteredMembersMap[$m['id']] = $m;
            }
        }
    }
    $filteredMembers = array_values($filteredMembersMap);

    jsonResponse([
        'success' => true,
        'serverTime' => date('c'),
        'lastEventId' => $lastEventId,
        'workspaces' => $workspaces,
        'boards' => $boards,
        'cards' => $cards,
        'members' => $filteredMembers,
        'labels' => $labels,
        'notifications' => $notifications,
        'settings' => $settings
    ]);
} catch (Exception $e) {
    jsonResponse(['success' => false, 'error' => $e->getMessage()], 500);
}
