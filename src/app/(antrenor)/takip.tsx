// Antrenör: takım ya da tek sporcu için günlük / haftalık / aylık yük ve katılım takibi.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Text } from 'react-native';

import { GroupPicker } from '@/components/GroupPicker';
import { PhaseBanner } from '@/components/PhaseBanner';
import { phaseOn, usePhases } from '@/data/season';
import { isTeam } from '@/data/groups';
import { Tracking } from '@/components/Tracking';
import { Btn, Card, Chip, H2, Row, Screen, Sub } from '@/components/ui';
import { addDays, mondayOf, today, trDate } from '@/lib/dates';
import { GROUPS } from '@/data/program';
import { useStore } from '@/data/store';
import { exportExcel } from '@/lib/excel';
import { Profile, supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

export default function Takip() {
  const { a } = useLocalSearchParams<{ a?: string }>();
  const { demo } = useStore();
  const [people, setPeople] = useState<Profile[]>([]);
  const [group, setGroup] = useState('Tümü');
  const [one, setOne] = useState<string | null>(a ?? null);
  const { list: phases } = usePhases(isTeam(group) ? group : '—'); // yalnız takım gruplarında sezon planı

  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('*').eq('role', 'sporcu').not('approved_at', 'is', null).order('full_name').then(({ data }) => {
      const ps = (data as Profile[]) ?? [];
      setPeople(ps);
      const s = ps.find((p) => p.id === a);
      if (s?.team_group) setGroup(s.team_group);
    });
  }, [demo, a]);

  if (demo) return <Screen title="Takip"><Card><Sub style={{ fontSize: 14 }}>Örnek modda takip yok.</Sub></Card></Screen>;
  const groups = ['Tümü', ...GROUPS.filter((g) => people.some((p) => p.team_group === g))];
  const inGroup = people.filter((p) => group === 'Tümü' || p.team_group === group);
  const ids = one ? [one] : inGroup.map((p) => p.id);
  const names = Object.fromEntries(people.map((p) => [p.id, p.full_name]));

  return (
    <Screen title="Takip" sub="Antrenman yükü ve katılım · günlük, haftalık, aylık" maxWidth={1000}>
      <GroupPicker value={group} onChange={(g) => { setGroup(g); setOne(null); }} people={people.map((p) => p.team_group)} all />
      {isTeam(group) && <PhaseBanner list={phases} />}
      <Row style={{ flexWrap: 'wrap' }}>
        <Chip text="Takım ortalaması" on={!one} onPress={() => setOne(null)} />
        {inGroup.map((p) => <Chip key={p.id} text={p.full_name} on={one === p.id} onPress={() => setOne(p.id)} />)}
      </Row>
      {people.length > 0 && <Tracking key={ids.join(',')} ids={ids} names={names} target={isTeam(group) ? phaseOn(phases)?.load_target ?? null : null} />}
      {people.length > 0 && Platform.OS === 'web' && <ExcelCard people={people.filter((p) => ids.includes(p.id))} label={one ? names[one] : group === 'Tümü' ? 'Tüm sporcular' : group} />}
    </Screen>
  );
}

const RANGES: { label: string; from: () => string }[] = [
  { label: 'Bu hafta', from: () => mondayOf(today()) },
  { label: 'Son 4 hafta', from: () => addDays(today(), -27) },
  { label: 'Bu ay', from: () => today().slice(0, 8) + '01' },
  { label: 'Son 3 ay', from: () => addDays(today(), -89) },
];

function ExcelCard({ people, label }: { people: Profile[]; label: string }) {
  const [r, setR] = useState(1);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const from = RANGES[r].from(), to = today();
  const go = async () => {
    setBusy(true); setMsg(null);
    try { setMsg('İndirildi · ' + (await exportExcel(people, from, to)) + ' satır'); }
    catch (e) { setMsg('Oluşturulamadı: ' + (e as Error).message); }
    setBusy(false);
  };
  return (
    <Card style={{ gap: 10 }}>
      <H2>Excel'e aktar</H2>
      <Sub style={{ fontSize: 14 }}>{label} · {trDate(from)} – {trDate(to)}. Sayfalar: Özet, Yoklama, Günlük durum, Antrenman yükü, Testler, CMJ, GPS, Randevular.</Sub>
      <Row style={{ flexWrap: 'wrap' }}>{RANGES.map((x, i) => <Chip key={x.label} text={x.label} on={r === i} onPress={() => setR(i)} />)}</Row>
      <Btn title={busy ? 'Hazırlanıyor…' : 'Excel dosyasını indir'} onPress={go} disabled={busy} />
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 13, color: msg.startsWith('İndirildi') ? C.greenDark : C.bad }}>{msg}</Text> : null}
    </Card>
  );
}
