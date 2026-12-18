// Tanita vücut analizi dosyalarını okur (internetsiz, kurallı).
// 1) Tanita'nın SD kart / GMON CSV biçimi: her satır "{0,16,~0,1,...,DT,"18/12/2026",Ti,"10:15",Wk,68.2,FW,12.3,...}" gibi kod-değer çiftleri.
// 2) Başlıklı tablo (CSV ya da Excel): "Tarih, Ad soyad, Kilo, Yağ %, Kas kütlesi, ..." gibi sütunlar (Türkçe ya da İngilizce).
// Bilinmeyen sütun ve kodlar raw içinde saklanır; hiçbir değer uydurulmaz.

export type BodyVals = {
  weight?: number; bmi?: number; fat_pct?: number; fat_mass?: number; ffm?: number; muscle_mass?: number; bone_mass?: number;
  water_pct?: number; water_kg?: number; visceral?: number; bmr_kcal?: number; metabolic_age?: number; physique?: number;
};
export type BodyRow = BodyVals & {
  measured_on: string; // YYYY-AA-GG
  measured_at: string; // SS:DD ya da ''
  device?: string; name?: string; ext_id?: string; sex?: string; age?: number; height?: number;
  segments?: Record<string, number>;
  raw: Record<string, string>;
  problem?: string;
};

/** Değeri dosyadaki kadar ondalıkla göster (en az dp, en çok 2): 69,75 → 69,75 · 2,5 → 2,5 · 3 → 3 */
export const showVal = (v: number, dp: number) => {
  const d = Math.min(2, Math.max(dp, (String(v).split('.')[1] ?? '').length));
  return v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
};

export const FIELDS: { k: keyof BodyVals; l: string; u: string; dp: number }[] = [
  { k: 'weight', l: 'Kilo', u: 'kg', dp: 1 },
  { k: 'fat_pct', l: 'Yağ oranı', u: '%', dp: 1 },
  { k: 'fat_mass', l: 'Yağ kütlesi', u: 'kg', dp: 1 },
  { k: 'muscle_mass', l: 'Kas kütlesi', u: 'kg', dp: 1 },
  { k: 'ffm', l: 'Yağsız kütle', u: 'kg', dp: 1 },
  { k: 'bone_mass', l: 'Kemik kütlesi', u: 'kg', dp: 1 },
  { k: 'water_pct', l: 'Vücut suyu', u: '%', dp: 1 },
  { k: 'water_kg', l: 'Vücut suyu', u: 'kg', dp: 1 },
  { k: 'visceral', l: 'Viseral yağ', u: '', dp: 0 },
  { k: 'bmi', l: 'BKİ', u: '', dp: 1 },
  { k: 'bmr_kcal', l: 'Bazal metabolizma', u: 'kcal', dp: 0 },
  { k: 'metabolic_age', l: 'Metabolik yaş', u: '', dp: 0 },
  { k: 'physique', l: 'Fizik puanı', u: '', dp: 0 },
];

// Tanita kodları (SD kart CSV). Bölgesel kodlar: F = yağ %, m = kas kg; r/l = sağ/sol kol, R/L = sağ/sol bacak, T = gövde.
// Yalnız anlamından emin olunan kodlar eşlenir; diğerleri (BMR, metabolik yaş vb.) örnek dosyayla doğrulanana kadar raw'da kalır.
const CODE: Record<string, keyof BodyVals> = {
  Wk: 'weight', MI: 'bmi', FW: 'fat_pct', mW: 'muscle_mass', bW: 'bone_mass', ww: 'water_pct', IF: 'visceral',
};
const SEG: Record<string, string> = {
  Fr: 'yag_sag_kol', Fl: 'yag_sol_kol', FR: 'yag_sag_bacak', FL: 'yag_sol_bacak', FT: 'yag_govde',
  mr: 'kas_sag_kol', ml: 'kas_sol_kol', mR: 'kas_sag_bacak', mL: 'kas_sol_bacak', mT: 'kas_govde',
};

const num = (v: unknown): number | undefined => {
  if (v == null) return undefined;
  if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
  const s = String(v).trim().replace(/"/g, '').replace(/\s/g, '');
  if (!s || s === '-' || s === '--') return undefined;
  // "68,2" ya da "1.234,5" → 68.2 / 1234.5
  const t = /,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  const n = Number(t);
  return Number.isFinite(n) ? n : undefined;
};
const pad = (n: number) => String(n).padStart(2, '0');

/** "18/12/2026", "18.12.2026", "2026-12-18", Excel tarihi → YYYY-AA-GG. Belirsiz gün/ay sırasında gün önce sayılır (Türkiye ayarı). */
export function toDate(v: unknown): string | null {
  if (v instanceof Date && !isNaN(v.getTime())) return `${v.getFullYear()}-${pad(v.getMonth() + 1)}-${pad(v.getDate())}`;
  if (typeof v === 'number' && v > 20000 && v < 80000) { // Excel seri günü
    const d = new Date(Math.round((v - 25569) * 86400000));
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  }
  const s = String(v ?? '').trim().replace(/"/g, '');
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) return valid(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
  if (m) {
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    const a = +m[1], b = +m[2];
    return b > 12 ? valid(y, a, b) : valid(y, b, a); // ikinci sayı 12'den büyükse ay önce yazılmış
  }
  return null;
}
function valid(y: number, mo: number, d: number) {
  if (y < 2000 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return `${y}-${pad(mo)}-${pad(d)}`;
}
const toTime = (v: unknown) => {
  if (v instanceof Date) return `${pad(v.getHours())}:${pad(v.getMinutes())}`;
  if (typeof v === 'number' && v >= 0 && v < 1) { const m = Math.round(v * 1440); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; }
  const m = String(v ?? '').match(/(\d{1,2})[:.](\d{2})/);
  return m ? `${pad(+m[1])}:${m[2]}` : '';
};

/** Tek bir CSV satırını tırnakları dikkate alarak böler */
function splitCsv(line: string, sep: string) {
  const out: string[] = [];
  let cur = '', q = false;
  for (const ch of line) {
    if (ch === '"') { q = !q; continue; }
    if (ch === sep && !q) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim());
}

const isCoded = (line: string) => /(^|,)\s*(Wk|FW|DT)\s*,/.test(line) && /(^|,)\s*Wk\s*,/.test(line);

function fromCoded(line: string): BodyRow {
  const cells = splitCsv(line.replace(/^\s*\{|\}\s*$/g, ''), ',');
  const raw: Record<string, string> = {};
  // Baştaki "0,16,~0,1,~1,1,~2,1" gibi başlık alanlarını atla: kodlar harfle başlar
  for (let i = 0; i < cells.length - 1; i++) {
    const k = cells[i];
    if (/^[A-Za-z]{1,3}$/.test(k)) { raw[k] = cells[i + 1]; i++; }
  }
  const r: BodyRow = { measured_on: toDate(raw.DT) ?? '', measured_at: toTime(raw.Ti), raw, device: raw.MO || undefined };
  for (const [c, f] of Object.entries(CODE)) { const n = num(raw[c]); if (n != null) r[f] = n; }
  const seg: Record<string, number> = {};
  for (const [c, f] of Object.entries(SEG)) { const n = num(raw[c]); if (n != null) seg[f] = n; }
  if (Object.keys(seg).length) r.segments = seg;
  if (raw.GE) r.sex = raw.GE === '1' ? 'E' : raw.GE === '2' ? 'K' : undefined;
  r.age = num(raw.AG); r.height = num(raw.Hm);
  if (raw.ID || raw.No) r.ext_id = (raw.ID || raw.No).trim();
  return finish(r);
}

// Başlıklı tablo: sütun adı → alan
const HEAD: [RegExp, string][] = [
  [/^(tarih|ölçüm tarihi|olcum tarihi|date|measurement date)/, 'date'],
  [/^(saat|time)$/, 'time'],
  [/^(ad ?soyad|adı ?soyadı|ad|isim|sporcu|name|full ?name)$/, 'name'],
  [/^(id|no|sporcu no|kişi no|user ?id|kimlik no)$/, 'ext_id'],
  [/^(cinsiyet|gender|sex)$/, 'sex'],
  [/^(yaş|yas|age)$/, 'age'],
  [/^(boy|height)/, 'height'],
  [/(yağ ?oranı|yag ?orani|yağ ?%|yag ?%|% ?yağ|body ?fat ?%|fat ?%|^fat ?percent|vücut yağ ?(oranı)? ?%?$)/, 'fat_pct'],
  [/(yağ kütlesi|yag kutlesi|yağ ağırlığı|fat mass)/, 'fat_mass'],
  [/(yağsız|yagsiz|fat ?free|ffm)/, 'ffm'],
  [/(kas kütlesi|kas kutlesi|kas ağırlığı|muscle mass|^kas$)/, 'muscle_mass'],
  [/(kemik|bone)/, 'bone_mass'],
  [/(su ?%|su oranı|vücut suyu ?%|tbw ?%|body water ?%|water ?%)/, 'water_pct'],
  [/(su ?\(kg\)|vücut suyu ?\(?kg|tbw ?\(?kg|total body water$|^tbw$|^su$)/, 'water_kg'],
  [/(viseral|visceral)/, 'visceral'],
  [/(bmr|bazal|basal metabolic)/, 'bmr'],
  [/(metabolik yaş|metabolik yas|metabolic age)/, 'metabolic_age'],
  [/^(bmi|bki|vki|beden kitle)/, 'bmi'],
  [/(fizik|physique)/, 'physique'],
  [/^(kilo|ağırlık|agirlik|vücut ağırlığı|vucut agirligi|weight|body ?weight)/, 'weight'],
];
const low = (s: unknown) => String(s ?? '').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');

function fromTable(rows: unknown[][]): BodyRow[] | string {
  // Başlık satırı: ilk 10 satırdan en çok sütunu tanınan
  let hi = -1, best = 0, cols = new Map<string, number>();
  rows.slice(0, 10).forEach((r, i) => {
    const m = new Map<string, number>();
    r.forEach((h, j) => { const k = HEAD.find(([re]) => re.test(low(h))); if (k && !m.has(k[1])) m.set(k[1], j); });
    if (m.size > best) { best = m.size; hi = i; cols = m; }
  });
  if (hi < 0 || !cols.has('date') || ![...cols.keys()].some((k) => ['weight', 'fat_pct', 'muscle_mass'].includes(k)))
    return 'Başlık satırı bulunamadı. Dosyada en az "Tarih" ve "Kilo" (ya da "Yağ %") sütunu olmalı.';
  const head = rows[hi].map((h) => String(h ?? '').trim());
  const out: BodyRow[] = [];
  for (const r of rows.slice(hi + 1)) {
    if (r.every((c) => String(c ?? '').trim() === '')) continue;
    const g = (k: string) => (cols.has(k) ? r[cols.get(k)!] : undefined);
    const raw: Record<string, string> = {};
    head.forEach((h, j) => { if (h && r[j] != null && String(r[j]).trim() !== '') raw[h] = String(r[j] instanceof Date ? (r[j] as Date).toISOString() : r[j]); });
    const x: BodyRow = { measured_on: toDate(g('date')) ?? '', measured_at: toTime(g('time') ?? (g('date') instanceof Date ? g('date') : undefined)), raw };
    if (x.measured_at === '00:00' && !cols.has('time')) x.measured_at = '';
    const nm = String(g('name') ?? '').trim(); if (nm) x.name = nm;
    const id = String(g('ext_id') ?? '').trim(); if (id) x.ext_id = id;
    for (const k of ['weight', 'fat_pct', 'fat_mass', 'ffm', 'muscle_mass', 'bone_mass', 'water_pct', 'water_kg', 'visceral', 'metabolic_age', 'bmi', 'physique'] as const) {
      const n = num(g(k)); if (n != null) x[k] = n;
    }
    const bmr = num(g('bmr'));
    if (bmr != null) {
      // Başlıkta kJ yazıyorsa kcal'e çevir
      const unit = low(head[cols.get('bmr')!]);
      x.bmr_kcal = Math.round(/kj/.test(unit) ? bmr / 4.184 : bmr);
    }
    x.age = num(g('age')); x.height = num(g('height'));
    out.push(finish(x));
  }
  return out;
}

const RANGE: Partial<Record<keyof BodyVals, [number, number]>> = {
  weight: [10, 300], bmi: [5, 80], fat_pct: [1, 75], fat_mass: [0, 200], ffm: [5, 200], muscle_mass: [5, 150], bone_mass: [0.5, 10],
  water_pct: [20, 85], water_kg: [5, 120], visceral: [1, 59], bmr_kcal: [500, 6000], metabolic_age: [5, 100], physique: [1, 9],
};
function finish(r: BodyRow): BodyRow {
  const p: string[] = [];
  if (!r.measured_on) p.push('tarih okunamadı');
  for (const [k, [a, b]] of Object.entries(RANGE) as [keyof BodyVals, [number, number]][]) {
    const v = r[k];
    if (v != null && (v < a || v > b)) { p.push(`${FIELDS.find((f) => f.k === k)?.l ?? k} ${v} olağan dışı, alınmadı`); delete r[k]; }
  }
  // Eksikleri yalnız kesin hesapla tamamla: yağ kütlesi = kilo × yağ % ; yağsız kütle = kilo − yağ kütlesi
  if (r.weight != null && r.fat_pct != null && r.fat_mass == null) r.fat_mass = Math.round(r.weight * r.fat_pct) / 100;
  if (r.weight != null && r.fat_mass != null && r.ffm == null) r.ffm = Math.round((r.weight - r.fat_mass) * 10) / 10;
  if (!FIELDS.some((f) => r[f.k] != null)) p.push('ölçüm değeri yok');
  if (p.length) r.problem = p.join(', ');
  return r;
}

/** Metin (CSV / TXT) dosyası */
export function parseTanitaText(text: string): BodyRow[] | string {
  const lines = text.replace(/^\uFEFF/, '').replace(/\r/g, '').split('\n').filter((l) => l.trim());
  if (!lines.length) return 'Dosya boş.';
  const coded = lines.filter(isCoded);
  if (coded.length) return coded.map(fromCoded);
  const first = lines.slice(0, 5).join('\n');
  const sep = (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0) ? ';' : first.includes('\t') ? '\t' : ',';
  return fromTable(lines.map((l) => splitCsv(l, sep)));
}

/** Excel sayfası (read-excel-file satırları) */
export function parseTanitaRows(rows: unknown[][]): BodyRow[] | string {
  // Excel'e yapıştırılmış kodlu satırlar da olabilir
  const asText = rows.map((r) => r.map((c) => String(c ?? '')).join(','));
  if (asText.some(isCoded)) return asText.filter(isCoded).map(fromCoded);
  return fromTable(rows);
}

// ---- PDF rapor (Tanita Perfecto Segmental / TARTI programı) ----
// Rapordaki metin pdf.js ile çıkarılır; burada yalnız açıkça etiketli değerler okunur.

/** PDF raporunda ek gösterilen değerler (raw içinde, karta "Ek değerler" olarak) */
export const EXTRA_KEYS = ['Protein (kg)', 'Mineral (kg)', 'İskelet kası (kg)', 'Hücre içi sıvı (kg)', 'Hücre dışı sıvı (kg)', 'İdeal kilo (kg)', 'Bel (cm)', 'Bel / kalça', 'Fit puanı'];

export function parseTanitaPdfText(text: string): BodyRow[] | string {
  const t = text.replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ');
  if (!/Yağsız Kütle|Vücut Analiz|TANITA|Tanita/i.test(t) || !/Yağ/.test(t)) return 'Bu PDF bir Tanita vücut analizi raporu gibi görünmüyor.';
  const n = (re: RegExp) => { const m = t.match(re); return m ? num(m[1].replace(/,(?=\d{3}\b)/g, '')) : undefined; };
  const raw: Record<string, string> = { kaynak: 'pdf' };
  const x: BodyRow = { measured_on: '', measured_at: '', raw, device: /PERFECTO/i.test(t) ? 'Tanita Perfecto' : 'Tanita' };

  // Tarih: "2025-04-25 11:35:29" ya da "Ölçüm Tarihi … 25/04/2025 11:35:29"
  const d1 = t.match(/(\d{4}-\d{2}-\d{2})[ T](\d{1,2}:\d{2})/);
  const d2 = t.match(/(\d{1,2}[/.]\d{1,2}[/.]\d{4})\s+(\d{1,2}:\d{2})/);
  const d = d1 ?? d2;
  if (d) { x.measured_on = toDate(d[1]) ?? ''; x.measured_at = toTime(d[2]); }

  // Kişi satırı: "Ahmet Kerem Mogul Bay Standart 20 69.75 175 22.8"
  const p = t.match(/\n\s*([^\n]+?)\s+(Bay|Bayan|Erkek|Kadın)\s+(Standart|Atletik|Sporcu)\s+(\d{1,3})\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (p) {
    x.name = p[1].trim(); x.sex = /Bay$|Erkek/.test(p[2]) ? 'E' : 'K'; x.age = num(p[4]);
    x.weight = num(p[5]); x.height = num(p[6]); x.bmi = num(p[7]);
    raw['Vücut tipi'] = p[3];
  }
  x.ffm = n(/Yağsız Kütle\s+([\d.]+)\s*kg/);
  x.muscle_mass = n(/\n\s*Kas\s+([\d.]+)\s*kg/);
  const fat = t.match(/\n\s*Yağ\s+([\d.]+)\s*kg\s*\/\s*([\d.]+)\s*%/);
  if (fat) { x.fat_mass = num(fat[1]); x.fat_pct = num(fat[2]); }
  const water = t.match(/\n\s*Sıvı\s+([\d.]+)\s*kg\s*\/\s*([\d.]+)\s*%/);
  if (water) { x.water_kg = num(water[1]); x.water_pct = num(water[2]); }
  x.metabolic_age = n(/Metabolik Yaş\s+(\d{1,3})\b/);
  x.bmr_kcal = n(/Bazal Metabolizma Hızı\s+([\d.,]+)\s*kcal/);
  x.visceral = n(/İç Yağlanma\s+([\d.]+)/);
  if (x.weight == null) x.weight = n(/Kilo \(kg\)[^\n]*\n[^\n]*?\b(\d{2,3}\.\d{1,2})\b/);

  // Kemik mineral: "Vücut Kompozisyonu Analizi" grafiğindeki 6. değer (Ağırlık, Yağsız, Kas, Sıvı, Yağ, Kemik Mineral)
  const g = t.match(/((?:[\d.]+\s+){6,14})Ağırlık Kg\s+Yağsız Kütle Kg\s+Kas Kg\s+Sıvı Kg\s+Yağ Kg\s+Kemik Mineral Kg/);
  if (g) {
    const vals = g[1].trim().split(/\s+/).map(Number).filter((v, i, a) => i === 0 || v !== a[i - 1]);
    const six = vals.slice(-6);
    if (six.length === 6 && x.weight != null && Math.abs(six[0] - x.weight) < 0.2) x.bone_mass = six[5];
  }

  // Bölgesel: Sağ Bacak, Sol Bacak, Sağ Kol, Sol Kol, Gövde
  const order = ['sag_bacak', 'sol_bacak', 'sag_kol', 'sol_kol', 'govde'];
  const segRow = (re: RegExp) => { const m = t.match(re); return m ? m.slice(1, 6).map((v) => num(v)) : null; };
  const fp = segRow(/Yağ Oranı \(%\)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  const fk = segRow(/Yağ \(kg\)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  const mk = segRow(/Kas \(kg\)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (fp || mk || fk) {
    const s: Record<string, number> = {};
    order.forEach((o, i) => {
      if (fp?.[i] != null) s[`yag_${o}`] = fp[i]!;
      if (fk?.[i] != null) s[`yagkg_${o}`] = fk[i]!;
      if (mk?.[i] != null) s[`kas_${o}`] = mk[i]!;
    });
    x.segments = s;
  }

  // Ek değerler (karta "Ek değerler" olarak yazılır)
  const extra: [string, RegExp][] = [
    ['Protein (kg)', /Protein\s+([\d.]+)\s*kg/],
    ['Mineral (kg)', /Mineral\s+([\d.]+)\s*kg/],
    ['İskelet kası (kg)', /İskeletsel Kaslar\s+([\d.]+)\s*kg/],
    ['Hücre içi sıvı (kg)', /Hücre İçi Sıvı\s+([\d.]+)\s*kg/],
    ['Hücre dışı sıvı (kg)', /Hücre Dışı Sıvı\s+([\d.]+)\s*kg/],
    ['İdeal kilo (kg)', /İdeal Kilo\s+([\d.]+)\s*kg/],
    ['Bel (cm)', /Bel \(cm\)\s+([\d.]+)/],
    ['Bel / kalça', /Bel \/ Kalça\s+([\d.]+)/],
    ['Fit puanı', /Fit Puanı:?\s+(\d{1,3})\s*\/\s*100/],
  ];
  for (const [k, re] of extra) { const v = n(re); if (v != null) raw[k] = String(v); }
  if (x.name) raw['Ad soyad'] = x.name;
  if (x.height != null) raw['Boy (cm)'] = String(x.height);
  if (x.age != null) raw['Yaş'] = String(x.age);
  return [finish(x)];
}
