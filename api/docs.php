<?php
/**
 * Offlo Corporate Documents API
 * Manages IEEE 830 SRS, PRDs, SOWs, Architecture & OpenAPI Specifications
 */
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $id = $_GET['id'] ?? '';
    $cardId = $_GET['cardId'] ?? '';
    $workspaceId = $_GET['workspaceId'] ?? '';

    if (!empty($id)) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_documents` WHERE `id` = ?");
        $stmt->execute([$id]);
        $doc = $stmt->fetch();
        if (!$doc) {
            jsonResponse(['success' => false, 'error' => 'Document not found'], 404);
        }
        $doc['metadata'] = json_decode($doc['metadata'] ?? '{}', true);
        jsonResponse(['success' => true, 'document' => $doc]);
    }

    if (!empty($cardId)) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_documents` WHERE `card_id` = ? ORDER BY `created_at` DESC");
        $stmt->execute([$cardId]);
        $docs = $stmt->fetchAll();
        foreach ($docs as &$d) {
            $d['metadata'] = json_decode($d['metadata'] ?? '{}', true);
        }
        jsonResponse(['success' => true, 'documents' => $docs]);
    }

    if (!empty($workspaceId)) {
        $stmt = $pdo->prepare("SELECT * FROM `offlo_documents` WHERE `workspace_id` = ? ORDER BY `created_at` DESC");
        $stmt->execute([$workspaceId]);
        $docs = $stmt->fetchAll();
        foreach ($docs as &$d) {
            $d['metadata'] = json_decode($d['metadata'] ?? '{}', true);
        }
        jsonResponse(['success' => true, 'documents' => $docs]);
    }

    // Default: fetch all recent
    $stmt = $pdo->query("SELECT * FROM `offlo_documents` ORDER BY `created_at` DESC LIMIT 100");
    $docs = $stmt->fetchAll();
    foreach ($docs as &$d) {
        $d['metadata'] = json_decode($d['metadata'] ?? '{}', true);
    }
    jsonResponse(['success' => true, 'documents' => $docs]);
}

if ($method === 'POST') {
    $input = getJsonInput();
    $id = $input['id'] ?? ('doc-' . bin2hex(random_bytes(8)));
    $workspaceId = $input['workspaceId'] ?? 'ws-techorbit';
    $cardId = $input['cardId'] ?? null;
    $title = trim($input['title'] ?? 'Enterprise Document');
    $docType = $input['docType'] ?? 'srs';
    $clientName = $input['clientName'] ?? '';
    $version = $input['version'] ?? '1.0.0';
    $contentMarkdown = $input['contentMarkdown'] ?? '';
    $metadata = json_encode($input['metadata'] ?? []);

    $stmt = $pdo->prepare("INSERT INTO `offlo_documents` 
        (`id`, `workspace_id`, `card_id`, `title`, `doc_type`, `client_name`, `version`, `content_markdown`, `metadata`) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
          `title` = VALUES(`title`),
          `doc_type` = VALUES(`doc_type`),
          `client_name` = VALUES(`client_name`),
          `version` = VALUES(`version`),
          `content_markdown` = VALUES(`content_markdown`),
          `metadata` = VALUES(`metadata`),
          `updated_at` = NOW()");

    $stmt->execute([
        $id,
        $workspaceId,
        $cardId,
        $title,
        $docType,
        $clientName,
        $version,
        $contentMarkdown,
        $metadata
    ]);

    jsonResponse([
        'success' => true,
        'message' => 'Document saved successfully',
        'id' => $id,
        'document' => [
            'id' => $id,
            'workspaceId' => $workspaceId,
            'cardId' => $cardId,
            'title' => $title,
            'docType' => $docType,
            'clientName' => $clientName,
            'version' => $version,
            'contentMarkdown' => $contentMarkdown,
            'metadata' => $input['metadata'] ?? [],
            'createdAt' => date('c'),
            'updatedAt' => date('c'),
        ]
    ]);
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? '';
    if (empty($id)) {
        jsonResponse(['success' => false, 'error' => 'Missing document ID'], 400);
    }
    $stmt = $pdo->prepare("DELETE FROM `offlo_documents` WHERE `id` = ?");
    $stmt->execute([$id]);
    jsonResponse(['success' => true, 'message' => 'Document deleted']);
}

jsonResponse(['error' => 'Method not supported'], 405);
