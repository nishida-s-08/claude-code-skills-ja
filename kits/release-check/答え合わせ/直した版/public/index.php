<?php
require __DIR__ . '/../app/config.php';
?>
<!doctype html>
<html lang="ja">
<head><meta charset="utf-8"><title>体験レッスンの予約</title></head>
<body>
<h1>体験レッスンの予約</h1>
<form method="post" action="reserve.php">
  <label>日時 <select name="slot"><?php foreach (open_slots() as $s): ?><option><?= h($s) ?></option><?php endforeach; ?></select></label>
  <label>お名前 <input name="name" required maxlength="50"></label>
  <label>電話番号 <input name="phone" type="tel" required maxlength="20"></label>
  <label>ご要望 <textarea name="memo" maxlength="500"></textarea></label>
  <button>予約する</button>
</form>
</body>
</html>
