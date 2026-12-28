// Antrenör: online randevu için boş saat açma. Tarih + saatler (virgülle) + kaç hafta tekrarlanacağı.
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Btn, Card, Chip, Field, H2, Pill, Row, Sub } from '@/components/ui';
import { apptTime, localDay, toIsoTime } from '@/data/clients';
import { useSlots } from '@/data/slots';
import { addDays, longDate, parseTr, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

export function SlotsAdmin({ nameOf, apptAthlete }: { nameOf: (id: string) => string; apptAthlete: (apptId: number) => string | null }) {
  const { slots, err, reload } = useSlots(56);
  const [date, setDate] = useState(trDate(addDays(today(), 1)));
  const [times, setTimes] = useState('17:00, 18:00');
  const [mins, setMins] = useState(60);
  const [weeks, setWeeks] = useState(1);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const add = async () => {
    const d = parseTr(date);
    if (!d) return setMsg({ ok: false, t: 'Tarihi GG.AA.YYYY biçiminde yaz.' });
    const ts = times.split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
    if (!ts.length) return setMsg({ ok: false, t: 'En az bir saat yaz (ör. 17:00).' });
    const rows: { starts_at: string; minutes: number }[] = [];
    for (let w = 0; w < weeks; w++) {
      for (const t of ts) {
        const iso = toIsoTime(trDate(addDays(d, w * 7)), t);
        if (!iso) return setMsg({ ok: false, t: `"${t}" saati anlaşılmadı. SS:DD yaz.` });
        if (iso > new Date().toISOString()) rows.push({ starts_at: iso, minutes: mins });
      }
    }
    if (!rows.length) return setMsg({ ok: false, t: 'Geçmiş saat açılamaz.' });
    const taken = new Set((slots ?? []).map((s) => s.starts_at.slice(0, 16)));
    const fresh = rows.filter((r) => !taken.has(r.starts_at.slice(0, 16)));
    if (!fresh.length) return setMsg({ ok: false, t: 'Bu saatler zaten açık.' });
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from('availability_slots').insert(fresh.map((r) => ({ ...r, created_by: u.user?.id })));
    setBusy(false);
    if (error) return setMsg({ ok: false, t: error.code === '23505' ? 'Saatlerden biri zaten açık.' : 'Kaydedilemedi.' });
    setMsg({ ok: true, t: `${fresh.length} boş saat açıldı.` });
    reload();
  };
  const remove = async (id: number) => { await supabase.from('availability_slots').delete().eq('id', id); reload(); };

  const days = [...new Set((slots ?? []).map((s) => localDay(s.starts_at)))];
  const free = (slots ?? []).filter((s) => !s.appointment_id).length;

  return (
    <Card>
      <Row style={{ flexWrap: 'wrap' }}>
        <H2 style={{ flex: 1 }}>Online randevu · boş saatler</H2>
        <Pill text={`${free} boş`} tone={free ? 'ok' : 'mute'} />
      </Row>
      <Sub>Açtığın saatleri sporcular ve veliler uygulamadan seçer; randevu aktif paketine bağlanır. İptal en geç 24 saat önce yapılabilir.</Sub>
      <Row style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <View style={{ minWidth: 140, flex: 1 }}><Field label="Tarih" value={date} onChangeText={setDate} placeholder="GG.AA.YYYY" /></View>
        <View style={{ minWidth: 180, flex: 2 }}><Field label="Saatler (virgülle)" value={times} onChangeText={setTimes} placeholder="17:00, 18:00" /></View>
      </Row>
      <Row style={{ flexWrap: 'wrap' }}>
        <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Süre</Text>
        {[45, 60, 90].map((m) => <Chip key={m} text={`${m} dk`} on={mins === m} onPress={() => setMins(m)} />)}
        <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2, marginLeft: 8 }}>Tekrar</Text>
        {[1, 2, 4, 8].map((w) => <Chip key={w} text={w === 1 ? 'Tek' : `${w} hafta`} on={weeks === w} onPress={() => setWeeks(w)} />)}
      </Row>
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={busy ? 'Açılıyor…' : 'Saatleri aç'} onPress={add} disabled={busy} />
        {msg && <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text>}
      </Row>
      {err ? <Sub style={{ color: C.bad }}>{err} 0017 dosyası çalıştırılmış olmalı.</Sub> : null}
      {slots && slots.length === 0 && <Sub style={{ fontSize: 14 }}>Önümüzdeki 8 haftada açık saat yok.</Sub>}
      {days.slice(0, 14).map((d) => (
        <View key={d} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 6 }}>
          <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3 }}>{longDate(d)}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {(slots ?? []).filter((s) => localDay(s.starts_at) === d).map((s) => {
              const who = s.appointment_id ? apptAthlete(s.appointment_id) : null;
              return (
                <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 10, paddingRight: s.appointment_id ? 10 : 0, minHeight: 46, borderRadius: 10,
                  backgroundColor: s.appointment_id ? C.greenLight : C.white, borderWidth: 1, borderColor: s.appointment_id ? C.greenLine : C.border2 }}>
                  <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text }}>{apptTime(s.starts_at)}</Text>
                  <Text style={{ fontFamily: F.r, fontSize: 12, color: s.appointment_id ? C.greenDark : C.text3 }}>{s.appointment_id ? (who ? nameOf(who) : 'Dolu') : 'boş'}</Text>
                  {!s.appointment_id && (
                    <Pressable accessibilityRole="button" accessibilityLabel={`${apptTime(s.starts_at)} saatini sil`} onPress={() => remove(s.id)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontFamily: F.b, fontSize: 18, color: C.bad }}>×</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
        </View>
      ))}
      {days.length > 14 && <Sub>+ {days.length - 14} gün daha</Sub>}
    </Card>
  );
}
