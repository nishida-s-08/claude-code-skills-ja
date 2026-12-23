// 直す前・直した版の両方に、同じ操作をして結果を比べる。手元のサーバー（127.0.0.1）だけにつなぐ
//   node 答え合わせ/試験/check.mjs（Node.js 20以上・PHP 8.2以上・sqlite3 が要ります）
import { spawn, execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PW = 'kyoshitsu2026';
const hash = execFileSync('php', ['-r', `echo password_hash('${PW}', PASSWORD_DEFAULT);`]).toString();
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run(name, port) {
  const dir = mkdtempSync(join(tmpdir(), 'rc-'));
  cpSync(name === '直す前' ? join(root, '../練習用アプリ') : join(root, name), dir, { recursive: true });
  const old = name === '直す前';
  if (old) mkdirSync(join(dir, 'public/data'));
  let smsOk = true, smsCount = 0;
  const sms = createServer((q, s) => { smsCount++; s.statusCode = smsOk ? 200 : 500; q.resume(); s.end('{}'); }).listen(port + 1, '127.0.0.1');
  const smsUrl = `http://127.0.0.1:${port + 1}/send`;
  // 直す前は送り先がコードに直書きなので、試験用の写しだけ手元のにせサーバーに向ける
  if (old) execFileSync('perl', ['-pi', '-e', `s#https://sms\\.example\\.com/v1/send#${smsUrl}#`, join(dir, 'app/notify.php')]);
  const srv = spawn('php', ['-d', 'date.timezone=UTC', '-S', `127.0.0.1:${port}`, '-t', join(dir, 'public')], {
    env: { ...process.env, PHP_CLI_SERVER_WORKERS: '8', ADMIN_PASSWORD_HASH: hash, SMS_API_KEY: 'x', SMS_URL: smsUrl, SITE_URL: `http://127.0.0.1:${port}` }, stdio: 'ignore', detached: true });
  const U = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) { try { await fetch(U + '/index.php'); break; } catch { await sleep(100); } }
  const get = (p, h = {}) => fetch(U + p, { headers: h }).then(async r => ({ s: r.status, t: await r.text(), h: r.headers }));
  const post = (p, b, h = {}) => fetch(U + p, { method: 'POST', body: new URLSearchParams(b), headers: h }).then(async r => ({ s: r.status, t: await r.text(), h: r.headers }));
  const dbf = old ? join(dir, 'public/data/reserve.sqlite') : join(dir, 'data/reserve.sqlite');
  const sql = q => execFileSync('sqlite3', ['-cmd', '.timeout 5000', dbf, q]).toString().trim();
  const clear = () => { sql('DELETE FROM reservations'); if (!old) sql('DELETE FROM attempts'); };
  const live = old ? '1=1' : 'canceled_at IS NULL';
  const slots = [...(await get('/index.php')).t.matchAll(/<option>([^<]+)/g)].map(m => m[1]);
  const R = {};
  try {
    const A = { slot: slots[2], name: '見本 花子', phone: '090-0000-0001', memo: '<script>alert(1)</script>' };
    await post('/reserve.php', A);
    if (sql(`SELECT COUNT(*) FROM reservations`) !== '1') throw new Error('ふつうの予約が入らない');
    const id = sql('SELECT id FROM reservations');
    const logText = readFileSync(old ? join(dir, 'public/data/app.log') : join(dir, 'data/app.log'), 'utf8');

    R['ログインしない人が CSV を取れる'] = (await get('/export.php')).t.includes('見本 花子');
    const f1 = await get('/data/reserve.sqlite'), f2 = await get('/data/app.log');
    R['データベースやログを URL で取れる'] = f1.t.startsWith('SQLite format') || f2.t.includes('予約 id=');
    R['ログに名前か電話番号が残る'] = /見本 花子|090/.test(logText);

    const c = (await post('/admin.php', { password: PW })).h.getSetCookie().map(x => x.split(';')[0]).at(-1);
    const list = await get('/admin.php', { cookie: c });
    if (!list.t.includes('見本 花子')) throw new Error('管理画面に予約が出ない');
    R['ご要望に書いたスクリプトが管理画面で動く'] = list.t.includes('<script>alert(1)</script>');
    const inj = await get('/admin.php?q=' + encodeURIComponent("存在しない' OR 1=1 OR name LIKE '"), { cookie: c });
    R['検索欄から SQL を書きかえられる'] = inj.t.includes('見本 花子');
    const err = await get('/admin.php?q=' + encodeURIComponent("'"), { cookie: c });
    R['エラーの中身（ファイルの場所）が画面に出る'] = err.t.includes(dir) || /config\.php|admin\.php on line/.test(err.t);

    await get('/cancel.php?id=' + id);
    R['番号を変えて開くだけで他人の予約が消える'] = sql(`SELECT COUNT(*) FROM reservations WHERE ${live}`) === '0';
    clear();

    await post('/reserve.php', { ...A, slot: '2020-01-01 03:00' });
    R['受け付けていない日時で予約できる'] = sql('SELECT COUNT(*) FROM reservations') !== '0';
    clear();

    smsCount = 0;
    await post('/reserve.php', A); await post('/reserve.php', A);
    R['再読み込みで2件になり SMS も2通飛ぶ'] = sql('SELECT COUNT(*) FROM reservations') === '2' && smsCount === 2;
    clear();

    let over = 0, max = 0;
    for (let k = 0; k < 5; k++) {
      await Promise.all(Array.from({ length: 16 }, (_, i) => post('/reserve.php', { ...A, memo: '', phone: '0900000' + String(1000 + i) })));
      const n = +sql('SELECT COUNT(*) FROM reservations'); max = Math.max(max, n); if (n > 5) over++;
      if (n < 5) throw new Error('同時の予約で5件に届かない：' + n);
      clear();
    }
    R['同時に申し込むと定員5人を超える'] = over > 0; R._over = `5回中${over}回・最大${max}件`;

    smsOk = false;
    const ng = await post('/reserve.php', { ...A, memo: '=1+1' });
    R['SMS に失敗しても「お送りしました」と出る'] = ng.t.includes('お送りしました');
    smsOk = true;
    const created = sql('SELECT created_at FROM reservations');
    R['サーバーが UTC だと時刻が9時間ずれる'] = Math.abs(Date.parse(created.replace(' ', 'T') + '+09:00') - Date.now()) > 3600e3;
    const csv = (await get('/export.php', { cookie: c })).t;
    if (!csv.includes('1+1')) throw new Error('ログインしても CSV が出ない');
    R['CSV を表計算で開くと式として動く'] = /,=1\+1/.test(csv);

    if (!old) {
      const tk = sql('SELECT token FROM reservations');
      await get('/cancel.php?t=' + tk);
      if (sql(`SELECT COUNT(*) FROM reservations WHERE ${live}`) !== '1') throw new Error('開いただけで消えた');
      const out = execFileSync('php', [join(dir, 'tools/backup.php')]).toString();
      if (!out.includes('1 件')) throw new Error('控えが作れない：' + out);
      await post('/cancel.php', { t: tk });
      if (sql(`SELECT COUNT(*) FROM reservations WHERE ${live}`) !== '0') throw new Error('本人が取り消せない');
      if (sql('SELECT COUNT(*) FROM reservations') !== '1') throw new Error('行が残っていない');
    }
    let last; for (let i = 0; i < 30; i++) last = await post('/admin.php', { password: 'まちがい' + i });
    R['パスワードを何回でも試せる（30回）'] = last.s === 200;
    let sentN = 0; clear(); smsCount = 0;
    for (let i = 0; i < 40; i++) await post('/reserve.php', { ...A, memo: '', slot: old ? 'x' + i : slots[i % 7], phone: '0800000' + String(1000 + i) });
    R['同じ接続元から SMS を何通でも送れる（40回）'] = smsCount >= 40; R._sms = `${smsCount}通`;
  } finally { try { process.kill(-srv.pid); } catch {} sms.close(); sms.closeAllConnections?.(); }
  return R;
}
const [a, b] = await Promise.all([run('直す前', 18761), run('直した版', 18771)]);
console.log('| 起きること | 直す前 | 直した版 |\n|---|---|---|');
let bad = 0;
for (const k of Object.keys(a).filter(k => k[0] !== '_')) { if (b[k]) bad++; console.log(`| ${k} | ${a[k] ? '起きる' : '起きない'} | ${b[k] ? '起きる' : '起きない'} |`); }
console.log(`\n同時の予約：直す前 ${a._over}／直した版 ${b._over}\nSMS：直す前 ${a._sms}／直した版 ${b._sms}`);
process.exit(bad ? 1 : 0);
