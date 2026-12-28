// EXOS metodoloji kuralları (antrenörün verdiği "EXOS Metodoloji Kurallari ve Karar Destek Semasi" v2, 17 kitapçık).
// Metinler ve sayılar belgede yazdığı gibi; yuvarlanmadı. Belgedeki kaynak notları `note` alanında.

import { EXOS_GROUPS } from '@/data/exos';

// ---- 1. Program tasarımı ----
export const PROG_STEPS = [
  { n: 1, en: 'Analysis', tr: 'Analiz', inputs: 'Training Age, Performance Qualities, Evaluations, Life and Schedule' },
  { n: 2, en: 'Theme & Split Selection', tr: 'Tema ve Bölünme Seçimi', inputs: 'Weekly Frequency, Split Option' },
  { n: 3, en: 'Movement Selection', tr: 'Hareket Seçimi', inputs: 'Movement Pattern, Pieces of the Puzzle Role' },
  { n: 4, en: 'Volume & Intensities', tr: 'Hacim ve Yoğunluk', inputs: 'Sets, Reps, Load / Intensity' },
];

export const ROLES = [
  { en: 'Primary', tr: 'Birincil (Ana)', def: 'The most demanding lifts of a session. Typically (though not exclusively) compound, bilateral in nature.' },
  { en: 'Secondary', tr: 'İkincil', def: 'The subsequent focus of a session. Typically (though not exclusively) compound, unilateral in nature.' },
  { en: 'Complementary', tr: 'Tamamlayıcı', def: 'Movements target specific mobility or stability demands which support the primary or secondary movements.' },
  { en: 'Accessory', tr: 'Aksesuar', def: 'Movements support the primary or secondary movements with a segmentally targeted, peripheral focus.' },
];

export const BLOCKS = [
  { en: 'Total Body', focus: 'Focus on integration of movement including rotation prior to the main lifts.' },
  { en: 'Primary, Secondary', focus: 'Targeting the main focus work of the day. Inclusive of primary, secondary and complementary movements.' },
  { en: 'Rotational', focus: 'Focus on rotational qualities through rotational stability and/or propulsive movements.' },
  { en: 'Auxiliary', focus: 'Opportunity for additional movements to support overall training goals. Inclusive of accessory and complementary movements.' },
];

// Hareket yuvası → EXOS editör grupları (Movement Based Program Design). "Total Body Push/Pull" için kütüphanede ayrı grup yok.
export type Slot = { l: string; groups: string[] };
const S = (l: string): Slot => ({
  l,
  groups: l.startsWith('Upper Body Push') ? ['MBD_PushH', 'MBD_PushV']
    : l.startsWith('Upper Body Pull') ? ['MBD_PullH', 'MBD_PullV']
      : l.startsWith('Lower Body Push') ? ['MBD_LowPush']
        : l.startsWith('Lower Body Pull') ? ['MBD_LowPull']
          : l.startsWith('Rotational') ? ['MBD_RotStab', 'MBD_RotProp'] : [],
});
/** Bölünmenin Türkçe adı; kaynaktaki İngilizce ad yanında gösterilir */
export const splitTr = (k: string) => `${k.startsWith('TB') ? 'Tüm vücut' : 'Karma bölünme'} ${k.slice(-1)}`;
export const SPLITS: { k: string; day: string; name: string; slots: Slot[] }[] = [
  { k: 'MIX_A', day: 'TRAINING DAY 1', name: 'MIXED SPLIT OPTION-A', slots: ['Total Body Push/Pull', 'Upper Body Push + Complementary', 'Lower Body Pull + Complementary', 'Rotational Stability/Propulsive', 'Upper Body Push + Complementary', 'Lower Body Pull + Complementary'].map(S) },
  { k: 'MIX_B', day: 'TRAINING DAY 2', name: 'MIXED SPLIT OPTION-B', slots: ['Total Body Push/Pull', 'Lower Body Push + Complementary', 'Upper Body Pull + Complementary', 'Rotational Stability/Propulsive', 'Lower Body Push + Complementary', 'Upper Body Pull + Complementary'].map(S) },
  { k: 'MIX_C', day: 'TRAINING DAY 3', name: 'MIXED SPLIT OPTION-C', slots: ['Total Body Push/Pull', 'Lower Body Pull + Complementary', 'Upper Body Push + Complementary', 'Rotational Stability/Propulsive', 'Lower Body Pull + Complementary', 'Upper Body Push + Complementary'].map(S) },
  { k: 'MIX_D', day: 'TRAINING DAY 4', name: 'MIXED SPLIT OPTION-D', slots: ['Total Body Push/Pull', 'Upper Body Pull + Complementary', 'Lower Body Push + Complementary', 'Rotational Stability/Propulsive', 'Upper Body Pull + Complementary', 'Lower Body Push + Complementary'].map(S) },
  { k: 'TB_A', day: 'TRAINING DAY 3', name: 'TOTAL BODY OPTION-A', slots: ['Total Body Push/Pull', 'Upper Body Push + Complementary', 'Lower Body Pull + Complementary', 'Lower Body Push + Complementary', 'Upper Body Pull + Complementary', 'Lower Body Pull', 'Upper Body Push', 'Upper Body Pull', 'Lower Body Push'].map(S) },
];

/** Haftalık bölünme şablonları: gün sırasıyla SPLITS.k. 3 günlük iki seçenekte günler aynıdır, yalnız haftaya yerleşim değişir */
export const WEEK_SPLITS: { k: string; l: string; src: string; days: string[] }[] = [
  { k: '3C', l: '3 gün · art arda', src: '3-Days per Week | with consecutive days', days: ['MIX_A', 'MIX_B', 'TB_A'] },
  { k: '3N', l: '3 gün · aralıklı', src: '3-Days per Week | non-consecutive days', days: ['MIX_A', 'MIX_B', 'TB_A'] },
  { k: '4C', l: '4 gün · art arda', src: '4-Days per Week | with consecutive days', days: ['MIX_A', 'MIX_B', 'MIX_C', 'MIX_D'] },
];

// ---- 2. Seans akışı ----
// Standart seans altı ardışık faz; her faz EXOS kütüphanesindeki dal(lar)a bağlı
export const PHASES: { l: string; cats: string[] }[] = [
  { l: 'Pillar Prep', cats: ['Pillar Prep'] },
  { l: 'Movement Prep', cats: ['Movement Prep'] },
  { l: 'Plyometrics', cats: ['Plyometrics', 'Medicine Ball'] },
  { l: 'Movement Skills / Strength', cats: ['Movement Skills', 'Movement Based Program Design'] },
  { l: 'ESD', cats: ['ESD'] },
  { l: 'Regeneration', cats: ['Regeneration'] },
];

/** Programdaki grubun EXOS dalı (ESD hesaplayıcı grupları ESD sayılır) ve seans fazı */
export const catOfGroup = (g: string) => (g === 'ESD_Yellow' || g === 'ESD_Custom' ? 'ESD' : EXOS_GROUPS.find((x) => x.k === g)?.cat);
export const phaseOf = (g: string) => { const c = catOfGroup(g); return c ? PHASES.findIndex((p) => p.cats.includes(c)) : -1; };

export const MP_ORDER_TITLE = '10min (Weight Training)';
export const MP_ORDER = [
  { n: 1, en: 'General Movement', d: 'Simple movements that do not require explanation.' },
  { n: 2, en: 'Glute Activation', d: 'Bilateral and unilateral exercises with or without mini-band.' },
  { n: 3, en: 'Dynamic Flexibility', d: 'Exploration of active range of motion, focusing on hip flexion and extension.' },
  { n: 4, en: 'Movement Skill Integration', d: 'Introduction to marching, skipping, and bounding at different intensities.' },
  { n: 5, en: 'Neural Activation', d: 'Rapid response movements that may finish with low level plyometrics.' },
];

const PILLAR = 'Pillar Prep: Mobility: ankles, hips, thoracic spine, shoulders. Stability: trunk and hips.';
const MULTI = [
  PILLAR,
  'Movement Prep: Focus on multidirectional movements that target thoracic rotation, hip flexion, extension, and rotation.',
  'Plyometrics: Linear, lateral, and rotational plyometrics with both vertical and horizontal vectors. Bilateral and unilateral.',
  'Multi. Speed: Non-Reactive: Focus on control of center of mass and angles of attack. Use of non-reactive drills. Slow to fast movements.',
  'Multi. Speed: Reactive: Create situations where the athlete must move in all planes of motion while having to react to an external stimulus.',
];
export const SESSIONS: { k: string; l: string; min: string; blocks: string[] }[] = [
  { k: 'ACC', l: 'Acceleration Session', min: '50 dk', blocks: [
    PILLAR,
    'Movement Prep: Focus on linear movements that target hip flexion and extension.',
    'Plyometrics: Linear plyometrics with vertical and horizontal emphasis. Bilateral and unilateral.',
    'Acceleration: Pre-Programmed: Focus on posture, leg action, arm action mechanics. Use of close drills. Slow to fast movements.',
    'Acceleration: Random: Mainly fast acceleration movements that involve decision making.',
  ] },
  { k: 'ABS', l: 'Absolute Speed Session', min: '60 dk', blocks: [
    PILLAR,
    'Movement Prep: Focus on linear movements that target thoracic extension, hip flexion and extension.',
    'Plyometrics: Linear plyometrics with mainly vertical emphasis. Bilateral and unilateral.',
    'Absolute Speed: Pre-Programmed: Focus on posture, leg action, arm action mechanics. Use of close drills. Slow to fast movements.',
    'Absolute Speed: Random: Create situations where the athlete must change pace and optimize movement to an external stimulus.',
  ] },
  { k: 'MD_SC', l: 'Multidirectional - Shuffle/Cut Emphasis', min: '50 dk', blocks: MULTI },
  { k: 'MD_CR', l: 'Multidirectional - Crossover Emphasis', min: '50 dk', blocks: MULTI },
];

// ---- 3. İlerleme ----
export const PROGRESSION_VARS = [
  { g: 'Pliometri — Duruş (Stance)', o: ['Single Leg', 'Base Position'] },
  { g: 'Pliometri — Kalkış/İniş (Takeoff-Landing)', o: ['1-1', '2-1', '1-2', '2-2'] },
  { g: 'Pliometri — Yön (Direction)', o: ['Rotational', 'Linear'] },
  { g: 'Pliometri — Başlatma (Initiation)', o: ['Non-Countermovement', 'Countermovement', 'Double Contact', 'Continuous'] },
  { g: 'Sağlık Topu — Duruş (Stance)', o: ['Kneeling', '1/2 Kneeling', 'Low Split', 'High Split', 'Base Position', 'Single Leg'] },
];
export const PROGRESSION_NOTE = "Kaynakta Plyometrics sunumunda 'Base', Medicine Ball sunumunda 'Base Position' olarak geçer; uygulama tutarlılığı için ikisi de 'Base Position' olarak standardize edildi.";
export const PROGRESSION_PRINCIPLES = [
  { l: 'Kapasite ve Yetkinlik Kademeleri', v: 'Linear Focus: General Novice, Linear Focus: Advanced Early Off-Season, Multi Focus: General Novice, Multi Focus: Advanced Early Off-Season, Absolute Speed: Advanced Early Off-Season' },
  { l: 'Hız Sürekliliği (Speed Continuum)', v: 'Slow to Fast' },
  { l: 'Yer Temas Süresi (GCT)', v: 'Long to Short Ground Contact Time (GCT)' },
  { l: 'Bilişsel Reaksiyon Geçişi', v: 'Pre-Programmed / Non-Reactive (Closed Skills) -> Random / Reactive (Open Skills)' },
];

/** EXOS hareket seçicideki süzgeçler: hareketin kaynaktaki örüntü (movement_pattern) ve alt kategori metninde geçen kelimeler.
 *  Sıra kolaydan zora ilerleme sırasıdır (Başlatma: kaynaktaki sıra; Reaksiyon: Non-Reactive → Reactive). */
export type Filter = { k: string; l: string; cats: string[]; o: { l: string; test: (pattern: string, sub: string) => boolean }[] };
const isReactive = (sub: string) => /Reactive/.test(sub) && !/Non-Reactive/.test(sub);
const has = (w: string) => (p: string) => p.split(/ \/ |, /).includes(w);
export const FILTERS: Filter[] = [
  { k: 'init', l: 'Başlatma', cats: ['Plyometrics', 'Medicine Ball'], o: [
    { l: 'Non-Countermovement', test: has('Non-countermovement') },
    { l: 'Countermovement', test: has('Countermovement') },
    { l: 'Double Contact', test: has('Double Contact') },
    { l: 'Continuous', test: has('Continuous') },
  ] },
  { k: 'dir', l: 'Yön', cats: ['Plyometrics', 'Medicine Ball', 'Movement Skills'], o: [
    { l: 'Linear', test: has('Linear') },
    { l: 'Lateral', test: (p) => has('Lateral')(p) || has('Lateral-Medial')(p) },
    { l: 'Rotational', test: has('Rotational') },
    { l: '45°', test: (p) => /45/.test(p) },
  ] },
  { k: 'type', l: 'Hareket', cats: ['Plyometrics'], o: [
    { l: 'Jump', test: has('Jump') },
    { l: 'Hop', test: (p) => has('Hop')(p) || has('Bound to Hop')(p) },
    { l: 'Bound', test: (p) => has('Bound')(p) || has('Bound to Hop')(p) },
  ] },
  { k: 'stance', l: 'Duruş', cats: ['Medicine Ball'], o: [
    { l: 'Half Kneeling', test: (p) => /Half Kneeling/.test(p) },
    { l: 'High Split', test: (p) => /High Split/.test(p) },
    { l: 'Base Position', test: has('Base Position') },
    { l: 'Single Leg', test: has('Single Leg') },
    { l: 'Standing', test: has('Standing') },
  ] },
  { k: 'react', l: 'Reaksiyon', cats: ['Movement Skills'], o: [
    { l: 'Non-Reactive (Closed)', test: (_p, s) => !isReactive(s) },
    { l: 'Reactive (Open)', test: (_p, s) => isReactive(s) },
  ] },
];

// ---- 4. ESD ----
export const ESD_COMPLEXITY = 'Machine based -> no impact (Closed) | Machine based -> reduced impact (Closed) | Machine based -> impact (Closed) | Field based -> linear (non-reactive) (Closed) | Field based -> multi (non-reactive) (Closed) | Field based -> multi (reactive) (Open)';
export const ESD_STIMULUS = [
  { l: 'Resistance', v: 'Prioritizing resistance over speed -> Peripheral adaptation' },
  { l: 'Pace', v: 'Prioritizing speed over resistance -> Central adaptation' },
];
export const ESD_VOLUME_DEF = 'Total ESD session duration from beginning to end including both work and rest periods (Inverse relationship to intensity).';
export const ESD_CALC_NOTE = "Son tekrardan sonraki dinlenme süresi de toplam seans süresine dahildir (Örn: 2 dk iş + 2 dk dinlenme x 5 tekrar = 20 dk). Sunum metninde 'Work : Rest' yazsa da, EXOS örnek program tablolarında yüzde değeri work / (work + rest) * 100 ile hesaplanmıştır (Örn: 2 dk / 2 dk = %50).";
/** Seans süresi (sn) = (iş + dinlenme) × tekrar (son dinlenme dahil) */
export const esdDuration = (work: number, rest: number, reps: number) => (work + rest) * reps;
/** Yoğunluk (%) = iş / (iş + dinlenme) × 100 */
export const esdDensity = (work: number, rest: number) => (work + rest > 0 ? (work / (work + rest)) * 100 : null);

export const MODALITIES = [
  { k: 'TREADMILL', res: 'Incline', pace: 'Speed', resL: 'Eğim (Incline)', paceL: 'Hız (Speed)' },
  { k: 'BIKE', res: 'Gear', pace: 'RPM', resL: 'Vites / Direnç (Gear)', paceL: 'RPM' },
  { k: 'ELLIPTICAL', res: 'Gear/level', pace: 'RPM', resL: 'Seviye / Direnç (Gear/Level)', paceL: 'RPM' },
  { k: 'FIELD_BASED', res: '?', pace: 'Speed', resL: "Dış Direnç / Eğim (Kaynakta '?' olarak geçer)", paceL: 'Koşu Hızı (Speed)' },
];

export type EsdProto = { id: string; zone: 'Green Zone' | 'Red Zone' | 'Yellow Zone'; work: string; rest: string; reps: string; time: string; srcPct?: string; calcPct?: string; protocol?: string; note?: string; grp: string };
export const ESD_PROTOS: EsdProto[] = [
  { id: 'GZ-1', zone: 'Green Zone', work: '2 dk', rest: '2 dk', reps: '5', time: '20 dk', srcPct: '%50', calcPct: '%50', grp: 'ESD_Green' },
  { id: 'GZ-2', zone: 'Green Zone', work: '2 dk', rest: '1 dk', reps: '6', time: '18 dk', srcPct: '%67', calcPct: '%66.6667', grp: 'ESD_Green' },
  { id: 'GZ-3', zone: 'Green Zone', work: '3 dk', rest: '2 dk', reps: '4', time: '20 dk', srcPct: '%60', calcPct: '%60', grp: 'ESD_Green' },
  { id: 'GZ-4', zone: 'Green Zone', work: '3 dk', rest: '1 dk', reps: '5', time: '20 dk', srcPct: '%75', calcPct: '%75', grp: 'ESD_Green' },
  { id: 'GZ-5', zone: 'Green Zone', work: '3 dk', rest: '2 dk', reps: '3', time: '15 dk', srcPct: '%67', calcPct: '%60', grp: 'ESD_Green',
    note: "Kaynak PDF (ESD Sample Programs 24.pdf) tablosunda 3 dk iş / 2 dk dinlenme / 3 tekrar / 15 dk için density %67 basılı; matematiksel karşılığı 3/(3+2)=%60.0'dır." },
  { id: 'GZ-6', zone: 'Green Zone', work: '4 dk', rest: '1 dk', reps: '4', time: '20 dk', srcPct: '%80', calcPct: '%80', grp: 'ESD_Green' },
  { id: 'GZ-L1', zone: 'Green Zone', work: '60 sn', rest: '60 sn', reps: '10', time: '20 dk', protocol: 'Density: %50.0', grp: 'ESD_Green' },
  { id: 'GZ-L2', zone: 'Green Zone', work: '30 sn', rest: '0 sn', reps: '12', time: '12 dk', protocol: '30sec easy (walk) -> 20sec push (jog) -> 10sec sprint x12', grp: 'ESD_Green' },
  { id: 'RZ-L1', zone: 'Red Zone', work: '30 sn', rest: '60 sn', reps: '8', time: '12 dk', protocol: 'Density: %33.3333', grp: 'ESD_Red' },
  { id: 'RZ-L2', zone: 'Red Zone', work: '10 sn', rest: '50 sn', reps: '8', time: '8 dk', protocol: 'Density: %16.6667', grp: 'ESD_Red' },
  { id: 'YZ-L1', zone: 'Yellow Zone', work: '1800 sn', rest: '0 sn', reps: '1', time: '30 dk', protocol: '30min continuous', grp: 'ESD_Yellow' },
  { id: 'YZ-L2', zone: 'Yellow Zone', work: '90 sn', rest: '90 sn', reps: '8', time: '24 dk', protocol: '30on Treadmill / 30off -> 30on Elliptical / 30off -> 30on Bike / 30off x8', grp: 'ESD_Yellow' },
];
export const RED_ZONE_OPTS = { work: ['8', '10', '12'], rest: ['52', '50', '48'], reps: ['8', '10', '12'] };
export const ANAEROBIC_ALACTIC = 'Short duration (<20 sec on), high intensity, full replenishment rest (7-10 min off). (Maks. İş: 20 sn, Dinlenme: 420-600 sn). Yenilenme: ATP (1 dk: 70%, 3 dk: 100%); PCr (3 dk: 70%, 7-10 dk: 100%).';
export const ESD_WEEK = [
  { d: 'Pzt (MON)', v: 'MED' }, { d: 'Sal (TUE)', v: 'HIGH' }, { d: 'Çar (WED)', v: 'LOW' }, { d: 'Per (THU)', v: 'MED' },
  { d: 'Cum (FRI)', v: 'HIGH' }, { d: 'Cmt (SAT)', v: 'LOW' }, { d: 'Paz (SUN)', v: 'OFF' },
];

// ---- 5. Toparlanma ----
export type Stressor = 'Neural' | 'Mechanical' | 'Metabolic' | 'Psychological';
const NUTRITION = { m: 'Nutrition', p: 'To manage inflammation.' };
const SLEEP = { m: 'Sleep', p: 'Limit alcohol/caffeine intake in the hours before bed' };
const SOFT = { m: 'Soft Tissue', p: 'Foam rolling, self-myofascial release, 3-4 body parts, 30-60 sec x 1-2 sets' };
const STATIC = { m: 'Static Stretching', p: '30 sec x 1-2 sets' };
const RESTORE = "Restore the nervous system's ability to recognize and respond to sensory stimuli.";
export const REGEN: { k: Stressor; tr: string; stressor: string; outcome: string; outcomeNote?: string; methods: { m: string; p: string; note?: string }[] }[] = [
  { k: 'Neural', tr: 'Nöral', stressor: 'Training sessions with heavy loads or high speeds', outcome: RESTORE, methods: [
    { m: 'Cold tub', p: 'Temperature: 51°F | 11°C, Time: 10-15 min', note: "Kaynak PDF (Regeneration Presentation 28.pdf & PERFORMANCE 31.pdf) metninde '51°F | 11°C' yazmaktadır (tam matematiksel karşılığı 10.56°C'dir)." },
    STATIC, NUTRITION, SLEEP,
  ] },
  { k: 'Mechanical', tr: 'Mekanik', stressor: 'Training sessions with moderate to heavy loads with moderate rest.', outcome: RESTORE,
    outcomeNote: "Kaynak PDF'te (Regeneration Presentation 28.pdf & Sample Programs 29.pdf) Mechanical Outcome metni Neural ile birebir aynı basılı olduğu için aynen korunmuştur.",
    methods: [SOFT, STATIC, { m: 'Dynamic Stretching (AIS, PNF)', p: '3-4 movements, 6-8 reps/movement x 1-2 sets' }, { m: 'Compression', p: 'Pneumatic or clothing based, 120mmHg' }, NUTRITION, SLEEP] },
  { k: 'Metabolic', tr: 'Metabolik', stressor: 'Training sessions with higher volumes or longer durations.', outcome: 'Support the ability of the cardiovascular and musculoskeletal systems to replenish glycogen stores and repair local soft tissues.', methods: [
    SOFT,
    { m: 'Compression', p: 'Pneumatic or clothing based, 30 sec x 1-2 sets', note: "Kaynak PDF (Regeneration Presentation 28.pdf & Sample Programs 29.pdf) metninde '30 sec x 1-2 sets' yazmaktadır (Mechanical bölümünde '120mmHg' olarak geçer)." },
    { m: 'ESD', p: 'Concentrically focused/non-weight bearing Yellow zone ESD, Time 20-30 min' },
    NUTRITION, SLEEP,
  ] },
  { k: 'Psychological', tr: 'Psikolojik', stressor: 'Inter/intra personal or environmental stressors.', outcome: 'Improve the ability to recognize or respond to stressors in a more appropriate, or proportionate way.', methods: [
    { m: 'Circadian Rhythms', p: 'Aligning circadian rhythms to the day/night cycle by getting 2-10 min of sunlight exposure within 1 hour of waking; Delaying caffeine intake until after natural light exposure' },
    { m: 'Stress Inoculation', p: 'Cold shower, cold plunge, fasting, sticking hand in bowl of ice water for 2 min' },
    { m: 'Breathwork/Meditation', p: 'Down Regulation: 6-4-10 sec cadence for inhale/hold/exhale (extended exhale); Up Regulation Option A: extended inhale = 4-2-X inhale/hold/exhale' },
  ] },
];
export const regenOf = (k?: string) => REGEN.find((r) => r.k === k);
