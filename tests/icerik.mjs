// Korunan içerik: sayılar düşerse ya da video dosyası eksilirse yayın durur. (2883 videolu kütüphane canlı veritabanındadır, burada sayılmaz.)
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const kok = resolve(import.meta.dirname, '..');
const ts = createRequire(import.meta.url)('typescript');
const yukle = (f) => {
  const m = { exports: {} };
  new Function('module', 'exports', 'require', ts.transpileModule(readFileSync(`${kok}/${f}`, 'utf8'), { compilerOptions: { module: 'CommonJS', target: 'ES2022' } }).outputText)(m, m.exports, () => ({}));
  return m.exports;
};
let kaldi = 0;
const bak = (ad, n, en) => { const ok = n >= en; if (!ok) kaldi++; console.log(`${ok ? '✓' : '✗'} ${ad}: ${n} (en az ${en})`); };
const { MOVES } = yukle('src/data/moves.ts'), { EXOS } = yukle('src/data/exos.ts'), { TEST_CATALOG } = yukle('src/data/tests.ts');
bak('Hareket kaydı', Object.keys(MOVES).length, 316);
bak('EXOS hareketi', new Set(EXOS.map((x) => x.id)).size, 326);
bak('EXOS hareketlerinden videolu', EXOS.filter((x) => MOVES[x.en]).length, 313);
bak('Ölçüm alanı', new Set(TEST_CATALOG.map((x) => x.key)).size, 67);
const eksik = Object.entries(MOVES).filter(([, v]) => !existsSync(`${kok}/public/hareket/${v}.mp4`));
if (eksik.length) { kaldi++; console.log(`✗ Video dosyası eksik: ${eksik.map(([k]) => k).join(', ')}`); } else console.log('✓ Bütün hareketlerin video dosyası var');
process.exit(kaldi ? 1 : 0);
