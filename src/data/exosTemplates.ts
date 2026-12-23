// EXOS hazır şablonları (antrenörün verdiği exosSessionTemplates dosyası): 4 sürat seansı ve seviyeye göre pliometri / sağlık topu reçeteleri.
// Dozlar dosyada yazdığı gibidir (yuvarlama ve düzeltme yok); ekranda yalnız birim sözcükleri Türkçeye çevrilir.
// Hareket adları EXOS kütüphanesindeki adla yazılır: böylece Türkçe ad, animasyon ve grup bağlanır.
import { EXOS, ExosCat } from '@/data/exos';
import { phaseOf } from '@/data/exosRules';
import { FitDay, FitItem } from '@/data/fitness';
import { newItemId } from '@/data/program';

type T = [name: string, dose: string];
/** Şablonda olup kütüphanede olmayan hareketler */
const EXTRA: Record<string, { grp: string; tr: string }> = {
  'Plank w/ Arm Lift': { grp: 'PP_Stab', tr: 'Kol Kaldırmalı Plank' },
  'Lateral Low March with mini-band': { grp: 'MP_Glute', tr: 'Mini Bantlı Alçak Yanal Yürüyüş' },
  'Shuffle / Cutting Load & Lift': { grp: 'MS_ShNR', tr: 'Shuffle / Kesme (Cutting) Yüklenme ve Kaldırma' },
};

const LATS: T = ['Soft Tissue: Calves, Quads, Glutes, Thoracic Spine, Lats', '1 x 20 sec each'];
const QHF: T = ['Quad-Hip-Flexor Stretch @ Different Angles', '1 x 6 reps each'];
const IHS = 'Inverted Hamstring Stretch + Knee Hug / Inverted Hamstring Stretch Knee Hugs';
type Blocks = Partial<Record<ExosCat, T[]>>;

/** Anahtarlar SESSIONS.k ile aynı */
export const SESSION_ITEMS: Record<string, Blocks> = {
  ACC: {
    'Pillar Prep': [
      ['Soft Tissue: Calves, Quads, Glutes, Thoracic Spine, Pecs', '1 x 20 sec each'], ['Closed Chain Ankle Dorsiflexion', '1 x 8 reps each'], ['Quad-Hip-Flexor Stretch', '1 x 6 reps each'],
      ['90/90 Thoracic Mobility', '1 x 6 reps each'], ['Glute Bridge Marching', '1 x 10 reps each'], ['Pillar Bridge with Arm Lift', '1 x 5 reps each'],
    ],
    'Movement Prep': [
      ['Low March w/ Mini-band', '1 x 10m/yds'], ['Lateral March w/ Mini-band', '1 x 10m/yds'], ['Forward Lunge + Side Reach', '1 x 5 each'], ['Quad Stretch + Reach', '1 x 3 each'],
      [IHS, '1 x 5 each'], ['Linear Marching + Skipping', '1 x 5+10m/yds'], ['Drop Squat', '1 x 5 each'], ['Drop Squat to 2" Runs', '1 x 3 each'],
    ],
    Plyometrics: [
      ['NCM Vertical Jump', '2 x 5 reps'], ['CM Vertical Jump', '2 x 5 reps'], ['CM Horizontal Jump', '2 x 5 reps'], ['CM Horizontal Broad-Hop / CM Horizontal Broad Hop', '2 x 5 reps each'],
    ],
    'Movement Skills': [
      ['Acceleration Wall Drills: 1 Leg Iso Hold', '2 x 5 sec each'], ['Acceleration Wall Drills: Single Leg Exchange', '2 x 5 reps each'], ['Acceleration Wall Drills: Double Leg Exchange', '2 x 5 each'],
      ['Acceleration Wall Drills: 1 Leg Load & Lift', '2 x 5 each'], ['Belt Resisted March', '4 x 10m/yds'], ['Belt Resisted Bound', '4 x 10m/yds'], ['Belt Resisted Sprint', '4 x 10m/yds'], ['2 Point Starts', '4 x 10m/yds'],
      ['Falling Starts', '2 x 10m/yds'], ['Rapid Response Starts', '2 x 10m/yds'], ['Partner Walk to Spring Starts', '2 x 10m/yds'],
    ],
  },
  ABS: {
    'Pillar Prep': [
      LATS, ['90/90 Thoracic Mobility', '1 x 6 reps each'], ['RFE QHF Stretch / Quad-Hip-Flexor Stretch w/ Rear Foot Elevated', '1 x 6 reps each'], ['Long Lever 1 Leg Glute Bridge', '1 x 10 reps each'], ['Plank w/ Arm Lift', '1 x 6 reps each'],
    ],
    'Movement Prep': [
      ['Tall Walk with mini-band', '1 x 10 reps each'], ['Lateral Talk Walk with mini-band', '1 x 10 reps each'], ['Forward Lunge + Side Reach + Knee Hug', '1 x 5 reps each'], ['Quad Stretch + Reach', '1 x 5 reps each'],
      [IHS, '1 x 5 reps each'], ['Linear Marching', '2 x 15m/yds'], ['Pop-Float-Skip', '4 x 15m/yds'], ['Pogos-Straight Leg', '2 x 10 seconds'],
    ],
    Plyometrics: [
      ['CM Vertical Hurdle Jump', '1 x 6 reps'], ['Double Contact Vertical Hurdle Jump', '2 x 6 reps'], ['Continuous Vertical Hurdle Jump', '2 x 6 reps'], ['CM Vertical Hurdle Hop', '2 x 6 reps'], ['Continuous Vertical Hurdle Hop', '2 x 6 reps'],
    ],
    'Movement Skills': [
      ['Absolute Speed Wall Drills: Figure 4 Iso-Hold', '2 x 5 sec each'], ['Absolute Speed Wall Drills: Cycle 3 Positions', '1 x 5 reps each'], ['Absolute Speed Wall Drills: Cycle Slow to Fast', '2 x 5 reps each'],
      ['Dribbles Series: Ankle Dribbles', '4 x 10m/yds'], ['Dribbles Series: Shin Dribbles', '4 x 20m/yds'], ['Dribbles Series: Knee Dribbles', '4 x 30m/yds'], ['Technical Buildups (runs)', '4 x 40-50m/yds'],
      ['Flying Starts (on command)', '4 x 20 + 30m/yds'], ["Partner Flying Starts (match partner's speed)", '4 x 20 + 30m/yds'],
    ],
  },
  MD_SC: {
    'Pillar Prep': [LATS, ['90/90 Thoracic Mobility', '1 x 6 reps each'], QHF, ['Star Pattern w/ Reach', '1 x 8 reps each'], ['Plank w/ Arm Lift', '1 x 8 reps each']],
    'Movement Prep': [
      ['Low March w/ Mini-band', '1 x 10 reps each'], ['Lateral Low March with mini-band', '1 x 10 reps each'], ['Forward Lunge + Thoracic Rotation', '1 x 5 reps each'], ['Leg Cradle', '1 x 5 reps each'], [IHS, '1 x 5 reps each'],
      ['Lateral Marching', '2 x 10m/yds'], ['Lateral Skipping', '2 x 10m/yds'], ['Drop Squat - 2 to 1 Leg', '1 x 4 reps each'], ['Drop Squat to Lateral Pogos', '1 x 3 reps'],
    ],
    Plyometrics: [
      ['CM Vertical Lateral Jump', '1 x 4 reps each side'], ['CM Horizontal Lateral Jump', '1 x 4 reps each side'], ['CM Horizontal Lateral Jump Quick & Stick', '1 x 4 reps each side'],
      ['CM Vertical Lateral Bound', '2 x 3 reps each side'], ['CM Horizontal Lateral Bound', '2 x 3 reps each side'], ['CM Horizontal Lateral Bound Quick & Stick', '2 x 3 reps each side'],
    ],
    'Movement Skills': [
      ['Shuffle / Cutting Iso-Hold', '2 x 5 sec each'], ['Shuffle / Cutting Load & Lift', '2 x 5 reps each'],
      ['Shuffle Resisted Drills: Lateral Push to Base-Single', '2 x 6 reps each'], ['Shuffle Resisted Drills: Lateral Push to Base-Double', '2 x 3 reps each'], ['Shuffle Resisted Drills: Lateral Push to Base-Triple', '2 x 3 reps each'],
      ['Shuffle Un-Resisted Drills: Lateral Push to Base-Double to Cut and Back (slow)', '2 x 3 reps each'], ['Shuffle Un-Resisted Drills: Lateral Push to Base-Double to Cut and Back (fast)', '2 x 3 reps each'],
      ['Shuffle Focus Reactive Drills: 3 Shuffles to Cut and Back - direction on command', '1 x 5 reps each side'], ['Shuffle Focus Reactive Drills: 3 Shuffles to Cut to Acceleration (<5m/yds) direction on command', '1 x 5 reps each side'],
      ['Partner Mirror Drill: Shuffle to Cut to Acceleration (<5m/yds)', '1 x 4 reps each partner'],
    ],
  },
  MD_CR: {
    'Pillar Prep': [LATS, ['Quadruped + Adductor Stretch w/ Thoracic Rotation', '1 x 6 reps each'], QHF, ['Star Pattern w/ Reach', '1 x 8 reps each'], ['Plank w/ Arm Lift', '1 x 8 reps each']],
    'Movement Prep': [
      ['Lateral Low March with mini-band', '1 x 10 reps each'], ['1 Leg Abduction with mini-band', '1 x 10 reps each'], ['Forward Lunge with Reach', '1 x 4 reps each'], ['Lateral Lunge - Alternating', '1 x 4 reps each'],
      ['Inverted Hamstring - w/ Diagonal Arm Reach / Inverted Hamstring Stretch + Diagonal Reach', '1 x 4 reps each'], ['Crossover Marching', '2 x 10m/yds'], ['Crossover Skipping', '2 x 15m/yds'],
      ['Drop Squat - 2 to 1 Leg', '1 x 4 reps each'], ['Drop Squat to Rot. Pogos', '1 x 3 reps'],
    ],
    Plyometrics: [
      ['Low Hurdle Hop Series: Lateral-Medial and Medial-Lateral (NCM, CM, DC)', '1 x 3 reps each side'], ['CM 45° Forward Bound', '2 x 3 reps each side'], ['CM 45° Bound to Cut & Stick', '2 x 3 reps each side'], ['Continuous 45° Bound', '2 x 4 reps each side'],
    ],
    'Movement Skills': [
      ['Crossover Wall Drills: Iso-Hold', '2 x 5 sec each'], ['Crossover Wall Drills: Load & Lift', '2 x 5 reps each'], ['Crossover Resisted Drills: Crossover to Base-Single', '2 x 6 reps each'], ['Crossover Resisted Drills: Crossover to Base & Back', '2 x 3 reps each'],
      ['Crossover Continuous (5m/yd)', '2 x 3 reps each'], ['Shuffle to Crossover to Acceleration: 3 Shuffles Back to Crossover to Acceleration', '2 x 3 reps each direction'],
      ['Crossover Focus Reactive Drills: Shuffle Back to Crossover to Acceleration (3-6m/yd) switching directions on command', '1 x 5 reps each side'],
      ['Crossover Focus Reactive Drills: Crossover Backwards (defending mode) - switching directions on command', '1 x 3 reps each side'],
      ['Partner Mirror Drill: Shuffle to Crossover to Shuffle (5-10m/yd) - offense / defense mode', '1 x 3 reps each side'],
    ],
  },
};

const HSP = 'High Split Perpendicular Throw', PST = 'Perpendicular Shoulder Throw';
const ABS_MB: T[] = [['High Split Linear Throw', '2 x 6-8 reps'], ['Single Leg Linear Throw', '2 x 6-8 reps'], ['Low to High Split Linear Throw', '2 x 6-8 reps']];
/** Seviye ve odak profili: pliometri, sağlık topu (competence / capacity) */
export const LEVELS: { k: string; l: string; plyo: T[]; comp: T[]; cap: T[] }[] = [
  { k: 'LIN_NOV', l: 'Doğrusal · General Novice',
    plyo: [['Box Jump', '2 x 3 reps'], ['Jump, Hurdles (2)', '2 x 4 reps each']],
    comp: [['Half Kneeling Chest Pass', '2 x 6-8 reps'], ['Base Position Parallel Hip Throw', '2 x 6-8 reps']],
    cap: [['Base Position Chest Pass', '2 x 6-8 reps'], ['High Split Parallel Throw', '2 x 6-8 reps']] },
  { k: 'LIN_ADV', l: 'Doğrusal · Advanced Early Off-Season',
    plyo: [['Box Blast', '2 x 2-3 reps'], ['Hop, Hurdles (2)', '2 x 4 reps each'], ['Continuous Linear Bound, Vertical Emphasis', '2 x 3 reps each']],
    comp: [['High Split Chest Pass', '2 x 6-8 reps'], ['Single Leg Chest Pass / Medicine Ball Chest Pass - Single Leg', '2 x 6-8 reps'], ['Granny Toss Vertical', '2 x 3-5 reps']],
    cap: [['High Split Chest Pass', '2 x 6-8 reps'], ['High Split Perpendicular Throw (Inside Leg Forward)', '2 x 6-8 reps'], ['Granny Toss Horizontal', '2 x 3-5 reps']] },
  { k: 'MUL_NOV', l: 'Çok yönlü · General Novice',
    plyo: [['CM Lateral Bound', '2 x 5 reps'], ['CM Lateral Bound Quick Stick', '2 x 4 reps'], ['CM Rotational Bound', '2 x 4 reps']],
    comp: [[HSP, '2 x 6-8 reps'], ['Base Position Perpendicular Hip Throw', '2 x 6-8 reps']],
    cap: [[HSP, '2 x 6-8 reps'], ['Base Position Perpendicular Shoulder Throw Countermovement', '2 x 3-1 reps'], ['Base Position Perpendicular Shoulder Throw Continuous', '2 x 6-8 reps']] },
  { k: 'MUL_ADV', l: 'Çok yönlü · Advanced Early Off-Season',
    plyo: [['CM Lateral Bound to Hop', '2 x 3 reps'], ['Lateral Hurdle Hop', '2 x 6 reps'], ['CM Rotational Bound to Quick Stick', '2 x 3 reps']],
    comp: [[HSP, '2 x 8-10 reps'], [PST, '2 x 6-8 reps'], ['Shuffle to Perpendicular Shoulder Throw', '2 x 6-8 reps']],
    cap: [[HSP, '2 x 8-10 reps'], [PST, '2 x 6-8 reps'], ['Jump to Perpendicular Shoulder Throw', '2 x 6-8 reps']] },
  { k: 'ABS_ADV', l: 'Maksimum sürat · Advanced Early Off-Season', plyo: [['Continuous Hurdle Hop', '2 x 6 reps']], comp: ABS_MB, cap: ABS_MB },
];
export const LEVEL_PARTS: { k: 'plyo' | 'comp' | 'cap'; l: string; cat: ExosCat }[] = [
  { k: 'plyo', l: 'Pliometri', cat: 'Plyometrics' }, { k: 'comp', l: 'Sağlık topu · Competence', cat: 'Medicine Ball' }, { k: 'cap', l: 'Sağlık topu · Capacity', cat: 'Medicine Ball' },
];
/** Kaynakta tutarsız basılmış doz: olduğu gibi gelir, antrenör uyarılır */
export const ODD_DOSE = '2 x 3-1 reps';

/** Birim sözcüklerini çevirir, sayılara dokunmaz */
export const doseTr = (d: string) => d
  .replace(/ each side$/, ', her taraf').replace(/ each partner$/, ', her partner').replace(/ each direction$/, ', her yön').replace(/ each$/, ', her biri')
  .replace(/ reps/, ' tekrar').replace(/ sec(onds)?\b/, ' sn').replace(/(\d)m\/yds/, '$1 m/yds').replace(/^(\d+ x \d+)(?=, her biri$)/, '$1 tekrar');

export type TplItem = { name: string; tr: string; grp: string; dose: string };
export const tplItems = (list: T[], cat: ExosCat): TplItem[] => list.map(([name, dose]) => {
  const x = EXTRA[name] ?? EXOS.find((e) => e.cat === cat && e.en === name);
  return { name, tr: x?.tr ?? '', grp: x?.grp ?? '', dose: doseTr(dose) };
});
export const sessionItems = (k: string): TplItem[] => (Object.entries(SESSION_ITEMS[k] ?? {}) as [ExosCat, T[]][]).flatMap(([cat, l]) => tplItems(l, cat));

const has = (day: FitDay, x: TplItem) => day.items.some((it) => it.exercise === x.name && it.muscle === x.grp);
export const missingOf = (day: FitDay, list: TplItem[]) => list.filter((x) => !has(day, x));

/** Günde olmayan hareketleri dozuyla ekler; her hareket kendi fazının sonuna girer, mevcut hareketler değişmez */
export function addTemplate(day: FitDay, list: TplItem[]): FitDay {
  const items = [...day.items];
  for (const x of missingOf(day, list)) {
    const it: FitItem = { id: newItemId(), muscle: x.grp, exercise: x.name, sets: '', reps: x.dose, rest: '', weight: '', note: x.tr };
    const r = phaseOf(x.grp), at = items.findIndex((y) => phaseOf(y.muscle) > r);
    items.splice(at < 0 ? items.length : at, 0, it);
  }
  return { ...day, items };
}
