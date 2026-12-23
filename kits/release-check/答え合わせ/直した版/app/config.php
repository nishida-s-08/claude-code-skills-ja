<?php
// 設定。鍵とパスワードはコードに書かず、環境変数から読む
ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);
date_default_timezone_set('Asia/Tokyo');
session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Lax',
    'secure' => ($_SERVER['HTTPS'] ?? '') === 'on',
]);

define('DATA_DIR', getenv('DATA_DIR') ?: __DIR__ . '/../data'); // 公開フォルダの外
define('ADMIN_PASSWORD_HASH', (string)getenv('ADMIN_PASSWORD_HASH')); // password_hash() で作った値
define('SMS_API_KEY', (string)getenv('SMS_API_KEY'));
define('SMS_URL', getenv('SMS_URL') ?: 'https://sms.example.com/v1/send');
define('SITE_URL', rtrim(getenv('SITE_URL') ?: 'https://example.com', '/'));
const CAPACITY = 5; // 1つの日時に入れる人数

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        if (!is_dir(DATA_DIR)) mkdir(DATA_DIR, 0700, true);
        $pdo = new PDO('sqlite:' . DATA_DIR . '/reserve.sqlite');
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->exec('PRAGMA busy_timeout = 5000');
        $pdo->exec('CREATE TABLE IF NOT EXISTS reservations (id INTEGER PRIMARY KEY AUTOINCREMENT, slot TEXT, name TEXT, phone TEXT, memo TEXT, token TEXT UNIQUE, created_at TEXT, canceled_at TEXT)');
        $pdo->exec('CREATE UNIQUE INDEX IF NOT EXISTS one_per_phone ON reservations (slot, phone) WHERE canceled_at IS NULL');
        $pdo->exec('CREATE TABLE IF NOT EXISTS attempts (kind TEXT, who TEXT, at INTEGER)');
    }
    return $pdo;
}

function h(?string $s): string {
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
}

/** ログには名前と電話番号を書かない */
function app_log(string $line): void {
    file_put_contents(DATA_DIR . '/app.log', date('Y-m-d H:i:s') . ' ' . $line . "\n", FILE_APPEND | LOCK_EX);
}

/** 予約を受け付ける日時。画面と保存の両方で同じ一覧を使う */
function open_slots(): array {
    $slots = [];
    for ($i = 1; $i <= 7; $i++) $slots[] = date('Y-m-d', strtotime("today +$i day")) . ' 17:00';
    return $slots;
}

/** 回数の上限。$seconds 秒のあいだに $max 回を超えたら false */
function allow(string $kind, int $max, int $seconds): bool {
    $who = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '');
    db()->exec('BEGIN IMMEDIATE');
    db()->prepare('DELETE FROM attempts WHERE at < ?')->execute([time() - 86400]);
    $st = db()->prepare('SELECT COUNT(*) FROM attempts WHERE kind = ? AND who = ? AND at > ?');
    $st->execute([$kind, $who, time() - $seconds]);
    $ok = (int)$st->fetchColumn() < $max;
    if ($ok) db()->prepare('INSERT INTO attempts VALUES (?, ?, ?)')->execute([$kind, $who, time()]);
    db()->exec('COMMIT');
    return $ok;
}

function page(string $title, string $body, int $code = 200): never {
    http_response_code($code);
    header('Referrer-Policy: no-referrer');
    echo '<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>' . h($title) . '</title></head><body>' . $body . '</body></html>';
    exit;
}

/** 管理用の入口は、必ずこれを最初に呼ぶ */
function require_admin(): void {
    session_start();
    if (!empty($_SESSION['admin'])) return;
    page('ログイン', '<p>ログインが必要です。<a href="admin.php">ログイン画面へ</a></p>', 403);
}
