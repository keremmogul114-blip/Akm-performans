// Antrenör: takım ya da tek sporcu için günlük / haftalık / aylık yük ve katılım takibi.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { ExcelCard } from '@/components/ExcelCard';
import { GroupPicker } from '@/components/GroupPicker';
import { PhaseBanner } from '@/components/PhaseBanner';
import { phaseOn, usePhases } from '@/data/season';
import { isTeam } from '@/data/groups';
import { Tracking } from '@/components/Tracking';
import { MatchShareCard } from '@/components/Ltad';
import { useLtad } from '@/data/ltad';
import { Card, Chip, Row, Screen, Sub } from '@/components/ui';
import { GROUPS } from '@/data/program';
import { useStore } from '@/data/store';
import { Profile, supabase } from '@/lib/supabase';

export default function Takip() {
  const { a } = useLocalSearchParams<{ a?: string }>();
  const { demo } = useStore();
  const [people, setPeople] = useState<Profile[]>([]);
  const [group, setGroup] = useState('Tümü');
  const ltad = useLtad(!demo);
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
      {one && people.some((p) => p.id === one) ? <MatchShareCard key={one} id={one} grp={ltad.of(people.find((p) => p.id === one)!).grp} /> : null}
      {people.length > 0 && Platform.OS === 'web' && <ExcelCard people={people.filter((p) => ids.includes(p.id))} label={one ? names[one] : group === 'Tümü' ? 'Tüm sporcular' : group} />}
    </Screen>
  );
}
