// Fitness üyeleri için antrenman programı ("Workout Template" düzeni):
// en çok 8 gün, gün başına en çok 12 egzersiz, 1–52 hafta; her hafta ağırlık ve toplam tekrar girilir,
// hacim = ağırlık × toplam tekrar. Performans takibi haftadan haftaya hacim ve kuvvet değişimini gösterir.
import { useCallback, useEffect, useState } from 'react';

import { dateOf, keyOf, today } from '@/lib/dates';
import { readAll } from '@/lib/readAll';
import { supabase } from '@/lib/supabase';

/** tempo: ör. 3-1-1-0; load: yük tipi/şiddet (ör. %70-80 1RM, RPE 8, bant); group: süperset etiketi (ör. A1, A2) */
export type FitItem = { id: string; muscle: string; exercise: string; sets: string; reps: string; rest: string; weight: string; note: string; tempo?: string; load?: string; group?: string;
  /** Haftalık bölünmede hangi yuvaya eklendi (SPLITS.slots sırası) */
  slot?: number };
/** split: EXOS haftalık bölünme şablonu (SPLITS.k); session: seans şablonu (SESSIONS.k); stressor: toparlanma önerisi için seans stresörü */
export type FitDay = { name: string; items: FitItem[]; split?: string; session?: string; stressor?: string; phase?: string; theme?: string; prep?: string; stage?: '1' | '2' | '3';
  /** Haftanın günleri (0 = Pazartesi … 6 = Pazar); boşsa sporcu sırayla gider */
  wd?: number[] };
export type FitPlan = { id: number; athlete_id: string; title: string; weeks: number; days: FitDay[]; active: boolean; created_at: string; updated_at: string };
export type FitLog = { plan_id: number; athlete_id: string; week: number; day_idx: number; item_id: string; weight: number | null; total_reps: number | null; done?: boolean; sets?: FitSet[] | null; updated_at?: string };
/** Tek setin kaydı: r tekrar, w kg, d tamamlandı */
export type FitSet = { r: number | null; w: number | null; d: boolean };
export const WD = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export const num = (s: string | number | null | undefined) => {
  if (s == null || s === '') return null;
  const n = Number(String(s).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
type Vol = Pick<FitLog, 'weight' | 'total_reps' | 'sets'>;
const clean = (n: number) => Number(n.toFixed(6)); // yalnız kayan nokta artığını atar
// Set kaydı varsa hacim = Σ(set kg × set tekrar), yalnız tamamlanan setler. Ağırlıksız harekette hacim = tekrar.
export const volumeOf = (l?: Vol | null) => {
  if (l?.sets?.length) return clean(l.sets.reduce((s, x) => s + (x.d && x.r ? (x.w ? x.w * x.r : x.r) : 0), 0)) || null;
  return l && l.total_reps ? (l.weight ? clean(l.weight * l.total_reps) : l.total_reps) : null;
};
/** Hareket bitti mi: tamamlandı işareti ya da (eski kayıtlarda) girilmiş toplam tekrar */
export const itemDone = (l?: FitLog | null) => !!l && (!!l.done || (!l.sets?.length && !!l.total_reps));

/** Reçeteden set kutucukları: set sayısı, set başına tekrar (sayı değilse null) ve reçetede yazan metin */
export function setPlan(it: Pick<FitItem, 'sets' | 'reps'>) {
  let n = num((it.sets ?? '').split('-')[0]), label = (it.reps ?? '').trim();
  if (!n) { const m = label.match(/^(\d+)\s*[x×]\s*(.+)$/i); if (m) { n = Number(m[1]); label = m[2].trim(); } } // "2x5 tekrar"
  const m = label.match(/^(\d+)(\s*-\s*\d+)?\s*(tekrar|reps?)?\.?$/i); // aralıkta alt sınır
  return { n: Math.min(12, Math.max(1, Math.trunc(n || 1))), reps: m ? Number(m[1]) : null, label };
}
export const logKey = (week: number, day: number, item: string) => `${week}:${day}:${item}`;

// Hedef toplam tekrar: set × alt tekrar sınırı
export const targetReps = (it: FitItem) => {
  const s = num(it.sets.split('-')[0]), r = num(it.reps.split('-')[0]);
  return s && r ? s * r : null;
};

export function useFitPlan(athleteId: string | undefined) {
  const [plan, setPlan] = useState<FitPlan | null | undefined>(undefined);
  const [logs, setLogs] = useState<Map<string, FitLog>>(new Map());
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    if (!athleteId) return;
    const { data, error } = await supabase.from('fit_plans').select('*').eq('athlete_id', athleteId).eq('active', true)
      .order('created_at', { ascending: false }).limit(1);
    if (error) { setErr('Salon programı yüklenemedi.'); setPlan(null); return; }
    const p = ((data ?? []) as FitPlan[])[0] ?? null;
    if (!p) { setLogs(new Map()); setPlan(null); return; }
    let l: FitLog[];
    try {
      l = await readAll<FitLog>((from, to) => supabase.from('fit_logs').select('*').eq('plan_id', p.id).order('week').order('day_idx').order('item_id').range(from, to));
    } catch { setErr('Salon kayıtların yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.'); setPlan(null); return; } // boş kutucuk gösterilirse eski kaydın üstüne yazılır
    setErr('');
    // Önce kayıtlar, sonra plan: ekran planı gördüğünde kayıtlar hazır olsun
    setLogs(new Map(l.map((x) => [logKey(x.week, x.day_idx, x.item_id), x])));
    setPlan(p);
  }, [athleteId]);
  useEffect(() => { load(); }, [load]);
  return { plan, setPlan, logs, setLogs, err, reload: load };
}

/**
 * Program yeniden kaydedilirken aynı gündeki aynı hareketin eski numarasını korur.
 * Sporcunun kayıtları (fit_logs) hareket numarasına bağlıdır; numara değişirse yaptığı setler ekrandan kaybolur.
 */
export function keepIds(old: FitDay[], next: FitDay[]): FitDay[] {
  const key = (x: FitItem) => x.exercise.trim().toLocaleLowerCase('tr');
  return next.map((d, i) => {
    const was = old[i]?.items ?? [], had = new Set(was.map((x) => x.id)), now = new Set(d.items.map((x) => x.id));
    const free = was.filter((x) => !now.has(x.id)); // yeni listede numarası kalmamış eski hareketler
    return { ...d, items: d.items.map((it) => {
      if (had.has(it.id)) return it;
      const j = free.findIndex((x) => key(x) === key(it));
      return j < 0 ? it : { ...it, id: free.splice(j, 1)[0].id };
    }) };
  });
}

// Bir günün haftalık toplam hacmi
export function dayVolume(plan: FitPlan, logs: Map<string, FitLog>, week: number, day: number) {
  return plan.days[day]?.items.reduce((s, it) => s + (volumeOf(logs.get(logKey(week, day, it.id))) ?? 0), 0) ?? 0;
}
export function weekVolume(plan: FitPlan, logs: Map<string, FitLog>, week: number) {
  return plan.days.reduce((s, _, d) => s + dayVolume(plan, logs, week, d), 0);
}
export function loggedWeeks(plan: FitPlan, logs: Map<string, FitLog>) {
  const ws = new Set<number>();
  for (const l of logs.values()) if (l.plan_id === plan.id && (l.total_reps || l.weight || l.done)) ws.add(l.week);
  return [...ws].sort((a, b) => a - b);
}
// İlk kaydı olmayan hafta (sporcu kaldığı yerden devam etsin)
export function currentWeek(plan: FitPlan, logs: Map<string, FitLog>) {
  const ws = loggedWeeks(plan, logs);
  if (!ws.length) return 1;
  const last = ws[ws.length - 1];
  const complete = plan.days.every((d, i) => d.items.every((it) => itemDone(logs.get(logKey(last, i, it.id)))));
  return Math.min(plan.weeks, complete ? last + 1 : last);
}

const dayOf = (iso?: string) => { if (!iso) return ''; const d = new Date(iso); return keyOf(d); };
export type TodayFit = { week: number; day: number; name: string; done: number; total: number };
/**
 * Bugünün salon antrenmanı (tek veri kaynağı: ana sayfa ve program ekranı aynı sonucu kullanır).
 * 1) Bugün kayıt girilmiş gün. 2) Haftanın günleri seçilmişse bugüne denk gelen gün; yoksa dinlenme.
 * 3) Gün seçilmemişse sıradaki bitmemiş gün; maç günü ise dinlenme.
 */
export function todayFit(plan: FitPlan | null | undefined, logs: Map<string, FitLog>, matchDay = false, day = today()): TodayFit | null {
  if (!plan || !plan.days.some((d) => d.items.length)) return null;
  const mk = (week: number, i: number): TodayFit => {
    const d = plan.days[i];
    return { week, day: i, name: d.name || `${i + 1}. gün`, total: d.items.length, done: d.items.filter((it) => itemDone(logs.get(logKey(week, i, it.id)))).length };
  };
  const now = [...logs.values()].filter((l) => l.plan_id === plan.id && dayOf(l.updated_at) === day && plan.days[l.day_idx]?.items.length)
    .sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''))[0];
  if (now) return mk(now.week, now.day_idx);
  const w = currentWeek(plan, logs);
  const full = (x: TodayFit) => x.total > 0 && x.done >= x.total;
  if (plan.days.some((d) => d.wd?.length)) {
    const wd = (dateOf(day).getDay() + 6) % 7;
    const i = plan.days.findIndex((d) => d.items.length && d.wd?.includes(wd));
    if (i < 0) return null;
    const x = mk(w, i);
    return full(x) && w < plan.weeks ? mk(w + 1, i) : x;
  }
  if (matchDay) return null;
  const i = plan.days.findIndex((d, k) => d.items.length && !full(mk(w, k)));
  return i < 0 ? null : mk(w, i);
}

// Tahmini 1 tekrar maksimum (Epley): ağırlık × (1 + set başına tekrar / 30).
// Set başına 12'den fazla tekrarda tahmin güvenilmez olduğundan hesaplanmaz.
export function e1rm(it: FitItem, l?: Vol | null) {
  if (l?.sets?.length) {
    // Set kaydı varsa en yüksek tahmini veren set
    const v = l.sets.filter((x) => x.d && x.w && x.r && x.r <= 12).map((x) => (x.r! <= 1 ? x.w! : x.w! * (1 + x.r! / 30)));
    return v.length ? Math.max(...v) : null;
  }
  if (!l?.weight || !l.total_reps) return null;
  const sets = num(it.sets.split('-')[0]) || 1; // aralık yazılmışsa (ör. 3-6) alt sınır
  const reps = l.total_reps / sets;
  if (reps < 1 || reps > 12) return null;
  return reps <= 1 ? l.weight : l.weight * (1 + reps / 30);
}

/** Egzersizin en son haftadaki tahmini 1RM'i (kayıt yoksa ya da hesaplanamıyorsa null) */
export function lastE1rm(it: FitItem, logs: Map<string, FitLog>) {
  const ls = [...logs.values()].filter((l) => l.item_id === it.id).sort((a, b) => b.week - a.week);
  for (const l of ls) { const v = e1rm(it, l); if (v != null) return v; }
  return null;
}
