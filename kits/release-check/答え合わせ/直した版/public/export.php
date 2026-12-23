<?php
require __DIR__ . '/../app/config.php';
require_admin();
header('Content-Type: text/csv; charset=UTF-8');
header('Content-Disposition: attachment; filename="reservations.csv"');
$out = fopen('php://output', 'w');
fwrite($out, "\xEF\xBB\xBF"); // Excel で文字化けしないように
fputcsv($out, ['日時', '名前', '電話', 'ご要望'], ',', '"', '');
foreach (db()->query('SELECT slot, name, phone, memo FROM reservations WHERE canceled_at IS NULL ORDER BY slot', PDO::FETCH_NUM) as $r) {
    // = + - @ などで始まる値は、表計算で式として動かないように ' を付ける
    fputcsv($out, array_map(fn($v) => preg_match('/^[=+\-@\t\r]/', (string)$v) ? "'" . $v : $v, $r), ',', '"', '');
}
