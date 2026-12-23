<?php
// 予約の控えを作る（動いているあいだでも壊れない形で写す）。1日1回、サーバーの定期実行で動かす
//   php tools/backup.php
// 戻すとき：受付を止めて、控えを data/reserve.sqlite に置きかえる
require __DIR__ . '/../app/config.php';
$dir = DATA_DIR . '/backup';
if (!is_dir($dir)) mkdir($dir, 0700, true);
$file = $dir . '/reserve_' . date('Ymd_His') . '.sqlite';
db()->exec('VACUUM INTO ' . db()->quote($file));
$n = (new PDO('sqlite:' . $file))->query('SELECT COUNT(*) FROM reservations')->fetchColumn();
echo basename($file) . "：$n 件\n";
