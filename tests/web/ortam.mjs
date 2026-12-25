// Ekran testlerinin ortamı: derlenmiş uygulama + gerçek PostgREST + gerçek migration'larla kurulmuş yerel PostgreSQL.
// Canlı Supabase'e hiçbir istek gitmez: tarayıcının bütün Supabase istekleri burada karşılanır.
import { execFileSync, spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
export const KOK = resolve(import.meta.dirname, '../..');
const DIST = join(KOK, 'dist');
const DB = process.env.TEST_DB ?? 'akm_web';
const GIZLI = 'yalniz-test-icin-en-az-otuz-iki-karakter-anahtar';
// Derlemenin hangi ortama ait olduğu surum.json'da yazar; o adrese giden bütün istekler burada yerel sunucuya çevrilir
const SURUM = JSON.parse(readFileSync(join(DIST, 'surum.json'), 'utf8'));
const URLS = readFileSync(join(KOK, 'src/lib/ortam.ts'), 'utf8').match(/SUPABASE_URL = .*?'(https:[^']+)' : '(https:[^']+)'/);
const SUPA = URLS[SURUM.ortam === 'production' ? 1 : 2];
const ON = SURUM.ortam === 'production' ? '' : 'test:'; // cihaz hafızası adı (src/lib/ortam.ts)
const REF = new URL(SUPA).hostname.split('.')[0];
export const KISI = {
  antrenor: 'a0000000-0000-0000-0000-000000000001', sporcu1: 'b0000000-0000-0000-0000-000000000001', sporcu2: 'b0000000-0000-0000-0000-000000000002',
  onaysiz: 'b0000000-0000-0000-0000-000000000003', veli1: 'c0000000-0000-0000-0000-000000000001',
};
export const sql = (q) => execFileSync('psql', ['-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-d', DB, '-c', q], { encoding: 'utf8' }).trim();
export const pdfYap = async (html) => { const p = await tarayici.newPage(); await p.setContent(html); const b = await p.pdf(); await p.close(); return b; };
export const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
export async function oluncaya(f, ms = 15000) { const t = Date.now(); let v; for (;;) { v = await f(); if (v || Date.now() - t > ms) return v; await bekle(150); } }

const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
export const jeton = (sub, sn = 36000, role = 'authenticated') => {
  const g = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub, role, aud: 'authenticated', exp: Math.floor(Date.now() / 1000) + sn, n: Math.random() })}`;
  return `${g}.${createHmac('sha256', GIZLI).update(g).digest('base64url')}`;
};
/** Veritabanına tarayıcısız, o kişinin yetkisiyle istek: { s: durum, g: gövde } */
export async function api(kisi, yol, method = 'GET', govde) {
  const r = await fetch(`${API}/${yol}`, { method, headers: { ...(kisi ? { authorization: `Bearer ${jeton(kisi)}` } : {}), 'content-type': 'application/json', prefer: 'return=representation' }, body: govde ? JSON.stringify(govde) : undefined });
  const t = await r.text(); let g; try { g = JSON.parse(t); } catch { g = t; }
  return { s: r.status, g };
}
export const apiAdresi = () => API;
const kullanici = (id) => ({ id, aud: 'authenticated', role: 'authenticated', email: 'test@test.local', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' });
const oturum = (id) => ({ access_token: jeton(id), refresh_token: 'yenile', expires_in: 36000, expires_at: Math.floor(Date.now() / 1000) + 36000, token_type: 'bearer', user: kullanici(id) });

let API, SITE, pgrst, web, tarayici;
export async function baslat(port) {
  // Test bir alt klasörde yayınlanan derlemeyi de açabilsin (GitHub Pages: /Akm-performans)
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const taban = html.match(/src="(.*?)\/_expo\//)?.[1] ?? '';
  const TIP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json' };
  web = createServer((q, r) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(taban.length);
    let f = join(DIST, p);
    if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) f = join(DIST, 'index.html');
    r.writeHead(200, { 'content-type': TIP[extname(f)] ?? 'application/octet-stream' }); createReadStream(f).pipe(r);
  }).listen(port, '127.0.0.1');
  SITE = `http://127.0.0.1:${port}${taban}`; API = `http://127.0.0.1:${port + 1}`;
  pgrst = spawn(process.env.POSTGREST ?? 'postgrest', [], { stdio: ['ignore', 'ignore', 'ignore'], env: { ...process.env, PGRST_DB_URI: `postgresql://${process.env.PGUSER ?? 'postgres'}${process.env.PGPASSWORD ? `:${process.env.PGPASSWORD}` : ''}@${process.env.PGHOST ?? '127.0.0.1'}:${process.env.PGPORT ?? 5432}/${DB}`,
    PGRST_DB_SCHEMAS: 'public', PGRST_DB_EXTRA_SEARCH_PATH: 'public,extensions', PGRST_DB_ANON_ROLE: 'anon', PGRST_JWT_SECRET: GIZLI, PGRST_DB_MAX_ROWS: '1000', PGRST_SERVER_HOST: '127.0.0.1', PGRST_SERVER_PORT: String(port + 1), PGRST_LOG_LEVEL: 'crit' } });
  const ok = await oluncaya(async () => { try { return (await fetch(`${API}/profiles?limit=1`, { headers: { authorization: `Bearer ${jeton(KISI.antrenor)}` } })).ok; } catch { return false; } }, 20000);
  if (!ok) throw new Error('PostgREST açılmadı');
  tarayici = await pw.chromium.launch();
}
export async function bitir() { await tarayici?.close(); pgrst?.kill(); web?.close(); }

/** Yeni cihaz (tarayıcı bağlamı). ag.kural(istek) bir hata döndürürse istek o şekilde bozulur. */
export async function cihaz(kisi, { w = 390, h = 844 } = {}) {
  const ctx = await tarayici.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
  const kim = () => simdiki;
  const ag = { kural: null, ozel: null, yenileme: true, yazma: [], bozuk: [] };
  await ctx.route((u) => !u.href.startsWith('http://127.0.0.1'), async (route) => {
    const q = route.request(), u = new URL(q.url());
    if (u.origin !== SUPA) return route.abort();
    const yol = u.pathname;
    try {
      if (yol.startsWith('/auth/v1/')) {
        if (yol.endsWith('/user')) return await route.fulfill({ json: kullanici(kim()) });
        if (yol.endsWith('/token')) return ag.yenileme ? await route.fulfill({ json: oturum(kim()) }) : await route.fulfill({ status: 400, json: { code: 'refresh_token_not_found', message: 'Invalid Refresh Token' } });
        return await route.fulfill({ status: 204, body: '' });
      }
      const o = await ag.ozel?.({ yol, method: q.method(), body: q.postData() ?? '', basliklar: q.headers() }); // dosya deposu ve sunucu fonksiyonları
      if (o) return await route.fulfill({ status: o.status ?? 200, json: o.json ?? {}, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
      if (!yol.startsWith('/rest/v1/')) return await route.fulfill({ status: 404, json: { message: 'testte yok' } });
      const yaz = !['GET', 'HEAD', 'OPTIONS'].includes(q.method());
      const f = ag.kural?.({ yol, yaz, method: q.method(), body: q.postData() ?? '' });
      if (yaz) ag.yazma.push({ yol, f });
      if (f === 'kopuk') return await route.abort('internetdisconnected');
      if (typeof f === 'number') return await route.fulfill({ status: f, json: { message: f === 401 ? 'JWT expired' : 'geçici hata' } });
      const h2 = { ...q.headers() }; delete h2.host; delete h2['accept-encoding'];
      const r = await fetch(API + yol.slice('/rest/v1'.length) + u.search, { method: q.method(), headers: h2, body: yaz ? q.postData() ?? undefined : undefined });
      const govde = Buffer.from(await r.arrayBuffer());
      if (r.status >= 400) ag.bozuk.push(`${r.status} ${q.method()} ${yol.slice(9)}${u.search.slice(0, 90)} ${govde.toString().slice(0, 140)}`);
      if (f === 'cevap-kayip') return await route.abort('connectionreset'); // sunucu yazdı, cevap cihaza ulaşmadı
      const hs = Object.fromEntries([...r.headers].filter(([k]) => !['content-encoding', 'transfer-encoding', 'content-length'].includes(k)));
      await route.fulfill({ status: r.status, headers: { ...hs, 'access-control-allow-origin': '*', 'access-control-expose-headers': '*' }, body: govde });
    } catch (e) { if (!/closed|handled/i.test(e.message)) throw e; }
  });
  if (kisi) await ctx.addInitScript(([k, v]) => { if (!localStorage.getItem('t-giris')) { localStorage.setItem(k, v); localStorage.setItem('t-giris', '1'); } }, [`${ON}sb-${REF}-auth-token`, JSON.stringify(oturum(kisi))]);
  const hatalar = [];
  const sekme = async (yol) => { const p = await ctx.newPage(); p.on('pageerror', (e) => hatalar.push(e.message)); await p.goto(SITE + yol); return p; };
  const git = (p, yol) => p.goto(SITE + yol);
  // Bu cihazda başka hesapla giriş yapılmış gibi
  let simdiki = kisi;
  const gir = async (p, id) => { simdiki = id; await p.evaluate(([k, v]) => localStorage.setItem(k, v), [`${ON}sb-${REF}-auth-token`, JSON.stringify(oturum(id))]); };
  const adres = (p) => new URL(p.url()).pathname.slice(new URL(SITE).pathname.replace(/\/$/, '').length) || '/';
  return { ctx, ag, hatalar, sekme, git, gir, adres, kapat: () => ctx.close() };
}
export const kuyruk = (p) => p.evaluate(() => JSON.parse(Object.entries(localStorage).find(([k]) => k.endsWith('akm-offline-queue'))?.[1] ?? '[]'));

let gecti = 0, kaldi = 0;
export const bak = (ad, ok, bilgi = '') => { if (ok) gecti++; else kaldi++; console.log(`${ok ? '✓' : '✗'} ${ad}${ok ? '' : `  → ${bilgi}`}`); };
/** Dosyanın testini çalıştırır; hata ya da kalan test varsa çıkış kodu 1 */
export async function calistir(ad, port, f) {
  try { await baslat(port); await f(); } catch (e) { bak(`${ad}: beklenmeyen hata`, false, e.stack?.slice(0, 700)); }
  await bitir();
  console.log(`${ad}: ${gecti} geçti, ${kaldi} kaldı`);
  process.exit(kaldi ? 1 : 0);
}

/** Adlı akışları paralel sekmelerde çalıştırır; komut satırında ad verilirse yalnız onlar. Akış cihaz(lar)ını döndürür. */
export const akislar = (ad, port, liste, paralel = 4) => calistir(ad, port, async () => {
  const sira = Object.entries(liste).filter(([k]) => process.argv.length < 3 || process.argv.includes(k));
  await Promise.all(Array.from({ length: paralel }, async () => {
    for (let t; (t = sira.shift());) {
      try { for (const c of [await t[1]()].flat()) { bak(`${t[0]}: sayfa hatası ve reddedilen istek yok`, !c.hatalar.length && !c.ag.bozuk.length, `${c.hatalar[0] ?? ''} ${c.ag.bozuk[0] ?? ''}`); await c.kapat(); } } catch (e) { bak(`${t[0]}: tamamlandı`, false, e.message.slice(0, 500)); }
    }
  }));
});
