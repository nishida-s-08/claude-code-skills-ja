<?php
require __DIR__ . '/../app/config.php';
header('Content-Type: text/csv; charset=UTF-8');
header('Content-Disposition: attachment; filename="reservations.csv"');
$out = fopen('php://output', 'w');
fputcsv($out, ['日時', '名前', '電話', 'ご要望'], ',', '"', '');
foreach (db()->query('SELECT slot, name, phone, memo FROM reservations ORDER BY slot', PDO::FETCH_NUM) as $r) {
    fputcsv($out, $r, ',', '"', '');
}
