// Antrenman programı ve maç takvimi verileri (Supabase).
import { useCallback, useEffect, useState } from 'react';

import { addDays } from '@/lib/dates';
import { supabase } from '@/lib/supabase';

export type PItem = { id: string; name: string; target?: string; dose?: string };
export type Program = {
  id: number; day: string; team_group: string | null; athlete_id: string | null;
  title: string; focus: string | null; place: string | null; target_rpe: number | null; note: string | null; items: PItem[];
};
export type Match = { id: number; team_group: string; match_date: string; opponent: string | null; home: boolean | null };

export const GROUPS = ['U15', 'U17', 'U19', 'Genel üye'];
export const PROGRAM_COLS = 'id, day, team_group, athlete_id, title, focus, place, target_rpe, note, items';

export async function loadMatches(group: string | null | undefined, from: string, to: string): Promise<Match[]> {
  if (!group) return [];
  const { data } = await supabase.from('matches').select('id, team_group, match_date, opponent, home')
    .eq('team_group', group).gte('match_date', from).lte('match_date', to).order('match_date');
  return (data as Match[]) ?? [];
}

// Sporcunun belli günlerdeki programları, maçları ve işaretleri
export function useAthleteDays(athleteId: string | undefined, group: string | null | undefined, start: string, days: number) {
  const end = addDays(start, days - 1);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [complete, setComplete] = useState<Map<number, number | null>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!athleteId) return;
    setLoading(true);
    const [p, m] = await Promise.all([
      supabase.from('programs').select(PROGRAM_COLS).gte('day', start).lte('day', end).order('created_at'),
      loadMatches(group, addDays(start, -7), addDays(end, 14)),
    ]);
    if (p.error) { setError('Program yüklenemedi. İnternet bağlantını kontrol et.'); setLoading(false); return; }
    const progs = (p.data as Program[]) ?? [];
    const ids = progs.map((x) => x.id);
    if (ids.length) {
      const [d, c] = await Promise.all([
        supabase.from('program_done').select('program_id, item_id').eq('athlete_id', athleteId).in('program_id', ids),
        supabase.from('program_complete').select('program_id, rpe').eq('athlete_id', athleteId).in('program_id', ids),
      ]);
      setDone(new Set((d.data ?? []).map((x) => `${x.program_id}:${x.item_id}`)));
      setComplete(new Map((c.data ?? []).map((x) => [x.program_id, x.rpe])));
    } else {
      setDone(new Set()); setComplete(new Map());
    }
    setPrograms(progs); setMatches(m); setError(''); setLoading(false);
  }, [athleteId, group, start, end]);

  useEffect(() => { load(); }, [load]);

  const toggle = async (pid: number, item: string) => {
    const k = `${pid}:${item}`;
    const on = done.has(k);
    const next = new Set(done);
    if (on) next.delete(k); else next.add(k);
    setDone(next);
    const { error: e } = on
      ? await supabase.from('program_done').delete().eq('athlete_id', athleteId!).eq('program_id', pid).eq('item_id', item)
      : await supabase.from('program_done').insert({ program_id: pid, item_id: item });
    if (e) { setDone(done); setError('İşaret kaydedilemedi. Tekrar dene.'); }
  };

  const finish = async (pid: number, rpe: number | null) => {
    const { error: e } = await supabase.from('program_complete').upsert({ athlete_id: athleteId, program_id: pid, rpe, at: new Date().toISOString() });
    if (e) { setError('Kaydedilemedi. Tekrar dene.'); return false; }
    setComplete(new Map(complete).set(pid, rpe));
    return true;
  };

  return { programs, matches, done, complete, loading, error, toggle, finish, reload: load };
}

export const newItemId = () => Math.random().toString(36).slice(2, 9);
