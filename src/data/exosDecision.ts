// EXOS karar destek kuralları (drill dışı sistem kuralları): faz yükleme matrisi, ters orantı kuralı,
// Position – Pattern – Power (3P) gözlem kartı, iki aşamalı beceri onayı, analiz parametreleri, Pillar Prep akışı.
// Değerler antrenörün verdiği EXOS "Volume and Intensities" matrisinden olduğu gibi alınmıştır; yuvarlama yapılmaz.
import { useCallback, useEffect, useState } from 'react';

import { EXOS } from '@/data/exos';
import { ESD_PROTOS, esdDensity, esdDuration, REGEN } from '@/data/exosRules';
import { FitItem } from '@/data/fitness';
import { uuid } from '@/data/trainlog';
import { today } from '@/lib/dates';
import { supabase } from '@/lib/supabase';

/* ───────────── Modül 1: faz ve yükleme matrisi ───────────── */

export type Phase = 'Foundational' | 'Hypertrophy' | 'Strength' | 'Power';
type Range = [number, number];
export type PhaseRx = {
  k: Phase; l: string;
  ex: Range; sets: Range; reps: Range;
  pct?: Range; pctL?: string;      // %1RM
  tut?: string;                    // gerilim altında kalma süresi
  rest?: Range; restL?: string;    // saniye
};
export const PHASES_RX: PhaseRx[] = [
  { k: 'Foundational', l: 'Temel (Foundational)', ex: [6, 10], sets: [2, 4], reps: [6, 12] },
  { k: 'Hypertrophy', l: 'Hipertrofi (Hypertrophy)', ex: [8, 12], sets: [3, 6], reps: [6, 12], pct: [65, 85], pctL: '%65–85 1RM', tut: '20–70 sn', rest: [45, 120], restL: '45 sn–2 dk' },
  { k: 'Strength', l: 'Kuvvet (Strength)', ex: [4, 6], sets: [3, 6], reps: [1, 5], pct: [85, 100], pctL: '%85+ 1RM', tut: '<20 sn', rest: [180, 300], restL: '3–5 dk' },
  { k: 'Power', l: 'Güç (Power)', ex: [4, 6], sets: [3, 6], reps: [1, 5], pct: [45, 65], pctL: '%45–65 1RM', tut: 'EXP (Patlayıcı)', rest: [120, 240], restL: '2–4 dk' },
];
export const phaseRx = (k?: string | null) => PHASES_RX.find((p) => p.k === k) ?? null;
export const rxText = (p: PhaseRx) => [
  `${p.ex[0]}–${p.ex[1]} egzersiz`, p.pctL, `${p.sets[0]}–${p.sets[1]} set`, `${p.reps[0]}–${p.reps[1]} tekrar`,
  p.tut ? `TUT ${p.tut}` : null, p.restL ? `${p.restL} dinlenme` : null,
].filter(Boolean).join(' · ');

export const THEMES = [
  { k: 'Total', l: 'Total (tüm vücut)' },
  { k: 'Mixed', l: 'Mixed (karışık)' },
  { k: 'Upper/Lower', l: 'Upper / Lower (üst / alt)' },
];

/** Fazın reçetesini yalnız boş alanlara yazar (antrenörün girdiği değere dokunmaz). Dinlenme saniye aralığı olarak yazılır. */
export function rxPatch(p: PhaseRx, it: FitItem): Partial<FitItem> {
  const patch: Partial<FitItem> = {};
  if (!it.sets) patch.sets = `${p.sets[0]}-${p.sets[1]}`;
  if (!it.reps) patch.reps = `${p.reps[0]}-${p.reps[1]}`;
  if (!it.load && p.pctL) patch.load = p.pctL;
  if (!it.tempo && p.tut) patch.tempo = `TUT ${p.tut}`;
  if (!it.rest && p.rest) patch.rest = `${p.rest[0]}-${p.rest[1]}`;
  return patch;
}
/** Faz uygulanırken: reçetedeki varsayılan değerleri (eklerken gelen 3 / 8 - 12 / 90) boş sayar */
export const isDefaultDose = (it: FitItem) => it.sets === '3' && it.reps === '8 - 12' && it.rest === '90' && !it.load && !it.tempo;

/** Ondalık en çok 2 basamak, yuvarlamadan kesilir; ayraç virgül */
export const dec2 = (v: number) => String(v).replace(/(\d+)\.(\d+)/, (_m, a: string, b: string) => `${a},${b.slice(0, 2)}`);

/** Metindeki sayılar (virgül ondalık kabul edilir) */
const nums = (t: string) => (t.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
/** "%70-80 1RM" → [70, 80]; "%85+ 1RM" → [85, 100] */
export function pctOf(load?: string): Range | null {
  if (!load || !/%/.test(load)) return null;
  const n = nums(load.slice(load.indexOf('%')));
  if (!n.length) return null;
  return /\+/.test(load) ? [n[0], 100] : [n[0], n[1] ?? n[0]];
}
const maxOf = (t?: string) => { const n = nums(t ?? ''); return n.length ? Math.max(...n) : null; };
const minOf = (t?: string) => { const n = nums(t ?? ''); return n.length ? Math.min(...n) : null; };

/** %1RM aralığını tahmini 1RM'e göre kg'a çevirir (kesilmiş, yuvarlanmamış) */
export function kgRange(pct: Range, rm: number) {
  return `${dec2((rm * pct[0]) / 100)}–${dec2((rm * Math.min(pct[1], 100)) / 100)} kg`;
}

/* ───────────── Modül 5: hacim/yoğunluk – şiddet ters orantı kuralı ───────────── */

export const INVERSE_MSG = 'Volume/Density arttıkça şiddet düşmelidir (EXOS Ters Orantı Kuralı)';

/**
 * Bir egzersizin şiddeti (%1RM) ile hacmi (set × tekrar) ve yoğunluğu (dinlenme) matrisle çelişiyor mu?
 * Şiddet hangi fazın %1RM aralığındaysa, o fazın en yüksek tekrar/set ve en kısa dinlenme değeri sınırdır.
 * Aynı şiddet birden çok faza düşüyorsa (sınır değerler) en yüksek şiddetli faz esas alınır.
 */
export function inverseCheck(it: FitItem): string[] {
  const pct = pctOf(it.load);
  if (!pct) return [];
  const hi = pct[1];
  const ph = [...PHASES_RX].filter((p) => p.pct && hi >= p.pct[0] && hi <= p.pct[1]).sort((a, b) => b.pct![0] - a.pct![0])[0];
  if (!ph) return [];
  const out: string[] = [];
  const reps = maxOf(it.reps), sets = maxOf(it.sets), rest = minOf(it.rest);
  if (reps != null && reps > ph.reps[1]) out.push(`Hacim: ${it.load} şiddette set başına en çok ${ph.reps[1]} tekrar (${ph.l}); yazılan ${reps}.`);
  if (sets != null && sets > ph.sets[1]) out.push(`Hacim: ${it.load} şiddette en çok ${ph.sets[1]} set (${ph.l}); yazılan ${sets}.`);
  if (rest != null && ph.rest && rest < ph.rest[0]) out.push(`Yoğunluk: ${it.load} şiddette dinlenme en az ${ph.restL} (${ph.rest[0]} sn); yazılan ${rest} sn.`);
  return out;
}

/** Günün egzersiz sayısı fazın aralığında mı (EXOS hazırlık blokları sayılmaz) */
export function exCountMsg(p: PhaseRx, items: FitItem[]) {
  const n = items.filter((x) => !/^(PP_|MP_|REG_|ESD_)/.test(x.muscle)).length;
  if (!n) return null;
  if (n < p.ex[0]) return `${p.l}: ${p.ex[0]}–${p.ex[1]} egzersiz önerilir; şu an ${n}.`;
  if (n > p.ex[1]) return `${p.l}: ${p.ex[0]}–${p.ex[1]} egzersiz önerilir; şu an ${n}. Hacim arttıkça şiddet düşmelidir.`;
  return null;
}

/* ───────────── Modül 2: Position – Pattern – Power ───────────── */

export type Mark = 'ok' | 'limit';
export const POSITION_ITEMS = [
  { k: 'shoulder_flex', g: 'Omuz', l: 'Fleksiyon' }, { k: 'shoulder_ext', g: 'Omuz', l: 'Ekstansiyon' }, { k: 'shoulder_rot', g: 'Omuz', l: 'Rotasyon' },
  { k: 'tspine_rot', g: 'Torasik omurga', l: 'Rotasyon' },
  { k: 'hip_flex', g: 'Kalça', l: 'Fleksiyon' }, { k: 'hip_ext', g: 'Kalça', l: 'Ekstansiyon' }, { k: 'hip_rot', g: 'Kalça', l: 'Rotasyon' },
  { k: 'ankle_df', g: 'Ayak bileği', l: 'Dorsifleksiyon' },
];
export const PATTERN_ITEMS = [
  { k: 'acc_lean', g: 'İvmelenme', l: 'Öne eğimli postür (forward lean)' },
  { k: 'acc_triple', g: 'İvmelenme', l: 'Üçlü fleksiyon / ekstansiyon bacak aksiyonu (triple flex/ext)' },
  { k: 'acc_arm', g: 'İvmelenme', l: 'Rotasyonel olarak dengeli kol aksiyonu' },
  { k: 'mds_cog', g: 'Çok yönlü sürat', l: 'Ağırlık merkezi destek tabanı üzerinde kontrollü (center of gravity / base of support)' },
  { k: 'mds_angle', g: 'Çok yönlü sürat', l: 'Verimli atak açıları (angles of attack)' },
];
export const POWER_ITEMS = [
  { k: 'direction', l: 'Kuvvet yönü (dikey / yatay)', ph: 'ör. yatay itiş zayıf' },
  { k: 'contact', l: 'Yer temas süresi (ground contact)', ph: 'ör. 0,21 sn ya da "uzun"' },
  { k: 'flight', l: 'Uçuş süresi (flight time)', ph: 'ör. 0,12 sn' },
  { k: 'stride_len', l: 'Adım uzunluğu (stride length)', ph: 'ör. 1,85 m' },
  { k: 'stride_freq', l: 'Adım frekansı (stride frequency)', ph: 'ör. 4,3 adım/sn' },
];
export type Assessment = {
  id: string; athlete_id: string; assessed_on: string; context: 'genel' | 'test' | 'cmj' | 'video';
  position: Record<string, Mark>; pattern: Record<string, Mark>; power: Record<string, string>; note: string | null; created_at?: string;
};
export const CONTEXTS: { k: Assessment['context']; l: string }[] = [
  { k: 'genel', l: 'Genel' }, { k: 'test', l: 'Test' }, { k: 'cmj', l: 'CMJ' }, { k: 'video', l: 'Video analiz' },
];
/** Yetersiz işaretli Position maddeleri (Pattern'den önce çözülmesi gereken ön koşullar) */
export const limits = (a: Pick<Assessment, 'position' | 'pattern'>) => ({
  position: POSITION_ITEMS.filter((x) => a.position[x.k] === 'limit'),
  pattern: PATTERN_ITEMS.filter((x) => a.pattern[x.k] === 'limit'),
});

export function useAssessments(athleteId?: string | null) {
  const [list, setList] = useState<Assessment[] | null>(null);
  const reload = useCallback(async () => {
    if (!athleteId) return setList([]);
    const { data } = await supabase.from('exos_assessments').select('*').eq('athlete_id', athleteId).order('assessed_on', { ascending: false }).order('created_at', { ascending: false }).limit(10);
    setList((data as Assessment[]) ?? []);
  }, [athleteId]);
  useEffect(() => { reload(); }, [reload]);
  return { list, reload };
}
export const newAssessment = (athleteId: string, context: Assessment['context']): Assessment =>
  ({ id: uuid(), athlete_id: athleteId, assessed_on: today(), context, position: {}, pattern: {}, power: {}, note: null });

/* ───────────── Modül 3: iki aşamalı beceri onayı ───────────── */

export type Skill = 'acc' | 'abs' | 'shuffle' | 'crossover';
export const SKILLS: { k: Skill; l: string; closed: string[]; open: string[] }[] = [
  { k: 'acc', l: 'İvmelenme', closed: ['MS_AccPre'], open: ['MS_AccRx'] },
  { k: 'abs', l: 'Maksimum sürat', closed: ['MS_AbsPre'], open: ['MS_AbsRx'] },
  { k: 'shuffle', l: 'Çok yönlü · shuffle/cut', closed: ['MS_ShNR'], open: ['MS_ShRx'] },
  { k: 'crossover', l: 'Çok yönlü · crossover', closed: ['MS_CrNR'], open: ['MS_CrRx'] },
];
export type Approval = { id: string; athlete_id: string; skill: Skill; step: 1 | 2; approved_on: string; override: boolean; note: string | null };
export const skillOfGroup = (grp: string) => SKILLS.find((s) => s.open.includes(grp)) ?? null;
export const hasStep = (ap: Approval[], s: Skill, step: 1 | 2) => ap.some((a) => a.skill === s && a.step === step);
/** Açık (reaktif) beceri eklenirken 1. adım onayı yoksa uyarı metni */
export function openSkillWarning(ap: Approval[] | null, grp: string) {
  const s = skillOfGroup(grp);
  if (!s || !ap || hasStep(ap, s.k, 1)) return null;
  return `${s.l}: 1. adım (kapalı beceri) mekanik onayı yok. Reaktif / açık beceriye geçmeden önce Position – Pattern – Power temelleri öngörülebilir ortamda oturmalı.`;
}

export function useApprovals(athleteId?: string | null) {
  const [list, setList] = useState<Approval[] | null>(null);
  const reload = useCallback(async () => {
    if (!athleteId) return setList([]);
    const { data } = await supabase.from('exos_skill_approvals').select('*').eq('athlete_id', athleteId);
    setList((data as Approval[]) ?? []);
  }, [athleteId]);
  useEffect(() => { reload(); }, [reload]);
  return { list, reload };
}
export async function approve(athleteId: string, skill: Skill, step: 1 | 2, override: boolean) {
  return supabase.from('exos_skill_approvals').upsert(
    { id: uuid(), athlete_id: athleteId, skill, step, override, approved_on: today() },
    { onConflict: 'athlete_id,skill,step', ignoreDuplicates: true },
  );
}
export async function unapprove(athleteId: string, skill: Skill, step: 1 | 2) {
  return supabase.from('exos_skill_approvals').delete().eq('athlete_id', athleteId).eq('skill', skill).eq('step', step);
}

/* ───────────── Modül 4: analiz parametreleri ───────────── */

export type Analysis = {
  id: string; athlete_id: string; training_age: string | null; qualities: string[]; qualities_note: string | null;
  evaluations: string | null; life_schedule: string | null; athlete_note: string | null; updated_at?: string;
};
export const QUALITIES = ['İvmelenme', 'Maksimum sürat', 'Çok yönlü sürat', 'Kuvvet', 'Güç', 'Hipertrofi', 'Enerji sistemleri (ESD)', 'Mobilite / stabilite'];
export const ANALYSIS_STEPS = [
  { k: 'training_age', l: 'Antrenman yaşı (Training Age)' },
  { k: 'qualities', l: 'Hedef performans nitelikleri (Performance Qualities)' },
  { k: 'evaluations', l: 'Değerlendirmeler (Evaluations)' },
  { k: 'life_schedule', l: 'Yaşam ve takvim (Life and Schedule)' },
];
export const emptyAnalysis = (athleteId: string): Analysis =>
  ({ id: uuid(), athlete_id: athleteId, training_age: null, qualities: [], qualities_note: null, evaluations: null, life_schedule: null, athlete_note: null });

export function useAnalysis(athleteId?: string | null) {
  const [a, setA] = useState<Analysis | null | undefined>(undefined);
  const [err, setErr] = useState(false);
  const reload = useCallback(async () => {
    if (!athleteId) return setA(null);
    const { data, error } = await supabase.from('exos_analysis').select('*').eq('athlete_id', athleteId).maybeSingle();
    setErr(!!error);
    if (error) return; // boş form gösterilmez: kaydedilirse eski analizi silerdi
    setA((data as Analysis) ?? null);
  }, [athleteId]);
  useEffect(() => { reload(); }, [reload]);
  return { a, err, reload };
}

/** Yaşam / takvim yükü: son 21 gün kulüp raporu + maç takvimi. Eşikler uygulamanın mevcut kurallarıdır. */
export type LifeLoad = { clubN: number; clubAu: number; painN: number; matchesNext7: number; matchesLast7: number; acwr: number | null };
export const LIFE_RULES = {
  acwrHigh: 1.5,        // Takip ekranındaki "yük ani arttı" eşiği
  congested: 2,         // 7 gün içinde 2 ve üzeri maç = yoğun fikstür
};
export function lifeWarnings(l: LifeLoad) {
  const w: string[] = [];
  if (l.matchesNext7 >= LIFE_RULES.congested) w.push(`Önümüzdeki 7 günde ${l.matchesNext7} maç var: hacim ve şiddeti birlikte artırma; birini düşür.`);
  if (l.matchesLast7 >= LIFE_RULES.congested) w.push(`Son 7 günde ${l.matchesLast7} maç oynandı: toparlanmayı önceliklendir.`);
  if (l.acwr != null && l.acwr > LIFE_RULES.acwrHigh) w.push(`Akut/kronik yük oranı ${dec2(l.acwr)}: yük ani arttı; bu hafta hacmi ya da şiddeti dengele.`);
  if (l.painN > 0) w.push(`Son 21 günde ${l.painN} kulüp raporunda ağrı işaretlendi.`);
  return w;
}

/* ───────────── Modül 6: ağrı / sakatlık → Pillar Prep sırası ───────────── */

export const PILLAR_STEPS = [
  { k: 'Soft Tissue', l: '1. Yumuşak doku (Soft Tissue)' },
  { k: 'Mobility', l: '2. Mobilite (Mobility)' },
  { k: 'Stability', l: '3. Stabilite (Stability)' },
] as const;
const UPPER = ['bas', 'omuz', 'gogus', 'kol', 'el', 'sirt'];
/** Bölgeye göre üst / alt gövde (Upper / Lower Quarter) Pillar Prep hareketleri; belirsizse tamamı */
export function pillarFor(regions: string[]) {
  const up = regions.some((r) => UPPER.includes(r)), low = regions.some((r) => !UPPER.includes(r));
  const pp = EXOS.filter((x) => x.cat === 'Pillar Prep');
  const pick = (x: (typeof pp)[number]) => {
    const t = `${x.sub} ${x.purpose}`;
    const isUp = /Upper Quarter|Üst gövde/i.test(t), isLow = /Lower Quarter|Alt gövde/i.test(t);
    if (!isUp && !isLow) return true;
    return (up && isUp) || (low && isLow) || (!up && !low);
  };
  return PILLAR_STEPS.map((s) => ({ ...s, ex: pp.filter((x) => x.sub.startsWith(s.k) && pick(x)) }));
}
/** Toparlanma hatırlatmaları: kaynaktaki Regeneration yöntemlerinden (uyku ve beslenme) */
export const RECOVERY_REMINDERS = (() => {
  const all = REGEN.flatMap((r) => r.methods);
  const sleep = all.find((m) => m.m === 'Sleep'), food = all.find((m) => m.m === 'Nutrition');
  return [
    sleep ? { l: 'Uyku', tr: 'Yatmadan önceki saatlerde alkol ve kafein alımını sınırla.', src: `${sleep.m}: ${sleep.p}` } : null,
    food ? { l: 'Beslenme', tr: 'İnflamasyonu yönetmek için beslenmene dikkat et.', src: `${food.m}: ${food.p}` } : null,
  ].filter(Boolean) as { l: string; tr: string; src: string }[];
})();

/* ───────────── "i" yardım metinleri ───────────── */

export const INFO: Record<string, { t: string; lines: string[] }> = {
  phase: { t: 'Faz ve yükleme matrisi', lines: [
    'EXOS "Volume and Intensities" matrisi: seçtiğin faz egzersiz sayısı, set, tekrar, %1RM, TUT ve dinlenme aralığını belirler.',
    '"Reçeteyi boş alanlara uygula" yalnız boş alanları doldurur; senin yazdığın değere dokunmaz.',
    'Sporcunun kaydı varsa tahmini 1RM\'den %1RM aralığı kg olarak gösterilir (ondalık 2 basamakta kesilir, yuvarlanmaz).',
    'Dinlenme aralığı sporcunun ekranındaki dinlenme sayacına gider; sayaç aralığın alt değerinden başlar.',
  ] },
  inverse: { t: 'Ters orantı kuralı', lines: [
    'Hacim (toplam iş) ve yoğunluk (iş:dinlenme oranı) şiddetle ters orantılıdır.',
    'Yazdığın %1RM hangi fazın aralığındaysa o fazın en yüksek set/tekrar ve en kısa dinlenme değeri sınırdır; aşılırsa uyarı çıkar.',
    'ESD\'de Red Zone (yüksek şiddet) seçiliyken kaynaktaki Red Zone protokollerinin en yüksek yoğunluğu ve süresi aşılırsa uyarı çıkar.',
  ] },
  threep: { t: 'Position – Pattern – Power', lines: [
    'Position: hareketin ön koşulu olan mobilite ve stabilite (omuz, torasik omurga, kalça, ayak bileği).',
    'Pattern: mekanik verimlilik. İvmelenmede öne eğim, üçlü fleksiyon/ekstansiyon, dengeli kol aksiyonu; çok yönlü süratte ağırlık merkezinin destek tabanı üzerinde kontrolü ve atak açıları.',
    'Power: kuvvetin yönü ve zamanı; yer temas süresi, uçuş süresi, adım uzunluğu ve frekansı. Girdiğin değer olduğu gibi saklanır.',
    'Sıra önemlidir: Position yetersizse önce onu çöz, sonra Pattern, sonra Power.',
  ] },
  skills: { t: 'İki aşamalı beceri onayı', lines: [
    '1. adım (kapalı beceri): öngörülebilir ortamda temel mekanik. Position – Pattern – Power oturunca onay ver.',
    '2. adım (açık beceri): reaksiyon ve bağlamsal girişim (contextual interference) içeren çalışmalar.',
    '1. adım onayı olmadan 2. adım vermek ya da programa reaktif beceri eklemek istersen uyarı çıkar; yine de devam edebilirsin, kayıtta "uyarıya rağmen" diye işaretlenir.',
  ] },
  analysis: { t: 'Analiz (programlamanın ilk adımı)', lines: [
    'EXOS akışı analizle başlar: antrenman yaşı, hedef performans nitelikleri, değerlendirmeler, yaşam ve takvim.',
    'Yaşam ve takvim yükü son 21 günün kulüp raporlarından ve maç takviminden hesaplanır.',
    'Uyarı eşikleri uygulamanın kuralıdır (EXOS sayısı değildir): 7 gün içinde 2+ maç ve akut/kronik yük oranı 1,5 üstü.',
    'Sporcu kendi yaşam/takvim notunu (okul, sınav, yolculuk) yazabilir; diğer alanları yalnız sen değiştirirsin.',
  ] },
  pillar: { t: 'Pillar Prep sırası', lines: [
    'Ağrı bildirildiğinde antrenman öncesi hazırlık sırası: 1) yumuşak doku, 2) mobilite, 3) stabilite.',
    'Hareketler ağrıyan bölgeye göre üst / alt gövde Pillar Prep listesinden gelir.',
    'Bu bir tedavi programı değildir. Ağrı sürerse, şişlik varsa ya da yük verilemiyorsa sağlık profesyoneline yönlendir.',
  ] },
};

/* ───────────── Modül 5 (ESD): Red Zone sınırları kaynaktaki Red Zone protokollerinden ───────────── */

const secOf = (t: string) => { const n = Number((t.match(/\d+(?:\.\d+)?/) ?? ['0'])[0]); return /dk/.test(t) ? n * 60 : n; };
const RED = ESD_PROTOS.filter((p) => p.zone === 'Red Zone').map((p) => {
  const w = secOf(p.work), r = secOf(p.rest);
  return { id: p.id, d: esdDensity(w, r) ?? 0, t: esdDuration(w, r, Number(p.reps)) };
});
export const RED_LIMIT = { density: Math.max(...RED.map((x) => x.d)), duration: Math.max(...RED.map((x) => x.t)), ids: RED.map((x) => x.id) };
export type EsdZone = 'Green Zone' | 'Yellow Zone' | 'Red Zone';
/** Yüksek şiddette (Red Zone) yoğunluk ya da süre kaynaktaki Red Zone protokollerinin üstündeyse uyarı */
export function esdInverse(zone: EsdZone | null, density: number | null, duration: number | null) {
  if (zone !== 'Red Zone') return [];
  const out: string[] = [];
  if (density != null && density > RED_LIMIT.density) out.push(`Yoğunluk %${dec2(density)}; kaynaktaki Red Zone protokollerinde en yüksek %${dec2(RED_LIMIT.density)} (${RED_LIMIT.ids.join(', ')}).`);
  if (duration != null && duration > RED_LIMIT.duration) out.push(`Süre ${duration} sn; kaynaktaki Red Zone protokollerinde en uzun ${RED_LIMIT.duration} sn.`);
  return out;
}
