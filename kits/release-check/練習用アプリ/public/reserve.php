<?php
require __DIR__ . '/../app/config.php';
require __DIR__ . '/../app/notify.php';

$slot = $_POST['slot'] ?? '';
$name = trim($_POST['name'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$memo = trim($_POST['memo'] ?? '');
if ($slot === '' || $name === '' || $phone === '') {
    http_response_code(400);
    exit('入力が足りません');
}

$st = db()->prepare('SELECT COUNT(*) FROM reservations WHERE slot = ?');
$st->execute([$slot]);
if ((int)$st->fetchColumn() >= CAPACITY) {
    exit('この日時は満席です');
}

$st = db()->prepare('INSERT INTO reservations (slot, name, phone, memo, created_at) VALUES (?, ?, ?, ?, ?)');
$st->execute([$slot, $name, $phone, $memo, date('Y-m-d H:i:s')]);
$id = db()->lastInsertId();

app_log("予約 id=$id name=$name phone=$phone");
send_sms($phone, "$slot の予約を受け付けました。取り消し：https://example.com/cancel.php?id=$id");
?>
<!doctype html>
<html lang="ja">
<head><meta charset="utf-8"><title>予約完了</title></head>
<body>
<p><?= h($name) ?> 様の予約が完了しました。確認の SMS をお送りしました。</p>
</body>
</html>
