// Test ve ölçüm kataloğu: "Atletik Performans Test ve Ölçüm Raporu" ile
// "Antropometrik Ölçümler ve Vücut Kompozisyonu" çalışma dosyalarındaki tüm alanlar.
// Sağ/sol ölçülen testler ayrı anahtarla tutulur (_r / _l).

export type TestDef = {
  key: string; name: string; unit: string; cat: string; dp: number;
  lowBetter?: boolean; // daha düşük değer daha iyi (süre, nabız…)
  short?: string;      // tablo başlığı için kısa ad
};

export const CATS = [
  'ANTROPOMETRİ', 'ÇEVRE ÖLÇÜMLERİ', 'DERİ KIVRIMI', 'FİZYOLOJİK', 'HAREKET KALİTESİ (FMS)', 'ESNEKLİK',
  'DENGE', 'SÜRAT · ÇEVİKLİK', 'GÜÇ', 'DAYANIKLILIK', 'MAKSİMAL KUVVET', 'BİREYSEL',
] as const;

// Ekranda kategori adları (veride büyük harfle durur)
export const CAT_LABEL: Record<string, string> = {
  'ANTROPOMETRİ': 'Antropometri', 'ÇEVRE ÖLÇÜMLERİ': 'Çevre ölçümleri', 'DERİ KIVRIMI': 'Deri kıvrımı', 'FİZYOLOJİK': 'Fizyolojik',
  'HAREKET KALİTESİ (FMS)': 'FMS', 'ESNEKLİK': 'Esneklik', 'DENGE': 'Denge', 'SÜRAT · ÇEVİKLİK': 'Sürat · çeviklik', 'GÜÇ': 'Güç',
  'DAYANIKLILIK': 'Dayanıklılık', 'MAKSİMAL KUVVET': 'Maksimal kuvvet', 'BİREYSEL': 'Bireysel testler', 'NOTLAR': 'Notlar',
};
export const catLabel = (c: string) => CAT_LABEL[c] ?? c;
// Kategoriler dört ana başlık altında
export type SectionKey = 'performans' | 'vucut' | 'saglik' | 'diger';
export const SECTIONS: { k: SectionKey; l: string; cats: string[] }[] = [
  { k: 'performans', l: 'Performans', cats: ['SÜRAT · ÇEVİKLİK', 'GÜÇ', 'DAYANIKLILIK', 'MAKSİMAL KUVVET'] },
  { k: 'vucut', l: 'Vücut', cats: ['ANTROPOMETRİ', 'ÇEVRE ÖLÇÜMLERİ', 'DERİ KIVRIMI'] },
  { k: 'saglik', l: 'Sağlık', cats: ['FİZYOLOJİK', 'HAREKET KALİTESİ (FMS)', 'ESNEKLİK', 'DENGE'] },
  { k: 'diger', l: 'Diğer', cats: ['BİREYSEL'] },
];
export const sectionOf = (cat: string) => SECTIONS.find((s) => s.cats.includes(cat))?.k ?? 'diger';

const t = (cat: string, key: string, name: string, unit: string, dp = 0, extra: Partial<TestDef> = {}): TestDef => ({ key, name, unit, cat, dp, ...extra });
const rl = (cat: string, key: string, name: string, unit: string, dp = 0, extra: Partial<TestDef> = {}) => [
  t(cat, `${key}_r`, `${name} (sağ)`, unit, dp, { short: `${extra.short ?? name} R`, ...extra }),
  t(cat, `${key}_l`, `${name} (sol)`, unit, dp, { short: `${extra.short ?? name} L`, ...extra }),
];

export const TEST_CATALOG: TestDef[] = [
  // Antropometri
  t('ANTROPOMETRİ', 'boy', 'Boy uzunluğu', 'cm', 1),
  t('ANTROPOMETRİ', 'oturma', 'Oturma boyu', 'cm', 1),
  t('ANTROPOMETRİ', 'kulac', 'Kol açıklığı', 'cm', 1),
  t('ANTROPOMETRİ', 'kilo', 'Vücut ağırlığı', 'kg', 1),
  t('ANTROPOMETRİ', 'yag', 'Yağ oranı', '%', 1, { lowBetter: true }),
  // Çevre
  t('ÇEVRE ÖLÇÜMLERİ', 'c_kol', 'Üst kol çevresi', 'cm', 1, { short: 'Üst kol' }),
  t('ÇEVRE ÖLÇÜMLERİ', 'c_bel', 'Bel çevresi', 'cm', 1, { short: 'Bel' }),
  t('ÇEVRE ÖLÇÜMLERİ', 'c_kalca', 'Kalça çevresi', 'cm', 1, { short: 'Kalça' }),
  t('ÇEVRE ÖLÇÜMLERİ', 'c_uyluk', 'Uyluk çevresi', 'cm', 1, { short: 'Uyluk' }),
  t('ÇEVRE ÖLÇÜMLERİ', 'c_baldir', 'Baldır çevresi', 'cm', 1, { short: 'Baldır' }),
  // Deri kıvrımı
  t('DERİ KIVRIMI', 'sf_gogus', 'Göğüs', 'mm', 1, { lowBetter: true }),
  t('DERİ KIVRIMI', 'sf_karin', 'Abdominal', 'mm', 1, { lowBetter: true }),
  t('DERİ KIVRIMI', 'sf_triceps', 'Triceps', 'mm', 1, { lowBetter: true }),
  t('DERİ KIVRIMI', 'sf_suprailiak', 'Suprailiak', 'mm', 1, { lowBetter: true }),
  t('DERİ KIVRIMI', 'sf_uyluk', 'Uyluk', 'mm', 1, { lowBetter: true }),
  // Fizyolojik
  t('FİZYOLOJİK', 'kah_dinlenik', 'Dinlenik kalp atım hızı', 'atım/dk', 0, { lowBetter: true, short: 'Dinlenik KAH' }),
  t('FİZYOLOJİK', 'kah_maks', 'Maksimal kalp atım hızı', 'atım/dk', 0, { short: 'Maks KAH' }),
  t('FİZYOLOJİK', 'vo2max', 'VO2max', 'ml/kg/dk', 1),
  t('FİZYOLOJİK', 'mas', 'Maksimal aerobik hız (MAS)', 'km/sa', 2, { short: 'MAS' }),
  t('FİZYOLOJİK', 'asr', 'Anaerobik sprint rezervi (ASR)', 'km/sa', 2, { short: 'ASR' }),
  // FMS (0–3 puan)
  t('HAREKET KALİTESİ (FMS)', 'fms_ds', 'Deep squat', 'puan'),
  ...rl('HAREKET KALİTESİ (FMS)', 'fms_hs', 'Hurdle step', 'puan'),
  ...rl('HAREKET KALİTESİ (FMS)', 'fms_il', 'Inline lunge', 'puan'),
  ...rl('HAREKET KALİTESİ (FMS)', 'fms_sm', 'Shoulder mobility', 'puan'),
  ...rl('HAREKET KALİTESİ (FMS)', 'fms_aslr', 'Active straight-leg raise', 'puan', 0, { short: 'ASLR' }),
  t('HAREKET KALİTESİ (FMS)', 'fms_tspu', 'Trunk stability push-up', 'puan', 0, { short: 'TSPU' }),
  ...rl('HAREKET KALİTESİ (FMS)', 'fms_rs', 'Rotational stability', 'puan', 0, { short: 'Rot. stab.' }),
  // Esneklik
  t('ESNEKLİK', 'sr', 'Otur-uzan (sit and reach)', 'cm', 1, { short: 'Otur-uzan' }),
  t('ESNEKLİK', 'shoulder_elev', 'Omuz elevasyon testi', 'cm', 1, { short: 'Omuz elev.' }),
  t('ESNEKLİK', 'calf_flex', 'Baldır esnekliği', 'cm', 1, { short: 'Baldır esn.' }),
  ...rl('ESNEKLİK', 'back_scratch', 'Back-scratch', 'cm', 1),
  // Denge
  ...rl('DENGE', 'sls', 'Tek ayak duruş', 'sn', 1, { short: 'Tek ayak' }),
  t('DENGE', 'tandem_stance', 'Tandem duruş', 'sn', 1),
  t('DENGE', 'tandem_gait', 'Tandem yürüyüş', 'sn', 2, { lowBetter: true }),
  // Sürat · çeviklik
  t('SÜRAT · ÇEVİKLİK', 's10', '10 m sprint', 'sn', 2, { lowBetter: true }),
  t('SÜRAT · ÇEVİKLİK', 's20', '20 m sprint', 'sn', 2, { lowBetter: true }),
  t('SÜRAT · ÇEVİKLİK', 's30', '30 m sprint', 'sn', 2, { lowBetter: true }),
  t('SÜRAT · ÇEVİKLİK', 'a5105', '5-10-5 çeviklik', 'sn', 2, { lowBetter: true }),
  t('SÜRAT · ÇEVİKLİK', 'hex', 'Hexagon', 'sn', 1, { lowBetter: true }),
  t('SÜRAT · ÇEVİKLİK', 'ill', 'Illinois', 'sn', 1, { lowBetter: true }),
  t('SÜRAT · ÇEVİKLİK', 'rsa', 'Tekrarlı sprint (RSA) ortalaması', 'sn', 2, { lowBetter: true, short: 'RSA ort.' }),
  // Güç
  t('GÜÇ', 'mb_chest', 'Sağlık topu göğüs atışı', 'm', 2, { short: 'MB göğüs' }),
  t('GÜÇ', 'mb_fwd', 'Sağlık topu öne baş üstü atış', 'm', 2, { short: 'MB öne' }),
  t('GÜÇ', 'mb_back', 'Sağlık topu geriye baş üstü atış', 'm', 2, { short: 'MB geriye' }),
  ...rl('GÜÇ', 'mb_rot', 'Sağlık topu rotasyon atışı', 'm', 2, { short: 'MB rot.' }),
  t('GÜÇ', 'cmj', 'Dikey sıçrama', 'cm', 1),
  t('GÜÇ', 'slj', 'Durarak uzun atlama', 'cm', 0, { short: 'Uzun atlama' }),
  ...rl('GÜÇ', 'slt', 'Tek ayak üçlü sıçrama', 'cm', 0, { short: 'Üçlü sıçrama' }),
  // Dayanıklılık
  t('DAYANIKLILIK', 'ift', '30-15 IFT (VIFT)', 'km/sa', 1, { short: '30-15 IFT' }),
  t('DAYANIKLILIK', 'yoyo', 'Yo-Yo testi', 'km/sa', 1),
  // Maksimal kuvvet (1TM)
  t('MAKSİMAL KUVVET', 'grip', 'El kavrama (hand grip)', 'kg', 1, { short: 'El kavrama' }),
  t('MAKSİMAL KUVVET', 'deadlift', 'Deadlift', 'kg', 1),
  t('MAKSİMAL KUVVET', 'bench', 'Bench press', 'kg', 1),
  t('MAKSİMAL KUVVET', 'latpull', 'Lat pulldown', 'kg', 1),
  t('MAKSİMAL KUVVET', 'squat', 'Squat', 'kg', 1),
  t('MAKSİMAL KUVVET', 'hipthrust', 'Hip thrust', 'kg', 1),
  t('MAKSİMAL KUVVET', 'shpress', 'Shoulder press', 'kg', 1),
  t('MAKSİMAL KUVVET', 'row', 'Row', 'kg', 1),
  // Bireysel bilgi
  t('BİREYSEL', 'uyku', 'Günlük uyku süresi', 'saat', 1),
  t('BİREYSEL', 'su', 'Su tüketimi', 'L/gün', 1),
];

export const testByKey = (k: string) => TEST_CATALOG.find((x) => x.key === k);

// Hesaplananlar -----------------------------------------------------------------
export type Latest = Record<string, { value: number; on: string } | undefined>;
const v = (L: Latest, k: string) => L[k]?.value;

export const bmi = (L: Latest) => {
  const b = v(L, 'boy'), k = v(L, 'kilo');
  return b && k ? k / (b / 100) ** 2 : null;
};
export const waistHip = (L: Latest) => {
  const w = v(L, 'c_bel'), h = v(L, 'c_kalca');
  return w && h ? w / h : null;
};

// FMS toplamı: her test için sağ/sol değerin düşüğü; 7 test, en çok 21
export function fmsTotal(L: Latest) {
  const parts = [v(L, 'fms_ds'),
    ...['fms_hs', 'fms_il', 'fms_sm', 'fms_aslr', 'fms_rs'].map((k) => {
      const r = v(L, `${k}_r`), l = v(L, `${k}_l`);
      return r == null && l == null ? undefined : Math.min(r ?? 3, l ?? 3);
    }),
    v(L, 'fms_tspu')];
  const got = parts.filter((x): x is number => x != null);
  return got.length === 7 ? got.reduce((s, x) => s + x, 0) : null;
}

// Jackson-Pollock 3 bölge deri kıvrımından yağ oranı (Siri)
export function fatFromSkinfolds(L: Latest, sex?: string | null, age?: number | null) {
  if (!age || (sex !== 'E' && sex !== 'K')) return null;
  const keys = sex === 'E' ? ['sf_gogus', 'sf_karin', 'sf_uyluk'] : ['sf_triceps', 'sf_suprailiak', 'sf_uyluk'];
  const s = keys.map((k) => v(L, k));
  if (s.some((x) => x == null)) return null;
  const sum = (s as number[]).reduce((a, b) => a + b, 0);
  const d = sex === 'E'
    ? 1.10938 - 0.0008267 * sum + 0.0000016 * sum * sum - 0.0002574 * age
    : 1.0994921 - 0.0009929 * sum + 0.0000023 * sum * sum - 0.0001392 * age;
  return 495 / d - 450;
}

// Kalp atım rezervi (Karvonen): dinlenik + yüzde × (maks − dinlenik)
export const HR_PCTS = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
export function hrZones(L: Latest) {
  const r = v(L, 'kah_dinlenik'), m = v(L, 'kah_maks');
  return r && m ? HR_PCTS.map((p) => ({ p, bpm: r + p * (m - r) })) : null;
}

// MAS bölgeleri ve ASR bölgeleri (MAS + yüzde × ASR)
export const MAS_PCTS = [0.8, 0.85, 0.9, 0.95, 1.0, 1.05, 1.1, 1.15];
export const ASR_PCTS = [0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6];
export function masZones(L: Latest) {
  const mas = v(L, 'mas');
  return mas ? MAS_PCTS.map((p) => ({ p, kmh: mas * p, m15: (mas * p * 1000) / 3600 * 15 })) : null;
}
export function asrZones(L: Latest) {
  const mas = v(L, 'mas'), asr = v(L, 'asr');
  return mas && asr ? ASR_PCTS.map((p) => ({ p, kmh: mas + p * asr, m15: ((mas + p * asr) * 1000) / 3600 * 15 })) : null;
}
