<?php
/**
 * Database Connection & Auto-Migration / Seeder
 * Strict Timezone: GMT+5:30
 */
require_once __DIR__ . '/config.php';

function getDbConnection(): PDO {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $host = DB_HOST;
    $user = DB_USER;
    $pass = DB_PASS;
    $name = DB_NAME;

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ];

    try {
        $dsn = "mysql:host={$host};dbname={$name};charset=utf8mb4";
        $pdo = new PDO($dsn, $user, $pass, $options);
    } catch (PDOException $e) {
        // If on production and remote host had network/DNS error, attempt fallback to localhost
        if (!IS_LOCALHOST && $host !== 'localhost' && $host !== '127.0.0.1') {
            try {
                $fallbackDsn = "mysql:host=localhost;dbname={$name};charset=utf8mb4";
                $pdo = new PDO($fallbackDsn, $user, $pass, $options);
            } catch (PDOException $fallbackEx) {
                jsonResponse([
                    'error' => 'Database connection failed'
                ], 500);
            }
        } elseif (IS_LOCALHOST && (strpos($e->getMessage(), 'Unknown database') !== false || $e->getCode() == 1049)) {
            // If local and database doesn't exist, create it
            try {
                $initPdo = new PDO("mysql:host={$host};charset=utf8mb4", $user, $pass, $options);
                $initPdo->exec("CREATE DATABASE IF NOT EXISTS `{$name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                $pdo = new PDO("mysql:host={$host};dbname={$name};charset=utf8mb4", $user, $pass, $options);
            } catch (PDOException $ex) {
                jsonResponse(['error' => 'Database initialization failed'], 500);
            }
        } else {
            jsonResponse([
                'error' => 'Database connection failed'
            ], 500);
        }
    }

    // Force strict timezone GMT+5:30 in MySQL session
    $pdo->exec("SET time_zone = '" . TIMEZONE_OFFSET . "'");
    $pdo->exec("SET NAMES utf8mb4");

    // Ensure tables and seed data exist
    ensureSchemaAndSeed($pdo);

    return $pdo;
}

function ensureSchemaAndSeed(PDO $pdo): void {
    // Check if offlo_boards exists
    try {
        $stmt = $pdo->query("SHOW TABLES LIKE 'offlo_boards'");
        $tableExists = (bool)$stmt->fetch();
    } catch (Exception $e) {
        $tableExists = false;
    }

    if (!$tableExists) {
        $schemaFile = __DIR__ . '/../schema.sql';
        if (file_exists($schemaFile)) {
            $sql = file_get_contents($schemaFile);
            $queries = array_filter(array_map('trim', explode(';', $sql)));
            foreach ($queries as $query) {
                if (!empty($query)) {
                    $pdo->exec($query);
                }
            }
        }
    }

    // Check if lists or cards or settings are empty
    $countStmt = $pdo->query("SELECT COUNT(*) AS total FROM `offlo_lists`");
    $total = (int)$countStmt->fetchColumn();

    if ($total === 0) {
        seedTechOrbitData($pdo);
    }

    // Ensure Corporate Suite tables exist
    ensureCorporateTables($pdo);
}

function ensureCorporateTables(PDO $pdo): void {
    try {
        $stmt = $pdo->query("SHOW TABLES LIKE 'offlo_leads'");
        if (!$stmt->fetch()) {
            $pdo->exec("CREATE TABLE IF NOT EXISTS `offlo_leads` (
              `id` VARCHAR(64) NOT NULL PRIMARY KEY,
              `workspace_id` VARCHAR(64) NOT NULL,
              `company_name` VARCHAR(255) NOT NULL,
              `website_url` VARCHAR(255) NULL,
              `industry` VARCHAR(100) NULL,
              `opportunity_type` VARCHAR(64) NOT NULL DEFAULT 'needs_saas',
              `decision_maker_name` VARCHAR(255) NULL,
              `decision_maker_email` VARCHAR(255) NULL,
              `direct_email` VARCHAR(255) NULL,
              `whatsapp_number` VARCHAR(64) NULL,
              `decision_maker_role` VARCHAR(100) NULL,
              `audit_score` INT NOT NULL DEFAULT 0,
              `pain_points` JSON NULL,
              `recommended_services` JSON NULL,
              `status` VARCHAR(32) NOT NULL DEFAULT 'discovered',
              `card_id` VARCHAR(64) NULL,
              `notes` TEXT NULL,
              `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
              `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
              INDEX `idx_ws_leads` (`workspace_id`),
              INDEX `idx_lead_status` (`status`),
              INDEX `idx_lead_opp_type` (`opportunity_type`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

            $pdo->exec("CREATE TABLE IF NOT EXISTS `offlo_demos` (
              `id` VARCHAR(64) NOT NULL PRIMARY KEY,
              `lead_id` VARCHAR(64) NULL,
              `card_id` VARCHAR(64) NULL,
              `client_name` VARCHAR(255) NOT NULL,
              `industry` VARCHAR(100) NOT NULL,
              `title` VARCHAR(255) NOT NULL,
              `theme_config` JSON NULL,
              `html_content` LONGTEXT NOT NULL,
              `preview_token` VARCHAR(64) NOT NULL UNIQUE,
              `views_count` INT NOT NULL DEFAULT 0,
              `last_viewed_at` DATETIME NULL,
              `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
              `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
              INDEX `idx_preview_token` (`preview_token`),
              INDEX `idx_lead` (`lead_id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
        } else {
            // Auto-migrate columns if table already exists
            try {
                $cols = $pdo->query("SHOW COLUMNS FROM `offlo_leads`")->fetchAll(PDO::FETCH_COLUMN);
                if (!in_array('whatsapp_number', $cols)) {
                    $pdo->exec("ALTER TABLE `offlo_leads` ADD COLUMN `whatsapp_number` VARCHAR(64) NULL AFTER `decision_maker_email`");
                }
                if (!in_array('opportunity_type', $cols)) {
                    $pdo->exec("ALTER TABLE `offlo_leads` ADD COLUMN `opportunity_type` VARCHAR(64) NULL DEFAULT 'needs_saas' AFTER `industry`");
                }
                if (!in_array('direct_email', $cols)) {
                    $pdo->exec("ALTER TABLE `offlo_leads` ADD COLUMN `direct_email` VARCHAR(255) NULL AFTER `decision_maker_email`");
                }
            } catch (Exception $colEx) {
                // Ignore column migration error
            }
        }

        // Auto-migrate offlo_workspaces columns if table exists
        try {
            $wsStmt = $pdo->query("SHOW TABLES LIKE 'offlo_workspaces'");
            if ($wsStmt->fetch()) {
                $wsCols = $pdo->query("SHOW COLUMNS FROM `offlo_workspaces`")->fetchAll(PDO::FETCH_COLUMN);
                if (!in_array('type', $wsCols)) {
                    $pdo->exec("ALTER TABLE `offlo_workspaces` ADD COLUMN `type` VARCHAR(32) NOT NULL DEFAULT 'team' AFTER `description`");
                }
                if (!in_array('owner_id', $wsCols)) {
                    $pdo->exec("ALTER TABLE `offlo_workspaces` ADD COLUMN `owner_id` VARCHAR(64) NULL AFTER `type`");
                }
                if (!in_array('visibility', $wsCols)) {
                    $pdo->exec("ALTER TABLE `offlo_workspaces` ADD COLUMN `visibility` VARCHAR(32) NOT NULL DEFAULT 'private' AFTER `type`");
                }
                if (!in_array('share_token', $wsCols)) {
                    $pdo->exec("ALTER TABLE `offlo_workspaces` ADD COLUMN `share_token` VARCHAR(64) NULL AFTER `owner_id`");
                }
                if (!in_array('share_role', $wsCols)) {
                    $pdo->exec("ALTER TABLE `offlo_workspaces` ADD COLUMN `share_role` VARCHAR(32) NOT NULL DEFAULT 'Member' AFTER `share_token`");
                }
                if (!in_array('share_enabled', $wsCols)) {
                    $pdo->exec("ALTER TABLE `offlo_workspaces` ADD COLUMN `share_enabled` TINYINT(1) NOT NULL DEFAULT 1 AFTER `share_role`");
                }
            }
        } catch (Exception $wsEx) {
            // Ignore
        }

        // Auto-migrate offlo_boards columns if table exists
        try {
            $bStmt = $pdo->query("SHOW TABLES LIKE 'offlo_boards'");
            if ($bStmt->fetch()) {
                $bCols = $pdo->query("SHOW COLUMNS FROM `offlo_boards`")->fetchAll(PDO::FETCH_COLUMN);
                if (!in_array('owner_id', $bCols)) {
                    $pdo->exec("ALTER TABLE `offlo_boards` ADD COLUMN `owner_id` VARCHAR(64) NULL AFTER `visibility`");
                }
                if (!in_array('share_token', $bCols)) {
                    $pdo->exec("ALTER TABLE `offlo_boards` ADD COLUMN `share_token` VARCHAR(64) NULL AFTER `owner_id`");
                }
                if (!in_array('share_role', $bCols)) {
                    $pdo->exec("ALTER TABLE `offlo_boards` ADD COLUMN `share_role` VARCHAR(32) NOT NULL DEFAULT 'Member' AFTER `share_token`");
                }
                if (!in_array('share_enabled', $bCols)) {
                    $pdo->exec("ALTER TABLE `offlo_boards` ADD COLUMN `share_enabled` TINYINT(1) NOT NULL DEFAULT 1 AFTER `share_role`");
                }
            }
            $mStmt = $pdo->query("SHOW TABLES LIKE 'offlo_members'");
            if ($mStmt->fetch()) {
                $mCols = $pdo->query("SHOW COLUMNS FROM `offlo_members`")->fetchAll(PDO::FETCH_COLUMN);
                if (!in_array('avatar', $mCols)) {
                    $pdo->exec("ALTER TABLE `offlo_members` ADD COLUMN `avatar` VARCHAR(500) NULL AFTER `email`");
                }
            }
        } catch (Exception $bEx) {
            // Ignore
        }

            $pdo->exec("CREATE TABLE IF NOT EXISTS `offlo_documents` (
              `id` VARCHAR(64) NOT NULL PRIMARY KEY,
              `workspace_id` VARCHAR(64) NOT NULL,
              `card_id` VARCHAR(64) NULL,
              `title` VARCHAR(255) NOT NULL,
              `doc_type` VARCHAR(64) NOT NULL,
              `client_name` VARCHAR(255) NULL,
              `version` VARCHAR(32) NOT NULL DEFAULT '1.0.0',
              `content_markdown` LONGTEXT NOT NULL,
              `metadata` JSON NULL,
              `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
              `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
              INDEX `idx_card_docs` (`card_id`),
              INDEX `idx_doc_type` (`doc_type`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Check if offlo_outbox exists
        $stmtOutbox = $pdo->query("SHOW TABLES LIKE 'offlo_outbox'");
        if (!$stmtOutbox->fetch()) {
            $pdo->exec("CREATE TABLE IF NOT EXISTS `offlo_outbox` (
              `id` VARCHAR(64) NOT NULL PRIMARY KEY,
              `lead_id` VARCHAR(64) NULL,
              `to_email` VARCHAR(255) NOT NULL,
              `to_name` VARCHAR(255) NOT NULL,
              `subject` VARCHAR(255) NOT NULL,
              `body_html` LONGTEXT NOT NULL,
              `demo_token` VARCHAR(64) NULL,
              `scheduled_at` DATETIME NOT NULL,
              `sent_at` DATETIME NULL,
              `status` VARCHAR(32) NOT NULL DEFAULT 'queued',
              `spam_score` INT NOT NULL DEFAULT 0,
              `verdict` VARCHAR(64) NOT NULL DEFAULT 'VERIFIED_SAFE',
              `error_log` TEXT NULL,
              `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
              INDEX `idx_outbox_status_sched` (`status`, `scheduled_at`),
              INDEX `idx_outbox_email` (`to_email`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

            $pdo->exec("CREATE TABLE IF NOT EXISTS `offlo_autopilot_config` (
              `id` VARCHAR(64) NOT NULL PRIMARY KEY DEFAULT 'default',
              `is_enabled` TINYINT(1) NOT NULL DEFAULT 0,
              `mode` VARCHAR(32) NOT NULL DEFAULT 'safe_b',
              `daily_quota` INT NOT NULL DEFAULT 25,
              `sent_today` INT NOT NULL DEFAULT 0,
              `min_interval_minutes` INT NOT NULL DEFAULT 10,
              `max_interval_minutes` INT NOT NULL DEFAULT 18,
              `circuit_breaker_tripped` TINYINT(1) NOT NULL DEFAULT 0,
              `circuit_breaker_reason` TEXT NULL,
              `target_niches` JSON NULL,
              `last_run_at` DATETIME NULL,
              `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

            $pdo->exec("INSERT IGNORE INTO `offlo_autopilot_config` (`id`, `is_enabled`, `mode`, `daily_quota`, `sent_today`, `min_interval_minutes`, `max_interval_minutes`, `target_niches`)
            VALUES ('default', 0, 'safe_b', 25, 0, 10, 18, '[\"Freight & Logistics GCC\", \"Healthcare & Telehealth\", \"Enterprise SaaS & B2B\"]')");
        }
    } catch (Exception $e) {
        // Non-blocking
    }
}

function formatSqlDateTime(?string $dateStr): string {
    if (empty($dateStr)) {
        return date('Y-m-d H:i:s');
    }
    $ts = strtotime($dateStr);
    return $ts !== false ? date('Y-m-d H:i:s', $ts) : date('Y-m-d H:i:s');
}

function seedTechOrbitData(PDO $pdo): void {
    $seedFile = __DIR__ . '/seed_data.json';
    if (!file_exists($seedFile)) return;

    $seed = json_decode(file_get_contents($seedFile), true);
    if (!$seed) return;

    $pdo->beginTransaction();

    try {
        // 1. Members
        if (!empty($seed['members'])) {
            $stmt = $pdo->prepare("INSERT INTO `offlo_members` (`id`, `name`, `email`, `avatar`, `initials`, `role`, `color`) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `email`=VALUES(`email`), `color`=VALUES(`color`)");
            foreach ($seed['members'] as $m) {
                $stmt->execute([
                    $m['id'],
                    $m['name'],
                    $m['email'],
                    $m['avatar'] ?? null,
                    $m['initials'],
                    $m['role'] ?? 'Member',
                    $m['color'] ?? '#7c3aed'
                ]);
            }
        }

        // 2. Workspaces
        if (!empty($seed['workspaces'])) {
            $wsStmt = $pdo->prepare("INSERT INTO `offlo_workspaces` (`id`, `name`, `description`, `board_ids`) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `description`=VALUES(`description`), `board_ids`=VALUES(`board_ids`)");
            $memberWsStmt = $pdo->prepare("INSERT IGNORE INTO `offlo_workspace_members` (`workspace_id`, `member_id`) VALUES (?, ?)");

            foreach ($seed['workspaces'] as $ws) {
                $wsStmt->execute([
                    $ws['id'],
                    $ws['name'],
                    $ws['description'] ?? '',
                    json_encode($ws['boardIds'] ?? [])
                ]);

                if (!empty($ws['members'])) {
                    foreach ($ws['members'] as $m) {
                        $memberWsStmt->execute([$ws['id'], $m['id']]);
                    }
                }
            }
        }

        // 3. Boards & Lists
        if (!empty($seed['boards'])) {
            $boardStmt = $pdo->prepare("INSERT INTO `offlo_boards` (`id`, `workspace_id`, `title`, `background`, `starred`, `visibility`) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `title`=VALUES(`title`), `background`=VALUES(`background`), `starred`=VALUES(`starred`), `visibility`=VALUES(`visibility`)");
            $listStmt = $pdo->prepare("INSERT INTO `offlo_lists` (`id`, `board_id`, `title`, `position`, `card_ids`) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `title`=VALUES(`title`), `position`=VALUES(`position`), `card_ids`=VALUES(`card_ids`)");

            foreach ($seed['boards'] as $b) {
                $boardStmt->execute([
                    $b['id'],
                    $b['workspaceId'],
                    $b['title'],
                    $b['background'] ?? 'linear-gradient(135deg, #0b5c82 0%, #0d5475 45%, #083c54 100%)',
                    !empty($b['starred']) ? 1 : 0,
                    $b['visibility'] ?? 'workspace'
                ]);

                if (!empty($b['lists'])) {
                    $pos = 0;
                    foreach ($b['lists'] as $lst) {
                        $listStmt->execute([
                            $lst['id'],
                            $lst['boardId'] ?? $b['id'],
                            $lst['title'],
                            $pos++,
                            json_encode($lst['cardIds'] ?? [])
                        ]);
                    }
                }
            }
        }

        // 4. Labels
        if (!empty($seed['labels'])) {
            $lblStmt = $pdo->prepare("INSERT INTO `offlo_labels` (`id`, `board_id`, `name`, `color`, `bg_class`, `text_class`) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `color`=VALUES(`color`), `bg_class`=VALUES(`bg_class`), `text_class`=VALUES(`text_class`)");
            foreach ($seed['labels'] as $l) {
                $lblStmt->execute([
                    $l['id'],
                    null,
                    $l['name'],
                    $l['color'],
                    $l['bgClass'] ?? '',
                    $l['textClass'] ?? ''
                ]);
            }
        }

        // 5. Cards
        if (!empty($seed['cards'])) {
            $cardStmt = $pdo->prepare("INSERT INTO `offlo_cards` (`id`, `list_id`, `title`, `description`, `label_ids`, `member_ids`, `due_date`, `due_complete`, `cover_color`, `checklists`, `comments`, `dedicated_board`, `position`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `title`=VALUES(`title`), `description`=VALUES(`description`), `label_ids`=VALUES(`label_ids`), `member_ids`=VALUES(`member_ids`), `due_date`=VALUES(`due_date`), `due_complete`=VALUES(`due_complete`), `cover_color`=VALUES(`cover_color`), `checklists`=VALUES(`checklists`), `comments`=VALUES(`comments`), `dedicated_board`=VALUES(`dedicated_board`)");

            $cPos = 0;
            foreach ($seed['cards'] as $card) {
                $cardStmt->execute([
                    $card['id'],
                    $card['listId'],
                    $card['title'],
                    $card['description'] ?? '',
                    json_encode($card['labelIds'] ?? []),
                    json_encode($card['memberIds'] ?? []),
                    $card['dueDate'] ?? null,
                    !empty($card['dueComplete']) ? 1 : 0,
                    $card['coverColor'] ?? null,
                    json_encode($card['checklists'] ?? []),
                    json_encode($card['comments'] ?? []),
                    isset($card['dedicatedBoard']) ? json_encode($card['dedicatedBoard']) : null,
                    $cPos++
                ]);
            }
        }

        // 6. Email Notifications
        if (!empty($seed['notifications'])) {
            $notifStmt = $pdo->prepare("INSERT INTO `offlo_notifications` (`id`, `to_email`, `to_name`, `subject`, `trigger_type`, `board_title`, `card_title`, `preview_snippet`, `html_content`, `sent_at`, `is_read`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `is_read`=VALUES(`is_read`)");
            foreach ($seed['notifications'] as $n) {
                $notifStmt->execute([
                    $n['id'],
                    $n['toEmail'],
                    $n['toName'],
                    $n['subject'],
                    $n['triggerType'],
                    $n['boardTitle'],
                    $n['cardTitle'] ?? null,
                    $n['previewSnippet'] ?? '',
                    $n['htmlContent'] ?? '',
                    formatSqlDateTime($n['sentAt'] ?? null),
                    !empty($n['read']) ? 1 : 0
                ]);
            }
        }

        // 7. Automation Settings
        if (!empty($seed['settings'])) {
            $s = $seed['settings'];
            $setStmt = $pdo->prepare("INSERT INTO `offlo_settings` (`id`, `enabled`, `notify_on_assign`, `notify_on_move`, `notify_on_due_date`, `notify_on_comment`, `notify_on_complete`, `default_email`) VALUES ('default', ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE `enabled`=VALUES(`enabled`), `notify_on_assign`=VALUES(`notify_on_assign`), `notify_on_move`=VALUES(`notify_on_move`), `notify_on_due_date`=VALUES(`notify_on_due_date`), `notify_on_comment`=VALUES(`notify_on_comment`), `notify_on_complete`=VALUES(`notify_on_complete`), `default_email`=VALUES(`default_email`)");
            $setStmt->execute([
                !empty($s['enabled']) ? 1 : 0,
                !empty($s['notifyOnAssign']) ? 1 : 0,
                !empty($s['notifyOnMove']) ? 1 : 0,
                !empty($s['notifyOnDueDate']) ? 1 : 0,
                !empty($s['notifyOnComment']) ? 1 : 0,
                !empty($s['notifyOnComplete']) ? 1 : 0,
                $s['defaultEmail'] ?? ''
            ]);
        }

        // 8. Initial audit event
        recordEvent($pdo, 'seed', 'system', 'init', ['message' => 'TechOrbit database initialized and seeded with GMT+5:30']);

        $pdo->commit();
    } catch (Exception $e) {
        $pdo->rollBack();
        error_log("Seed error: " . $e->getMessage());
        throw $e;
    }
}

function recordEvent(PDO $pdo, string $eventType, string $entityType, string $entityId, $payload = null): int {
    try {
        $stmt = $pdo->prepare("INSERT INTO `offlo_events` (`event_type`, `entity_type`, `entity_id`, `payload`, `created_at`) VALUES (?, ?, ?, ?, NOW())");
        $stmt->execute([
            $eventType,
            $entityType,
            $entityId,
            $payload !== null ? json_encode($payload, JSON_UNESCAPED_UNICODE) : null
        ]);
        return (int)$pdo->lastInsertId();
    } catch (Exception $e) {
        return 0;
    }
}
