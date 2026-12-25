// Staging doğrulaması: test derlemesi (dist-staging) gerçek staging projesine bağlanır. Gerçek veri ve canlı proje kullanılmaz.
// Üç rolle gerçek giriş için STAGING_SIFRE zorunludur; tanımlı değilse test kalır. Şifre depoda durmaz.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
const KOK = resolve(import.meta.dirname, '../..'), DIST = join(KOK, 'dist-staging');
const m = readFileSync(join(KOK, 'src/lib/ortam.ts'), 'utf8');
const [, canli, test] = m.match(/SUPABASE_URL = .*?'(https:[^']+)' : '(https:[^']+)'/), anahtar = m.match(/SUPABASE_KEY = .*? : '([^']+)'/)[1];
let kaldi = 0;
const bak = (ad, ok, bilgi = '') => { if (!ok) kaldi++; console.log(`${ok ? '✓' : '✗'} ${ad}${ok ? '' : `  → ${bilgi}`}`); };
const cagir = async (yol, govde) => { const r = await fetch(`${test}/rest/v1/${yol}`, { method: govde ? 'POST' : 'GET', headers: { apikey: anahtar, 'content-type': 'application/json' }, body: govde ? JSON.stringify(govde) : undefined }); return `${r.status} ${(await r.text()).slice(0, 160)}`; };

for (const t of ['profiles', 'messages', 'wellness', 'client_ops']) { const r = await cagir(`${t}?limit=1`); bak(`staging: ${t} tablosu var, oturumsuz okunamaz`, /42501/.test(r), r); }
for (const [f, g] of [['cancel_booking', { appt: 1 }], ['book_slot', { slot: 1, target: 'b0000000-0000-0000-0000-000000000001' }], ['insert_once', { p_op: 'b0000000-0000-4000-8000-000000000001', p_table: 'club_logs', p_rows: [{}] }]]) { const r = await cagir(`rpc/${f}`, g); bak(`staging: ${f} güncel, oturumsuz çağrılamaz`, /42501/.test(r), r); }

const TABAN = '/Akm-performans/staging', TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json' };
const srv = createServer((q, r) => { let f = join(DIST, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(TABAN.length)); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) f = join(DIST, 'index.html'); r.writeHead(200, { 'content-type': TIP[extname(f)] ?? 'application/octet-stream' }); createReadStream(f).pipe(r); }).listen(8210, '127.0.0.1');
const b = await pw.chromium.launch();
const ac = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'tr-TR' }); const p = await c.newPage(); const canliya = []; p.on('request', (q) => { if (q.url().startsWith(canli)) canliya.push(q.url()); }); await p.goto(`http://127.0.0.1:8210${TABAN}/`); await p.getByRole('button', { name: /G[İi]R[İi][Şş] YAP/i }).first().waitFor({ timeout: 30000 }); return { c, p, canliya }; };
const gir = async (p, e, s) => { const i = p.locator('input'); await i.nth(0).fill(e); await i.nth(1).fill(s); await p.getByRole('button', { name: /G[İi]R[İi][Şş] YAP/i }).last().click(); };
try {
  const { c, p, canliya } = await ac(); const metin = () => p.evaluate(() => document.body.innerText);
  bak('staging sayfası: test sürümü olduğu yazar', /TEST SÜRÜMÜ/.test(await metin()));
  await gir(p, 'olmayan@test.local', 'yanlis-sifre'); await p.getByText('E-posta veya şifre hatalı').waitFor({ timeout: 20000 }).catch(() => {});
  bak('staging sayfası: giriş staging hesap sunucusuna gider', /E-posta veya şifre hatalı/.test(await metin()), (await metin()).slice(0, 200));
  bak('staging sayfası: canlıya hiç istek gitmez', !canliya.length, canliya[0]);
  bak('staging sayfası: cihaz hafızası ayrı', await p.evaluate(() => Object.keys(localStorage).every((k) => k.startsWith('test:'))), await p.evaluate(() => Object.keys(localStorage).join()));
  await c.close();
  if (process.env.STAGING_SIFRE) for (const [e, y] of [['antrenor', '/panel'], ['sporcu1', '/ana'], ['veli1', '/cocugum']]) {
    const { c: c2, p: p2, canliya: k2 } = await ac(); await gir(p2, `${e}@test.local`, process.env.STAGING_SIFRE);
    await p2.waitForURL(`**${y}`, { timeout: 25000 }).catch(() => {}); bak(`staging: ${e} girer, ${y} açılır, canlıya istek yok`, p2.url().endsWith(y) && !k2.length, p2.url()); await c2.close();
  } else bak('staging: üç rolle giriş denendi', false, 'STAGING_SIFRE tanımlı değil (GitHub → Settings → Secrets and variables → Actions)');
} catch (e) { bak('staging sayfası açılır', false, e.message.slice(0, 300)); }
await b.close(); srv.close();
console.log(`Staging: ${kaldi} kaldı`); process.exit(kaldi ? 1 : 0);
