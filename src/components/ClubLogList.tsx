// Sporcunun takım (kulüp) antrenmanında yaptıklarını gönderdiği kayıtlar: antrenör program yazarken görür.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { Fold } from '@/components/kit';
import { Pill, Row, Sub } from '@/components/ui';
import { addDays, longDate, today } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type L = { id: number; day: string; kind: string; minutes: number | null; rpe: number | null; feel: number | null; content: string[] | null; pain: boolean; note: string | null; load_au: number | null };

/** open: geniş ekranda yan sütunda açık, telefonda kapalı başlar */
export function ClubLogList({ athleteId, days = 21, open }: { athleteId: string; days?: number; open?: boolean }) {
  const [logs, setLogs] = useState<L[] | null>(null);
  useEffect(() => {
    setLogs(null);
    supabase.from('club_logs').select('id, day, kind, minutes, rpe, feel, content, pain, note, load_au').eq('athlete_id', athleteId)
      .gte('day', addDays(today(), -days)).order('day', { ascending: false })
      .then(({ data }) => setLogs(((data as L[]) ?? []).sort((a, b) => b.day.localeCompare(a.day))));
  }, [athleteId, days]);

  return (
    <Fold key={open ? 'a' : 'k'} open={open} title="Kulüp antrenmanları" sub={logs === null ? 'Yükleniyor…' : `Son ${days} gün: ${logs.length ? `${logs.length} kayıt${logs.some((l) => l.pain) ? ` · ${logs.filter((l) => l.pain).length} ağrı bildirimi` : ''}` : 'kayıt yok'}`}>
      <Sub>Sporcunun kulübünde yaptığı antrenman ve maçlar. Programı bunlara göre ayarla.</Sub>
      {logs === null ? <Sub>Yükleniyor…</Sub> : logs.length === 0 ? <Sub style={{ fontSize: 14 }}>Bu dönemde gönderdiği kayıt yok.</Sub> : logs.map((l) => (
        <View key={l.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 3 }}>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text, flexShrink: 1 }}>{longDate(l.day)} · {l.kind}</Text>
            <Row style={{ gap: 6 }}>
              {l.pain ? <Pill text="Ağrı" tone="bad" /> : null}
              {l.load_au != null ? <Pill text={`${l.load_au} AU`} tone="mute" /> : null}
            </Row>
          </Row>
          <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text2 }}>
            {[l.minutes != null ? `${l.minutes} dk` : null, l.rpe != null ? `zorluk (RPE) ${l.rpe}` : null, l.feel != null ? `his ${l.feel}/5` : null].filter(Boolean).join(' · ')}
          </Text>
          {l.content?.length ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>Yaptıkları: {l.content.join(', ')}</Text> : null}
          {l.note ? <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20, color: l.pain ? C.bad : C.text2 }}>“{l.note}”</Text> : null}
        </View>
      ))}
    </Fold>
  );
}
