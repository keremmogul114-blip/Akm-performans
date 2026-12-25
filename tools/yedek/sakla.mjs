// Saklama kuralı: son 7 gün + son 4 haftanın birer yedeği + son 6 ayın birer yedeği. Gerisi silinir.
// node sakla.mjs < etiketler (her satırda yedek-YYYY-AA-GG) → silinecekleri yazar
import { readFileSync } from 'node:fs';

const hafta = (g) => { const d = new Date(`${g}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
/** Her haftanın ve ayın en eski yedeği tutulur: böylece bugünkü yedek zamanla haftalık/aylık yedeğe dönüşür */
export function sakla(gunler) {
  const s = [...new Set(gunler)].sort();
  const tut = new Set(s.slice(-7));
  const grup = (f, n) => { const m = new Map(); for (const g of s) if (!m.has(f(g))) m.set(f(g), g); [...m.values()].slice(-n).forEach((g) => tut.add(g)); };
  grup(hafta, 4); grup((g) => g.slice(0, 7), 6);
  return tut;
}
if (process.argv[1] === import.meta.filename) {
  const e = readFileSync(0, 'utf8').split('\n').map((x) => x.trim()).filter((x) => /^yedek-\d{4}-\d\d-\d\d$/.test(x));
  const t = sakla(e.map((x) => x.slice(6)));
  e.filter((x) => !t.has(x.slice(6))).forEach((x) => console.log(x));
}
