// Fitness üyeleri için antrenman programı ("Workout Template" düzeni):
// en çok 8 gün, gün başına en çok 12 egzersiz, 1–52 hafta; her hafta ağırlık ve toplam tekrar girilir,
// hacim = ağırlık × toplam tekrar. Performans takibi haftadan haftaya hacim ve kuvvet değişimini gösterir.
import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

/** tempo: ör. 3-1-1-0; load: yük tipi/şiddet (ör. %70-80 1RM, RPE 8, bant); group: süperset etiketi (ör. A1, A2) */
export type FitItem = { id: string; muscle: string; exercise: string; sets: string; reps: string; rest: string; weight: string; note: string; tempo?: string; load?: string; group?: string };
/** split: EXOS haftalık bölünme şablonu (SPLITS.k); session: seans şablonu (SESSIONS.k); stressor: toparlanma önerisi için seans stresörü */
export type FitDay = { name: string; items: FitItem[]; split?: string; session?: string; stressor?: string; phase?: string; theme?: string; prep?: string };
export type FitPlan = { id: number; athlete_id: string; title: string; weeks: number; days: FitDay[]; active: boolean; created_at: string; updated_at: string };
export type FitLog = { plan_id: number; athlete_id: string; week: number; day_idx: number; item_id: string; weight: number | null; total_reps: number | null; done?: boolean };

export const num = (s: string | number | null | undefined) => {
  if (s == null || s === '') return null;
  const n = Number(String(s).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
export const volumeOf = (l?: Pick<FitLog, 'weight' | 'total_reps'> | null) =>
  l && l.total_reps ? (l.weight ? l.weight * l.total_reps : l.total_reps) : null; // vücut ağırlığı: hacim = tekrar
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
    const { data: l } = await supabase.from('fit_logs').select('*').eq('plan_id', p.id);
    // Önce kayıtlar, sonra plan: ekran planı gördüğünde kayıtlar hazır olsun
    setLogs(new Map(((l ?? []) as FitLog[]).map((x) => [logKey(x.week, x.day_idx, x.item_id), x])));
    setPlan(p);
  }, [athleteId]);
  useEffect(() => { load(); }, [load]);
  return { plan, setPlan, logs, setLogs, err, reload: load };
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
  for (const l of logs.values()) if (l.plan_id === plan.id && (l.total_reps || l.weight)) ws.add(l.week);
  return [...ws].sort((a, b) => a - b);
}
// İlk kaydı olmayan hafta (sporcu kaldığı yerden devam etsin)
export function currentWeek(plan: FitPlan, logs: Map<string, FitLog>) {
  const ws = loggedWeeks(plan, logs);
  if (!ws.length) return 1;
  const last = ws[ws.length - 1];
  const complete = plan.days.every((d, i) => d.items.every((it) => logs.get(logKey(last, i, it.id))?.total_reps));
  return Math.min(plan.weeks, complete ? last + 1 : last);
}

// Tahmini 1 tekrar maksimum (Epley): ağırlık × (1 + set başına tekrar / 30).
// Set başına 12'den fazla tekrarda tahmin güvenilmez olduğundan hesaplanmaz.
export function e1rm(it: FitItem, l?: Pick<FitLog, 'weight' | 'total_reps'> | null) {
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
