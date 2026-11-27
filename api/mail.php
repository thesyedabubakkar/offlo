<?php
/**
 * Offlo Dedicated Mail API Endpoint
 * Handles SMTP delivery and live diagnostics
 */
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/mailer.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $to = $_GET['to'] ?? 'thesyedabubakkar@gmail.com';
    $test = isset($_GET['test']);

    if ($test) {
        $testSubject = "[Offlo Test] SMTP Server Verification (" . date('H:i:s') . ")";
        $testHtml = "
        <div style=\"font-family: Arial, sans-serif; padding: 20px; background: #f8fafc;\">
          <div style=\"max-width: 540px; margin: 0 auto; background: white; border-radius: 10px; border: 1px solid #e2e8f0; padding: 24px;\">
            <h2 style=\"color: #0052cc; margin-top: 0;\">Offlo SMTP Verified!</h2>
            <p style=\"color: #334155; font-size: 15px;\">This is a live test email dispatched via <strong>" . SMTP_FROM_EMAIL . "</strong>.</p>
            <p style=\"color: #64748b; font-size: 13px;\">Server: smtp.offlo.techorbitpvt.com:465 (SSL)<br/>Timestamp: " . date('r') . "</p>
          </div>
        </div>";

        $res = OffloMailer::send($to, $testSubject, $testHtml, 'Syed Abubakkar');
        jsonResponse($res);
    }

    jsonResponse([
        'status' => 'ready',
        'active' => true
    ]);
}

if ($method === 'POST') {
    $input = getJsonInput();
    $to = $input['to'] ?? '';
    $subject = $input['subject'] ?? 'Offlo Notification';
    $html = $input['html'] ?? '';
    $toName = $input['toName'] ?? '';

    if (!$to || !$html) {
        jsonResponse(['success' => false, 'error' => "Missing required fields: 'to' and 'html'"], 400);
    }

    $res = OffloMailer::send($to, $subject, $html, $toName);
    jsonResponse($res);
}