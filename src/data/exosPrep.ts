// EXOS Faz 2 kuralları: seans tipine göre Pillar Prep hedefleri ve Movement Prep uyarlaması,
// nefes kadansları, sirkadiyen ritim / stres aşılama, bağışıklık-inflamasyon beslenmesi,
// ATP / PCr yenilenme basamakları ve mesafeye göre aerobik katkı. Değerler antrenörün verdiği gibi; yuvarlama yok.
import { useCallback, useEffect, useState } from 'react';

import { uuid } from '@/data/trainlog';
import { supabase } from '@/lib/supabase';

/* ───────── Modül 7–8: seans tipi ───────── */
export type PrepType = 'ub' | 'lin' | 'multi' | 'esd' | 'cardio' | 'weight';
export const PREP_TYPES: { k: PrepType; l: string }[] = [
  { k: 'ub', l: 'Üst gövde kuvvet (UB Strength)' },
  { k: 'weight', l: 'Ağırlık antrenmanı (Weight Training)' },
  { k: 'lin', l: 'Doğrusal sürat (Speed – Linear)' },
  { k: 'multi', l: 'Çok yönlü sürat (Speed – Multi)' },
  { k: 'esd', l: 'ESD' },
  { k: 'cardio', l: 'Kardiyo' },
];

/** Pillar Prep hedef matrisi: hangi eklemde hangi yön */
export type JointTarget = { joint: string; dir: string; code?: string };
const TARGET_A: JointTarget[] = [
  { joint: 'Omuz', dir: 'Ekstansiyon / Dış rotasyon', code: 'Ext/ER' },
  { joint: 'Torasik omurga', dir: 'İpsilateral rotasyon' },
  { joint: 'Kalça', dir: 'Fleksiyon / İç rotasyon', code: 'Flex/IR' },
];
const TARGET_B: JointTarget[] = [
  { joint: 'Omuz', dir: 'Fleksiyon / İç rotasyon', code: 'Flex/IR' },
  { joint: 'Torasik omurga', dir: 'Kontralateral rotasyon' },
  { joint: 'Kalça', dir: 'Ekstansiyon / Dış rotasyon', code: 'Ext/ER' },
];
export function pillarTargets(t?: string | null): { title: string; list: JointTarget[] } | null {
  if (t === 'ub' || t === 'lin') return { title: 'Üst gövde kuvvet ve doğrusal sürat', list: TARGET_A };
  if (t === 'esd' || t === 'multi') return { title: 'ESD ve çok yönlü sürat', list: TARGET_B };
  return null;
}

/** Movement Prep 5 adımı (EXOS grubu ile) ve seans tipine göre etiket / not */
export const MP_STEPS = [
  { g: 'MP_Gen', l: 'General Movement' },
  { g: 'MP_Glute', l: 'Glute Activation' },
  { g: 'MP_Dyn', l: 'Dynamic Flexibility' },
  { g: 'MP_Skill', l: 'Movement Skill Integration' },
  { g: 'MP_Neural', l: 'Neural Activation' },
] as const;
export type MpRule = { tag?: 'Opsiyonel' | 'Hafif beceri provası'; note?: string };
const MP_WEIGHT: Record<string, MpRule> = {
  MP_Gen: { note: 'Yük bindirmeyen ESD ekipmanları önerilir (Elliptical, Stationary Bike, Treadmill, Rower, Versaclimber).' },
  MP_Glute: { tag: 'Opsiyonel' },
  MP_Skill: { note: 'Ana hareketin düşükten yükseğe doğru tekrarları (ısınma setleri).' },
  MP_Neural: { tag: 'Opsiyonel' },
};
export const MP_RULES: Partial<Record<PrepType, Record<string, MpRule>>> = {
  cardio: {
    MP_Gen: { tag: 'Hafif beceri provası' },
    MP_Glute: { tag: 'Opsiyonel' },
    MP_Skill: { tag: 'Hafif beceri provası' },
    MP_Neural: { tag: 'Opsiyonel' },
  },
  weight: MP_WEIGHT,
  ub: MP_WEIGHT,
  lin: {
    MP_Skill: { note: 'Doğrusal: marching / skipping / bounding.' },
    MP_Neural: { note: 'Doğrusal odaklı nöral aktivasyon.' },
  },
  multi: {
    MP_Skill: { note: 'Çok yönlü: yanal ve çok yönlü hareketler; ayrışma (dissociation) vurgusu.' },
    MP_Neural: { note: 'Yanal / çok yönlü odaklı nöral aktivasyon; ayrışma (dissociation) vurgusu.' },
  },
};
export const mpRule = (t: string | null | undefined, g: string) => (t ? MP_RULES[t as PrepType]?.[g] : undefined) ?? null;

/* ───────── Modül 9: nefes kadansı ───────── */
export type BreathStep = { l: 'Nefes al' | 'Tut' | 'Nefes ver'; s: number };
export type BreathMode = 'down' | 'up' | 'box';
export const BREATH_MAX_SEC = 300;
export const BREATH_MODES: { k: BreathMode; l: string; d: string; steps: (x?: number) => BreathStep[] }[] = [
  { k: 'down', l: 'Sakinleşme 6-4-10', d: 'Down Regulation: uzatılmış nefes veriş (6 sn al · 4 sn tut · 10 sn ver)',
    steps: () => [{ l: 'Nefes al', s: 6 }, { l: 'Tut', s: 4 }, { l: 'Nefes ver', s: 10 }] },
  { k: 'up', l: 'Aktivasyon 4-2-X', d: 'Up Regulation: uzatılmış nefes alış (4 sn al · 2 sn tut · X sn ver; X\'i sen belirle)',
    steps: (x) => [{ l: 'Nefes al', s: 4 }, { l: 'Tut', s: 2 }, { l: 'Nefes ver', s: x ?? 0 }] },
  { k: 'box', l: 'Kutu nefesi 4-4-4-4', d: 'Box breathing: 4 sn al · 4 sn tut · 4 sn ver · 4 sn tut',
    steps: () => [{ l: 'Nefes al', s: 4 }, { l: 'Tut', s: 4 }, { l: 'Nefes ver', s: 4 }, { l: 'Tut', s: 4 }] },
];
export const patternText = (st: BreathStep[]) => st.map((x) => x.s).join('-');
/** Geçen saniyeye göre o anki adım ve adımda kalan süre */
export function breathAt(steps: BreathStep[], elapsed: number) {
  const cycle = steps.reduce((s, x) => s + x.s, 0);
  if (!cycle) return null;
  let t = elapsed % cycle;
  for (let i = 0; i < steps.length; i++) {
    if (t < steps[i].s) return { i, step: steps[i], left: steps[i].s - t, cycle: Math.floor(elapsed / cycle) + 1 };
    t -= steps[i].s;
  }
  return null;
}
export async function saveBreath(athleteId: string, mode: BreathMode, pattern: string, seconds: number, completed: boolean) {
  return supabase.from('breathwork_logs').insert({ id: uuid(), athlete_id: athleteId, mode, pattern, seconds, completed });
}

/* ───────── Modül 9: sirkadiyen ritim ve stres aşılama ───────── */
export const STRESS_OPTS = ['Soğuk duş', 'Soğuk dalış', '2 dakika buzlu suda el tutma'];
export type Circadian = {
  id: string; athlete_id: string; day: string; sunlight_within_hour: boolean; sunlight_min: string | null;
  caffeine_after_light: boolean; stress_practice: string[];
};
export function useCircadian(athleteId: string | undefined, day: string) {
  const [c, setC] = useState<Circadian | null | undefined>(undefined);
  const reload = useCallback(async () => {
    if (!athleteId) return setC(null);
    const { data, error } = await supabase.from('circadian_checkins').select('*').eq('athlete_id', athleteId).eq('day', day).maybeSingle();
    if (!error) setC((data as Circadian) ?? null); // okunamadıysa boş form günün kaydını silmesin
  }, [athleteId, day]);
  useEffect(() => { reload(); }, [reload]);
  return { c, reload };
}
export const emptyCircadian = (athleteId: string, day: string): Circadian =>
  ({ id: uuid(), athlete_id: athleteId, day, sunlight_within_hour: false, sunlight_min: null, caffeine_after_light: false, stress_practice: [] });

/* ───────── Modül 10: bağışıklık ve inflamasyon beslenmesi ───────── */
export const NUTRITION_CARD = [
  { l: 'Bağırsak mikrobiyomu', items: ['Fermente gıdalar tüket.', 'Günlük glutamin desteği.'] },
  { l: 'Omega-3 yağ asitleri', items: ['Yağlı balık, keten tohumu, ceviz.', 'Toplam 1 g EPA ve DHA içeren günlük balık yağı desteği.'] },
  { l: 'Antioksidan kaynakları', items: ['Kiraz, avokado, pancar, koyu yeşil yapraklı sebzeler.'] },
];
export const NUTRITION_RULE = { acwrHigh: 1.5, stressLow: 2 }; // uygulama kuralı: yük oranı 1,5 üstü ya da stres 1–2 (yüksek)

/* ───────── Modül 11: ATP / PCr ve aerobik katkı ───────── */
export const ALACTIC_MAX_WORK = 20; // sn: bunun altı anaerobik alaktik
export const ATP_STAGES = [
  { at: 60, l: '1. dakika', t: 'ATP %70 yenilendi' },
  { at: 180, l: '3. dakika', t: 'ATP %100 · PCr %70 yenilendi' },
  { at: 420, l: '7–10. dakika', t: 'PCr %100 yenilendi' },
];
/** Geçen dinlenme süresine göre ulaşılan son basamak (arada tahmin yapılmaz) */
export const atpStage = (sec: number) => [...ATP_STAGES].reverse().find((s) => sec >= s.at) ?? null;
export const AEROBIC_BY_DISTANCE: Record<number, number> = { 100: 13, 200: 35, 400: 50 };
/** Yalnız tablodaki mesafeler için değer döner; arada tahmin yapılmaz */
export const aerobicOf = (m: number | null) => (m != null && AEROBIC_BY_DISTANCE[m] != null ? AEROBIC_BY_DISTANCE[m] : null);

/* ───────── "i" yardım metinleri ───────── */
export const PREP_INFO: Record<string, { t: string; lines: string[] }> = {
  prep: { t: 'Seans tipine göre hazırlık', lines: [
    'Seans tipini seç: Pillar Prep için hangi eklemde hangi yöne odaklanılacağı ve Movement Prep adımlarının etiketleri otomatik gelir.',
    'Üst gövde kuvvet ve doğrusal sürat: omuz Ext/ER, torasik ipsilateral rotasyon, kalça Flex/IR.',
    'ESD ve çok yönlü sürat: omuz Flex/IR, torasik kontralateral rotasyon, kalça Ext/ER.',
    'Kardiyo ve ağırlık antrenmanında Glute ve Neural Activation opsiyoneldir; ağırlıkta ısınma setleri Skill Integration adımındadır.',
  ] },
  breath: { t: 'Nefes kadansı', lines: [
    'Sakinleşme (6-4-10): uzatılmış nefes veriş; antrenman sonrası ya da uyku öncesi.',
    'Aktivasyon (4-2-X): uzatılmış nefes alış; X nefes verme süresidir, kendin belirlersin. Kutu nefesi (4-4-4-4) de bir seçenek.',
    'Seans en çok 5 dakikadır. Baş dönmesi olursa dur ve normal nefese dön.',
  ] },
  circadian: { t: 'Sirkadiyen ritim ve stres aşılama', lines: [
    'Uyandıktan sonraki ilk 1 saat içinde 2–10 dakika doğal gün ışığına çık.',
    'Kafeini doğal gün ışığına çıktıktan sonraya ertele.',
    'Ölçülü stres pratiği: soğuk duş, soğuk dalış ya da 2 dakika buzlu suda el tutma. 18 yaş altındaysan velin ve antrenörünle konuşmadan yapma.',
  ] },
  nutrition: { t: 'Bağışıklık ve inflamasyon beslenmesi', lines: [
    'Yük oranı (akut/kronik) 1,5 üstündeyse ya da stresini 1–2 (yüksek) işaretlediysen bu kart görünür. Eşik uygulamanın kuralıdır.',
    'Takviyeler (glutamin, balık yağı) için önce hekim ya da diyetisyene danış; 18 yaş altındaysan velinle birlikte karar ver.',
  ] },
  atp: { t: 'ATP / PCr yenilenmesi', lines: [
    '20 saniyenin altındaki yüksek şiddetli işte (anaerobik alaktik) dinlenme süresi yenilenmeyi belirler.',
    '1. dakika: ATP %70 · 3. dakika: ATP %100, PCr %70 · 7–10. dakika: PCr %100.',
    'Sayaç yalnız bu basamakları gösterir; aradaki değerler tahmin edilmez.',
  ] },
  aerobic: { t: 'Mesafeye göre aerobik katkı', lines: [
    '100 m: %13 · 200 m: %35 · 400 m: %50 aerobik katkı.',
    'Yalnız bu üç mesafe için gösterilir; aradaki mesafeler tahmin edilmez.',
  ] },
};
