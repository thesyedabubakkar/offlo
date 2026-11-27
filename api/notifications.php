<?php
/**
 * Offlo Notifications & Automation Settings Endpoint
 * Strict Timezone: GMT+5:30
 */
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $userEmail = $_GET['email'] ?? ($_GET['userEmail'] ?? null);
    $notifications = [];

    if (!empty($userEmail)) {
        $notifStmt = $pdo->prepare("SELECT `id`, `to_email` AS `toEmail`, `to_name` AS `toName`, `subject`, `trigger_type` AS `triggerType`, `board_title` AS `boardTitle`, `card_title` AS `cardTitle`, `preview_snippet` AS `previewSnippet`, `html_content` AS `htmlContent`, `sent_at` AS `sentAt`, `is_read` AS `read` FROM `offlo_notifications` WHERE LOWER(`to_email`) = LOWER(?) ORDER BY `sent_at` DESC LIMIT 100");
        $notifStmt->execute([$userEmail]);
        $notifications = array_map(function($n) {
            $n['read'] = (bool)$n['read'];
            return $n;
        }, $notifStmt->fetchAll());
    }

    $setStmt = $pdo->query("SELECT `enabled`, `notify_on_assign` AS `notifyOnAssign`, `notify_on_move` AS `notifyOnMove`, `notify_on_due_date` AS `notifyOnDueDate`, `notify_on_comment` AS `notifyOnComment`, `notify_on_complete` AS `notifyOnComplete`, `default_email` AS `defaultEmail` FROM `offlo_settings` WHERE `id` = 'default'");
    $settings = $setStmt->fetch() ?: [];

    jsonResponse([
        'success' => true,
        'notifications' => $notifications,
        'settings' => $settings
    ]);
}

if ($method === 'POST' || $method === 'PUT') {
    $input = getJsonInput();

    // Action: Mark single notification as read
    if (isset($input['action']) && $input['action'] === 'mark_read' && !empty($input['id'])) {
        $stmt = $pdo->prepare("UPDATE `offlo_notifications` SET `is_read` = 1 WHERE `id` = ?");
        $stmt->execute([$input['id']]);
        jsonResponse(['success' => true, 'markedRead' => $input['id']]);
    }

    // Action: Mark all notifications as read
    if (isset($input['action']) && $input['action'] === 'mark_all_read') {
        if (!empty($input['userEmail'])) {
            $stmt = $pdo->prepare("UPDATE `offlo_notifications` SET `is_read` = 1 WHERE LOWER(`to_email`) = LOWER(?)");
            $stmt->execute([$input['userEmail']]);
        } else {
            $pdo->exec("UPDATE `offlo_notifications` SET `is_read` = 1");
        }
        jsonResponse(['success' => true, 'markedAllRead' => true]);
    }

    // Action: Clear notifications
    if (isset($input['action']) && $input['action'] === 'clear_all') {
        if (!empty($input['userEmail'])) {
            $stmt = $pdo->prepare("DELETE FROM `offlo_notifications` WHERE LOWER(`to_email`) = LOWER(?)");
            $stmt->execute([$input['userEmail']]);
        } else {
            $pdo->exec("DELETE FROM `offlo_notifications`");
        }
        jsonResponse(['success' => true, 'cleared' => true]);
    }

    // Update settings
    if (isset($input['settings'])) {
        $s = $input['settings'];
        $stmt = $pdo->prepare("
            INSERT INTO `offlo_settings` (`id`, `enabled`, `notify_on_assign`, `notify_on_move`, `notify_on_due_date`, `notify_on_comment`, `notify_on_complete`, `default_email`, `updated_at`)
            VALUES ('default', ?, ?, ?, ?, ?, ?, ?, NOW())
            ON DUPLICATE KEY UPDATE
                `enabled` = VALUES(`enabled`),
                `notify_on_assign` = VALUES(`notify_on_assign`),
                `notify_on_move` = VALUES(`notify_on_move`),
                `notify_on_due_date` = VALUES(`notify_on_due_date`),
                `notify_on_comment` = VALUES(`notify_on_comment`),
                `notify_on_complete` = VALUES(`notify_on_complete`),
                `default_email` = VALUES(`default_email`),
                `updated_at` = NOW()
        ");
        $stmt->execute([
            !empty($s['enabled']) ? 1 : 0,
            !empty($s['notifyOnAssign']) ? 1 : 0,
            !empty($s['notifyOnMove']) ? 1 : 0,
            !empty($s['notifyOnDueDate']) ? 1 : 0,
            !empty($s['notifyOnComment']) ? 1 : 0,
            !empty($s['notifyOnComplete']) ? 1 : 0,
            $s['defaultEmail'] ?? ''
        ]);

        $eventId = recordEvent($pdo, 'settings_updated', 'settings', 'default', $s);
        jsonResponse(['success' => true, 'eventId' => $eventId, 'settings' => $s]);
    }

    // Insert new notification
    if (!empty($input['id']) && !empty($input['toEmail'])) {
        $stmt = $pdo->prepare("
            INSERT INTO `offlo_notifications` (`id`, `to_email`, `to_name`, `subject`, `trigger_type`, `board_title`, `card_title`, `preview_snippet`, `html_content`, `sent_at`, `is_read`)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE `is_read` = VALUES(`is_read`)
        ");
        $stmt->execute([
            $input['id'],
            $input['toEmail'],
            $input['toName'] ?? 'User',
            $input['subject'] ?? 'Offlo Update',
            $input['triggerType'] ?? 'general',
            $input['boardTitle'] ?? '',
            $input['cardTitle'] ?? null,
            $input['previewSnippet'] ?? '',
            $input['htmlContent'] ?? '',
            formatSqlDateTime($input['sentAt'] ?? null),
            !empty($input['read']) ? 1 : 0
        ]);

        $eventId = recordEvent($pdo, 'notification_created', 'notification', $input['id'], $input);

        // Dispatch real email via authenticated SMTP
        $smtpResult = null;
        if (!empty($input['htmlContent']) && filter_var($input['toEmail'], FILTER_VALIDATE_EMAIL)) {
            require_once __DIR__ . '/mailer.php';
            $smtpResult = OffloMailer::send(
                $input['toEmail'],
                $input['subject'] ?? 'Offlo Workspace Notification',
                $input['htmlContent'],
                $input['toName'] ?? '',
                SMTP_FROM_NAME
            );
        }

        jsonResponse([
            'success' => true,
            'eventId' => $eventId,
            'smtp' => $smtpResult,
            'notification' => $input
        ]);
    }

    jsonResponse(['error' => 'Invalid notification payload'], 400);
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    $email = $_GET['userEmail'] ?? null;
    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM `offlo_notifications` WHERE `id` = ?");
        $stmt->execute([$id]);
    } elseif ($email) {
        $stmt = $pdo->prepare("DELETE FROM `offlo_notifications` WHERE LOWER(`to_email`) = LOWER(?)");
        $stmt->execute([$email]);
    } else {
        $pdo->exec("DELETE FROM `offlo_notifications`");
    }
    jsonResponse(['success' => true, 'deleted' => true]);
}
