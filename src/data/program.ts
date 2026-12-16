// Antrenman programı ve maç takvimi verileri (Supabase).
import { useCallback, useEffect, useState } from 'react';

import { addDays, mdLabel } from '@/lib/dates';
import { supabase } from '@/lib/supabase';

export type PItem = { id: string; name: string; target?: string; dose?: string };
export type Program = {
  id: number; day: string | null; md_label: string | null; team_group: string | null; athlete_id: string | null;
  title: string; focus: string | null; place: string | null; target_rpe: number | null; note: string | null; items: PItem[];
};
export type Match = { id: number; team_group: string | null; athlete_id: string | null; match_date: string; opponent: string | null; home: boolean | null };

export const GROUPS = ['U15', 'U17', 'U19', 'Genel üye'];
export const MD_LABELS = ['MD-5', 'MD-4', 'MD-3', 'MD-2', 'MD-1', 'MD', 'MD+1', 'MD+2', 'MD+3'];
export const MATCH_COLS = 'id, team_group, athlete_id, match_date, opponent, home';
export const PROGRAM_COLS = 'id, day, md_label, team_group, athlete_id, title, focus, place, target_rpe, note, items';

// Grup maçları (antrenörün girdiği). athleteId verilirse sporcunun kendi maçları da eklenir.
export async function loadMatches(group: string | null | undefined, from: string, to: string, athleteId?: string): Promise<Match[]> {
  const parts = [group ? `and(team_group.eq."${group}",athlete_id.is.null)` : null, athleteId ? `athlete_id.eq.${athleteId}` : null].filter(Boolean);
  if (!parts.length) return [];
  const { data } = await supabase.from('matches').select(MATCH_COLS)
    .or(parts.join(',')).gte('match_date', from).lte('match_date', to).order('match_date');
  return (data as Match[]) ?? [];
}

// Bir gün için gösterilecek programlar: o tarihe yazılmış program varsa o; yoksa o günün MD şablonu
// (sporcuya özel şablon gruba yazılmış şablondan önce gelir).
export function programsForDay(all: Program[], day: string, md: string | null) {
  const dated = all.filter((p) => p.day === day);
  if (dated.length || !md) return dated;
  const tpl = all.filter((p) => !p.day && p.md_label === md);
  const own = tpl.filter((p) => p.athlete_id);
  return own.length ? own : tpl;
}

// Sporcunun belli günlerdeki programları, maçları ve işaretleri
export function useAthleteDays(athleteId: string | undefined, group: string | null | undefined, start: string, days: number) {
  const end = addDays(start, days - 1);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [complete, setComplete] = useState<Map<string, number | null>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!athleteId) return;
    setLoading(true);
    const [p, m] = await Promise.all([
      supabase.from('programs').select(PROGRAM_COLS).or(`and(day.gte.${start},day.lte.${end}),day.is.null`).order('created_at'),
      loadMatches(group, addDays(start, -7), addDays(end, 14), athleteId),
    ]);
    if (p.error) { setError('Program yüklenemedi. İnternet bağlantını kontrol et.'); setLoading(false); return; }
    const progs = (p.data as Program[]) ?? [];
    const ids = progs.map((x) => x.id);
    if (ids.length) {
      const [d, c] = await Promise.all([
        supabase.from('program_done').select('program_id, day, item_id').eq('athlete_id', athleteId).in('program_id', ids).gte('day', start).lte('day', end),
        supabase.from('program_complete').select('program_id, day, rpe').eq('athlete_id', athleteId).in('program_id', ids).gte('day', start).lte('day', end),
      ]);
      setDone(new Set((d.data ?? []).map((x) => `${x.program_id}:${x.day}:${x.item_id}`)));
      setComplete(new Map((c.data ?? []).map((x) => [`${x.program_id}:${x.day}`, x.rpe])));
    } else {
      setDone(new Set()); setComplete(new Map());
    }
    setPrograms(progs); setMatches(m); setError(''); setLoading(false);
  }, [athleteId, group, start, end]);

  useEffect(() => { load(); }, [load]);

  const matchDays = matches.map((x) => x.match_date);
  const mdOf = (day: string) => mdLabel(day, matchDays);
  const dayPrograms = (day: string) => programsForDay(programs, day, mdOf(day));

  const toggle = async (pid: number, day: string, item: string) => {
    const k = `${pid}:${day}:${item}`;
    const on = done.has(k);
    const next = new Set(done);
    if (on) next.delete(k); else next.add(k);
    setDone(next);
    const { error: e } = on
      ? await supabase.from('program_done').delete().eq('athlete_id', athleteId!).eq('program_id', pid).eq('day', day).eq('item_id', item)
      : await supabase.from('program_done').insert({ program_id: pid, day, item_id: item });
    if (e) { setDone(done); setError('İşaret kaydedilemedi. Tekrar dene.'); }
  };

  const finish = async (pid: number, day: string, rpe: number | null) => {
    const { error: e } = await supabase.from('program_complete')
      .upsert({ athlete_id: athleteId, program_id: pid, day, rpe, at: new Date().toISOString() }, { onConflict: 'athlete_id,program_id,day' });
    if (e) { setError('Kaydedilemedi. Tekrar dene.'); return false; }
    setComplete(new Map(complete).set(`${pid}:${day}`, rpe));
    return true;
  };

  return { programs, matches, matchDays, mdOf, dayPrograms, done, complete, loading, error, toggle, finish, reload: load };
}

export const newItemId = () => Math.random().toString(36).slice(2, 9);
