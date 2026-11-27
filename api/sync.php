<?php
/**
 * Offlo Real-time Sync Endpoint
 * Returns delta updates since lastEventId or performs batch sync
 * Strict Timezone: GMT+5:30
 */
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $sinceId = isset($_GET['since_id']) ? (int)$_GET['since_id'] : 0;

    $stmt = $pdo->prepare("
        SELECT `id`, `event_type` AS `eventType`, `entity_type` AS `entityType`, `entity_id` AS `entityId`, `payload`, `created_at` AS `createdAt`
        FROM `offlo_events`
        WHERE `id` > ?
        ORDER BY `id` ASC
        LIMIT 100
    ");
    $stmt->execute([$sinceId]);
    $rawEvents = $stmt->fetchAll();

    $events = array_map(function($ev) {
        return [
            'id' => (int)$ev['id'],
            'eventType' => $ev['eventType'],
            'entityType' => $ev['entityType'],
            'entityId' => $ev['entityId'],
            'payload' => json_decode($ev['payload'] ?? 'null', true),
            'createdAt' => $ev['createdAt']
        ];
    }, $rawEvents);

    $maxIdStmt = $pdo->query("SELECT COALESCE(MAX(`id`), 0) FROM `offlo_events`");
    $latestEventId = (int)$maxIdStmt->fetchColumn();

    jsonResponse([
        'success' => true,
        'hasUpdates' => count($events) > 0,
        'latestEventId' => $latestEventId,
        'serverTime' => date('c'),
        'timezone' => 'GMT+5:30',
        'events' => $events
    ]);
}

if ($method === 'POST') {
    // Full sync reconciliation
    $input = getJsonInput();
    $lastEventId = isset($input['lastEventId']) ? (int)$input['lastEventId'] : 0;

    // Check if there are remote events newer than client
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM `offlo_events` WHERE `id` > ?");
    $stmt->execute([$lastEventId]);
    $hasNewer = (int)$stmt->fetchColumn() > 0;

    jsonResponse([
        'success' => true,
        'hasNewerEvents' => $hasNewer,
        'serverTime' => date('c')
    ]);
}
