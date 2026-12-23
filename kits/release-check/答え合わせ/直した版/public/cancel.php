<?php
require __DIR__ . '/../app/config.php';
$t = $_POST['t'] ?? $_GET['t'] ?? '';
if (!is_string($t) || !preg_match('/^[0-9a-f]{32}$/', $t)) page('取り消し', '<p>アドレスが正しくありません。</p>', 404);
$st = db()->prepare('SELECT id, slot FROM reservations WHERE token = ? AND canceled_at IS NULL');
$st->execute([$t]);
$r = $st->fetch(PDO::FETCH_ASSOC);
if (!$r) page('取り消し', '<p>取り消せる予約が見つかりません。</p>', 404);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // 行は消さずに印を付ける。まちがえても戻せる
    db()->prepare('UPDATE reservations SET canceled_at = ? WHERE id = ?')->execute([date('Y-m-d H:i:s'), $r['id']]);
    app_log('取り消し id=' . $r['id']);
    page('取り消し', '<p>予約を取り消しました。</p>');
}
// 開いただけでは消さない（SMS アプリの先読みで消えるのを防ぐ）
page('取り消し', '<p>' . h($r['slot']) . ' の予約を取り消しますか。</p><form method="post"><input type="hidden" name="t" value="' . h($t) . '"><button>取り消す</button></form>');
