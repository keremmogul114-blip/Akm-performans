// Antrenman zorluğu (RPE) bitişten 30 dakika sonra sorulur. Üç kaynak tek listede: Antrenmanım programı, antrenman günlüğü, salon programı.
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { addDays, today } from '@/lib/dates';
import { supabase } from '@/lib/supabase';

export const BEKLE = 30 * 60000;
export type Seans = { k: 'p' | 'g' | 's'; id: string; day: string; title: string; end: string; min: number | null; rpe: number | null };
const dkOf = (place?: string | null) => Number((place ?? '').match(/(\d{1,3})\s*dk/i)?.[1]) || null;
export const saat = (iso: string, ek = 0) => new Date(new Date(iso).getTime() + ek).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
export const vakti = (s: Seans, now: number) => now >= new Date(s.end).getTime() + BEKLE;

/** Dün ve bugün biten seanslar. list null ise henüz okunmadı ya da okunamadı */
export function useZorluk(athleteId: string | undefined) {
  const [list, setList] = useState<Seans[] | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const load = useCallback(async () => {
    if (!athleteId) return;
    const y = addDays(today(), -1);
    const [p, g, s] = await Promise.all([
      supabase.from('program_complete').select('program_id, day, at, rpe, minutes, programs(title, place)').eq('athlete_id', athleteId).gte('day', y),
      supabase.from('train_sessions').select('id, day, title, done_at, rpe, minutes').eq('athlete_id', athleteId).gte('day', y).not('done_at', 'is', null),
      supabase.from('fit_sessions').select('id, day, title, ended_at, rpe, minutes').eq('athlete_id', athleteId).gte('day', y),
    ]);
    if (p.error && g.error && s.error) return;
    type P = { program_id: number; day: string; at: string; rpe: number | null; minutes: number | null; programs: { title: string; place: string | null } | null };
    setList([
      ...((p.data ?? []) as unknown as P[]).map((x): Seans => ({ k: 'p', id: String(x.program_id), day: x.day, title: x.programs?.title ?? 'Antrenman', end: x.at, min: x.minutes ?? dkOf(x.programs?.place), rpe: x.rpe })),
      ...(g.data ?? []).map((x): Seans => ({ k: 'g', id: x.id, day: x.day, title: x.title, end: x.done_at, min: x.minutes, rpe: x.rpe })),
      ...(s.data ?? []).map((x): Seans => ({ k: 's', id: String(x.id), day: x.day, title: x.title, end: x.ended_at, min: x.minutes, rpe: x.rpe })),
    ].sort((a, b) => b.end.localeCompare(a.end)));
    setNow(Date.now());
  }, [athleteId]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 20000); return () => clearInterval(t); }, []);

  const answer = async (s: Seans, rpe: number, minutes: number) => {
    const v = { rpe, minutes };
    const { error } = s.k === 'p' ? await supabase.from('program_complete').update(v).eq('athlete_id', athleteId!).eq('program_id', Number(s.id)).eq('day', s.day)
      : s.k === 'g' ? await supabase.from('train_sessions').update(v).eq('id', s.id)
        : await supabase.from('fit_sessions').update(v).eq('id', Number(s.id));
    if (error) return false;
    setList((l) => l?.map((x) => (x.k === s.k && x.id === s.id && x.day === s.day ? { ...x, ...v, min: minutes } : x)) ?? null);
    return true;
  };
  return { list, now, answer, reload: load };
}

/** Salon programında biten günler: “hafta:gün” → bitiş saati */
export function useSalonBitis(athleteId: string | undefined, planId: number | undefined) {
  const [ends, setEnds] = useState<Map<string, { at: string; rpe: number | null }>>(new Map());
  useEffect(() => {
    if (!athleteId || !planId) return;
    supabase.from('fit_sessions').select('week, day_idx, ended_at, rpe').eq('athlete_id', athleteId).eq('plan_id', planId)
      .then(({ data }) => { if (data) setEnds(new Map(data.map((x) => [`${x.week}:${x.day_idx}`, { at: x.ended_at, rpe: x.rpe }]))); });
  }, [athleteId, planId]);
  const bitir = async (week: number, dayIdx: number, title: string) => {
    const at = new Date().toISOString();
    const { error } = await supabase.from('fit_sessions').upsert({ athlete_id: athleteId, plan_id: planId, week, day_idx: dayIdx, day: today(), title: title.slice(0, 120), ended_at: at },
      { onConflict: 'athlete_id,plan_id,week,day_idx', ignoreDuplicates: true });
    if (!error) setEnds((m) => new Map(m).set(`${week}:${dayIdx}`, { at, rpe: null }));
    return !error;
  };
  const geriAl = async (week: number, dayIdx: number) => {
    const { error } = await supabase.from('fit_sessions').delete().eq('athlete_id', athleteId!).eq('plan_id', planId!).eq('week', week).eq('day_idx', dayIdx).is('rpe', null);
    if (!error) setEnds((m) => { const n = new Map(m); n.delete(`${week}:${dayIdx}`); return n; });
    return !error;
  };
  return { ends, bitir, geriAl };
}
