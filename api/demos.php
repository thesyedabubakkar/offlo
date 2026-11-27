<?php
/**
 * Offlo Autonomous Demo Websites API
 * Manages interactive client demos, view tracking, and tokenized client preview links
 */
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/demo_archetypes.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $token = $_GET['token'] ?? '';
    $id = $_GET['id'] ?? '';
    $cardId = $_GET['cardId'] ?? '';
    $leadId = $_GET['leadId'] ?? '';

    // Public / Client preview access by Token
    if (!empty($token)) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_demos` WHERE `preview_token` = ?");
        $stmt->execute([$token]);
        $demo = $stmt->fetch();
        if (!$demo) {
            jsonResponse(['success' => false, 'error' => 'Demo not found or link has expired'], 404);
        }

        // Auto-upgrade legacy demo HTML to modern interactive archetype
        $isLegacy = (
            strpos($demo['html_content'], 'calcFreight') === false &&
            strpos($demo['html_content'], 'selectDoctor') === false &&
            strpos($demo['html_content'], 'selectVehicle') === false &&
            strpos($demo['html_content'], 'calcBoQ') === false &&
            strpos($demo['html_content'], 'runApiSim') === false &&
            strpos($demo['html_content'], 'addToCart') === false
        );
        if ($isLegacy || isset($_GET['refresh'])) {
            $lead = null;
            if (!empty($demo['lead_id'])) {
                $lStmt = $pdo->prepare("SELECT * FROM `offlo_leads` WHERE `id` = ?");
                $lStmt->execute([$demo['lead_id']]);
                $lead = $lStmt->fetch();
            }
            if (!$lead) {
                $lead = ['company_name' => $demo['client_name'], 'industry' => $demo['industry'], 'website_url' => ''];
            }
            $archetype = CorporateDemoGenerator::classify($lead);
            $freshHtml = CorporateDemoGenerator::generate($lead, $archetype);
            $ind = !empty($lead['industry']) ? $lead['industry'] : (ucfirst($archetype) . ' Enterprise');
            $upd = $pdo->prepare("UPDATE `offlo_demos` SET `html_content` = ?, `industry` = ?, `updated_at` = NOW() WHERE `id` = ?");
            $upd->execute([$freshHtml, $ind, $demo['id']]);
            $demo['html_content'] = $freshHtml;
            $demo['industry'] = $ind;
        }

        // Increment view count and record timestamp
        $updateStmt = $pdo->prepare("UPDATE `offlo_demos` SET `views_count` = `views_count` + 1, `last_viewed_at` = NOW() WHERE `id` = ?");
        $updateStmt->execute([$demo['id']]);

        // If this is the client's first or notable view, log an in-app notification to Offlo
        try {
            $notifId = 'notif-' . bin2hex(random_bytes(6));
            $clientName = htmlspecialchars($demo['client_name']);
            $stmtNotif = $pdo->prepare("INSERT INTO `offlo_notifications` 
                (`id`, `to_email`, `to_name`, `subject`, `trigger_type`, `board_title`, `card_title`, `preview_snippet`, `html_content`, `sent_at`, `is_read`) 
                VALUES (?, ?, ?, ?, 'due_date_set', 'Corporate Demos', ?, ?, ?, NOW(), 0)");
            $stmtNotif->execute([
                $notifId,
                'thesyedabubakkar@gmail.com',
                'Syed Abubakkar',
                "Client {$clientName} just opened their Interactive Demo!",
                $demo['title'],
                "Your prospect {$clientName} is actively viewing their custom demo website.",
                "<p>Client <strong>{$clientName}</strong> viewed their demo: <em>{$demo['title']}</em>.</p><p>Total Views: " . ($demo['views_count'] + 1) . "</p>"
            ]);
        } catch (Exception $e) {
            // Ignore notif logging failure
        }

        $demo['theme_config'] = json_decode($demo['theme_config'] ?? '{}', true);
        jsonResponse(['success' => true, 'demo' => $demo]);
    }

    if (!empty($id)) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_demos` WHERE `id` = ?");
        $stmt->execute([$id]);
        $demo = $stmt->fetch();
        if (!$demo) {
            jsonResponse(['success' => false, 'error' => 'Demo not found'], 404);
        }
        $demo['theme_config'] = json_decode($demo['theme_config'] ?? '{}', true);
        jsonResponse(['success' => true, 'demo' => $demo]);
    }

    if (!empty($cardId)) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_demos` WHERE `card_id` = ? ORDER BY `created_at` DESC");
        $stmt->execute([$cardId]);
        $demos = $stmt->fetchAll();
        foreach ($demos as &$d) {
            $d['theme_config'] = json_decode($d['theme_config'] ?? '{}', true);
        }
        jsonResponse(['success' => true, 'demos' => $demos]);
    }

    if (!empty($leadId)) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_demos` WHERE `lead_id` = ? ORDER BY `created_at` DESC");
        $stmt->execute([$leadId]);
        $demos = $stmt->fetchAll();
        foreach ($demos as &$d) {
            $d['theme_config'] = json_decode($d['theme_config'] ?? '{}', true);
        }
        jsonResponse(['success' => true, 'demos' => $demos]);
    }

    // Default: fetch all recent demos
    $stmt = $pdo->query("SELECT id, lead_id, card_id, client_name, industry, title, theme_config, preview_token, views_count, last_viewed_at, created_at FROM `offlo_demos` ORDER BY `created_at` DESC LIMIT 100");
    $demos = $stmt->fetchAll();
    foreach ($demos as &$d) {
        $d['theme_config'] = json_decode($d['theme_config'] ?? '{}', true);
    }
    jsonResponse(['success' => true, 'demos' => $demos]);
}

if ($method === 'POST') {
    $input = getJsonInput();
    $id = $input['id'] ?? ('demo-' . bin2hex(random_bytes(8)));
    $leadId = $input['leadId'] ?? null;
    $cardId = $input['cardId'] ?? null;
    $clientName = trim($input['clientName'] ?? 'Valued Client');
    $industry = trim($input['industry'] ?? 'Technology');
    $title = trim($input['title'] ?? ($clientName . ' - Interactive Demo'));
    $themeConfig = json_encode($input['themeConfig'] ?? []);
    $htmlContent = $input['htmlContent'] ?? '';
    $previewToken = $input['previewToken'] ?? ('dmo_' . bin2hex(random_bytes(10)));

    $stmt = $pdo->prepare("INSERT INTO `offlo_demos` 
        (`id`, `lead_id`, `card_id`, `client_name`, `industry`, `title`, `theme_config`, `html_content`, `preview_token`) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
          `client_name` = VALUES(`client_name`),
          `industry` = VALUES(`industry`),
          `title` = VALUES(`title`),
          `theme_config` = VALUES(`theme_config`),
          `html_content` = VALUES(`html_content`),
          `updated_at` = NOW()");

    $stmt->execute([
        $id,
        $leadId,
        $cardId,
        $clientName,
        $industry,
        $title,
        $themeConfig,
        $htmlContent,
        $previewToken
    ]);

    jsonResponse([
        'success' => true,
        'message' => 'Demo website saved successfully',
        'id' => $id,
        'previewToken' => $previewToken,
        'demo' => [
            'id' => $id,
            'leadId' => $leadId,
            'cardId' => $cardId,
            'clientName' => $clientName,
            'industry' => $industry,
            'title' => $title,
            'themeConfig' => $input['themeConfig'] ?? [],
            'htmlContent' => $htmlContent,
            'previewToken' => $previewToken,
            'viewsCount' => 0,
            'createdAt' => date('c'),
        ]
    ]);
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? '';
    if (empty($id)) {
        jsonResponse(['success' => false, 'error' => 'Missing demo ID'], 400);
    }
    $stmt = $pdo->prepare("DELETE FROM `offlo_demos` WHERE `id` = ?");
    $stmt->execute([$id]);
    jsonResponse(['success' => true, 'message' => 'Demo deleted']);
}

jsonResponse(['error' => 'Method not supported'], 405);
