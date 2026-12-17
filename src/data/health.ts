// Sağlık takibi (özellikle sedanter üyeler): kilo, bel çevresi, tansiyon, dinlenik nabız, adım + antrenörün koyduğu hedefler.
import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type HealthLog = { athlete_id: string; day: string; weight: number | null; waist: number | null; bp_sys: number | null; bp_dia: number | null; rest_hr: number | null; steps: number | null; note: string | null };
export type HealthGoal = { athlete_id: string; weight: number | null; waist: number | null; steps: number | null };

export const METRICS = [
  { k: 'weight', l: 'Kilo', u: 'kg', lowerBetter: true },
  { k: 'waist', l: 'Bel çevresi', u: 'cm', lowerBetter: true },
  { k: 'steps', l: 'Adım', u: 'adım', lowerBetter: false },
  { k: 'rest_hr', l: 'Dinlenik nabız', u: 'atım/dk', lowerBetter: true },
] as const;
export type MetricKey = (typeof METRICS)[number]['k'];

export function useHealth(athleteId?: string) {
  const [logs, setLogs] = useState<HealthLog[] | null>(null);
  const [goal, setGoal] = useState<HealthGoal | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    if (!athleteId) return;
    const [a, b] = await Promise.all([
      supabase.from('health_logs').select('*').eq('athlete_id', athleteId).order('day', { ascending: false }).limit(180),
      supabase.from('health_goals').select('*').eq('athlete_id', athleteId).maybeSingle(),
    ]);
    setErr(a.error ? 'Sağlık kayıtları açılamadı.' : '');
    setLogs(((a.data ?? []) as HealthLog[]).sort((x, y) => x.day.localeCompare(y.day)));
    setGoal((b.data as HealthGoal | null) ?? null);
  }, [athleteId]);
  useEffect(() => { load(); }, [load]);
  return { logs, goal, err, reload: load };
}

// Son değer ve ilk kayda göre değişim
export function trend(logs: HealthLog[], k: MetricKey) {
  const xs = logs.filter((l) => l[k] != null);
  if (!xs.length) return null;
  const last = xs[xs.length - 1], first = xs[0];
  return { last: Number(last[k]), lastDay: last.day, first: Number(first[k]), firstDay: first.day, n: xs.length, series: xs.slice(-12).map((l) => ({ day: l.day, v: Number(l[k]) })) };
}

// Son 7 günün ortalama adımı
export function stepsAvg7(logs: HealthLog[], todayKey: string, addDays: (k: string, n: number) => string) {
  const from = addDays(todayKey, -6);
  const xs = logs.filter((l) => l.day >= from && l.steps != null).map((l) => Number(l.steps));
  return xs.length ? Math.round(xs.reduce((s, x) => s + x, 0) / xs.length) : null;
}
