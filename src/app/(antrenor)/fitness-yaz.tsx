// Antrenör: fitness üyesine program kurar (gün → egzersiz, set, tekrar, dinlenme, ağırlık, not).
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { FitPlanEditor } from '@/components/FitPlanEditor';
import { GroupPicker } from '@/components/GroupPicker';
import { Card, Chip, H2, Screen, Sub } from '@/components/ui';
import { useStore } from '@/data/store';
import { supabase } from '@/lib/supabase';

type P = { id: string; name: string; group: string };

export default function FitnessYaz() {
  const { demo } = useStore();
  const { a } = useLocalSearchParams<{ a?: string }>();
  const [group, setGroup] = useState('Sedanter');
  const [people, setPeople] = useState<P[]>([]);
  const [who, setWho] = useState<string | undefined>(a);
  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('*').eq('role', 'sporcu').order('full_name')
      .then(({ data }) => {
        const ps = (data ?? []).filter((x) => x.approved_at !== null).map((x) => ({ id: x.id as string, name: (x.full_name as string) || '—', group: (x.team_group as string) ?? '' }));
        setPeople(ps);
        if (a) { const p = ps.find((x) => x.id === a); if (p) setGroup(p.group); }
      });
  }, [demo, a]);

  if (demo) return <Screen title="Fitness programı"><Card><Sub style={{ fontSize: 14 }}>Program kurmak için antrenör hesabınla giriş yap.</Sub></Card></Screen>;

  const list = people.filter((p) => p.group === group);
  const name = people.find((p) => p.id === who)?.name;
  
  return (
    <Screen title="Fitness programı" sub="Salon üyeleri için gün gün program · haftalık hacim ve kuvvet takibi" maxWidth={1100}>
      <Card>
        <H2>Üye seç</H2>
        <GroupPicker fixed="bireysel" value={group} onChange={setGroup} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {list.length === 0 ? <Sub>Bu grupta kayıtlı kişi yok.</Sub> : list.map((p) => <Chip key={p.id} text={p.name} on={who === p.id} onPress={() => setWho(p.id)} />)}
        </View>
      </Card>

      {who ? <FitPlanEditor key={who} who={who} name={name} /> : null}
    </Screen>
  );
}
