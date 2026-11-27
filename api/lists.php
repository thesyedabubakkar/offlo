<?php
/**
 * Offlo Lists Endpoint
 * CRUD and reordering operations for board lists
 * Strict Timezone: GMT+5:30
 */
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $boardId = $_GET['board_id'] ?? null;
    if ($boardId) {
        $stmt = $pdo->prepare("SELECT `id`, `board_id` AS `boardId`, `title`, `position`, `card_ids` FROM `offlo_lists` WHERE `board_id` = ? ORDER BY `position` ASC");
        $stmt->execute([$boardId]);
    } else {
        $stmt = $pdo->query("SELECT `id`, `board_id` AS `boardId`, `title`, `position`, `card_ids` FROM `offlo_lists` ORDER BY `position` ASC");
    }

    $lists = array_map(function($lst) {
        return [
            'id' => $lst['id'],
            'boardId' => $lst['boardId'],
            'title' => $lst['title'],
            'position' => (int)$lst['position'],
            'cardIds' => json_decode($lst['card_ids'] ?? '[]', true) ?: []
        ];
    }, $stmt->fetchAll());

    jsonResponse(['success' => true, 'lists' => $lists]);
}

if ($method === 'POST' || $method === 'PUT') {
    $input = getJsonInput();

    // Batch update multiple lists (e.g., when cards move across lists or lists reorder/delete)
    if (isset($input['lists']) && is_array($input['lists'])) {
        $boardId = $input['boardId'] ?? ($input['lists'][0]['boardId'] ?? null);

        // If a boardId is provided, delete any list from DB that is no longer in this board's lists!
        if ($boardId) {
            $newListIds = array_filter(array_column($input['lists'], 'id'));
            if (!empty($newListIds)) {
                $inClause = implode(',', array_fill(0, count($newListIds), '?'));
                // Find lists to be deleted
                $findDelStmt = $pdo->prepare("SELECT `id` FROM `offlo_lists` WHERE `board_id` = ? AND `id` NOT IN ($inClause)");
                $findDelStmt->execute(array_merge([$boardId], $newListIds));
                $deletedListIds = $findDelStmt->fetchAll(PDO::FETCH_COLUMN);

                if (!empty($deletedListIds)) {
                    $delInClause = implode(',', array_fill(0, count($deletedListIds), '?'));
                    // Delete removed lists
                    $delListStmt = $pdo->prepare("DELETE FROM `offlo_lists` WHERE `id` IN ($delInClause)");
                    $delListStmt->execute($deletedListIds);
                    // Also delete cards inside removed lists
                    $delCardsStmt = $pdo->prepare("DELETE FROM `offlo_cards` WHERE `list_id` IN ($delInClause)");
                    $delCardsStmt->execute($deletedListIds);
                }
            }
        }

        $stmt = $pdo->prepare("
            INSERT INTO `offlo_lists` (`id`, `board_id`, `title`, `position`, `card_ids`, `created_at`, `updated_at`)
            VALUES (?, ?, ?, ?, ?, NOW(), NOW())
            ON DUPLICATE KEY UPDATE
                `title` = VALUES(`title`),
                `position` = VALUES(`position`),
                `card_ids` = VALUES(`card_ids`),
                `updated_at` = NOW()
        ");

        $pos = 0;
        foreach ($input['lists'] as $lst) {
            $stmt->execute([
                $lst['id'],
                $lst['boardId'] ?? $boardId ?? '',
                $lst['title'],
                $lst['position'] ?? $pos++,
                json_encode($lst['cardIds'] ?? [])
            ]);
        }

        $eventId = recordEvent($pdo, 'lists_batch_updated', 'board', $boardId ?: 'all', $input);

        jsonResponse(['success' => true, 'eventId' => $eventId, 'lists' => $input['lists']]);
    }

    // Single list create / update
    if (empty($input['id']) || empty($input['title'])) {
        jsonResponse(['error' => 'List id and title are required'], 400);
    }

    $stmt = $pdo->prepare("
        INSERT INTO `offlo_lists` (`id`, `board_id`, `title`, `position`, `card_ids`, `created_at`, `updated_at`)
        VALUES (?, ?, ?, ?, ?, NOW(), NOW())
        ON DUPLICATE KEY UPDATE
            `title` = VALUES(`title`),
            `position` = VALUES(`position`),
            `card_ids` = VALUES(`card_ids`),
            `updated_at` = NOW()
    ");

    $stmt->execute([
        $input['id'],
        $input['boardId'] ?? '',
        $input['title'],
        $input['position'] ?? 0,
        json_encode($input['cardIds'] ?? [])
    ]);

    $eventId = recordEvent($pdo, 'list_updated', 'list', $input['id'], $input);

    jsonResponse(['success' => true, 'eventId' => $eventId, 'list' => $input]);
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    if (!$id) {
        jsonResponse(['error' => 'List id is required for deletion'], 400);
    }

    // Delete list
    $del = $pdo->prepare("DELETE FROM `offlo_lists` WHERE `id` = ?");
    $del->execute([$id]);

    // Also delete any cards belonging to this list
    $delCards = $pdo->prepare("DELETE FROM `offlo_cards` WHERE `list_id` = ?");
    $delCards->execute([$id]);

    $eventId = recordEvent($pdo, 'list_deleted', 'list', $id);

    jsonResponse(['success' => true, 'eventId' => $eventId, 'id' => $id]);
}
