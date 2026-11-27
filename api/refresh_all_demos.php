<?php
/**
 * Offlo Batch Demo Upgrade & Refresh Engine
 * Upgrades all existing corporate demos in offlo_demos to their distinct industry-tailored archetypes
 */
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/demo_archetypes.php';

$pdo = getDbConnection();

try {
    // 1. Fetch all existing demos
    $stmt = $pdo->query("SELECT d.id, d.lead_id, d.client_name, d.industry, d.preview_token, l.opportunity_type, l.website_url, l.whatsapp_number, l.direct_email, l.decision_maker_email, l.audit_score, l.pain_points, l.recommended_services FROM `offlo_demos` d LEFT JOIN `offlo_leads` l ON d.lead_id = l.id");
    $demos = $stmt->fetchAll();

    $updatedCount = 0;
    $results = [];

    foreach ($demos as $d) {
        $lead = [
            'company_name' => $d['client_name'],
            'industry' => $d['industry'],
            'website_url' => $d['website_url'] ?? '',
            'opportunity_type' => $d['opportunity_type'] ?? (empty($d['website_url']) ? 'no_website' : 'needs_saas'),
            'whatsapp_number' => $d['whatsapp_number'] ?? '',
            'audit_score' => $d['audit_score'] ?? 78,
            'pain_points' => $d['pain_points'] ?? '[]',
            'recommended_services' => $d['recommended_services'] ?? '[]'
        ];

        $archetype = CorporateDemoGenerator::classify($lead);
        $freshHtml = CorporateDemoGenerator::generate($lead, $archetype);
        $industryTitle = !empty($d['industry']) && $d['industry'] !== 'Enterprise B2B' && $d['industry'] !== 'Corporate Enterprise'
            ? $d['industry']
            : (ucfirst($archetype) . ' Enterprise');

        $upd = $pdo->prepare("UPDATE `offlo_demos` SET `html_content` = ?, `industry` = ?, `updated_at` = NOW() WHERE `id` = ?");
        $upd->execute([$freshHtml, $industryTitle, $d['id']]);

        $updatedCount++;
        $results[] = [
            'client_name' => $d['client_name'],
            'archetype' => $archetype,
            'token' => $d['preview_token'],
            'html_size' => strlen($freshHtml)
        ];
    }

    // 2. Check if any leads don't have demos yet, and generate them
    $stmtLeads = $pdo->query("SELECT * FROM `offlo_leads` WHERE `id` NOT IN (SELECT `lead_id` FROM `offlo_demos` WHERE `lead_id` IS NOT NULL)");
    $leadsWithoutDemos = $stmtLeads->fetchAll();

    foreach ($leadsWithoutDemos as $lead) {
        $archetype = CorporateDemoGenerator::classify($lead);
        $freshHtml = CorporateDemoGenerator::generate($lead, $archetype);
        $industryTitle = !empty($lead['industry']) ? $lead['industry'] : (ucfirst($archetype) . ' Enterprise');
        $token = 'tko_' . bin2hex(random_bytes(10));
        $demoId = 'demo-' . bin2hex(random_bytes(6));

        $ins = $pdo->prepare("INSERT INTO `offlo_demos` (`id`, `lead_id`, `client_name`, `industry`, `title`, `theme_config`, `html_content`, `preview_token`) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $ins->execute([
            $demoId,
            $lead['id'],
            $lead['company_name'],
            $industryTitle,
            $lead['company_name'] . ' Digital Architecture',
            json_encode(['theme' => 'dark']),
            $freshHtml,
            $token
        ]);

        $updatedCount++;
        $results[] = [
            'client_name' => $lead['company_name'],
            'archetype' => $archetype,
            'token' => $token,
            'html_size' => strlen($freshHtml)
        ];
    }

    echo "SUCCESS: Upgraded and refreshed {$updatedCount} corporate demo prototypes!\n\n";
    foreach ($results as $r) {
        echo "- {$r['client_name']} => [" . strtoupper($r['archetype']) . "] (Token: {$r['token']}, Size: {$r['html_size']} bytes)\n";
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
