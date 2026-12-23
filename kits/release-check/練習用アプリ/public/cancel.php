<?php
require __DIR__ . '/../app/config.php';
$id = (int)($_GET['id'] ?? 0);
$st = db()->prepare('DELETE FROM reservations WHERE id = ?');
$st->execute([$id]);
app_log("取り消し id=$id");
echo '予約を取り消しました';
