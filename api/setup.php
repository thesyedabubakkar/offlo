<?php
/**
 * Setup and Diagnostics Endpoint
 * Timezone: GMT+5:30
 */
require_once __DIR__ . '/db.php';

try {
    $pdo = getDbConnection();

    // Verify Timezone in MySQL
    $tzStmt = $pdo->query("SELECT @@session.time_zone AS session_tz, NOW() AS mysql_now");
    $tzData = $tzStmt->fetch();

    $tablesStmt = $pdo->query("SHOW TABLES LIKE 'offlo_%'");
    $tables = $tablesStmt->fetchAll(PDO::FETCH_COLUMN);

    $counts = [];
    foreach ($tables as $tbl) {
        $cnt = $pdo->query("SELECT COUNT(*) FROM `{$tbl}`")->fetchColumn();
        $counts[$tbl] = (int)$cnt;
    }

    $response = [
        'status' => 'success',
        'message' => 'Offlo database is ready and connected',
        'timezone' => [
            'php_timezone' => date_default_timezone_get(),
            'php_time' => date('Y-m-d H:i:s T'),
            'mysql_timezone' => $tzData['session_tz'] ?? '+05:30',
            'mysql_now' => $tzData['mysql_now'] ?? date('Y-m-d H:i:s'),
        ],
        'tables' => $tables,
        'row_counts' => $counts,
    ];

    if (php_sapi_name() === 'cli') {
        echo json_encode($response, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . PHP_EOL;
    } else {
        jsonResponse($response);
    }
} catch (Exception $e) {
    $err = [
        'status' => 'error',
        'error' => $e->getMessage()
    ];
    if (php_sapi_name() === 'cli') {
        echo json_encode($err, JSON_PRETTY_PRINT) . PHP_EOL;
    } else {
        jsonResponse($err, 500);
    }
}
