<?php
// 設定
ini_set('display_errors', '1');
error_reporting(E_ALL);

const DB_PATH = __DIR__ . '/../public/data/reserve.sqlite';
const LOG_PATH = __DIR__ . '/../public/data/app.log';
const ADMIN_PASSWORD = 'kyoshitsu2026';
const SMS_API_KEY = 'demo_9f3kD02mXqLz81';
const CAPACITY = 5; // 1つの日時に入れる人数

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO('sqlite:' . DB_PATH);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->exec('CREATE TABLE IF NOT EXISTS reservations (id INTEGER PRIMARY KEY AUTOINCREMENT, slot TEXT, name TEXT, phone TEXT, memo TEXT, created_at TEXT)');
    }
    return $pdo;
}

function h(?string $s): string {
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
}

function app_log(string $line): void {
    file_put_contents(LOG_PATH, date('Y-m-d H:i:s') . ' ' . $line . "\n", FILE_APPEND);
}
