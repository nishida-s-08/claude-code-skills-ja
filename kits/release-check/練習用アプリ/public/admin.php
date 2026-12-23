<?php
require __DIR__ . '/../app/config.php';
session_start();

if (($_POST['password'] ?? '') === ADMIN_PASSWORD) {
    session_regenerate_id(true);
    $_SESSION['admin'] = true;
}
if (empty($_SESSION['admin'])) {
    echo '<form method="post"><input type="password" name="password"><button>ログイン</button></form>';
    exit;
}

$q = $_GET['q'] ?? '';
$sql = 'SELECT * FROM reservations';
if ($q !== '') {
    $sql .= " WHERE name LIKE '%" . $q . "%'";
}
$rows = db()->query($sql . ' ORDER BY slot')->fetchAll(PDO::FETCH_ASSOC);
?>
<!doctype html>
<html lang="ja">
<head><meta charset="utf-8"><title>予約の一覧</title></head>
<body>
<h1>予約の一覧</h1>
<form><input name="q" value="<?= h($q) ?>"><button>さがす</button></form>
<p><a href="export.php">CSV を保存</a></p>
<table border="1">
<tr><th>日時</th><th>名前</th><th>電話</th><th>ご要望</th></tr>
<?php foreach ($rows as $r): ?>
<tr><td><?= h($r['slot']) ?></td><td><?= h($r['name']) ?></td><td><?= h($r['phone']) ?></td><td><?= nl2br($r['memo']) ?></td></tr>
<?php endforeach; ?>
</table>
</body>
</html>
