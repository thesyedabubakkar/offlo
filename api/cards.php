<?php
/**
 * Offlo Cards Endpoint
 * CRUD operations for cards + dedicated engineering board items + checklists + comments
 * Real-time event recording with GMT+5:30
 */
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $id = $_GET['id'] ?? null;
    $listId = $_GET['list_id'] ?? null;

    if ($id) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_cards` WHERE `id` = ?");
        $stmt->execute([$id]);
        $card = $stmt->fetch();
        if (!$card) {
            jsonResponse(['error' => 'Card not found'], 404);
        }
        $formatted = formatCardRow($card);
        jsonResponse(['success' => true, 'card' => $formatted]);
    } else {
        $query = "SELECT * FROM `offlo_cards`";
        $params = [];
        if ($listId) {
            $query .= " WHERE `list_id` = ?";
            $params[] = $listId;
        }
        $stmt = $pdo->prepare($query);
        $stmt->execute($params);
        $cards = array_map('formatCardRow', $stmt->fetchAll());
        jsonResponse(['success' => true, 'cards' => $cards]);
    }
}

if ($method === 'POST' || $method === 'PUT') {
    $input = getJsonInput();
    if (empty($input['id']) || empty($input['title'])) {
        jsonResponse(['error' => 'Card id and title are required'], 400);
    }

    $id = $input['id'];
    $listId = $input['listId'] ?? '';
    $title = $input['title'];
    $description = $input['description'] ?? '';
    $labelIds = json_encode($input['labelIds'] ?? []);
    $memberIds = json_encode($input['memberIds'] ?? []);
    $dueDate = $input['dueDate'] ?? null;
    $dueComplete = !empty($input['dueComplete']) ? 1 : 0;
    $coverColor = $input['coverColor'] ?? null;
    $checklists = json_encode($input['checklists'] ?? []);
    $comments = json_encode($input['comments'] ?? []);
    $dedicatedBoard = isset($input['dedicatedBoard']) ? json_encode($input['dedicatedBoard']) : null;
    $position = isset($input['position']) ? (int)$input['position'] : 0;

    $stmt = $pdo->prepare("
        INSERT INTO `offlo_cards` 
            (`id`, `list_id`, `title`, `description`, `label_ids`, `member_ids`, `due_date`, `due_complete`, `cover_color`, `checklists`, `comments`, `dedicated_board`, `position`, `created_at`, `updated_at`)
        VALUES 
            (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        ON DUPLICATE KEY UPDATE
            `list_id` = VALUES(`list_id`),
            `title` = VALUES(`title`),
            `description` = VALUES(`description`),
            `label_ids` = VALUES(`label_ids`),
            `member_ids` = VALUES(`member_ids`),
            `due_date` = VALUES(`due_date`),
            `due_complete` = VALUES(`due_complete`),
            `cover_color` = VALUES(`cover_color`),
            `checklists` = VALUES(`checklists`),
            `comments` = VALUES(`comments`),
            `dedicated_board` = VALUES(`dedicated_board`),
            `position` = VALUES(`position`),
            `updated_at` = NOW()
    ");

    $stmt->execute([
        $id, $listId, $title, $description, $labelIds, $memberIds,
        $dueDate, $dueComplete, $coverColor, $checklists, $comments,
        $dedicatedBoard, $position
    ]);

    // Ensure list contains this card id
    if ($listId) {
        $lstStmt = $pdo->prepare("SELECT `card_ids` FROM `offlo_lists` WHERE `id` = ?");
        $lstStmt->execute([$listId]);
        $rawCardIds = $lstStmt->fetchColumn();
        if ($rawCardIds !== false) {
            $cardIds = json_decode($rawCardIds, true) ?: [];
            if (!in_array($id, $cardIds)) {
                $cardIds[] = $id;
                $upLst = $pdo->prepare("UPDATE `offlo_lists` SET `card_ids` = ? WHERE `id` = ?");
                $upLst->execute([json_encode($cardIds), $listId]);
            }
        }
    }

    $eventId = recordEvent($pdo, 'card_updated', 'card', $id, $input);

    jsonResponse([
        'success' => true,
        'eventId' => $eventId,
        'serverTime' => date('c'),
        'card' => $input
    ]);
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    if (!$id) {
        jsonResponse(['error' => 'Card id is required for deletion'], 400);
    }

    // Find card list
    $stmt = $pdo->prepare("SELECT `list_id` FROM `offlo_cards` WHERE `id` = ?");
    $stmt->execute([$id]);
    $listId = $stmt->fetchColumn();

    // Delete card from offlo_cards
    $del = $pdo->prepare("DELETE FROM `offlo_cards` WHERE `id` = ?");
    $del->execute([$id]);

    // Remove from all lists' card_ids in MySQL
    $allLists = $pdo->query("SELECT `id`, `card_ids` FROM `offlo_lists`")->fetchAll();
    foreach ($allLists as $lst) {
        $cardIds = json_decode($lst['card_ids'] ?? '[]', true) ?: [];
        if (in_array($id, $cardIds)) {
            $cardIds = array_values(array_filter($cardIds, fn($cId) => $cId !== $id));
            $upLst = $pdo->prepare("UPDATE `offlo_lists` SET `card_ids` = ? WHERE `id` = ?");
            $upLst->execute([json_encode($cardIds), $lst['id']]);
        }
    }

    $eventId = recordEvent($pdo, 'card_deleted', 'card', $id, ['listId' => $listId]);

    jsonResponse(['success' => true, 'eventId' => $eventId, 'id' => $id, 'listId' => $listId]);
}

function formatCardRow(array $c): array {
    $item = [
        'id' => $c['id'],
        'listId' => $c['list_id'],
        'title' => $c['title'],
        'description' => $c['description'] ?? '',
        'labelIds' => json_decode($c['label_ids'] ?? '[]', true) ?: [],
        'memberIds' => json_decode($c['member_ids'] ?? '[]', true) ?: [],
        'dueDate' => $c['due_date'] ?? null,
        'dueComplete' => (bool)$c['due_complete'],
        'coverColor' => $c['cover_color'] ?? null,
        'checklists' => json_decode($c['checklists'] ?? '[]', true) ?: [],
        'comments' => json_decode($c['comments'] ?? '[]', true) ?: [],
        'createdAt' => $c['created_at'],
        'updatedAt' => $c['updated_at']
    ];
    if (!empty($c['dedicated_board'])) {
        $item['dedicatedBoard'] = json_decode($c['dedicated_board'], true);
    }
    return $item;
}
