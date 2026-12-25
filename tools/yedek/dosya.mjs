// Yüklenen dosyalar (profil fotoğrafları): node dosya.mjs indir|yukle <dosyalar.json> <klasör>
// SUPABASE_URL ve SUPABASE_GIZLI ortam değişkeninden okunur; ekrana yazılmaz. Tek dosya bile eksikse hata verir.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';

const [is, liste, klasor] = process.argv.slice(2);
const U = process.env.SUPABASE_URL, K = process.env.SUPABASE_GIZLI;
if (!U || !K || !['indir', 'yukle'].includes(is)) { console.error('Eksik ayar'); process.exit(1); }
const kok = resolve(klasor), hepsi = JSON.parse(readFileSync(liste, 'utf8'));
let hata = 0;
for (const f of hepsi) {
  const yol = resolve(join(kok, f.kova, f.ad));
  if (!yol.startsWith(kok + sep)) { console.error('Geçersiz dosya adı'); hata++; continue; }
  const adres = `${U}/storage/v1/object/${encodeURIComponent(f.kova)}/${f.ad.split('/').map(encodeURIComponent).join('/')}`;
  const h = { apikey: K, authorization: `Bearer ${K}` };
  try {
    if (is === 'indir') {
      const r = await fetch(adres, { headers: h }); if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const b = Buffer.from(await r.arrayBuffer());
      if (f.boyut && b.length !== Number(f.boyut)) throw new Error('boyut tutmadı');
      mkdirSync(dirname(yol), { recursive: true }); writeFileSync(yol, b);
    } else {
      if (!existsSync(yol)) throw new Error('yedekte yok');
      const r = await fetch(adres, { method: 'POST', headers: { ...h, 'content-type': f.tur ?? 'application/octet-stream', 'x-upsert': 'true' }, body: readFileSync(yol) }); if (!r.ok) throw new Error(`HTTP ${r.status}`);
    }
  } catch (e) { hata++; console.error(`Dosya alınamadı (${hepsi.indexOf(f) + 1}. sıra): ${e.message}`); }
}
console.log(`dosya: ${hepsi.length - hata} / ${hepsi.length}`);
process.exit(hata ? 1 : 0);
