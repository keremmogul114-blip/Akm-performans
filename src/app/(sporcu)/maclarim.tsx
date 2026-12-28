// Sporcu: kendi kulüp maçlarını girer. MD günleri ve program bu takvime göre kendiliğinden ayarlanır.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { BackBtn } from '@/components/Shell';
import { Btn, Card, Chip, Field, H2, Pill, Row, Screen, Sub, SubTabs } from '@/components/ui';
import { KULUP_TABS } from '@/data/tabs';
import { loadMatches, Match } from '@/data/program';
import { useStore } from '@/data/store';
import { addDays, daysToMatch, longDate, parseTr, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

export default function Maclarim() {
  const { profile, demo } = useStore();
  const [list, setList] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [opp, setOpp] = useState('');
  const [home, setHome] = useState<boolean | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (demo || !profile) { setLoading(false); return; }
    setLoading(true);
    setList(await loadMatches(profile.team_group, addDays(today(), -30), addDays(today(), 180), profile.id));
    setLoading(false);
  }, [demo, profile]);
  useEffect(() => { load(); }, [load]);

  const add = async () => {
    setMsg('');
    const d = parseTr(date);
    if (!d) return setMsg('Maç tarihini GG.AA.YYYY biçiminde yaz. Ör. 21.12.2026');
    setBusy(true);
    const { error } = await supabase.from('matches').insert({ athlete_id: profile!.id, team_group: null, match_date: d, opponent: opp.trim() || null, home });
    setBusy(false);
    if (error) return setMsg(error.code === '23505' ? `${trDate(d)} tarihinde zaten maçın var.` : 'Kaydedilemedi. İnternet bağlantını kontrol et.');
    setDate(''); setOpp(''); setMsg(`Maç eklendi · ${trDate(d)}. Programın bu maça göre ayarlandı.`);
    await load();
  };

  const remove = async (id: number) => {
    const { error } = await supabase.from('matches').delete().eq('id', id);
    if (error) return setMsg('Silinemedi. Tekrar dene.');
    setMsg('Maç silindi.');
    await load();
  };

  if (demo) {
    return (
      <Screen title="Maçlarım" back={<BackBtn to="/program" />}>
        <SubTabs items={KULUP_TABS} />
        <Card><Sub style={{ fontSize: 14, lineHeight: 20 }}>Örnek modda maç eklenemez. Kendi hesabınla giriş yaptığında kulüp maçlarını buradan girersin.</Sub></Card>
      </Screen>
    );
  }

  const t = today();
  const upcoming = list.filter((m) => m.match_date >= t);
  const past = list.filter((m) => m.match_date < t).reverse();
  const toNext = daysToMatch(t, list.map((m) => m.match_date));

  return (
    <Screen title="Maçlarım" sub="Maçını gir; MD günlerin ve programın kendiliğinden ayarlansın" back={<BackBtn to="/program" />}>
      <SubTabs items={KULUP_TABS} />
      <Card>
        <H2>Maç ekle</H2>
        <Row style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <View style={{ flexBasis: 140, flexGrow: 1 }}><Field label="Tarih" value={date} onChangeText={setDate} placeholder="GG.AA.YYYY" /></View>
          <View style={{ flexBasis: 180, flexGrow: 2 }}><Field label="Rakip (isteğe bağlı)" value={opp} onChangeText={setOpp} placeholder="Ör. Derince Gençlik" /></View>
        </Row>
        <Row style={{ flexWrap: 'wrap' }}>
          <Chip text="İç saha" on={home === true} onPress={() => setHome(home === true ? null : true)} />
          <Chip text="Deplasman" on={home === false} onPress={() => setHome(home === false ? null : false)} />
        </Row>
        {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: msg.startsWith('Maç eklendi') || msg === 'Maç silindi.' ? C.greenDark : C.bad }}>{msg}</Text> : null}
        <Btn title={busy ? 'Ekleniyor…' : 'Maçı ekle'} onPress={add} disabled={busy} />
      </Card>

      <View style={{ backgroundColor: C.greenLight, borderRadius: 14, padding: 14, gap: 4 }}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: C.greenDark }}>Nasıl ayarlanır?</Text>
        <Text style={{ fontFamily: F.r, fontSize: 13, lineHeight: 19, color: C.greenDark }}>
          MD, maç günü demektir. Maçtan önceki günler MD-1, MD-2…, sonraki günler MD+1, MD+2… olur. Antrenörün her MD günü için hazırladığı program (ör. maçtan önceki gün hafif, maçtan sonraki gün toparlanma) o güne kendiliğinden gelir.
        </Text>
      </View>

      <Card style={{ gap: 0, paddingVertical: 6 }}>
        <Row style={{ justifyContent: 'space-between', paddingVertical: 10 }}>
          <H2>Yaklaşan maçlar</H2>
          {toNext != null && <Pill text={toNext === 0 ? 'Bugün maç' : `Maça ${toNext} gün`} tone={toNext <= 1 ? 'solid' : 'ok'} />}
        </Row>
        {loading ? <ActivityIndicator color={C.green} /> : upcoming.length === 0 ? <Sub style={{ paddingBottom: 10, fontSize: 14 }}>Yaklaşan maç yok.</Sub> : upcoming.map((m) => <Item key={m.id} m={m} mine={m.athlete_id === profile?.id} onDelete={() => remove(m.id)} />)}
      </Card>
      {past.length > 0 && (
        <Card style={{ gap: 0, paddingVertical: 6 }}>
          <H2 style={{ paddingVertical: 10 }}>Son 30 gün</H2>
          {past.map((m) => <Item key={m.id} m={m} mine={m.athlete_id === profile?.id} onDelete={() => remove(m.id)} />)}
        </Card>
      )}
    </Screen>
  );
}

function Item({ m, mine, onDelete }: { m: Match; mine: boolean; onDelete: () => void }) {
  const [ask, setAsk] = useState(false);
  return (
    <Row style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 12 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{longDate(m.match_date)}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>
          {[mine ? 'Senin maçın' : 'Takım maçı · antrenörün girdi', m.opponent ? `Rakip: ${m.opponent}` : null, m.home == null ? null : m.home ? 'İç saha' : 'Deplasman'].filter(Boolean).join(' · ')}
        </Text>
      </View>
      {mine && (ask ? (
        <Row style={{ gap: 12 }}>
          <Pressable accessibilityRole="button" onPress={onDelete} hitSlop={6}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Sil</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => setAsk(false)} hitSlop={6}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.text3 }}>Vazgeç</Text></Pressable>
        </Row>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="Maçı sil" onPress={() => setAsk(true)} hitSlop={8}>
          <Text style={{ fontFamily: F.b, fontSize: 18, color: C.text4 }}>×</Text>
        </Pressable>
      ))}
    </Row>
  );
}
