<?php
/**
 * Offlo Automated Corporate Client Hunter API
 * Handles lead discovery, website auditing, pain point detection, and Kanban conversion
 */
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? '';

// Real-time Domain & Digital Health Auditor
if ($method === 'POST' && $action === 'audit') {
    $input = getJsonInput();
    $url = trim($input['url'] ?? '');

    if (empty($url)) {
        jsonResponse(['success' => false, 'error' => 'URL is required for audit'], 400);
    }

    if (!preg_match('#^https?://#i', $url)) {
        $url = 'https://' . $url;
    }

    $parsed = parse_url($url);
    $host = $parsed['host'] ?? $url;

    $startTime = microtime(true);
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS => 5,
        CURLOPT_TIMEOUT => 8,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0,
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $totalTime = curl_getinfo($ch, CURLINFO_TOTAL_TIME);
    $curlError = curl_error($ch);
    curl_close($ch);

    $painPoints = [];
    $recommendedServices = [];
    $score = 85; // Base starting score

    if (!$response || $httpCode === 0) {
        $score = 25;
        $painPoints[] = "Website is down, unresponsive, or blocking secure connections ($curlError)";
        $recommendedServices[] = "Full Cloud Architecture Rebuild & Modern Hosting Migration";
    } else {
        // Latency check
        if ($totalTime > 2.5) {
            $score -= 20;
            $painPoints[] = "Severe response latency (" . round($totalTime, 2) . "s) impacting Google rankings and customer bounce rate";
            $recommendedServices[] = "Next.js / Vite Edge Performance Optimization & CDN Caching";
        } elseif ($totalTime > 1.2) {
            $score -= 10;
            $painPoints[] = "Moderate page load delay (" . round($totalTime, 2) . "s)";
            $recommendedServices[] = "Asset Compression & Database Query Caching";
        }

        // Mobile responsiveness meta tag check
        if (stripos($response, 'name="viewport"') === false && stripos($response, "name='viewport'") === false) {
            $score -= 25;
            $painPoints[] = "Missing mobile viewport meta configuration (Poor mobile experience on smartphones)";
            $recommendedServices[] = "Modern Responsive Mobile-First Redesign (Tailwind CSS)";
        }

        // SSL Check
        if (stripos($url, 'https://') !== 0) {
            $score -= 20;
            $painPoints[] = "Insecure connection (Missing SSL / HTTPS security certificate)";
            $recommendedServices[] = "Enterprise SSL & Security Hardening";
        }

        // SEO and Metadata checks
        if (stripos($response, '<title>') === false) {
            $score -= 15;
            $painPoints[] = "Missing HTML title tags (Failing Google Organic Search & OpenGraph preview)";
            $recommendedServices[] = "SEO Engine Overhaul & Structured Schema Markup";
        }

        // Booking / Lead capture check
        if (stripos($response, '<form') === false && stripos($response, 'type="submit"') === false) {
            $score -= 15;
            $painPoints[] = "No interactive lead capture or consultation booking form found";
            $recommendedServices[] = "High-Conversion Lead Intake Pipeline & CRM Auto-Sync";
        }
    }

    $score = max(10, min(95, $score));

    // Extract Title for convenience
    $extractedTitle = '';
    if (preg_match('/<title[^>]*>(.*?)<\/title>/ims', $response, $matches)) {
        $extractedTitle = trim(strip_tags($matches[1]));
    }

    jsonResponse([
        'success' => true,
        'url' => $url,
        'domain' => $host,
        'httpCode' => $httpCode,
        'responseTime' => round($totalTime, 2) . 's',
        'pageTitle' => $extractedTitle,
        'auditScore' => $score,
        'painPoints' => $painPoints,
        'recommendedServices' => $recommendedServices,
    ]);
}

// Regenerate Bespoke Demo Prototype for a Lead
if ($method === 'POST' && $action === 'regenerate_demo') {
    $input = getJsonInput();
    $leadId = $input['leadId'] ?? ($input['id'] ?? ($_GET['id'] ?? ''));
    $forceArchetype = $input['archetype'] ?? ($_GET['archetype'] ?? null);

    $stmt = $pdo->prepare("SELECT * FROM `offlo_leads` WHERE `id` = ?");
    $stmt->execute([$leadId]);
    $lead = $stmt->fetch();
    if (!$lead) {
        jsonResponse(['success' => false, 'error' => 'Lead not found'], 404);
    }

    require_once __DIR__ . '/demo_archetypes.php';
    $detectedArchetype = $forceArchetype ?: CorporateDemoGenerator::classify($lead);
    $demoHtml = CorporateDemoGenerator::generate($lead, $detectedArchetype);
    $industryName = !empty($lead['industry']) ? $lead['industry'] : (ucfirst($detectedArchetype) . ' Enterprise');

    // Update or insert into offlo_demos
    $stmtDemo = $pdo->prepare("SELECT `id`, `preview_token` FROM `offlo_demos` WHERE `lead_id` = ? LIMIT 1");
    $stmtDemo->execute([$leadId]);
    $existingDemo = $stmtDemo->fetch();

    if ($existingDemo) {
        $demoToken = $existingDemo['preview_token'];
        $updDemo = $pdo->prepare("UPDATE `offlo_demos` SET `html_content` = ?, `client_name` = ?, `industry` = ?, `updated_at` = NOW() WHERE `id` = ?");
        $updDemo->execute([$demoHtml, $lead['company_name'], $industryName, $existingDemo['id']]);
    } else {
        $demoToken = 'tko_' . bin2hex(random_bytes(10));
        $demoId = 'demo-' . bin2hex(random_bytes(6));
        $insDemo = $pdo->prepare("INSERT INTO `offlo_demos` (`id`, `lead_id`, `client_name`, `industry`, `title`, `theme_config`, `html_content`, `preview_token`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $insDemo->execute([$demoId, $leadId, $lead['company_name'], $industryName, $lead['company_name'] . ' Digital Architecture', json_encode(['theme' => 'dark']), $demoHtml, $demoToken]);
    }

    jsonResponse([
        'success' => true,
        'message' => "Demo prototype successfully regenerated as [" . strtoupper($detectedArchetype) . "] for {$lead['company_name']}!",
        'archetype' => $detectedArchetype,
        'previewToken' => $demoToken,
        'demoUrl' => "/demo.php?token={$demoToken}"
    ]);
}

// Convert Lead to Offlo Kanban Card
if ($method === 'POST' && $action === 'convert_to_card') {
    $input = getJsonInput();
    $leadId = $input['leadId'] ?? ($input['id'] ?? ($_GET['id'] ?? ''));
    $boardId = $input['boardId'] ?? 'board-techorbit';
    $listId = $input['listId'] ?? 'list-1';
    $workspaceId = $input['workspaceId'] ?? 'ws-techorbit';

    $stmt = $pdo->prepare("SELECT * FROM `offlo_leads` WHERE `id` = ?");
    $stmt->execute([$leadId]);
    $lead = $stmt->fetch();

    if (!$lead) {
        jsonResponse(['success' => false, 'error' => 'Lead not found'], 404);
    }

    // Require Autopilot Engine for workspace & board creation
    require_once __DIR__ . '/cron_pilot.php';
    $engine = new OffloAutopilotEngine($pdo);

    // Fetch or generate demo token, and ALWAYS update/ensure fresh bespoke HTML
    $stmtDemo = $pdo->prepare("SELECT `id`, `preview_token` FROM `offlo_demos` WHERE `lead_id` = ? LIMIT 1");
    $stmtDemo->execute([$leadId]);
    $existingDemo = $stmtDemo->fetch();

    $demoHtml = CorporateDemoGenerator::generate($lead);
    $detectedArchetype = CorporateDemoGenerator::classify($lead);
    $industryName = !empty($lead['industry']) ? $lead['industry'] : (ucfirst($detectedArchetype) . ' Enterprise');

    if ($existingDemo) {
        $demoToken = $existingDemo['preview_token'];
        $updDemo = $pdo->prepare("UPDATE `offlo_demos` SET `html_content` = ?, `client_name` = ?, `industry` = ?, `updated_at` = NOW() WHERE `id` = ?");
        $updDemo->execute([$demoHtml, $lead['company_name'], $industryName, $existingDemo['id']]);
    } else {
        $demoToken = 'tko_' . bin2hex(random_bytes(10));
        $demoId = 'demo-' . bin2hex(random_bytes(6));
        $insDemo = $pdo->prepare("INSERT INTO `offlo_demos` (`id`, `lead_id`, `client_name`, `industry`, `title`, `theme_config`, `html_content`, `preview_token`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $insDemo->execute([$demoId, $leadId, $lead['company_name'], $industryName, $lead['company_name'] . ' Digital Architecture', json_encode(['theme' => 'dark']), $demoHtml, $demoToken]);
    }

    // Provision dedicated client workspace, board, 5 workflow lists & 4 actionable cards!
    $wsProvision = $engine->ensureClientWorkspaceAndBoard($lead, $demoToken);

    $cardIdToReturn = $wsProvision['cardId'];

    // If an explicit listId was provided in input, also insert a card there for user convenience
    if (!empty($listId)) {
        $cardId = 'card-lead-' . bin2hex(random_bytes(4));
        $cardTitle = $lead['company_name'] . ' — Corporate Client Engagement';
        $oppTypeText = ($lead['opportunity_type'] ?? '') === 'no_website' ? 'Urgent: No Website (Needs Web Platform)' : 'High-Ticket: Needs Custom SaaS / ERP';
        $whatsappText = !empty($lead['whatsapp_number']) 
            ? $lead['whatsapp_number'] . " (https://wa.me/" . preg_replace('/[^0-9]/', '', $lead['whatsapp_number']) . ")"
            : 'N/A';
        $directEmailText = $lead['direct_email'] ?: ($lead['decision_maker_email'] ?: 'Pending Email');

        $description = "Automated Corporate Client Intake\n\n" .
            "• Target Company: " . $lead['company_name'] . "\n" .
            "• Opportunity: " . $oppTypeText . "\n" .
            "• Website: " . ($lead['website_url'] ?: 'None (Needs Modern Web Platform)') . "\n" .
            "• Industry: " . ($lead['industry'] ?: 'Corporate Enterprise') . "\n" .
            "• Decision Maker: " . ($lead['decision_maker_name'] ?: 'Executive') . " (" . ($lead['decision_maker_role'] ?: 'Leadership') . ")\n" .
            "• Personal / Direct Email: " . $directEmailText . "\n" .
            "• Direct WhatsApp: " . $whatsappText . "\n" .
            "• Dedicated Client Workspace: " . $wsProvision['workspaceId'] . "\n" .
            "• Initial Digital Health Score: " . $lead['audit_score'] . "/100\n\n" .
            "Key Pain Points Identified:\n" .
            implode("\n", array_map(fn($p) => "- " . $p, json_decode($lead['pain_points'] ?: '[]', true))) . "\n\n" .
            "Recommended Solutions:\n" .
            implode("\n", array_map(fn($s) => "✓ " . $s, json_decode($lead['recommended_services'] ?: '[]', true))) . "\n\n" .
            "Notes: " . ($lead['notes'] ?: 'Ready for direct outreach via WhatsApp or Email.');

        $checklists = [
            [
                'id' => 'chk-' . bin2hex(random_bytes(4)),
                'title' => 'Client Acquisition Milestones',
                'items' => [
                    ['id' => 'item-1', 'text' => 'Direct WhatsApp Initial Briefing Dispatch', 'completed' => false],
                    ['id' => 'item-2', 'text' => 'Review Concept Prototype & Feature Scope', 'completed' => false],
                    ['id' => 'item-3', 'text' => 'Compile IEEE 830 SRS & SOW Quotation', 'completed' => false],
                    ['id' => 'item-4', 'text' => 'Conduct Technical Demo Briefing Call', 'completed' => false],
                    ['id' => 'item-5', 'text' => 'Finalize Retainer / Project Initiation Agreement', 'completed' => false],
                ]
            ]
        ];

        // Insert Card into offlo_cards
        $cardStmt = $pdo->prepare("INSERT INTO `offlo_cards` 
            (`id`, `list_id`, `title`, `description`, `label_ids`, `member_ids`, `checklists`, `comments`, `position`) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)");
        $cardStmt->execute([
            $cardId,
            $listId,
            $cardTitle,
            $description,
            json_encode(['lbl-orange', 'lbl-green']),
            json_encode(['user-sa']),
            json_encode($checklists),
            json_encode([])
        ]);

        // Update List card_ids
        $listStmt = $pdo->prepare("SELECT card_ids FROM `offlo_lists` WHERE `id` = ?");
        $listStmt->execute([$listId]);
        $existingCards = json_decode($listStmt->fetchColumn() ?: '[]', true);
        array_unshift($existingCards, $cardId);
        $updateListStmt = $pdo->prepare("UPDATE `offlo_lists` SET `card_ids` = ? WHERE `id` = ?");
        $updateListStmt->execute([json_encode($existingCards), $listId]);

        $cardIdToReturn = $cardId;
    }

    // Link card to lead
    $updateLeadStmt = $pdo->prepare("UPDATE `offlo_leads` SET `card_id` = ?, `workspace_id` = ?, `status` = 'pitched' WHERE `id` = ?");
    $updateLeadStmt->execute([$cardIdToReturn, $wsProvision['workspaceId'], $leadId]);

    jsonResponse([
        'success' => true,
        'message' => "Client workspace, board, lists & 4 actionable cards successfully provisioned for {$lead['company_name']}!",
        'workspaceId' => $wsProvision['workspaceId'],
        'boardId' => $wsProvision['boardId'],
        'cardId' => $cardIdToReturn,
        'listId' => $listId ?: $wsProvision['lists'][2],
        'cardTitle' => $lead['company_name'] . ' — Platform Delivery'
    ]);
}

// GET Leads
if ($method === 'GET') {
    $workspaceId = $_GET['workspaceId'] ?? '';
    if (!empty($workspaceId)) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_leads` WHERE `workspace_id` = ? ORDER BY `created_at` DESC");
        $stmt->execute([$workspaceId]);
    } else {
        $stmt = $pdo->query("SELECT * FROM `offlo_leads` ORDER BY `created_at` DESC LIMIT 150");
    }

    $leads = $stmt->fetchAll();
    foreach ($leads as &$l) {
        $l['painPoints'] = json_decode($l['pain_points'] ?? '[]', true);
        $l['recommendedServices'] = json_decode($l['recommended_services'] ?? '[]', true);
        $l['whatsappNumber'] = $l['whatsapp_number'] ?? '';
        $l['opportunityType'] = $l['opportunity_type'] ?? (empty($l['website_url']) ? 'no_website' : 'needs_saas');
        $l['directEmail'] = $l['direct_email'] ?? $l['decision_maker_email'] ?? '';
    }
    jsonResponse(['success' => true, 'leads' => $leads]);
}

// POST: Save or Update Lead
if ($method === 'POST') {
    $input = getJsonInput();
    $id = $input['id'] ?? ('lead-' . bin2hex(random_bytes(8)));
    $workspaceId = $input['workspaceId'] ?? 'ws-techorbit';
    $companyName = trim($input['companyName'] ?? '');
    $websiteUrl = trim($input['websiteUrl'] ?? '');
    $industry = trim($input['industry'] ?? 'Corporate Enterprise');
    $opportunityType = trim($input['opportunityType'] ?? (empty($websiteUrl) ? 'no_website' : 'needs_saas'));
    $decisionMakerName = trim($input['decisionMakerName'] ?? '');
    $decisionMakerEmail = trim($input['decisionMakerEmail'] ?? '');
    $directEmail = trim($input['directEmail'] ?? $decisionMakerEmail);
    $whatsappNumber = trim($input['whatsappNumber'] ?? '');
    $decisionMakerRole = trim($input['decisionMakerRole'] ?? '');
    $auditScore = (int)($input['auditScore'] ?? (empty($websiteUrl) ? 28 : 70));
    $painPoints = json_encode($input['painPoints'] ?? []);
    $recommendedServices = json_encode($input['recommendedServices'] ?? []);
    $status = $input['status'] ?? 'discovered';
    $notes = $input['notes'] ?? '';

    if (empty($companyName)) {
        jsonResponse(['success' => false, 'error' => 'Company name is required'], 400);
    }

    $stmt = $pdo->prepare("INSERT INTO `offlo_leads` 
        (`id`, `workspace_id`, `company_name`, `website_url`, `industry`, `opportunity_type`, `decision_maker_name`, `decision_maker_email`, `direct_email`, `whatsapp_number`, `decision_maker_role`, `audit_score`, `pain_points`, `recommended_services`, `status`, `notes`) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
          `company_name` = VALUES(`company_name`),
          `website_url` = VALUES(`website_url`),
          `industry` = VALUES(`industry`),
          `opportunity_type` = VALUES(`opportunity_type`),
          `decision_maker_name` = VALUES(`decision_maker_name`),
          `decision_maker_email` = VALUES(`decision_maker_email`),
          `direct_email` = VALUES(`direct_email`),
          `whatsapp_number` = VALUES(`whatsapp_number`),
          `decision_maker_role` = VALUES(`decision_maker_role`),
          `audit_score` = VALUES(`audit_score`),
          `pain_points` = VALUES(`pain_points`),
          `recommended_services` = VALUES(`recommended_services`),
          `status` = VALUES(`status`),
          `notes` = VALUES(`notes`),
          `updated_at` = NOW()");

    $stmt->execute([
        $id,
        $workspaceId,
        $companyName,
        $websiteUrl,
        $industry,
        $opportunityType,
        $decisionMakerName,
        $decisionMakerEmail,
        $directEmail,
        $whatsappNumber,
        $decisionMakerRole,
        $auditScore,
        $painPoints,
        $recommendedServices,
        $status,
        $notes
    ]);

    jsonResponse([
        'success' => true,
        'message' => 'Lead saved successfully',
        'id' => $id,
        'lead' => [
            'id' => $id,
            'workspaceId' => $workspaceId,
            'companyName' => $companyName,
            'websiteUrl' => $websiteUrl,
            'industry' => $industry,
            'opportunityType' => $opportunityType,
            'decisionMakerName' => $decisionMakerName,
            'decisionMakerEmail' => $decisionMakerEmail,
            'directEmail' => $directEmail,
            'whatsappNumber' => $whatsappNumber,
            'decisionMakerRole' => $decisionMakerRole,
            'auditScore' => $auditScore,
            'painPoints' => $input['painPoints'] ?? [],
            'recommendedServices' => $input['recommendedServices'] ?? [],
            'status' => $status,
            'notes' => $notes,
            'createdAt' => date('c')
        ]
    ]);
}

// DELETE: Remove Lead
if ($method === 'DELETE') {
    $id = $_GET['id'] ?? '';
    if (empty($id)) {
        jsonResponse(['success' => false, 'error' => 'Missing lead ID'], 400);
    }
    $stmt = $pdo->prepare("DELETE FROM `offlo_leads` WHERE `id` = ?");
    $stmt->execute([$id]);
    jsonResponse(['success' => true, 'message' => 'Lead deleted']);
}

jsonResponse(['error' => 'Method not supported'], 405);
