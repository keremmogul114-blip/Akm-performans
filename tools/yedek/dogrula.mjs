// Geri yüklenen YENİ projeyi uygulamanın kullandığı yoldan sınar: hesaplar, roller, yetkiler, fotoğraflar.
//   SUPABASE_URL=… SUPABASE_GIZLI=… ACIK_ANAHTAR=… node tools/yedek/dogrula.mjs <açılmış yedek klasörü>
// Her kişi için tek kullanımlık giriş üretir (e-posta gitmez, şifre değişmez), sonra oturumu kapatır. Veri yazmaz, ad ve e-posta yazdırmaz.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const Y = process.argv[2], U = process.env.SUPABASE_URL, G = process.env.SUPABASE_GIZLI, A = process.env.ACIK_ANAHTAR;
if (!Y || !U || !G || !A) { console.error('Eksik ayar; dosyanın başına bak'); process.exit(1); }
const canli = readFileSync(new URL('../../src/lib/ortam.ts', import.meta.url), 'utf8').match(/'https:\/\/([a-z]+)\.supabase\.co' : /)?.[1];
if (!canli || U.includes(canli)) { console.error('DUR: bu araç canlı projede çalıştırılmaz'); process.exit(1); }

let hata = 0;
const bak = (ad, tamam, ek = '') => { if (!tamam) hata++; console.log(`${tamam ? '✓' : '✗'} ${ad}${ek ? ` · ${ek}` : ''}`); };
const iste = (yol, jeton, o = {}) => fetch(U + yol, { ...o, headers: { apikey: jeton === G ? G : A, ...(jeton ? { authorization: `Bearer ${jeton}` } : {}), 'content-type': 'application/json', ...o.headers } });
const json = async (...x) => { const r = await iste(...x); if (!r.ok) throw new Error(`${x[0].split('?')[0]} HTTP ${r.status}`); return r.json(); };
/** Sayfa sınırına takılmadan bütün satırlar; izin yoksa boş */
async function satir(tablo, jeton, sutun = '*') {
  const hepsi = [];
  for (let i = 0; ; i += 1000) {
    const r = await iste(`/rest/v1/${tablo}?select=${sutun}`, jeton, { headers: { range: `${i}-${i + 999}` } });
    if (r.status === 401 || r.status === 403) return [];
    if (!r.ok) throw new Error(`${tablo} HTTP ${r.status}`);
    const p = await r.json(); hepsi.push(...p); if (p.length < 1000) return hepsi;
  }
}
const sayilar = Object.fromEntries(readFileSync(join(Y, 'sayilar'), 'utf8').trim().split('\n').map((x) => x.split('=')).map(([k, v]) => [k, Number(v)]));
const dosyalar = JSON.parse(readFileSync(join(Y, 'dosyalar.json'), 'utf8'));

const { users } = await json('/auth/v1/admin/users?per_page=1000', G);
bak('hesap sayısı', users.length === sayilar['auth.users'], `${users.length} / ${sayilar['auth.users']}`);
const oturum = new Map();
for (const u of users) {
  try {
    const l = await json('/auth/v1/admin/generate_link', G, { method: 'POST', body: JSON.stringify({ type: 'magiclink', email: u.email }) });
    const s = await json('/auth/v1/verify', null, { method: 'POST', body: JSON.stringify({ type: 'magiclink', token_hash: l.hashed_token }) });
    oturum.set(u.id, s.access_token);
  } catch (e) { console.error(`  giriş: ${e.message}`); }
}
bak('her hesap giriş yapabiliyor', oturum.size === users.length, `${oturum.size} / ${users.length}`);

const kisi = [];
for (const [id, j] of oturum) { const [p] = await json(`/rest/v1/profiles?select=id,role&id=eq.${id}`, j); kisi.push({ id, j, rol: p?.role }); }
const say = (r) => kisi.filter((k) => k.rol === r).length;
bak('her hesabın rolü var', kisi.every((k) => ['antrenor', 'sporcu', 'veli'].includes(k.rol)), `antrenör ${say('antrenor')}, sporcu ${say('sporcu')}, veli ${say('veli')}`);

const koc = kisi.find((k) => k.rol === 'antrenor');
if (!koc) { console.error('Antrenör hesabı yok, yetki denetimi yapılamadı'); process.exit(1); }
// Sütun → kişi. Antrenörün gördüğü satırlar ölçü alınır; sporcu bunların yalnız kendine ait olanını görmeli.
const T = { profiles: 'id', fit_plans: 'athlete_id', fit_logs: 'athlete_id', wellness: 'athlete_id', test_results: 'athlete_id', injuries: 'athlete_id', body_comp: 'athlete_id', payments: 'athlete_id', packages: 'athlete_id', appointments: 'athlete_id' };
const bag = await satir('guardians', koc.j, 'parent_id,athlete_id');
for (const [t, s] of Object.entries(T)) {
  const tum = await satir(t, koc.j, s);
  let sorun = 0;
  for (const k of kisi) {
    const g = await satir(t, k.j, s), benim = tum.filter((x) => x[s] === k.id).length;
    if (k.rol === 'sporcu' && (g.length !== benim || g.some((x) => x[s] !== k.id))) sorun++;
    if (k.rol === 'veli') { const cocuk = bag.filter((b) => b.parent_id === k.id).map((b) => b.athlete_id); if (g.some((x) => x[s] !== k.id && !cocuk.includes(x[s]))) sorun++; }
  }
  const acik = await satir(t, null, s);
  bak(`${t}: antrenör hepsini, sporcu kendini, veli çocuğunu, oturumsuz hiçbirini görüyor`, tum.length === sayilar[t] && !sorun && !acik.length, `${tum.length} / ${sayilar[t]}`);
}
bak('hareket kütüphanesi', (await satir('exercises', koc.j, 'id')).length === sayilar.exercises, `${sayilar.exercises}`);

let ayni = 0, sizan = 0;
for (const f of dosyalar) {
  const yol = `/storage/v1/object/authenticated/${f.kova}/${f.ad.split('/').map(encodeURIComponent).join('/')}`, sahip = f.ad.split('/')[0];
  const r = await iste(yol, koc.j);
  if (r.ok && Buffer.from(await r.arrayBuffer()).equals(readFileSync(join(Y, 'dosyalar', f.kova, f.ad)))) ayni++;
  const yabanci = kisi.find((k) => k.rol === 'sporcu' && k.id !== sahip), sahibiKoc = kisi.find((k) => k.id === sahip)?.rol === 'antrenor';
  if (yabanci && !sahibiKoc && (await iste(yol, yabanci.j)).ok) sizan++;
  if ((await fetch(`${U}/storage/v1/object/public/${f.kova}/${f.ad}`)).ok) sizan++;
}
bak('fotoğraflar bayt bayt aynı', ayni === dosyalar.length, `${ayni} / ${dosyalar.length}`);
bak('fotoğraflar yabancıya ve oturumsuza kapalı', !sizan);
for (const k of kisi) await iste('/auth/v1/logout?scope=local', k.j, { method: 'POST' });
console.log(hata ? `✗ ${hata} denetim geçmedi` : '✓ Geri yüklenen proje kullanıma uygun');
process.exit(hata ? 1 : 0);
