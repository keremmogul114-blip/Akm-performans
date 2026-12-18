// Antrenör: tek sporcunun maçları. Buraya girilen maç yalnız bu sporcunun MD günlerini ve programını belirler.
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Btn, Card, Chip, Field, H2, Row, Sub } from '@/components/ui';
import { Match, MATCH_COLS } from '@/data/program';
import { addDays, longDate, parseTr, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

export function AthleteMatches({ athleteId, name }: { athleteId: string; name: string }) {
  const [list, setList] = useState<Match[] | null>(null);
  const [date, setDate] = useState('');
  const [opp, setOpp] = useState('');
  const [home, setHome] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from('matches').select(MATCH_COLS).eq('athlete_id', athleteId)
      .gte('match_date', addDays(today(), -14)).order('match_date');
    setList((data as Match[]) ?? []);
  }, [athleteId]);
  useEffect(() => { load(); }, [load]);

  const add = async () => {
    setMsg(null);
    const d = parseTr(date);
    if (!d) return setMsg({ ok: false, t: 'Maç tarihini GG.AA.YYYY biçiminde yaz. Ör. 21.12.2026' });
    setBusy(true);
    const { error } = await supabase.from('matches').insert({ athlete_id: athleteId, team_group: null, match_date: d, opponent: opp.trim() || null, home });
    setBusy(false);
    if (error) return setMsg({ ok: false, t: error.code === '23505' ? `${trDate(d)} tarihinde zaten maçı var.` : 'Kaydedilemedi. İnternet bağlantını kontrol et.' });
    setDate(''); setOpp('');
    setMsg({ ok: true, t: `Maç eklendi · ${trDate(d)}. Yalnız ${name.split(' ')[0]} için MD günleri buna göre ayarlandı.` });
    await load();
  };
  const remove = async (id: number) => {
    const { error } = await supabase.from('matches').delete().eq('id', id);
    setMsg(error ? { ok: false, t: 'Silinemedi. Tekrar dene.' } : { ok: true, t: 'Maç silindi.' });
    await load();
  };

  const t = today();
  return (
    <Card>
      <H2>Maçları</H2>
      <Sub style={{ fontSize: 14, lineHeight: 20 }}>Girdiğin maç yalnız bu sporcunun takvimini değiştirir (MD-2, MD-1, MD…). Sporcu kendi maçını "Maçlarım"dan da girebilir.</Sub>
      {list === null ? null : list.length === 0 ? <Sub style={{ fontSize: 14 }}>Girilmiş maç yok.</Sub> : list.map((m) => (
        <Row key={m.id} style={{ justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, opacity: m.match_date < t ? 0.55 : 1 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{longDate(m.match_date)}</Text>
            <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>{[m.opponent ? `Rakip: ${m.opponent}` : null, m.home == null ? null : m.home ? 'İç saha' : 'Deplasman', m.athlete_id === athleteId ? null : 'grup maçı'].filter(Boolean).join(' · ') || 'Rakip yazılmadı'}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`${longDate(m.match_date)} maçını sil`} onPress={() => remove(m.id)} hitSlop={6} style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Sil</Text>
          </Pressable>
        </Row>
      ))}
      <Row style={{ alignItems: 'flex-start' }}>
        <Field label="Maç tarihi" value={date} onChangeText={setDate} placeholder="GG.AA.YYYY" keyboardType="numbers-and-punctuation" />
        <Field label="Rakip (isteğe bağlı)" value={opp} onChangeText={setOpp} placeholder="ör. Kocaelispor" />
      </Row>
      <Row style={{ flexWrap: 'wrap' }}>
        <Chip text="İç saha" on={home === true} onPress={() => setHome(home === true ? null : true)} />
        <Chip text="Deplasman" on={home === false} onPress={() => setHome(home === false ? null : false)} />
      </Row>
      {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.s, fontSize: 14, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}
      <Btn title={busy ? 'Ekleniyor…' : 'Maçı ekle'} onPress={add} disabled={busy} />
    </Card>
  );
}
