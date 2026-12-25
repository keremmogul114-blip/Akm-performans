// Kişisel rekorlar ve rozetler. Hepsi sporcunun kendi kayıtlarından hesaplanır (ayrı tablo yok).
import type { IconName } from '@/components/Icon';
import { useEffect, useState } from 'react';

import { testByKey } from '@/data/tests';
import { addDays, today } from '@/lib/dates';
import { readAll } from '@/lib/readAll';
import { supabase } from '@/lib/supabase';

export type PR = { key: string; name: string; unit: string; dp: number; best: number; on: string; prev: number | null; isNew: boolean; count: number };
export type Badge = { k: string; icon: IconName; t: string; d: string; got: boolean; now: number; goal: number };

type T = { test_key: string; value: number; tested_on: string };

export function personalRecords(rows: T[]): PR[] {
  const by = new Map<string, T[]>();
  for (const r of rows) by.set(r.test_key, [...(by.get(r.test_key) ?? []), r]);
  const out: PR[] = [];
  for (const [key, rs] of by) {
    const def = testByKey(key);
    if (!def || ['ANTROPOMETRİ', 'ÇEVRE ÖLÇÜMLERİ', 'DERİ KIVRIMI', 'BİREYSEL'].includes(def.cat) || key.startsWith('kah_')) continue;
    rs.sort((a, b) => (a.tested_on < b.tested_on ? -1 : 1));
    const better = (a: number, b: number) => (def.lowBetter ? a < b : a > b);
    let best = rs[0]; let prev: number | null = null;
    for (const r of rs.slice(1)) if (better(Number(r.value), Number(best.value))) { prev = Number(best.value); best = r; }
    out.push({ key, name: def.name, unit: def.unit, dp: def.dp, best: Number(best.value), on: best.tested_on, prev, count: rs.length,
      isNew: prev != null && best.tested_on >= addDays(today(), -14) });
  }
  return out.sort((a, b) => Number(b.isNew) - Number(a.isNew) || (a.on < b.on ? 1 : -1));
}

// Bugünden (ya da dünden) geriye kesintisiz günlük durum serisi
export function streak(days: string[]) {
  const set = new Set(days);
  let d = set.has(today()) ? today() : addDays(today(), -1);
  let n = 0;
  while (set.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

export function useAchievements(athleteId: string | undefined) {
  const [st, setSt] = useState<{ prs: PR[]; badges: Badge[]; streak: number } | null>(null);
  useEffect(() => {
    if (!athleteId) return;
    (async () => {
      const [w, c, pc, t, f, inj] = await Promise.all([
        supabase.from('wellness').select('day').eq('athlete_id', athleteId).gte('day', addDays(today(), -400)),
        supabase.from('club_logs').select('id', { count: 'exact', head: true }).eq('athlete_id', athleteId),
        supabase.from('program_complete').select('program_id', { count: 'exact', head: true }).eq('athlete_id', athleteId),
        supabase.from('test_results').select('test_key, value, tested_on').eq('athlete_id', athleteId),
        readAll((from, to) => supabase.from('fit_logs').select('plan_id, week').eq('athlete_id', athleteId).order('plan_id').order('week').order('day_idx').order('item_id').range(from, to)).catch(() => []),
        supabase.from('injuries').select('status').eq('athlete_id', athleteId).eq('status', 'iyilesti'),
      ]);
      const days = ((w.data ?? []) as { day: string }[]).map((x) => x.day);
      const s = streak(days);
      let best = 0, run = 0; let prevDay = '';
      for (const d of [...days].sort()) { run = prevDay && addDays(prevDay, 1) === d ? run + 1 : 1; best = Math.max(best, run); prevDay = d; }
      const prs = personalRecords((t.data ?? []) as T[]);
      const improved = prs.filter((p) => p.prev != null).length;
      const fitWeeks = new Set((f as { plan_id: number; week: number }[]).map((x) => `${x.plan_id}:${x.week}`)).size;
      const B = (k: string, icon: IconName, tt: string, d: string, now: number, goal: number): Badge => ({ k, icon, t: tt, d, now: Math.min(now, goal), goal, got: now >= goal });
      setSt({
        prs, streak: s,
        badges: [
          B('ilk', 'flag', 'İlk adım', 'İlk günlük durumunu gir', days.length, 1),
          B('seri7', 'flame', '7 gün seri', '7 gün üst üste günlük durum', best, 7),
          B('seri30', 'bolt', '30 gün seri', '30 gün üst üste günlük durum', best, 30),
          B('form20', 'file', 'Düzenli kayıt', '20 kulüp antrenmanı / maç formu', c.count ?? 0, 20),
          B('prog10', 'check', 'Program bitirici', '10 programı tamamla', pc.count ?? 0, 10),
          B('rekor1', 'medal', 'İlk rekor', 'Bir testte kendi rekorunu kır', improved, 1),
          B('rekor5', 'trophy', 'Rekortmen', '5 farklı testte rekor kır', improved, 5),
          B('test', 'chart', 'Ölçülen sporcu', '10 farklı testte sonucun olsun', prs.length, 10),
          B('fit4', 'dumbbell', 'Salon alışkanlığı', '4 hafta fitness kaydı', fitWeeks, 4),
          B('fit12', 'repeat', 'Salon disiplini', '12 hafta fitness kaydı', fitWeeks, 12),
          B('donus', 'pulse', 'Güçlü dönüş', 'Bir sakatlıktan sahaya dön', (inj.data ?? []).length, 1),
        ],
      });
    })();
  }, [athleteId]);
  return st;
}
