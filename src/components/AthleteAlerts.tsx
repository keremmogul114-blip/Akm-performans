// Program yazmadan önce sağlık ve yorgunluk uyarısı: aktif sakatlık, son 7 günde ağrı bildirimi, kişisel ortalamanın %5 (Dikkat) ya da %10 (Yorgun) altında CMJ.
import { useEffect, useState } from 'react';

import { Notice } from '@/components/kit';
import { DROP_WARN, teamCmj } from '@/data/fatigue';
import { injuryTitle, STATUS, Injury } from '@/data/injury';
import { recentScreens, screenIssues } from '@/data/ltad';
import { addDays, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { num2 } from '@/theme';

export function AthleteAlerts({ people, advice }: { people: { id: string; name: string }[]; advice?: boolean }) {
  const [rows, setRows] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const key = people.map((p) => p.id).join(',');
  useEffect(() => {
    let live = true;
    setRows([]); setFailed(false);
    if (!people.length) return;
    const ids = people.map((p) => p.id), from = addDays(today(), -6);
    Promise.all([
      supabase.from('injuries').select('*').in('athlete_id', ids).neq('status', 'iyilesti').order('created_at', { ascending: false }),
      supabase.from('club_logs').select('athlete_id, day, note').in('athlete_id', ids).eq('pain', true).gte('day', from).order('day', { ascending: false }),
      teamCmj(ids, from),
      recentScreens(ids).catch(() => new Map()),
    ]).then(([inj, cl, cmj, scr]) => {
      if (!live) return;
      if (inj.error || cl.error) setFailed(true);
      const pains = (cl.data ?? []) as { athlete_id: string; day: string; note: string | null }[];
      setRows(people.flatMap((p) => {
        const parts = ((inj.data ?? []) as Injury[]).filter((i) => i.athlete_id === p.id)
          .map((i) => `${injuryTitle(i)}${i.kind ? ` (${i.kind})` : ''} · ${STATUS[i.status].l.toLocaleLowerCase('tr')}${i.pain != null ? ` · ağrı ${i.pain}/10` : ''}${i.note ? ` · “${i.note}”` : ''}`);
        const c = pains.find((x) => x.athlete_id === p.id);
        if (c) parts.push(`kulüp raporunda ağrı (${trDate(c.day)})${c.note ? `: ${c.note}` : ''}`);
        const j = cmj.get(p.id);
        if (j?.pct != null && j.pct <= DROP_WARN) parts.push(`CMJ −%${num2(Math.abs(j.pct) * 100)} (${j.level === 'yorgun' ? 'Yorgun' : 'Dikkat'}, ${trDate(j.day)})`);
        const sc = scr.get(p.id), bad = screenIssues(sc);
        if (bad.length) parts.push(`taramada sorun (${trDate(sc.day)}): ${bad.join(', ').toLocaleLowerCase('tr')}`);
        return parts.length ? [`${p.name}: ${parts.join(' · ')}${advice ? ' — Hacim veya egzersiz uyarlaması önerilir.' : ''}`] : [];
      }));
    }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {failed ? <Notice tone="info">Sağlık ve yorgunluk bilgisi yüklenemedi; programdan önce sporcunun sayfasından kontrol et.</Notice> : null}
      {rows.map((r) => <Notice key={r} tone="warn">{r}</Notice>)}
    </>
  );
}
