// Üç hazır LTAD şablonu. Dozlar antrenörün yol haritasından; orada yazmayan dozlar EXOS kaynağından gelir.
// Yol haritası kuvvet hareketlerini tek tek yazmadığı için hareketler EXOS bölünme yuvalarına göre seçildi; antrenör yükledikten sonra değiştirebilir.
import { doseOf, EXOS } from '@/data/exos';
import { addTemplate, sessionItems } from '@/data/exosTemplates';
import { FitDay, FitItem } from '@/data/fitness';
import { Grp } from '@/data/ltad';
import { newItemId } from '@/data/program';

type Dose = Partial<Pick<FitItem, 'sets' | 'reps' | 'rest' | 'tempo' | 'load' | 'group'>>;
const it = (grp: string, en: string, d?: Dose): FitItem => {
  const x = EXOS.find((e) => e.grp === grp && e.en === en);
  if (!x) throw new Error(`Şablon hareketi kütüphanede yok: ${grp} ${en}`);
  return { id: newItemId(), muscle: grp, exercise: en, weight: '', note: x.tr, sets: '', reps: d ? '' : doseOf(x), rest: '', ...d };
};
const session = (name: string, k: string): FitDay => ({ ...addTemplate({ name, items: [] }, sessionItems(k)), session: k });

const P1: Dose = { sets: '1-2', reps: '6-8' };
const S2 = (group: string): Dose => ({ sets: '3', reps: '6-10', rest: '60-90', tempo: '3-1-1-0', group });
const S3 = (group: string): Dose => ({ sets: '3-4', reps: '4-6', rest: '90-120', load: '%70-80 1RM, RPE 8', group });
const SOFT = 'Soft Tissue: Calves, Quads, Glutes, Thoracic Spine, Lats';

const base1 = (name: string, throwA: string, throwB: [string, string]): FitDay => ({ name, split: 'TB_A', phase: 'Foundational', items: [
  it('PP_Mob', 'T-Spine Variations', P1), it('PP_Mob', 'Closed Chain Ankle Dorsiflexion', P1), it('PP_Stab', 'Pillar Bridge with Arm Lift', P1),
  it('PP_Mob', 'Quad-Hip-Flexor Stretch'), it('PP_Mob', '90/90 Thoracic Mobility'), it('MP_Glute', 'Lateral March w/ Mini-band'), it('MP_Glute', 'Tall Walk with mini-band'),
  it('PLY_LinV', 'CM Vertical Jump'), it('MB_Lin', throwA), it(throwB[0], throwB[1]), it('MS_AccPre', '2 Point Starts'),
] });
const prep2 = () => [
  it('PP_Soft', SOFT, { sets: '1', reps: '20 sn' }), it('PP_Mob', 'Quad-Hip-Flexor Stretch'), it('PP_Mob', '90/90 Thoracic Mobility'), it('PP_Stab', 'Pillar Bridge with Arm Lift'), it('PLY_LinV', 'CM Vertical Jump'),
];
const prep3 = () => [it('PP_Soft', SOFT, { sets: '1', reps: '20 sn' }), it('PP_Mob', '90/90 Thoracic Mobility'), it('PP_Stab', 'Star Pattern w/ Reach')];

export type LtadTpl = { grp: Grp; name: string; weeks: number; sum: string; days: () => FitDay[] };
export const LTAD_TPLS: LtadTpl[] = [
  { grp: 1, name: 'LTAD-1 Temel Eğitim', weeks: 4, sum: 'Temel fazı · 2 gün · hareket kalitesi, iniş tekniği, sağlık topu. %1RM boş.', days: () => [
    base1('1. gün · Temel hareket', 'Half Kneeling Chest Pass', ['MB_Rot', 'Base Position Parallel Hip Throw']),
    base1('2. gün · Temel hareket', 'Base Position Chest Pass', ['MB_Rot', 'High Split Parallel Throw']),
  ] },
  { grp: 2, name: 'LTAD-2 Antrenman İçin Antrenman', weeks: 4, sum: 'Temel fazı · 3 gün · ivmelenme, iki kuvvet günü (Mixed C ve D), aerobik taban.', days: () => [
    session('1. gün · İvmelenme (50 dk)', 'ACC'),
    { name: '2. gün · Kuvvet (Mixed C)', split: 'MIX_C', phase: 'Foundational', items: [...prep2(),
      it('MBD_LowPull', 'RDL - 1 Arm KB', S2('A1')), it('MBD_PushV', 'OH Press - Staggered Stance DB', S2('A2')),
      it('MBD_RotStab', 'Stability Lift - Half Kneeling Cable (Bar)', S2('B1')), it('MBD_RotProp', 'Rotational Row - Standing 1 Arm Cable', S2('B2')),
      it('MBD_LowPull', 'Deadlift - Staggered Stance Hex Bar', S2('C1')), it('MBD_PushH', 'Chest Press - 1/2 Kneeling w/ Rotation Cable Contralateral', S2('C2')),
      it('ESD_Green', 'ESD Green Zone – Capacity Session')] },
    { name: '3. gün · Kuvvet (Mixed D)', split: 'MIX_D', phase: 'Foundational', items: [...prep2(),
      it('MBD_PullH', 'Bent Over Row - Staggered Stance DB', S2('A1')), it('MBD_LowPush', 'Goblet Squat', S2('A2')),
      it('MBD_RotStab', 'Stability Chop - Half Kneeling Cable (Bar) (**anti rotation)', S2('B1')), it('MBD_RotProp', 'Rotational Chop - Standing Cable (Rope)', S2('B2')),
      it('MBD_PullV', 'Pull Down - Half Kneeling 1 Arm Cable Contra (anti rotation)', S2('C1')), it('MBD_LowPush', 'Reverse Lunge - Racked KB Ipsilateral', S2('C2')),
      it('ESD_Green', 'ESD Green Zone – Capacity Session')] },
  ] },
  { grp: 3, name: 'LTAD-3 Kazanmak İçin Antrenman', weeks: 4, sum: 'Kuvvet / Güç · 4 gün · maksimum sürat, crossover ve iki kuvvet günü. Nefes bloğunu video kütüphanesinden sen eklersin.', days: () => [
    session('1. gün · Maksimum sürat (60 dk)', 'ABS'),
    { name: '2. gün · Kuvvet 1', items: [...prep3(), it('PLY_LinV', 'CM Vertical Jump'),
      it('MBD_LowPush', 'Front Squat - BB', S3('A1')), it('MBD_PullV', 'Pull-Up', S3('A2')),
      it('MBD_LowPull', 'RDL - 1 Leg 1 Arm KB Contralateral (Vasso)', S3('B1')), it('MBD_PushV', 'OH Press - Staggered Stance DB', S3('B2'))] },
    session('3. gün · Çok yönlü, crossover (50 dk)', 'MD_CR'),
    { name: '4. gün · Kuvvet 2', items: [...prep3(), it('PLY_LinF', 'Box Jump'),
      it('MBD_LowPull', 'Deadlift - Trap Bar', S3('A1')), it('MBD_PushH', 'Bench Press - BB', S3('A2')),
      it('MBD_LowPush', 'Reverse Lunge - Racked KB Ipsilateral', S3('B1')), it('MBD_PullH', 'Bent Over Row - Staggered Stance DB', S3('B2'))] },
  ] },
];
