<?php
// 予約した人に SMS を送る
function send_sms(string $phone, string $text): bool {
    $ctx = stream_context_create(['http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\nAuthorization: Bearer " . SMS_API_KEY,
        'content' => json_encode(['to' => $phone, 'text' => $text]),
        'timeout' => 5,
    ]]);
    $res = @file_get_contents('https://sms.example.com/v1/send', false, $ctx);
    return $res !== false;
}
