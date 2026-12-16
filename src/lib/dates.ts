// Tarih yardımcıları. Günler 'YYYY-AA-GG' anahtarıyla tutulur (yerel saat).

export const keyOf = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const dateOf = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const today = () => keyOf(new Date());

export const addDays = (k: string, n: number) => {
  const d = dateOf(k);
  d.setDate(d.getDate() + n);
  return keyOf(d);
};

// İki gün arasındaki fark (b - a), gün olarak
export const diffDays = (a: string, b: string) => Math.round((dateOf(b).getTime() - dateOf(a).getTime()) / 86400000);

// Haftanın pazartesisi
export const mondayOf = (k: string) => {
  const wd = (dateOf(k).getDay() + 6) % 7; // pazartesi = 0
  return addDays(k, -wd);
};

// 'YYYY-AA-GG' -> 'GG.AA.YYYY'
export const trDate = (k: string) => k.split('-').reverse().join('.');

// 'GG.AA.YYYY' -> 'YYYY-AA-GG' (geçersizse null)
export const parseTr = (t: string) => {
  const m = t.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
  if (!m) return null;
  const k = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  const d = dateOf(k);
  return keyOf(d) === k ? k : null;
};

const DAYS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
export const dayShort = (k: string) => DAYS[dateOf(k).getDay()];
export const dayNum = (k: string) => dateOf(k).getDate();
export const longDate = (k: string) =>
  dateOf(k).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

// Maç takvimine göre MD günü: maç günü 'MD', öncesi 'MD-n', sonrası 'MD+n'.
// Sonraki maça daha yakınsa (eşitlikte önceki maçtan sayılır) MD-n yazılır.
export function mdLabel(day: string, matchDays: string[]): string | null {
  if (matchDays.includes(day)) return 'MD';
  const next = matchDays.filter((m) => m > day).sort()[0];
  const prev = matchDays.filter((m) => m < day).sort().pop();
  const n = next ? diffDays(day, next) : Infinity;
  const p = prev ? diffDays(prev, day) : Infinity;
  if (n === Infinity && p === Infinity) return null;
  if (n < p && n <= 7) return `MD-${n}`;
  if (p <= n && p <= 7) return `MD+${p}`;
  return null;
}

// Bir sonraki maça kaç gün var (bugün maç varsa 0)
export function daysToMatch(day: string, matchDays: string[]) {
  const next = matchDays.filter((m) => m >= day).sort()[0];
  return next ? diffDays(day, next) : null;
}
