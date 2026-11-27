<?php
/**
 * Offlo Community & Leaderboard API
 * Real users from offlo_users table for Founding Members ("Offlo First 100")
 * Strict Timezone: GMT+5:30 (Asia/Kolkata)
 */
require_once __DIR__ . '/db.php';

$pdo = getDbConnection();
$input = getJsonInput();
$action = $_GET['action'] ?? ($input['action'] ?? 'founding_members');

if ($action === 'founding_members' || $action === 'leaderboard') {
    try {
        $stmt = $pdo->query("
            SELECT `id`, `name`, `email`, `role`, `avatar`, `initials`, `color`,
                   IF(`last_active` >= NOW() - INTERVAL 5 MINUTE, 'online', 'offline') AS `status`,
                   `created_at`, `last_active`
            FROM `offlo_users`
            ORDER BY `created_at` ASC
            LIMIT 100
        ");
        $users = $stmt->fetchAll();

        $members = [];
        $index = 1;

        foreach ($users as $u) {
            $badgeNumber = '#' . str_pad($index, 3, '0', STR_PAD_LEFT);
            $email = $u['email'] ?? '';
            $emailParts = explode('@', $email);
            $masked = substr($emailParts[0], 0, min(4, strlen($emailParts[0]))) . '***@' . ($emailParts[1] ?? 'gmail.com');

            // Legitimate title based on role & join sequence
            $role = $u['role'] ?? 'Member';
            if ($role === 'Admin') {
                $title = 'Founder & Chief Architect';
            } elseif ($index <= 5) {
                $title = 'Genesis Pioneer';
            } elseif ($index <= 20) {
                $title = 'Founding Pioneer';
            } else {
                $title = 'Productivity Pioneer';
            }

            $name = trim($u['name'] ?? '');
            if (!$name) {
                $name = 'Offlo Pioneer';
            }

            $initials = $u['initials'] ?? '';
            if (!$initials) {
                $parts = explode(' ', $name);
                $initials = strtoupper(substr($parts[0], 0, 1) . (isset($parts[1]) ? substr($parts[1], 0, 1) : ''));
            }

            $createdAt = $u['created_at'] ? strtotime($u['created_at']) : time();

            $members[] = [
                'id' => $u['id'],
                'badgeNumber' => $badgeNumber,
                'name' => $name,
                'emailMasked' => $masked,
                'avatarColor' => $u['color'] ?: '#7c3aed',
                'avatar' => $u['avatar'] ?? null,
                'initials' => $initials,
                'title' => $title,
                'joinedDate' => date('M Y', $createdAt),
                'status' => $u['status'] ?? 'offline',
            ];
            $index++;
        }

        jsonResponse([
            'success' => true,
            'members' => $members,
            'claimedCount' => count($members),
            'totalSpots' => 100,
        ]);
    } catch (Exception $e) {
        jsonResponse([
            'success' => false,
            'error' => 'Failed to fetch community members',
            'message' => $e->getMessage()
        ], 500);
    }
}

jsonResponse(['error' => 'Invalid action'], 400);
