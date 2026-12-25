// Derlemenin doğru ortama bağlandığını denetler: node tools/ortam-denetle.mjs <klasör> <production|staging>
// Yanlış veritabanı adresi, yanlış alt klasör ya da gizli anahtar bulunursa çıkış kodu 1.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [klasor, beklenen] = process.argv.slice(2);
const src = readFileSync(resolve(import.meta.dirname, '../src/lib/ortam.ts'), 'utf8');
const [, canli, test] = src.match(/SUPABASE_URL = .*?'https:\/\/(\w+)\.supabase\.co' : 'https:\/\/(\w+)\.supabase\.co'/) ?? [];
const hata = [];
if (!['production', 'staging'].includes(beklenen) || !canli || !test || canli === test) hata.push('Kullanım ya da ortam.ts okunamadı');
const dosyalar = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'pdfjs' ? [] : dosyalar(join(d, e.name))) : /\.(js|mjs|html|json|map|webmanifest)$/.test(e.name) ? [join(d, e.name)] : []));
const metin = dosyalar(klasor).map((f) => readFileSync(f, 'utf8')).join('\n');
const [olmali, olmamali] = beklenen === 'production' ? [canli, test] : [test, canli];
if (!metin.includes(olmali)) hata.push(`${beklenen} veritabanı adresi derlemede yok`);
if (metin.includes(olmamali)) hata.push('Derlemede diğer ortamın veritabanı adresi var');
const surum = JSON.parse(readFileSync(join(klasor, 'surum.json'), 'utf8'));
if (surum.ortam !== beklenen) hata.push(`surum.json ortamı: ${surum.ortam}`);
const taban = readFileSync(join(klasor, 'index.html'), 'utf8').match(/src="(.*?)\/_expo\//)?.[1] ?? '';
if (taban && taban.endsWith('/staging') !== (beklenen === 'staging')) hata.push(`Alt klasör yanlış: ${taban}`);
if (/sb_secret_[A-Za-z0-9]/.test(metin)) hata.push('Gizli anahtar (sb_secret) derlemede');
for (const j of metin.match(/eyJ[\w-]{10,}\.eyJ[\w-]{10,}/g) ?? []) if (Buffer.from(j.split('.')[1], 'base64url').toString().includes('service_role')) hata.push('service_role anahtarı derlemede');
hata.forEach((h) => console.log('✗ ' + h));
if (!hata.length) console.log(`✓ ${klasor}: ${beklenen} derlemesi, ${olmali.slice(0, 6)}… veritabanı, diğer ortamın adresi ve gizli anahtar yok`);
process.exit(hata.length ? 1 : 0);
