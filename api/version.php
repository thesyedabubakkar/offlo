<?php
/**
 * Offlo App Version Endpoint
 * Returns the latest published app version and release highlights.
 */
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Cache-Control: no-cache, no-store, must-revalidate');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$versionFile = __DIR__ . '/version.json';
if (file_exists($versionFile)) {
    echo file_get_contents($versionFile);
    exit;
}

$rootConfig = __DIR__ . '/../version.config.json';
if (file_exists($rootConfig)) {
    $cfg = json_decode(file_get_contents($rootConfig), true);
    if (is_array($cfg)) {
        $cfg['success'] = true;
        $cfg['latestVersionCode'] = $cfg['versionCode'] ?? 22;
        $cfg['latestVersionName'] = $cfg['versionName'] ?? '1.0';
        echo json_encode($cfg, JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
        exit;
    }
}

echo json_encode([
    'success' => true,
    'latestVersionCode' => 22,
    'latestVersionName' => '1.0',
    'minSupportedVersionCode' => 1,
    'releaseDate' => date('Y-m-d'),
    'title' => 'Offlo Update 1.0! 🚀',
    'description' => 'A new version of Offlo is ready with 100% offline support and performance improvements.',
    'releaseHighlights' => [
        'Google Play In-App Updates: Update directly inside Offlo without leaving the app',
        '100% Offline Mode: Open and manage boards, lists, and cards with zero connectivity',
        'Private notifications strictly isolated to your account',
        'Native Android system share sheet for boards and workspaces',
        'Zero-glitch card editing with smooth milestone animations'
    ],
    'playStoreUrl' => 'https://play.google.com/store/apps/details?id=com.techorbit.offlo',
    'forceUpdate' => false
], JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
