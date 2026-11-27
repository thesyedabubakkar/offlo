<?php
/**
 * Offlo API Configuration
 * Supports Localhost (WAMP) and Production Shared Hosting (serverbyt.in)
 * Strict Timezone: GMT+5:30 (Asia/Kolkata)
 */

// Strict Timezone GMT+5:30
date_default_timezone_set('Asia/Kolkata');

// CORS Headers for Local Development and Shared Hosting
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Cache-Control");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Host detection: Auto-detect Localhost vs Production (offlo.techorbitpvt.com / StackCP Shared Hosting)
$http_host = strtolower($_SERVER['HTTP_HOST'] ?? ($_SERVER['SERVER_NAME'] ?? 'localhost'));
$server_addr = $_SERVER['SERVER_ADDR'] ?? '';

// Check if running on production domain (offlo.techorbitpvt.com, techorbitpvt.com, serverbyt.in, stackcp.net)
$is_production = (
    strpos($http_host, 'offlo.techorbitpvt.com') !== false ||
    strpos($http_host, 'techorbitpvt.com') !== false ||
    strpos($http_host, 'serverbyt.in') !== false ||
    strpos($http_host, 'stackcp.net') !== false
);

$is_localhost = !$is_production && (
    strpos($http_host, 'localhost') !== false ||
    strpos($http_host, '127.0.0.1') !== false ||
    strpos($http_host, '192.168.') !== false ||
    strpos($http_host, '10.') === 0 ||
    $http_host === '::1' ||
    $server_addr === '127.0.0.1' ||
    $server_addr === '::1' ||
    (php_sapi_name() === 'cli' && getenv('OFFLO_ENV') !== 'production')
);

// Manual override via environment variable if set
if (getenv('OFFLO_ENV') === 'production') {
    $is_localhost = false;
} elseif (getenv('OFFLO_ENV') === 'localhost' || getenv('OFFLO_ENV') === 'local') {
    $is_localhost = true;
}

// Database Credentials
if ($is_localhost) {
    // Local WAMP / Dev server configuration
    $db_host = getenv('DB_HOST') ?: '127.0.0.1';
    $db_user = getenv('DB_USER') ?: 'root';
    $db_pass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : '197583479Sa@';
    $db_name = getenv('DB_NAME') ?: 'offlo';
    $environment_name = 'localhost';
} else {
    // Production (offlo.techorbitpvt.com on StackCP Shared Hosting)
    $db_host = getenv('DB_HOST') ?: 'shareddb-r.hosting.stackcp.net';
    $db_user = getenv('DB_USER') ?: 'offload-3132338d0b';
    $db_pass = getenv('DB_PASS') ?: '197583479Sa@';
    $db_name = getenv('DB_NAME') ?: 'offload-3132338d0b';
    $environment_name = 'production';
}

define('IS_LOCALHOST', $is_localhost);
define('ENVIRONMENT_NAME', $environment_name);
define('DB_HOST', $db_host);
define('DB_USER', $db_user);
define('DB_PASS', $db_pass);
define('DB_NAME', $db_name);
define('TIMEZONE_OFFSET', '+05:30');

// SMTP Mailer Configuration (Active on Localhost and Production)
define('SMTP_HOST', getenv('SMTP_HOST') ?: 'smtp.offlo.techorbitpvt.com');
define('SMTP_PORT', (int)(getenv('SMTP_PORT') ?: 465));
define('SMTP_SECURE', getenv('SMTP_SECURE') ?: 'ssl');
define('SMTP_USER', getenv('SMTP_USER') ?: 'team@offlo.techorbitpvt.com');
define('SMTP_PASS', getenv('SMTP_PASS') ?: '197583479Sa@');
define('SMTP_FROM_EMAIL', getenv('SMTP_FROM_EMAIL') ?: 'team@offlo.techorbitpvt.com');
define('SMTP_FROM_NAME', getenv('SMTP_FROM_NAME') ?: 'Offlo Team');

// Sovereign 0% Fee UPI Gateway Configuration (YouPI-PG / Open-Source Engine)
define('MERCHANT_UPI_VPA', getenv('MERCHANT_UPI_VPA') ?: '6360603020-1@naviaxis');
define('MERCHANT_NAME', getenv('MERCHANT_NAME') ?: 'Offlo Software');
define('WEBHOOK_SECRET', getenv('WEBHOOK_SECRET') ?: 'offlo_sec_9938a17f');

// Razorpay Payment Gateway Configuration
define('RAZORPAY_KEY_ID', getenv('RAZORPAY_KEY_ID') ?: 'rzp_test_placeholder');
define('RAZORPAY_KEY_SECRET', getenv('RAZORPAY_KEY_SECRET') ?: '');

/**
 * Helper to return JSON responses
 */
function jsonResponse($data, int $statusCode = 200): void {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Read and decode incoming JSON payload
 */
function getJsonInput(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}
