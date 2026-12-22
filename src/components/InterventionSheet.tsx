// Hızlı müdahale: ağrı / sakatlık bildirimi ile sporcunun aktif salon programı yan yana.
import { Href, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { CmjStatus } from '@/components/CmjPanel';
import { Sheet } from '@/components/Sheet';
import { Btn, Pill, Row, Sub } from '@/components/ui';
import { useCmj } from '@/data/fatigue';
import { useFitPlan } from '@/data/fitness';
import { Injury, injuryTitle, STATUS } from '@/data/injury';
import { trDate } from '@/lib/dates';
import { write } from '@/lib/offline';
import { C, F } from '@/theme';

export type Health = { athlete: string; name: string; injuries: Injury[]; club: { id: number; day: string; note: string | null }[] };

export function InterventionSheet({ h, onClose, onReviewed }: { h: Health | null; onClose: () => void; onReviewed: (athlete: string, queued: boolean) => void }) {
  return h ? <Body key={h.athlete} h={h} onClose={onClose} onReviewed={onReviewed} /> : null;
}

function Body({ h, onClose, onReviewed }: { h: Health; onClose: () => void; onReviewed: (athlete: string, queued: boolean) => void }) {
  const { rows, days } = useCmj(h.athlete);
  const cmj = days.at(-1);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const { plan } = useFitPlan(h.athlete);
  const go = (to: string) => { onClose(); router.push(to as Href); };
  // Bildirimi iş listesinden düşürür; sakatlık kaydının durumunu değiştirmez
  const review = async () => {
    setBusy(true); setErr('');
    const at = new Date().toISOString();
    const { error, queued } = await write('coach_reviews', 'upsert', [
      ...h.injuries.map((i) => ({ kind: 'injury', ref_id: i.id, athlete_id: h.athlete, reviewed_at: at })),
      ...h.club.map((c) => ({ kind: 'club', ref_id: c.id, athlete_id: h.athlete, reviewed_at: at })),
    ], { onConflict: 'kind,ref_id', label: 'Değerlendirildi işareti' });
    setBusy(false);
    if (error) return setErr('İşaretlenemedi. Tekrar dene.');
    onReviewed(h.athlete, queued);
  };
  return (
    <Sheet wideTo={860} open onClose={onClose} title={h.name} kicker="Ağrı / sakatlık"
      footer={<>
        {err ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>{err}</Text> : null}
        <Row style={{ flexWrap: 'wrap' }}>
          <Btn title={plan === null ? 'Program yaz' : 'Programı düzenle'} style={{ flexGrow: 1 }} onPress={() => go(`/program-olustur?a=${h.athlete}`)} />
          <Btn title={busy ? 'İşaretleniyor…' : 'Değerlendirildi işaretle'} kind="ghost" style={{ flexGrow: 1 }} onPress={review} disabled={busy} />
        </Row>
        <Row style={{ flexWrap: 'wrap' }}>
          <Btn title="Sağlık kaydı" kind="ghost" style={{ flex: 1 }} onPress={() => go(`/sporcu/${h.athlete}?tab=saglik`)} />
          <Btn title="Mesaj yaz" kind="ghost" style={{ flex: 1 }} onPress={() => go(`/gelen-kutusu?a=${h.athlete}`)} />
        </Row>
      </>}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
      <View style={{ flexGrow: 1, flexBasis: 300, gap: 10 }}>
      {h.injuries.map((i) => (
        <View key={i.id} style={{ backgroundColor: C.urgentBg, borderRadius: 10, padding: 12, gap: 4 }}>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <Text style={{ fontFamily: F.b, fontSize: 16, color: C.text, flexShrink: 1 }}>{injuryTitle(i)}</Text>
            <Pill text={STATUS[i.status].l} tone={STATUS[i.status].tone} />
          </Row>
          <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text2 }}>{[i.kind, i.pain != null ? `ağrı ${i.pain}/10` : null, `başlangıç ${trDate(i.started_on)}`].filter(Boolean).join(' · ')}</Text>
          {i.note ? <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 21, color: C.text }}>{i.note}</Text> : null}
        </View>
      ))}
      {h.club.map((c) => (
        <View key={c.id} style={{ backgroundColor: C.urgentBg, borderRadius: 10, padding: 12, gap: 4 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Kulüp raporunda ağrı · {trDate(c.day)}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 15, color: C.text }}>{c.note || 'Not yazılmamış.'}</Text>
        </View>
      ))}
      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Son CMJ{cmj ? ` · ${trDate(cmj.day)}` : ''}</Text>
      {!rows ? <ActivityIndicator color={C.green} /> : cmj ? <CmjStatus d={cmj} /> : <Sub style={{ fontSize: 14 }}>CMJ ölçümü yok.</Sub>}
      </View>
      <View style={{ flexGrow: 1, flexBasis: 300, gap: 10 }}>
      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Aktif program{plan ? ` · ${plan.title}` : ''}</Text>
      {plan === undefined ? <ActivityIndicator color={C.green} /> : !plan ? <Sub style={{ fontSize: 14 }}>Aktif salon programı yok.</Sub> : plan.days.map((d, k) => (
        <View key={k} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 2 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{d.name || `${k + 1}. gün`}</Text>
          {d.items.map((it) => <Sub key={it.id} style={{ fontSize: 14 }}>{it.exercise}{it.sets && it.reps ? ` · ${it.sets} × ${it.reps}` : ''}{it.load ? ` · ${it.load}` : ''}</Sub>)}
        </View>
      ))}
      </View>
      </View>
    </Sheet>
  );
}
