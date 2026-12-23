<?php
require __DIR__ . '/../app/config.php';
session_start();

if (isset($_POST['logout'])) {
    $_SESSION = [];
    session_destroy();
    page('ログアウト', '<p>ログアウトしました。</p>');
}
if (is_string($_POST['password'] ?? null)) {
    if (!allow('login', 10, 900)) page('ログイン', '<p>試した回数が多すぎます。15分ほどおいてください。</p>', 429);
    if (ADMIN_PASSWORD_HASH !== '' && password_verify($_POST['password'], ADMIN_PASSWORD_HASH)) {
        session_regenerate_id(true);
        $_SESSION['admin'] = true;
    }
}
if (empty($_SESSION['admin'])) {
    page('ログイン', '<form method="post"><input type="password" name="password"><button>ログイン</button></form>');
}

$q = is_string($_GET['q'] ?? null) ? $_GET['q'] : '';
$st = db()->prepare('SELECT * FROM reservations WHERE canceled_at IS NULL AND instr(name, ?) > 0 ORDER BY slot');
$st->execute([$q]);
$rows = $st->fetchAll(PDO::FETCH_ASSOC);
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
<tr><td><?= h($r['slot']) ?></td><td><?= h($r['name']) ?></td><td><?= h($r['phone']) ?></td><td><?= nl2br(h($r['memo'])) ?></td></tr>
<?php endforeach; ?>
</table>
<form method="post"><button name="logout" value="1">ログアウト</button></form>
</body>
</html>
