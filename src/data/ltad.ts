// LTAD (uzun dönemli sporcu gelişimi) denemesi: üç gelişim grubu, olgunlaşma evresi, büyüme hızı, test görünürlüğü ve program uyarıları.
// Kurallar antrenörün verdiği LTAD yol haritasından alınmıştır. LTAD_ENABLED = false yapılırsa hiçbir ekranda görünmez.
import { useCallback, useEffect, useState } from 'react';

import { EXOS_CATS, EXOS_GROUPS, ExosCat } from '@/data/exos';
import { pctOf } from '@/data/exosDecision';
import { FitDay, FitItem } from '@/data/fitness';
import { testByKey } from '@/data/tests';
import { Raw } from '@/data/tracking';
import { addDays, diffDays, today } from '@/lib/dates';
import { write } from '@/lib/offline';
import { supabase } from '@/lib/supabase';

export const LTAD_ENABLED = true;

export type Grp = 1 | 2 | 3;
export type Stage = 'once' | 'baslangic' | 'zirve' | 'sonra';
export type LtadRow = { athlete_id: string; grp: Grp | null; stage: Stage | null; phv_on: string | null; shared: boolean };
type Person = { id: string; birth_year?: number | null; sex?: string | null; team_group?: string | null };

export const GRPS: { k: Grp; l: string; aim: string; focus: string }[] = [
  { k: 1, l: 'Temel Eğitim', aim: 'Temel hareket becerileri: çeviklik, denge, koordinasyon, sürat', focus: 'Çok yönlü hareket becerisi ve eğlence' },
  { k: 2, l: 'Antrenman İçin Antrenman', aim: 'Aerobik taban, büyüme takibi, teknik ve taktik pekiştirme', focus: 'Büyüme atağı takibi ve aerobik temel' },
  { k: 3, l: 'Kazanmak İçin Antrenman', aim: 'En yüksek performans; bireysel eksikleri testlerle giderme', focus: 'Performans ve bireysel eksikler' },
];
export const grpLabel = (g?: Grp | null) => GRPS.find((x) => x.k === g)?.l ?? '';
export const STAGES: { k: Stage; l: string }[] = [
  { k: 'once', l: 'Büyüme atağı öncesi' }, { k: 'baslangic', l: 'Büyüme atağı başladı' }, { k: 'zirve', l: 'En hızlı büyüme (PHV)' }, { k: 'sonra', l: 'Büyüme atağı sonrası' },
];
export const stageLabel = (s?: Stage | null) => STAGES.find((x) => x.k === s)?.l ?? '';

/** Doğum yılı ve cinsiyetten öneri. Yol haritasında kızlarda 16–17, erkeklerde 17–18 yaş tanımsızdır: bu arada 2. grup önerilir ve ekranda belirtilir. */
export function autoGrp(p: Person): { grp: Grp | null; gap: boolean } {
  if (!p.birth_year) return { grp: null, gap: false };
  const age = Number(today().slice(0, 4)) - p.birth_year, k = p.sex === 'K';
  if (age < (k ? 11 : 12)) return { grp: 1, gap: false };
  if (age >= (k ? 18 : 19)) return { grp: 3, gap: false };
  return { grp: 2, gap: age > (k ? 15 : 16) };
}
export type Info = { id: string; name?: string; grp: Grp | null; auto: boolean; gap: boolean; stage: Stage | null; phv_on: string | null; shared: boolean; sex: string | null };
export function infoOf(p: Person, r?: LtadRow | null): Info {
  const a = LTAD_ENABLED && p.team_group !== 'Sedanter' ? autoGrp(p) : { grp: null, gap: false };
  const on = LTAD_ENABLED && p.team_group !== 'Sedanter';
  return { id: p.id, grp: (on && r?.grp) || a.grp, auto: !r?.grp, gap: !r?.grp && a.gap, stage: on ? r?.stage ?? null : null, phv_on: r?.phv_on ?? null, shared: !!r?.shared, sex: p.sex ?? null };
}

/** Antrenör: bütün sporcuların kayıtları. ok = false ise tablo henüz kurulmamış ya da okunamadı; gruplar yaştan önerilir. */
export function useLtad(on = true) {
  const [rows, setRows] = useState<Map<string, LtadRow> | null>(null);
  const [ok, setOk] = useState(true);
  const load = useCallback(async () => {
    if (!LTAD_ENABLED || !on) return setRows(new Map());
    const { data, error } = await supabase.from('ltad_profiles').select('athlete_id, grp, stage, phv_on, shared');
    setOk(!error);
    setRows(new Map(((data ?? []) as LtadRow[]).map((r) => [r.athlete_id, r])));
  }, [on]);
  useEffect(() => { load(); }, [load]);
  const save = async (id: string, patch: Partial<LtadRow>) => {
    const cur = rows?.get(id) ?? { athlete_id: id, grp: null, stage: null, phv_on: null, shared: false };
    const next = { ...cur, ...patch };
    const { error, queued } = await write('ltad_profiles', 'upsert', [{ ...next, updated_at: new Date().toISOString() }], { onConflict: 'athlete_id', label: 'Gelişim grubu' });
    if (!error) setRows(new Map(rows ?? []).set(id, next));
    return { error, queued };
  };
  return { rows, ok, of: (p: Person) => infoOf(p, rows?.get(p.id)), save };
}
/** Sporcu, veli ve raporlar: tek kişinin bilgisi. null = yükleniyor */
export function useLtadOf(p?: Person | null) {
  const [info, setInfo] = useState<Info | null>(null);
  useEffect(() => {
    let live = true;
    setInfo(null);
    if (!p) return;
    if (!LTAD_ENABLED || p.team_group === 'Sedanter') { setInfo(infoOf(p)); return; }
    supabase.from('ltad_profiles').select('athlete_id, grp, stage, phv_on, shared').eq('athlete_id', p.id).maybeSingle()
      .then(({ data }) => { if (live) setInfo(infoOf(p, data as LtadRow | null)); });
    return () => { live = false; };
  }, [p?.id, p?.birth_year, p?.sex, p?.team_group]); // eslint-disable-line react-hooks/exhaustive-deps
  return info;
}

/* ───────── Olgunlaşma: maksimal kuvvet ne zaman açılır ───────── */
/** Kız: büyüme atağı sonrası. Erkek: PHV tarihinden en az 12 ay sonra. */
export function maxStrength(i: Pick<Info, 'grp' | 'stage' | 'phv_on' | 'sex'>): { open: boolean; why: string } {
  if (i.grp === 1) return { open: false, why: 'Temel Eğitim grubunda vücut ağırlığı ve teknik esastır.' };
  if (i.grp !== 2) return { open: true, why: '' };
  if (i.stage !== 'sonra') return { open: false, why: 'Büyüme atağı sonrası evresi seçilince açılır.' };
  if (i.sex === 'K') return { open: true, why: '' };
  if (!i.phv_on) return { open: false, why: 'Erkeklerde PHV tarihi girilince, 12 ay sonrasında açılır.' };
  return diffDays(i.phv_on, today()) >= 365 ? { open: true, why: '' } : { open: false, why: 'Erkeklerde PHV tarihinden 12 ay sonra açılır.' };
}

/* ───────── Test görünürlüğü ───────── */
const FIRST_SPEED = ['s10', 's20', 'hex'];
const ENDUR = ['vo2max', 'mas', 'asr'];
/** Testin bu sporcuda varsayılan olarak kapalı olup olmadığı. Antrenör "Tüm testleri göster" ile açar. */
export function testHidden(i: Info | undefined, key: string): boolean {
  if (!i?.grp) return false;
  const cat = testByKey(key)?.cat;
  if (cat === 'MAKSİMAL KUVVET') return !maxStrength(i).open;
  if (i.grp !== 1) return false;
  if (cat === 'ÇEVRE ÖLÇÜMLERİ' || cat === 'DERİ KIVRIMI' || cat === 'DAYANIKLILIK' || key === 'yag' || ENDUR.includes(key)) return true;
  return cat === 'SÜRAT · ÇEVİKLİK' && !FIRST_SPEED.includes(key);
}
/** Temel Eğitim'de norm etiketi (Zayıf, Ort. altı…) gösterilmez, yalnız kendi gelişimi */
export const hideNorms = (i?: Info | null) => i?.grp === 1;
export const hideTanita = (i?: Info | null) => i?.grp === 1;

/* ───────── Büyüme ───────── */
export const GROWTH_KEYS = ['boy', 'oturma', 'kulac'];
export const growthEvery = (g?: Grp | null) => (g === 2 ? 90 : g === 1 ? 365 : null);
export const SCREEN_EVERY = 90;
const MIN_GAP = 75; // gün: daha yakın iki ölçümde ölçüm hatası büyüme hızını bozar
/** Yıllık büyüme hızı (cm/yıl): her boy ölçümü, en az 75 gün önceki en yakın ölçümle karşılaştırılır */
export function growthPts(tests: { test_key: string; value: number; tested_on: string }[]) {
  const s = tests.filter((x) => x.test_key === 'boy').map((x) => ({ on: x.tested_on, v: Number(x.value) })).sort((a, b) => a.on.localeCompare(b.on));
  return s.flatMap((x, i) => {
    const p = s.slice(0, i).reverse().find((y) => diffDays(y.on, x.on) >= MIN_GAP);
    return p ? [{ on: x.on, v: ((x.v - p.v) / diffDays(p.on, x.on)) * 365.25 }] : [];
  });
}
/** Büyüme ölçümü günü: üç ölçümün en eskisi esas alınır. null = en az biri hiç girilmemiş */
export function lastGrowth(tests: { test_key: string; tested_on: string }[]): string | null {
  const ds = GROWTH_KEYS.map((k) => tests.filter((x) => x.test_key === k).map((x) => x.tested_on).sort().pop());
  return ds.every(Boolean) ? (ds as string[]).sort()[0] : null;
}

/* ───────── Postür ve kas dengesi taraması ───────── */
export const SCREEN_ITEMS: { k: string; l: string }[] = [
  { k: 'bilek', l: 'Ayak bileği hizası' }, { k: 'diz', l: 'Diz hizası' }, { k: 'kalca', l: 'Kalça hizası' }, { k: 'omuz', l: 'Omuz hizası' }, { k: 'omurga', l: 'Omurga hizası' },
  { k: 'qh', l: 'Quadriceps / hamstring dengesi' }, { k: 'bt', l: 'Biceps / triceps dengesi' }, { k: 'esneklik', l: 'Esneklik' },
];
export type Screen = { athlete_id: string; day: string; items: Record<string, 'ok' | 'sorun'>; note: string | null };
export const screenIssues = (s?: Screen | null) => (s ? SCREEN_ITEMS.filter((x) => s.items[x.k] === 'sorun').map((x) => x.l) : []);
/** Sporcu başına son 90 gündeki son tarama */
export async function recentScreens(ids: string[]) {
  const m = new Map<string, Screen>();
  if (!LTAD_ENABLED || !ids.length) return m;
  const { data } = await supabase.from('ltad_screens').select('athlete_id, day, items, note').in('athlete_id', ids).gte('day', addDays(today(), -SCREEN_EVERY)).order('day', { ascending: false });
  for (const s of (data ?? []) as Screen[]) if (!m.has(s.athlete_id)) m.set(s.athlete_id, s);
  return m;
}

/* ───────── Antrenman / müsabaka oranı ───────── */
export const MATCH_TARGET: Record<Grp, number> = { 1: 30, 2: 40, 3: 75 };
export function matchShare(raw: Raw, id: string, end = today()) {
  const from = addDays(end, -27);
  const c = raw.club.filter((x) => x.athlete_id === id && x.day >= from && x.day <= end), p = raw.prog.filter((x) => x.athlete_id === id && x.day >= from && x.day <= end);
  const match = c.filter((x) => x.kind === 'Maç').reduce((s, x) => s + x.minutes, 0);
  const all = c.reduce((s, x) => s + x.minutes, 0) + p.reduce((s, x) => s + x.min, 0);
  return all > 0 ? { match, all, pct: (match / all) * 100, sessions: (c.length + p.length) / 4, hours: all / 60 / 4 } : null;
}

/* ───────── Program kuralları ───────── */
/** Kuvvet hareketi: EXOS Movement Based Program Design ya da antrenörün kendi yazdığı hareket */
const isStrength = (it: FitItem) => /^MBD_/.test(it.muscle) || !(EXOS_GROUPS.some((g) => g.k === it.muscle) || /^(ESD_|REG_)/.test(it.muscle));
const hi = (t?: string) => { const n = (t ?? '').match(/\d+/g); return n ? Math.max(...n.map(Number)) : 0; };
const tempoSec = (t?: string) => { const m = (t ?? '').match(/^\s*(\d)-(\d)-(\d)-(\d)\s*$/); return m ? m.slice(1).reduce((s, x) => s + Number(x), 0) : 3; };
/** Tahmini kuvvet bloğu süresi (dk): set × (tekrar × tempo + dinlenme). Tempo yoksa tekrar başına 3 sn; aralıkta üst sınır. */
export const strengthMin = (d: FitDay) => d.items.filter(isStrength).reduce((s, it) => s + hi(it.sets) * (hi(it.reps) * tempoSec(it.tempo) + hi(it.rest)), 0) / 60;

/** Faz önerisi ve uyarısı (Program adımı) */
export function phaseHint(list: Info[], phase?: string): { tone: 'info' | 'warn'; t: string }[] {
  const out: { tone: 'info' | 'warn'; t: string }[] = [];
  if (list.some((i) => i.grp === 1)) {
    if (phase && phase !== 'Foundational') out.push({ tone: 'warn', t: 'Gelişim yaşı uyarısı: Temel Eğitim grubunda yalnız Temel fazı önerilir.' });
    else out.push({ tone: 'info', t: 'Temel Eğitim grubu için önerilen faz: Temel.' });
  }
  const g2 = list.filter((i) => i.grp === 2);
  if (g2.length) {
    const early = g2.filter((i) => i.stage !== 'sonra');
    if (early.length && phase && phase !== 'Foundational') out.push({ tone: 'warn', t: `Büyüme atağı tamamlanmamış ya da evresi girilmemiş ${early.length} sporcu var; bu evrede Temel fazı önerilir.` });
    else if (!phase) out.push({ tone: 'info', t: early.length ? 'Antrenman İçin Antrenman grubu, büyüme atağı sürerken önerilen faz: Temel.' : 'Büyüme atağı sonrası önerilen faz: Hipertrofi ya da Kuvvet.' });
  }
  return out;
}
export const mixedGroups = (list: Info[]) => new Set(list.map((i) => i.grp).filter(Boolean)).size > 1;

/** Kontrol adımı: grup ve sağlık durumuna göre uyarılar. risk: ağrı, sakatlık ya da taramada sorun olan sporcuların adları */
export function planWarnings(list: Info[], days: FitDay[], risk: string[]): string[] {
  const out: string[] = [];
  const all = days.flatMap((d) => d.items), rm = all.filter((it) => pctOf(it.load));
  if (list.some((i) => i.grp === 1)) {
    const n = days.filter((d) => d.items.some(isStrength)).length;
    if (n > 3) out.push(`Temel Eğitim: haftada ${n} kuvvet günü var, sınır 3.`);
    days.forEach((d, i) => { const m = strengthMin(d); if (m > 30) out.push(`Temel Eğitim: ${d.name || `${i + 1}. gün`} kuvvet bloğu tahminen ${Math.trunc(m)} dk, sınır 30 dk.`); });
    if (rm.length) out.push(`Temel Eğitim: %1RM yükü girilmiş (${rm.map((x) => x.exercise).join(', ')}). Bu grupta vücut ağırlığı ve teknik esastır.`);
  }
  const shut = list.filter((i) => i.grp === 2 && !maxStrength(i).open);
  if (shut.length && all.some((it) => (pctOf(it.load)?.[1] ?? 0) >= 85)) out.push(`Antrenman İçin Antrenman: %85 ve üstü yük var, ${shut.length} sporcuda maksimal kuvvet henüz açık değil.`);
  if (risk.length) {
    const p = all.filter((it) => /^PLY_/.test(it.muscle)).length, mx = all.filter((it) => (pctOf(it.load)?.[1] ?? 0) >= 85).length;
    if (p || mx) out.push(`${risk.join(', ')}: ağrı, sakatlık ya da taramada sorun var; programda ${[p ? `${p} pliyometrik hareket` : '', mx ? `${mx} maksimal yük` : ''].filter(Boolean).join(' ve ')} bulunuyor. Hacmi azalt ya da değiştir.`);
  }
  return out;
}
/** Temel Eğitim'de öncelikli EXOS bölümleri başa alınır */
const FIRST: ExosCat[] = ['Pillar Prep', 'Movement Prep', 'Movement Skills', 'Medicine Ball'];
export const catOrder = (list: Info[]): ExosCat[] => (list.length && list.every((i) => i.grp === 1) ? [...FIRST, ...EXOS_CATS.filter((c) => !FIRST.includes(c))] : EXOS_CATS);

/** Sporcu ana sayfası: 2. grupta son tam ölçümün üzerinden 83 gün geçtiyse hatırlatır (90 günden bir hafta önce). Hiç ölçüm yoksa antrenör ekranında görünür. */
export function useGrowthDue(i: Info | null) {
  const [due, setDue] = useState(false);
  const id = i?.grp === 2 ? i.id : null;
  useEffect(() => {
    setDue(false);
    if (!id) return;
    let live = true;
    supabase.from('test_results').select('test_key, tested_on').eq('athlete_id', id).in('test_key', GROWTH_KEYS).then(({ data }) => {
      const l = lastGrowth((data ?? []) as { test_key: string; tested_on: string }[]);
      if (live) setDue(!!l && l <= addDays(today(), -83));
    });
    return () => { live = false; };
  }, [id]);
  return due;
}
