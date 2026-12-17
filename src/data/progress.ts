// Gelişim kartı verisi: her test için ilk ve son ölçüm, iyileşme yüzdesi (düşük-iyi testlerde işaret çevrilir).
import { sectionOf, TEST_CATALOG } from '@/data/tests';

export type Gain = { key: string; name: string; unit: string; dp: number; first: number; last: number; firstOn: string; lastOn: string; pct: number };

export function gainsOf(rows: { test_key: string; value: number | string; tested_on: string }[]): Gain[] {
  const out: Gain[] = [];
  for (const t of TEST_CATALOG) {
    if (sectionOf(t.cat) === 'vucut') continue; // vücut ölçümleri "gelişim" diye paylaşılmaz
    const xs = rows.filter((r) => r.test_key === t.key).sort((a, b) => a.tested_on.localeCompare(b.tested_on));
    if (xs.length < 2) continue;
    const a = Number(xs[0].value), b = Number(xs[xs.length - 1].value);
    if (!a || xs[0].tested_on === xs[xs.length - 1].tested_on) continue;
    const raw = ((b - a) / Math.abs(a)) * 100;
    out.push({ key: t.key, name: t.short ?? t.name, unit: t.unit, dp: t.dp, first: a, last: b, firstOn: xs[0].tested_on, lastOn: xs[xs.length - 1].tested_on, pct: t.lowBetter ? -raw : raw });
  }
  return out.sort((x, y) => y.pct - x.pct);
}
