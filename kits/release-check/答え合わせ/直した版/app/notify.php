<?php
// 予約した人に SMS を送る。届かなかったら false を返すので、呼ぶ側で必ず確かめる
function send_sms(string $phone, string $text): bool {
    $ctx = stream_context_create(['http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\nAuthorization: Bearer " . SMS_API_KEY,
        'content' => json_encode(['to' => $phone, 'text' => $text], JSON_UNESCAPED_UNICODE),
        'timeout' => 5,
    ]]);
    return @file_get_contents(SMS_URL, false, $ctx) !== false;
}
