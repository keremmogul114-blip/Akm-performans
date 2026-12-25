// Migration kuralları. node tests/db/migration-denetle.mjs [--kilitle <no> <canli|staging>]
// 1) Numaralar sıralı ve tekil. 2) Canlıya uygulanmış dosya sonradan değiştirilemez (KILIT.json özeti).
// 3) 0035'ten itibaren her dosyada dört bilgi satırı ve geri alma dosyası zorunlu. 4) Veri silen komut açık onay satırı ister.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const kok = resolve(import.meta.dirname, '../../supabase'), kilitYolu = `${kok}/migrations/KILIT.json`;
const dosyalar = readdirSync(`${kok}/migrations`).filter((f) => f.endsWith('.sql')).sort();
const oku = (f) => readFileSync(`${kok}/migrations/${f}`, 'utf8');
const ozet = (f) => createHash('sha256').update(oku(f)).digest('hex').slice(0, 16);
const kilit = existsSync(kilitYolu) ? JSON.parse(readFileSync(kilitYolu, 'utf8')) : {};
const [komut, no, ortam] = process.argv.slice(2);
if (komut === '--kilitle') {
  const f = dosyalar.find((x) => x.startsWith(no)); if (!f || !['canli', 'staging'].includes(ortam)) throw new Error('Dosya ya da ortam yanlış');
  kilit[f] = { ...kilit[f], ozet: ozet(f), [ortam]: new Date().toISOString().slice(0, 10) };
  writeFileSync(kilitYolu, `${JSON.stringify(kilit, null, 1)}\n`);
}
const hata = [];
dosyalar.forEach((f, i) => { if (Number(f.slice(0, 4)) !== i + 1) hata.push(`${f}: numara sırası bozuk (beklenen ${String(i + 1).padStart(4, '0')})`); });
for (const f of dosyalar) {
  const s = oku(f), n = Number(f.slice(0, 4)), k = kilit[f];
  if (k?.canli && k.ozet !== ozet(f)) hata.push(`${f}: canlıya uygulandıktan sonra değiştirilmiş. Yeni bir migration yaz.`);
  if (n < 35) continue;
  for (const b of ['Değişen', 'Etkilenen', 'Veri kaybı riski', 'Geri alma']) if (!new RegExp(`^-- ${b}: \\S`, 'm').test(s)) hata.push(`${f}: "-- ${b}: …" satırı yok`);
  if (!existsSync(`${kok}/geri/${f.slice(0, 4)}_geri.sql`)) hata.push(`${f}: geri/${f.slice(0, 4)}_geri.sql yok`);
  const sade = s.replace(/--.*$/gm, '').replace(/\$(\w*)\$[\s\S]*?\$\1\$/g, '');
  if (/\b(drop\s+table|drop\s+column|truncate|delete\s+from)\b/i.test(sade) && !/^-- ONAYLI SİLME: \S/m.test(s)) hata.push(`${f}: veri silen komut var, "-- ONAYLI SİLME: …" satırı yok`);
}
for (const f of Object.keys(kilit)) if (!dosyalar.includes(f)) hata.push(`${f}: uygulanmış migration dosyası silinmiş`);
hata.forEach((h) => console.log(`✗ ${h}`));
const bekleyen = dosyalar.filter((f) => !kilit[f]?.canli);
if (!hata.length) console.log(`✓ ${dosyalar.length} migration düzgün · canlıda ${dosyalar.length - bekleyen.length}${bekleyen.length ? ` · canlıya uygulanmayı bekleyen: ${bekleyen.join(', ')}` : ''}`);
process.exit(hata.length ? 1 : 0);
