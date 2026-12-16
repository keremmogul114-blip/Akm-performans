// Antrenör: grup bazında maç takvimi. MD günleri bu takvimden hesaplanır.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Btn, Card, Chip, Field, H2, Pill, Row, Screen, Sub } from '@/components/ui';
import { GROUPS, Match } from '@/data/program';
import { useStore } from '@/data/store';
import { addDays, daysToMatch, longDate, parseTr, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

export default function Takvim() {
  const { demo } = useStore();
  const [group, setGroup] = useState('U17');
  const [list, setList] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(trDate(addDays(today(), 7)));
  const [opp, setOpp] = useState('');
  const [home, setHome] = useState<boolean | null>(true);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPast, setShowPast] = useState(false);

  const load = useCallback(async () => {
    if (demo) { setLoading(false); return; }
    setLoading(true);
    const { data } = await supabase.from('matches').select('id, team_group, match_date, opponent, home').eq('team_group', group).order('match_date');
    setList((data as Match[]) ?? []); setLoading(false);
  }, [demo, group]);
  useEffect(() => { load(); }, [load]);

  const add = async () => {
    setMsg('');
    const d = parseTr(date);
    if (!d) return setMsg('Tarihi GG.AA.YYYY biçiminde yaz.');
    setBusy(true);
    const { error } = await supabase.from('matches').insert({ team_group: group, match_date: d, opponent: opp.trim() || null, home });
    setBusy(false);
    if (error) return setMsg(error.code === '23505' ? `${group} için ${trDate(d)} tarihinde zaten maç var.` : 'Kaydedilemedi. 0003 dosyasının çalıştırıldığından emin ol.');
    setOpp(''); setDate(trDate(addDays(d, 7))); setMsg(`Maç eklendi · ${trDate(d)}`);
    await load();
  };

  const remove = async (id: number) => {
    const { error } = await supabase.from('matches').delete().eq('id', id);
    if (error) return setMsg('Silinemedi. Tekrar dene.');
    await load();
  };

  if (demo) {
    return (
      <Screen title="Maç takvimi" sub="Örnek modda takvim düzenlenemez">
        <Card><Sub style={{ fontSize: 14, lineHeight: 20 }}>Maç eklemek için kendi antrenör hesabınla giriş yap.</Sub></Card>
      </Screen>
    );
  }

  const t = today();
  const upcoming = list.filter((m) => m.match_date >= t);
  const past = list.filter((m) => m.match_date < t).reverse();
  const toNext = daysToMatch(t, list.map((m) => m.match_date));

  return (
    <Screen title="Maç takvimi" sub="MD-3, MD-1 gibi günler bu takvime göre otomatik hesaplanır" maxWidth={800}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {GROUPS.map((g) => <Chip key={g} text={g} on={group === g} onPress={() => { setGroup(g); setMsg(''); }} />)}
      </View>

      <Card>
        <H2>Maç ekle · {group}</H2>
        <Row style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <View style={{ flexBasis: 140, flexGrow: 1 }}><Field label="Tarih" value={date} onChangeText={setDate} placeholder="GG.AA.YYYY" /></View>
          <View style={{ flexBasis: 200, flexGrow: 2 }}><Field label="Rakip (isteğe bağlı)" value={opp} onChangeText={setOpp} placeholder="Ör. Gölcük Gençlik" /></View>
        </Row>
        <Row style={{ flexWrap: 'wrap' }}>
          <Chip text="İç saha" on={home === true} onPress={() => setHome(true)} />
          <Chip text="Deplasman" on={home === false} onPress={() => setHome(false)} />
          <Chip text="Belirsiz" on={home === null} onPress={() => setHome(null)} />
        </Row>
        {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: msg.startsWith('Maç eklendi') ? C.greenDark : C.bad }}>{msg}</Text> : null}
        <Btn title={busy ? 'Ekleniyor…' : 'Maçı ekle'} onPress={add} disabled={busy} />
      </Card>

      <Card style={{ gap: 0, paddingVertical: 6 }}>
        <Row style={{ justifyContent: 'space-between', paddingVertical: 10 }}>
          <H2>Yaklaşan maçlar</H2>
          {toNext != null && <Pill text={toNext === 0 ? 'Bugün maç' : `Sonraki maça ${toNext} gün`} tone={toNext <= 1 ? 'solid' : 'ok'} />}
        </Row>
        {loading ? <ActivityIndicator color={C.green} /> : upcoming.length === 0 ? <Sub style={{ paddingBottom: 10, fontSize: 14 }}>Yaklaşan maç yok.</Sub> : upcoming.map((m) => <MatchRow key={m.id} m={m} onDelete={() => remove(m.id)} />)}
      </Card>

      {past.length > 0 && (
        <Card style={{ gap: 0, paddingVertical: 6 }}>
          <Pressable accessibilityRole="button" onPress={() => setShowPast(!showPast)} style={{ paddingVertical: 10 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <H2>Geçmiş maçlar ({past.length})</H2>
              <Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>{showPast ? 'Gizle' : 'Göster'}</Text>
            </Row>
          </Pressable>
          {showPast && past.map((m) => <MatchRow key={m.id} m={m} onDelete={() => remove(m.id)} />)}
        </Card>
      )}
    </Screen>
  );
}

function MatchRow({ m, onDelete }: { m: Match; onDelete: () => void }) {
  const [ask, setAsk] = useState(false);
  return (
    <Row style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 12 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{longDate(m.match_date)}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>
          {[m.opponent ? `Rakip: ${m.opponent}` : null, m.home == null ? null : m.home ? 'İç saha' : 'Deplasman'].filter(Boolean).join(' · ') || 'Rakip girilmedi'}
        </Text>
      </View>
      {ask ? (
        <Row style={{ gap: 12 }}>
          <Pressable accessibilityRole="button" onPress={onDelete} hitSlop={6}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Sil</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => setAsk(false)} hitSlop={6}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.text3 }}>Vazgeç</Text></Pressable>
        </Row>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="Maçı sil" onPress={() => setAsk(true)} hitSlop={8}>
          <Text style={{ fontFamily: F.b, fontSize: 18, color: C.text4 }}>×</Text>
        </Pressable>
      )}
    </Row>
  );
}
