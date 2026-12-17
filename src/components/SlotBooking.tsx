// Sporcu / veli: antrenörün açtığı boş saatlerden randevu alma ve 24 saat kala iptal.
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Btn, Card, Chip, H2, Row, Sub } from '@/components/ui';
import { Appt, apptTime, localDay } from '@/data/clients';
import { book, canCancel, cancelBooking, rpcMsg, useSlots } from '@/data/slots';
import { dayShort, longDate, trDate } from '@/lib/dates';
import { C, F } from '@/theme';

export function SlotBooking({ athleteId, upcoming, onChange }: { athleteId: string; upcoming: Appt[]; onChange: () => void }) {
  const { slots, reload } = useSlots(28);
  const [day, setDay] = useState<string | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const free = (slots ?? []).filter((s) => !s.appointment_id && new Date(s.starts_at).getTime() > Date.now() + 3600000);
  const days = [...new Set(free.map((s) => localDay(s.starts_at)))];
  const d = day && days.includes(day) ? day : days[0];

  const take = async () => {
    if (pick == null) return;
    setBusy(true); setMsg(null);
    const { error } = await book(pick, athleteId);
    setBusy(false);
    if (error) { setMsg({ ok: false, t: rpcMsg(error.message) }); reload(); return; }
    const s = free.find((x) => x.id === pick);
    setMsg({ ok: true, t: s ? `Randevun alındı: ${trDate(localDay(s.starts_at))} ${apptTime(s.starts_at)}` : 'Randevun alındı.' });
    setPick(null); reload(); onChange();
  };
  const cancel = async (a: Appt) => {
    setBusy(true); setMsg(null);
    const { error } = await cancelBooking(a.id);
    setBusy(false);
    if (error) return setMsg({ ok: false, t: rpcMsg(error.message) });
    setMsg({ ok: true, t: 'Randevu iptal edildi.' });
    reload(); onChange();
  };

  return (
    <Card>
      <H2>Randevu al</H2>
      {slots === null ? <Sub>Yükleniyor…</Sub> : free.length === 0 ? (
        <Sub style={{ fontSize: 14 }}>Şu an açık saat yok. Antrenör yeni saat açtığında burada görünür.</Sub>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {days.map((k) => <Chip key={k} text={`${dayShort(k)} ${trDate(k).slice(0, 5)}`} on={k === d} onPress={() => { setDay(k); setPick(null); }} />)}
          </ScrollView>
          {d && <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3 }}>{longDate(d)}</Text>}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {free.filter((s) => localDay(s.starts_at) === d).map((s) => (
              <Pressable key={s.id} accessibilityRole="button" accessibilityState={{ selected: pick === s.id }} onPress={() => setPick(s.id)}
                style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, borderColor: pick === s.id ? C.green : C.border2, backgroundColor: pick === s.id ? C.greenLight : C.white }}>
                <Text style={{ fontFamily: F.h, fontSize: 16, color: C.text }}>{apptTime(s.starts_at)}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text3 }}>{s.minutes} dk</Text>
              </Pressable>
            ))}
          </View>
          <Btn title={busy ? 'Bekle…' : 'Randevuyu al'} onPress={take} disabled={busy || pick == null} />
        </>
      )}
      {msg && <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text>}
      {upcoming.length > 0 && (
        <View style={{ gap: 0, marginTop: 4 }}>
          <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3, marginBottom: 4 }}>Planlı randevular</Text>
          {upcoming.map((a) => (
            <Row key={a.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 8 }}>
              <Text style={{ fontFamily: F.b, fontSize: 14, flex: 1 }}>{longDate(localDay(a.starts_at))} · {apptTime(a.starts_at)}</Text>
              {canCancel(a.starts_at)
                ? <Btn title="İptal et" kind="ghost" onPress={() => cancel(a)} disabled={busy} style={{ minHeight: 36, paddingHorizontal: 12 }} />
                : <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>24 saatten az kaldı</Text>}
            </Row>
          ))}
        </View>
      )}
      <Sub>İptal en geç 24 saat önce yapılabilir. Daha geç iptal için antrenöre mesaj at.</Sub>
    </Card>
  );
}
