<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: https://eskildsen.no');
header('X-Content-Type-Options: nosniff');

function json_response(int $statusCode, array $payload): void {
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function trim_no_newlines(string $value): string {
    return trim(str_replace(["\r", "\n"], '', $value));
}

function apply_rate_limit(string $ip, int $maxAttempts = 4, int $windowSeconds = 600): bool {
    $filePath = sys_get_temp_dir() . '/eskildsen_mail_rate_limit.json';
    $now = time();

    $handle = @fopen($filePath, 'c+');
    if (!$handle) {
        return true; // Fail open to avoid blocking legitimate traffic if filesystem is unavailable.
    }

    if (!flock($handle, LOCK_EX)) {
        fclose($handle);
        return true;
    }

    $content = stream_get_contents($handle);
    $entries = json_decode($content ?: '{}', true);
    if (!is_array($entries)) {
        $entries = [];
    }

    $events = isset($entries[$ip]) && is_array($entries[$ip]) ? $entries[$ip] : [];
    $events = array_values(array_filter($events, static fn ($ts) => is_int($ts) && ($now - $ts) < $windowSeconds));

    if (count($events) >= $maxAttempts) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return false;
    }

    $events[] = $now;
    $entries[$ip] = $events;

    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($entries));
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);

    return true;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['status' => 'error', 'message' => 'Method not allowed']);
}

$clientIp = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
if (!apply_rate_limit($clientIp)) {
    json_response(429, [
        'status' => 'error',
        'code' => 'rate_limit',
        'message' => 'For mange meldinger på kort tid.',
    ]);
}

$name = trim_no_newlines((string)($_POST['name'] ?? ''));
$email = trim_no_newlines((string)($_POST['email'] ?? ''));
$message = trim((string)($_POST['message'] ?? ''));

$errors = [];
if ($name === '') {
    $errors['name'] = 'name_required';
} elseif (mb_strlen($name) < 2) {
    $errors['name'] = 'name_short';
} elseif (mb_strlen($name) > 100) {
    $errors['name'] = 'name_long';
}

if ($email === '') {
    $errors['email'] = 'email_required';
} elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'email_invalid';
}

if ($message === '') {
    $errors['message'] = 'message_required';
} elseif (mb_strlen($message) < 10) {
    $errors['message'] = 'message_short';
} elseif (mb_strlen($message) > 2000) {
    $errors['message'] = 'message_long';
}

if (!empty($errors)) {
    json_response(400, [
        'status' => 'error',
        'code' => 'validation_error',
        'message' => 'Valideringsfeil',
        'errors' => $errors,
    ]);
}

$to      = 'daniel@eskildsen.no';
$subject = '=?UTF-8?B?' . base64_encode("Ny melding fra eskildsen.no – $name") . '?=';
$safeMessage = str_replace(["\r"], '', $message);
$body    = "Du har mottatt en ny melding fra eskildsen.no\n\n"
         . "Navn: $name\n"
         . "E-post: $email\n\n"
         . "Melding:\n$safeMessage";

$headers  = "From: noreply@eskildsen.no\r\n";
$headers .= "Reply-To: $email\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

if (mail($to, $subject, $body, $headers)) {
    json_response(200, ['status' => 'ok']);
} else {
    json_response(500, ['status' => 'error', 'message' => 'Kunne ikke sende e-post']);
}
?>