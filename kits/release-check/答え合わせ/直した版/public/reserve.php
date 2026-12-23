<?php
require __DIR__ . '/../app/config.php';
require __DIR__ . '/../app/notify.php';

function field(string $k): string {
    return is_string($_POST[$k] ?? null) ? trim($_POST[$k]) : '';
}
$slot = field('slot');
$name = field('name');
$phone = preg_replace('/[^0-9]/', '', mb_convert_kana(field('phone'), 'n'));
$memo = field('memo');

if (!in_array($slot, open_slots(), true)) page('予約', '<p>この日時は受け付けていません。</p>', 400);
if ($name === '' || mb_strlen($name) > 50 || mb_strlen($memo) > 500) page('予約', '<p>お名前とご要望を確かめてください。</p>', 400);
if (!preg_match('/^0[5789]0\d{8}$/', $phone)) page('予約', '<p>SMS を受け取れる電話番号を入れてください。</p>', 400);
if (!allow('reserve', 20, 3600)) page('予約', '<p>しばらく時間をおいてから、もう一度お試しください。</p>', 429);

// 数えるところから保存まで、ほかの予約を割りこませない
$db = db();
$db->exec('BEGIN IMMEDIATE');
$st = $db->prepare('SELECT COUNT(*) FROM reservations WHERE slot = ? AND phone = ? AND canceled_at IS NULL');
$st->execute([$slot, $phone]);
if ((int)$st->fetchColumn() > 0) {
    $db->exec('ROLLBACK');
    page('予約', '<p>この日時のご予約は、すでに受け付けています。</p>');
}
$st = $db->prepare('SELECT COUNT(*) FROM reservations WHERE slot = ? AND canceled_at IS NULL');
$st->execute([$slot]);
if ((int)$st->fetchColumn() >= CAPACITY) {
    $db->exec('ROLLBACK');
    page('予約', '<p>この日時は満席です。</p>');
}
$token = bin2hex(random_bytes(16));
$db->prepare('INSERT INTO reservations (slot, name, phone, memo, token, created_at) VALUES (?, ?, ?, ?, ?, ?)')
   ->execute([$slot, $name, $phone, $memo, $token, date('Y-m-d H:i:s')]);
$id = $db->lastInsertId();
$db->exec('COMMIT');

$url = SITE_URL . '/cancel.php?t=' . $token;
$sent = send_sms($phone, "$slot の予約を受け付けました。取り消し：$url");
app_log("予約 id=$id SMS=" . ($sent ? '送信' : '失敗'));

$body = '<p>' . h($name) . ' 様の予約が完了しました。</p>';
$body .= $sent
    ? '<p>確認の SMS をお送りしました。</p>'
    : '<p>確認の SMS を送れませんでした。予約は入っています。取り消すときは、次のアドレスを使ってください（控えておいてください）。<br>' . h($url) . '</p>';
page('予約完了', $body);
