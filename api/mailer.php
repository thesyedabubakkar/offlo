<?php
/**
 * Offlo SMTP Mailer Engine
 * Pure PHP SMTP Client over SSL/TLS without external dependencies
 * Configured for: smtp.offlo.techorbitpvt.com:465
 */
require_once __DIR__ . '/config.php';

class OffloMailer {
    /**
     * Send email via authenticated SMTP
     *
     * @param string $to Recipient email
     * @param string $subject Subject line
     * @param string $htmlContent HTML message body
     * @param string $toName Optional recipient name
     * @param string $fromName Optional sender display name
     * @param string $replyTo Optional reply-to address
     * @return array Result array with success, message, and details
     */
    public static function send(
        string $to,
        string $subject,
        string $htmlContent,
        string $toName = '',
        string $fromName = '',
        string $replyTo = ''
    ): array {
        $to = trim($to);
        if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'error' => "Invalid recipient email address: $to"];
        }

        $host = SMTP_HOST;
        $port = SMTP_PORT;
        $user = SMTP_USER;
        $pass = SMTP_PASS;
        $fromEmail = SMTP_FROM_EMAIL;
        $fromName = $fromName ?: SMTP_FROM_NAME;

        $timeout = 15;
        $context = stream_context_create([
            'ssl' => [
                'verify_peer' => false,
                'verify_peer_name' => false,
                'allow_self_signed' => true
            ]
        ]);

        $prefix = ($port == 465) ? 'ssl://' : '';
        $socket = @stream_socket_client(
            "{$prefix}{$host}:{$port}",
            $errno,
            $errstr,
            $timeout,
            STREAM_CLIENT_CONNECT,
            $context
        );

        if (!$socket) {
            if ($port == 465) {
                $socket = @stream_socket_client("tcp://{$host}:587", $errno, $errstr, $timeout);
            }
            if (!$socket) {
                return [
                    'success' => false,
                    'error' => "Could not connect to SMTP server {$host}:{$port} - {$errstr} ({$errno})"
                ];
            }
        }

        stream_set_timeout($socket, $timeout);

        $readResponse = function() use ($socket) {
            $data = '';
            while ($line = fgets($socket, 512)) {
                $data .= $line;
                if (substr($line, 3, 1) === ' ') break;
            }
            return $data;
        };

        $sendCommand = function(string $cmd) use ($socket, $readResponse) {
            fputs($socket, $cmd . "\r\n");
            return $readResponse();
        };

        // 1. Initial Greeting
        $greeting = $readResponse();
        if (strpos($greeting, '220') === false) {
            fclose($socket);
            return ['success' => false, 'error' => 'SMTP greeting error: ' . trim($greeting)];
        }

        // 2. EHLO Handshake
        $clientHost = gethostname() ?: 'offlo-app';
        $ehlo = $sendCommand("EHLO {$clientHost}");
        if (strpos($ehlo, '250') === false) {
            $ehlo = $sendCommand("HELO {$clientHost}");
            if (strpos($ehlo, '250') === false) {
                fclose($socket);
                return ['success' => false, 'error' => 'EHLO failed: ' . trim($ehlo)];
            }
        }

        // 3. AUTH LOGIN
        $auth = $sendCommand("AUTH LOGIN");
        if (strpos($auth, '334') === false) {
            fclose($socket);
            return ['success' => false, 'error' => 'AUTH LOGIN not supported: ' . trim($auth)];
        }

        // Username
        $userRes = $sendCommand(base64_encode($user));
        if (strpos($userRes, '334') === false) {
            fclose($socket);
            return ['success' => false, 'error' => 'SMTP username rejected: ' . trim($userRes)];
        }

        // Password
        $passRes = $sendCommand(base64_encode($pass));
        if (strpos($passRes, '235') === false) {
            fclose($socket);
            return ['success' => false, 'error' => 'SMTP authentication failed: ' . trim($passRes)];
        }

        // 4. MAIL FROM
        $mailFrom = $sendCommand("MAIL FROM:<{$fromEmail}>");
        if (strpos($mailFrom, '250') === false) {
            fclose($socket);
            return ['success' => false, 'error' => 'MAIL FROM rejected: ' . trim($mailFrom)];
        }

        // 5. RCPT TO
        $rcptTo = $sendCommand("RCPT TO:<{$to}>");
        if (strpos($rcptTo, '250') === false && strpos($rcptTo, '251') === false) {
            fclose($socket);
            return ['success' => false, 'error' => "Recipient <{$to}> rejected: " . trim($rcptTo)];
        }

        // 6. DATA
        $dataCmd = $sendCommand("DATA");
        if (strpos($dataCmd, '354') === false) {
            fclose($socket);
            return ['success' => false, 'error' => 'DATA rejected: ' . trim($dataCmd)];
        }

        // 7. Compose MIME Message
        $msgId = '<' . uniqid('offlo_') . '.' . time() . '@offlo.techorbitpvt.com>';
        $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
        $encodedFromName = '=?UTF-8?B?' . base64_encode($fromName) . '?=';
        $encodedToName = $toName ? '=?UTF-8?B?' . base64_encode($toName) . '?=' : '';

        $headers  = "Message-ID: {$msgId}\r\n";
        $headers .= "Date: " . date('r') . "\r\n";
        $headers .= "From: {$encodedFromName} <{$fromEmail}>\r\n";
        $headers .= $toName ? "To: {$encodedToName} <{$to}>\r\n" : "To: <{$to}>\r\n";
        if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
            $headers .= "Reply-To: <{$replyTo}>\r\n";
        }
        $headers .= "Subject: {$encodedSubject}\r\n";
        $headers .= "MIME-Version: 1.0\r\n";
        $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
        $headers .= "Content-Transfer-Encoding: base64\r\n";
        $headers .= "X-Mailer: Offlo Collaboration Engine\r\n";
        $headers .= "\r\n";

        $body = chunk_split(base64_encode($htmlContent));

        fputs($socket, $headers . $body . "\r\n.\r\n");
        $sendRes = $readResponse();

        $sendCommand("QUIT");
        fclose($socket);

        if (strpos($sendRes, '250') !== false) {
            preg_match('/id=([a-zA-Z0-9_-]+)/', $sendRes, $m);
            $smtpId = $m[1] ?? 'sent';
            return [
                'success' => true,
                'messageId' => $msgId,
                'smtpId' => $smtpId,
                'response' => trim($sendRes)
            ];
        }

        return [
            'success' => false,
            'error' => 'SMTP delivery confirmation failed: ' . trim($sendRes)
        ];
    }
}
