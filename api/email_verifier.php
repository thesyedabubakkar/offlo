<?php
/**
 * Offlo Domain Armor: Email Health & Spam Defense Engine
 * Protects techorbitpvt.com reputation via multi-layer pre-flight firewalls
 */

class DomainArmor {
    // Known disposable / temporary email domains that cause instant bounces
    private static array $disposableDomains = [
        'mailinator.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com',
        'yopmail.com', 'throwawaymail.com', 'dispostable.com', 'sharklasers.com',
        'getairmail.com', 'trashmail.com', 'mytemp.email', 'temp-mail.org'
    ];

    // High-risk spam trigger phrases that harm SMTP delivery reputation
    private static array $spamTriggers = [
        '100% free', 'make money', 'risk free', 'urgent reply', 'act now',
        'limited time offer', 'cash bonus', 'winner', 'miracle', 'no catch',
        'guaranteed income', 'exclusive deal', 'congratulations', 'claim your reward'
    ];

    /**
     * Complete Pre-Flight Health Check on an email address
     */
    public static function verifyEmail(string $email): array {
        $email = trim(strtolower($email));

        // 1. Basic RFC Syntax Validation
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return [
                'isValid' => false,
                'status' => 'INVALID_SYNTAX',
                'score' => 0,
                'reason' => 'Failed RFC standard email syntax validation.'
            ];
        }

        $parts = explode('@', $email);
        $user = $parts[0] ?? '';
        $domain = $parts[1] ?? '';

        // 2. Disposable domain trap check
        if (in_array($domain, self::$disposableDomains)) {
            return [
                'isValid' => false,
                'status' => 'DISPOSABLE_BLOCKED',
                'score' => 0,
                'reason' => 'Domain is identified as a throwaway temporary mailbox.'
            ];
        }

        // 3. Role-based spam traps (e.g. abuse@, postmaster@, spam@)
        $rolePrefixes = ['abuse', 'postmaster', 'spam', 'mailer-daemon', 'root', 'security', 'noreply', 'no-reply'];
        if (in_array($user, $rolePrefixes)) {
            return [
                'isValid' => false,
                'status' => 'ROLE_ACCOUNT_BLOCKED',
                'score' => 15,
                'reason' => 'Role-based administrative account blocked to prevent spam traps.'
            ];
        }

        // 4. DNS MX Host Resolution Check
        $mxHosts = [];
        $hasMx = @checkdnsrr($domain, 'MX');

        if (!$hasMx) {
            // Fallback check: Check for A record if MX is omitted (RFC allowed)
            $hasA = @checkdnsrr($domain, 'A');
            if (!$hasA) {
                return [
                    'isValid' => false,
                    'status' => 'DOMAIN_UNREACHABLE',
                    'score' => 0,
                    'reason' => "Domain '$domain' has no active MX or A records and cannot receive email."
                ];
            }
        }

        return [
            'isValid' => true,
            'status' => 'DELIVERABLE',
            'score' => 98,
            'domain' => $domain,
            'reason' => 'Passed DNS MX routing, syntax verification, and disposable blacklists.'
        ];
    }

    /**
     * Scan pitch content for spam triggers, HTML ratios, and compliance
     */
    public static function auditPitchContent(string $subject, string $bodyHtml): array {
        $spamScore = 0;
        $violations = [];

        $lowerSubject = strtolower($subject);
        $lowerBody = strtolower(strip_tags($bodyHtml));

        // 1. All-Caps Subject detection
        if ($subject === strtoupper($subject) && strlen($subject) > 8) {
            $spamScore += 25;
            $violations[] = 'Subject is written in ALL-CAPS (triggers spam score penalty).';
        }

        // 2. Excessive exclamation marks
        if (substr_count($subject, '!') > 1) {
            $spamScore += 15;
            $violations[] = 'Multiple exclamation marks detected in subject line.';
        }

        // 3. Spam keyword dictionary scan
        foreach (self::$spamTriggers as $trigger) {
            if (strpos($lowerSubject, $trigger) !== false || strpos($lowerBody, $trigger) !== false) {
                $spamScore += 20;
                $violations[] = "Contains flagged commercial phrase: '$trigger'.";
            }
        }

        // 4. Text-to-HTML length ratio
        $textLen = strlen($lowerBody);
        $htmlLen = strlen($bodyHtml);
        if ($htmlLen > 0 && ($textLen / $htmlLen) < 0.25) {
            $spamScore += 15;
            $violations[] = 'Excessive HTML code bloat relative to plain-text message body.';
        }

        // 5. Check for opt-out or contact transparency
        if (strpos($lowerBody, 'thesyedabubakkar@gmail.com') === false && strpos($lowerBody, 'unsubscribe') === false) {
            $spamScore += 10;
            $violations[] = 'Missing explicit sender contact address or opt-out communication.';
        }

        $isSafe = ($spamScore < 20);

        return [
            'isSafe' => $isSafe,
            'spamScore' => $spamScore,
            'verdict' => $isSafe ? 'VERIFIED_SAFE' : 'HIGH_SPAM_RISK',
            'violations' => $violations
        ];
    }
}
