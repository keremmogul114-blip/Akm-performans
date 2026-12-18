// Örnek veriler. Supabase bağlanınca bu dosyanın yerini veritabanı alacak.
// Değerler gerçek değildir.

export type Norm = 'Çok iyi' | 'İyi' | 'Ortalama' | 'Ort. altı' | 'Zayıf';

export type Athlete = {
  no: number; // ilk kayıt olan 1, sonra sırayla
  name: string;
  group: string; // Sporcu, Sedanter
  team?: string | null; // sporcunun takımı
  position: string;
  status: 'Hazır' | 'Yorgun' | 'Durum yok' | 'Dikkat';
  note?: string;
};

export const ATHLETES: Athlete[] = [
  { no: 12, name: 'Ali Yılmaz', group: 'Sporcu', team: 'Körfezspor U17', position: 'Kanat', status: 'Hazır' },
  { no: 11, name: 'Mert Kaya', group: 'Sporcu', team: 'Körfezspor U19', position: 'Stoper', status: 'Dikkat', note: 'ACWR 1,6' },
  { no: 10, name: 'Ece Demir', group: 'Sporcu', team: 'Körfezspor U15', position: 'Orta saha', status: 'Hazır' },
  { no: 9, name: 'Burak Şahin', group: 'Sporcu', team: 'Körfezspor U15', position: 'Forvet', status: 'Yorgun' },
  { no: 8, name: 'Zeynep Arslan', group: 'Sedanter', position: '—', status: 'Durum yok' },
  { no: 7, name: 'Can Öztürk', group: 'Sporcu', team: 'Körfezspor U19', position: 'Kaleci', status: 'Hazır' },
];

export const ME = ATHLETES[0];

export type Exercise = { id: string; name: string; target: string; dose: string };

export const MD_DAYS = [
  { md: 'MD', d: 14 },
  { md: 'MD+1', d: 15 },
  { md: 'MD+2', d: 16 },
  { md: 'MD+3', d: 17 },
  { md: 'MD-3', d: 18 },
  { md: 'MD-2', d: 19 },
  { md: 'MD-1', d: 20 },
];
export const TODAY_INDEX = 4; // 18 Aralık, MD-3

export const PROGRAM: { title: string; place: string; focus: string; items: Exercise[] } = {
  title: 'Alt vücut kuvvet + güç',
  place: 'Salon · 75 dk',
  focus: 'MD-3 · Kuvvet + Güç',
  items: [
    { id: 'fs', name: 'Barbell Front Squat', target: 'Quadriceps', dose: '4 × 5 · 70 kg' },
    { id: 'ht', name: 'Barbell Hip Thrust', target: 'Kalça / hamstring', dose: '3 × 8 · 80 kg' },
    { id: 'bj', name: 'Box Jump', target: 'Pliometrik', dose: '4 × 4' },
    { id: 'nh', name: 'Nordic Hamstring', target: 'Yaralanma önleme', dose: '3 × 5' },
    { id: 'mb', name: 'Med Ball Rotasyon Atış', target: 'Güç', dose: '3 × 6' },
  ],
};

export type TestDef = {
  key: string;
  name: string;
  cat: string;
  unit: string;
  vals: number[];
  dp: number;
  lowBetter?: boolean;
  norm: Norm;
  hint: string;
};

export const TEST_MONTHS = ['Haz', 'Ağu', 'Eki', 'Kas', 'Ara'];

export const TESTS: TestDef[] = [
  { key: 'sprint30', name: '30 m sprint', cat: 'SÜRAT', unit: 'sn', vals: [4.62, 4.55, 4.49, 4.41, 4.36], dp: 2, lowBetter: true, norm: 'İyi', hint: 'Daha düşük süre daha iyi. Değerlendirme yaş ve cinsiyet normuna göre yapılır.' },
  { key: 'cmj', name: 'Dikey sıçrama', cat: 'PATLAYICI KUVVET', unit: 'cm', vals: [41, 43, 44, 47, 49], dp: 0, norm: 'Çok iyi', hint: 'Daha yüksek değer daha iyi.' },
  { key: 'ift', name: '30-15 IFT', cat: 'DAYANIKLILIK', unit: 'km/sa', vals: [17.5, 18.0, 18.0, 18.5, 19.0], dp: 1, norm: 'İyi', hint: 'Antrenman hızları (MAS) bu değerden hesaplanır.' },
  { key: 'illinois', name: 'Illinois', cat: 'ÇEVİKLİK', unit: 'sn', vals: [16.9, 16.8, 16.6, 16.7, 16.4], dp: 1, lowBetter: true, norm: 'Ortalama', hint: 'Daha düşük süre daha iyi.' },
  { key: 'fms', name: 'FMS', cat: 'HAREKET KALİTESİ', unit: '/ 21', vals: [13, 14, 14, 15, 16], dp: 0, norm: 'İyi', hint: '14 ve altı sakatlık riski açısından takip edilir.' },
];

export const LAST_TEST_DAY = {
  date: '02.12.2026',
  rows: [
    { name: '10 m sprint', val: '1,78 sn', norm: 'İyi' as Norm },
    { name: 'Durarak uzun atlama', val: '238 cm', norm: 'Çok iyi' as Norm },
    { name: 'Otur-uzan', val: '24 cm', norm: 'Ort. altı' as Norm },
    { name: 'Hexagon', val: '11,9 sn', norm: 'Ortalama' as Norm },
  ],
};

// Antrenör test girişi tablosu
// Test bataryası: antrenör girişi ve sporcunun gerçek test ekranı bunu kullanır
export const TEST_COLUMNS = [
  { key: 'sr', name: 'Otur-uzan', unit: 'cm', cat: 'ESNEKLİK', dp: 0 },
  { key: 'cmj', name: 'Dikey sıçrama', unit: 'cm', cat: 'PATLAYICI KUVVET', dp: 0 },
  { key: 'slj', name: 'Durarak uzun atlama', unit: 'cm', cat: 'PATLAYICI KUVVET', dp: 0 },
  { key: 's30', name: '30 m sprint', unit: 'sn', cat: 'SÜRAT', dp: 2, lowBetter: true },
  { key: 'ill', name: 'Illinois', unit: 'sn', cat: 'ÇEVİKLİK', dp: 1, lowBetter: true },
  { key: 'hex', name: 'Hexagon', unit: 'sn', cat: 'ÇEVİKLİK', dp: 1, lowBetter: true },
  { key: 'ift', name: '30-15 IFT', unit: 'km/sa', cat: 'DAYANIKLILIK', dp: 1 },
] as { key: string; name: string; unit: string; cat: string; dp: number; lowBetter?: boolean }[];

// GPS — yalnızca antrenörün onayladığı veriler sporcuya gösterilir
export type GpsSession = {
  id: string;
  day: string;
  md: string;
  kind: string;
  long: string;
  dur: number;
  dist: number;
  hsr: number;
  spr: number;
  vmax: number;
  acc: number;
  dec: number;
  pl: number;
  hml: number | null; // belgede yoksa null, tahmin edilmez
  zones: number[];
  match?: boolean;
};

export const PERSONAL_VMAX = 35.0;

export const GPS_SESSIONS: GpsSession[] = [
  { id: 's18', day: '18 Ara', md: 'MD-3', kind: 'ANTRENMAN · MD-3', long: '18 Aralık Perşembe · U19 Futbol', dur: 92, dist: 7412, hsr: 588, spr: 164, vmax: 33.9, acc: 41, dec: 47, pl: 712, hml: null, zones: [4380, 1690, 754, 424, 164] },
  { id: 's17', day: '17 Ara', md: 'MD-4', kind: 'ANTRENMAN · MD-4', long: '17 Aralık Çarşamba · U19 Futbol', dur: 85, dist: 6120, hsr: 420, spr: 98, vmax: 31.2, acc: 38, dec: 42, pl: 640, hml: null, zones: [3800, 1460, 526, 236, 98] },
  { id: 's15', day: '15 Ara', md: 'MD+1', kind: 'TOPARLANMA · MD+1', long: '15 Aralık Pazartesi · U19 Futbol', dur: 50, dist: 3050, hsr: 60, spr: 0, vmax: 24.1, acc: 12, dec: 14, pl: 280, hml: null, zones: [2400, 560, 90, 0, 0] },
  { id: 's14', day: '14 Ara', md: 'Maç', kind: 'MAÇ · Kocaelispor U19', long: '14 Aralık Pazar · 90 dakika', dur: 90, dist: 10840, hsr: 812, spr: 264, vmax: 33.9, acc: 52, dec: 58, pl: 1040, hml: null, zones: [5900, 2750, 1240, 686, 264], match: true },
];

export const GPS_WEEK = [
  { md: 'MD', d: '14', v: 10840, match: true },
  { md: 'MD+1', d: '15', v: 3050 },
  { md: 'MD+2', d: '16', v: 0, off: true },
  { md: 'MD-4', d: '17', v: 6120 },
  { md: 'MD-3', d: '18', v: 7412 },
  { md: 'MD-2', d: '19', v: 5200, plan: true },
  { md: 'MD-1', d: '20', v: 3000, plan: true },
];

export const GPS_DOCS = [
  { name: 'U19_MD-3_Catapult_18-12.pdf', team: 'U19', session: 'Antrenman · MD-3', at: '18.12.2026 17:42', by: 'Kerem M.', status: 'Okunuyor %72' },
  { name: 'U19_MD_Mac_Kocaelispor.pdf', team: 'U19', session: 'Maç · MD', at: '14.12.2026 21:05', by: 'Kerem M.', status: 'Kontrol bekliyor · 3' },
  { name: 'U17_MD-2_export.csv', team: 'U17', session: 'Antrenman · MD-2', at: '12.12.2026 16:20', by: 'Emre T.', status: 'Onaylandı · 22 sporcu' },
  { name: 'U19_MD-4_gps.xlsx', team: 'U19', session: 'Antrenman · MD-4', at: '11.12.2026 18:10', by: 'Kerem M.', status: 'Onaylandı · 20 sporcu' },
  { name: 'rapor_foto.jpg', team: 'U17', session: 'Antrenman · MD-3', at: '10.12.2026 15:48', by: 'Emre T.', status: 'Okunamadı · yeniden yükle' },
];
