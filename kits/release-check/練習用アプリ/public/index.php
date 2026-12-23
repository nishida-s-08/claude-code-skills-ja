<?php
require __DIR__ . '/../app/config.php';
$today = date('Y-m-d');
$slots = [];
for ($i = 1; $i <= 7; $i++) {
    $slots[] = date('Y-m-d', strtotime("$today +$i day")) . ' 17:00';
}
?>
<!doctype html>
<html lang="ja">
<head><meta charset="utf-8"><title>体験レッスンの予約</title></head>
<body>
<h1>体験レッスンの予約</h1>
<form method="post" action="reserve.php">
  <label>日時 <select name="slot"><?php foreach ($slots as $s): ?><option><?= h($s) ?></option><?php endforeach; ?></select></label>
  <label>お名前 <input name="name" required></label>
  <label>電話番号 <input name="phone" required></label>
  <label>ご要望 <textarea name="memo"></textarea></label>
  <button>予約する</button>
</form>
</body>
</html>
