// CMJ ile yorgunluk takibi: günün en iyi sıçraması, sporcunun kendi son ölçümlerinin ortalamasıyla karşılaştırılır.
import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type Cmj = { id: number; athlete_id: string; day: string; height_cm: number; flight_ms: number | null; fps: number | null; method: 'kamera' | 'elle'; created_at: string };
export type CmjDay = { day: string; best: number; tries: number; base: number | null; pct: number | null; level: Level };
export type Level = 'iyi' | 'dikkat' | 'yorgun' | 'az';

// Başlangıç eşikleri (antrenör deneyimine göre değiştirilebilir): kişisel ortalamaya göre düşüş
export const DROP_WARN = -0.05;
export const DROP_BAD = -0.1;
const BASE_N = 6;     // son en fazla 6 ölçüm günü
const BASE_MIN = 3;   // en az 3 gün olmadan yorum yok
const BASE_DAYS = 42; // son 6 hafta

const G = 9.81;
/** Havada kalma süresinden sıçrama yüksekliği (cm): h = g·t² / 8 */
export const heightFromFlight = (sec: number) => (G * sec * sec) / 8 * 100;

export const LEVEL_TEXT: Record<Level, string> = {
  iyi: 'Hazır', dikkat: 'Dikkat: hafif düşüş', yorgun: 'Yorgun: belirgin düşüş', az: 'Ortalama için en az 3 gün ölçüm gerekli',
};

const minusDays = (day: string, n: number) => {
  const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

export function byDay(rows: Cmj[]): CmjDay[] {
  const m = new Map<string, { best: number; tries: number }>();
  for (const r of rows) {
    const h = Number(r.height_cm), x = m.get(r.day);
    m.set(r.day, { best: Math.max(x?.best ?? 0, h), tries: (x?.tries ?? 0) + 1 });
  }
  const days = [...m.entries()].map(([day, v]) => ({ day, ...v })).sort((a, b) => (a.day < b.day ? -1 : 1));
  return days.map((d, i) => {
    const prev = days.slice(0, i).filter((p) => p.day >= minusDays(d.day, BASE_DAYS)).slice(-BASE_N);
    if (prev.length < BASE_MIN) return { ...d, base: null, pct: null, level: 'az' as Level };
    const base = prev.reduce((s, p) => s + p.best, 0) / prev.length;
    const pct = (d.best - base) / base;
    return { ...d, base, pct, level: (pct <= DROP_BAD ? 'yorgun' : pct <= DROP_WARN ? 'dikkat' : 'iyi') as Level };
  });
}

export function useCmj(athleteId?: string | null) {
  const [rows, setRows] = useState<Cmj[] | null>(null);
  const load = useCallback(async () => {
    if (!athleteId) return setRows([]);
    const { data } = await supabase.from('cmj_checks').select('*').eq('athlete_id', athleteId).order('created_at', { ascending: false }).limit(300);
    setRows((data as Cmj[]) ?? []);
  }, [athleteId]);
  useEffect(() => { load(); }, [load]);
  const add = async (r: { height_cm: number; flight_ms?: number | null; fps?: number | null; method: Cmj['method'] }) => {
    const { error } = await supabase.from('cmj_checks').insert({ athlete_id: athleteId, ...r });
    if (!error) await load();
    return error ? 'Kaydedilemedi: ' + error.message : null;
  };
  const remove = async (id: number) => { await supabase.from('cmj_checks').delete().eq('id', id); await load(); };
  return { rows, days: rows ? byDay(rows) : [], add, remove, reload: load };
}

/** Takım için: her sporcunun son ölçüm günü ve durumu */
export async function teamCmj(ids: string[], since: string) {
  if (!ids.length) return new Map<string, CmjDay>();
  const { data } = await supabase.from('cmj_checks').select('athlete_id, day, height_cm').in('athlete_id', ids).gte('day', minusDays(since, BASE_DAYS));
  const g = new Map<string, Cmj[]>();
  for (const r of (data as Cmj[]) ?? []) g.set(r.athlete_id, [...(g.get(r.athlete_id) ?? []), r]);
  const out = new Map<string, CmjDay>();
  for (const [id, rs] of g) { const d = byDay(rs).at(-1); if (d && d.day >= since) out.set(id, d); }
  return out;
}
