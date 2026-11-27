<?php
/**
 * Offlo Real-time Server-Sent Events (SSE) Stream
 * Pushes live database changes to frontend instantly
 * Strict Timezone: GMT+5:30
 */
require_once __DIR__ . '/db.php';

// Turn off output buffering and compression
if (function_exists('apache_setenv')) {
    apache_setenv('no-gzip', '1');
}
ini_set('output_buffering', 'off');
ini_set('zlib.output_compression', false);

while (ob_get_level()) {
    ob_end_flush();
}

header('Content-Type: text/event-stream');
header('Cache-Control: no-cache, no-transform');
header('Connection: keep-alive');
header('X-Accel-Buffering: no');
header('Access-Control-Allow-Origin: *');

$pdo = getDbConnection();

// Read last event ID from header or query param
$lastId = isset($_SERVER['HTTP_LAST_EVENT_ID']) 
    ? (int)$_SERVER['HTTP_LAST_EVENT_ID'] 
    : (isset($_GET['last_id']) ? (int)$_GET['last_id'] : 0);

// If no last ID provided, default to latest event ID
if ($lastId <= 0) {
    $maxStmt = $pdo->query("SELECT COALESCE(MAX(`id`), 0) FROM `offlo_events`");
    $lastId = (int)$maxStmt->fetchColumn();
}

// Send initial connected event
echo ": connected at " . date('c') . "\n\n";
echo "event: ready\n";
echo "data: " . json_encode(['connected' => true, 'timezone' => 'GMT+5:30', 'lastId' => $lastId, 'time' => date('c')]) . "\n\n";
flush();

$startTime = time();
$maxExecutionTime = 25; // Keep under standard proxy timeout

while (time() - $startTime < $maxExecutionTime) {
    if (connection_aborted()) {
        break;
    }

    $stmt = $pdo->prepare("
        SELECT `id`, `event_type` AS `eventType`, `entity_type` AS `entityType`, `entity_id` AS `entityId`, `payload`, `created_at` AS `createdAt`
        FROM `offlo_events`
        WHERE `id` > ?
        ORDER BY `id` ASC
        LIMIT 20
    ");
    $stmt->execute([$lastId]);
    $events = $stmt->fetchAll();

    if (!empty($events)) {
        foreach ($events as $ev) {
            $lastId = (int)$ev['id'];
            $payload = [
                'id' => $lastId,
                'eventType' => $ev['eventType'],
                'entityType' => $ev['entityType'],
                'entityId' => $ev['entityId'],
                'payload' => json_decode($ev['payload'] ?? 'null', true),
                'createdAt' => $ev['createdAt']
            ];

            echo "id: {$lastId}\n";
            echo "event: change\n";
            echo "data: " . json_encode($payload, JSON_UNESCAPED_UNICODE) . "\n\n";
            flush();
        }
    } else {
        // Send keepalive comment every 5 seconds
        echo ": keepalive " . date('c') . "\n\n";
        flush();
    }

    sleep(1);
}

// Clean close for client auto-reconnect
echo "event: timeout\n";
echo "data: " . json_encode(['reconnect' => true, 'lastId' => $lastId]) . "\n\n";
flush();
