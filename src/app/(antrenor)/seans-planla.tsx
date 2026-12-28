// Antrenör: yapılandırılmış antrenman günlüğü. Sporcu seç → seans planla (hedefler), tamamlananları ve notları gör.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { GroupPicker } from '@/components/GroupPicker';
import { MetricTypeManager } from '@/components/MetricTypeManager';
import { TrainLog } from '@/components/TrainLog';
import { ListBack } from '@/components/kit';
import { Card, Field, Screen, Segmented, Sub, useWide } from '@/components/ui';
import { ALL, inGroup } from '@/data/groups';
import { useMode } from '@/data/mode';
import { useStore } from '@/data/store';
import { useMetricTypes } from '@/data/trainlog';
import { Profile, supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

export default function SeansPlanla() {
  const { a } = useLocalSearchParams<{ a?: string }>();
  const { demo } = useStore();
  const wide = useWide();
  const [mode] = useMode();
  const [people, setPeople] = useState<Profile[]>([]);
  const [group, setGroup] = useState(ALL);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(a ?? null);
  const [tab, setTab] = useState<'seans' | 'tip'>('seans');
  const { types, reload } = useMetricTypes();

  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('*').eq('role', 'sporcu').not('approved_at', 'is', null).order('full_name')
      .then(({ data }) => setPeople((data as Profile[]) ?? []));
  }, [demo]);
  useEffect(() => { if (a) setSel(a); }, [a]);

  if (demo) return <Screen title="Antrenman günlüğü"><Card><Sub style={{ fontSize: 14 }}>Antrenör hesabınla giriş yap.</Sub></Card></Screen>;
  const list = people.filter((p) => (q ? p.full_name.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')) : inGroup(group, p.team_group, mode) || p.id === sel));
  const cur = people.find((p) => p.id === sel);
  const athletes = people.map((p) => ({ id: p.id, name: p.full_name }));

  // Telefonda seçilen sporcunun günlüğü listenin yerine açılır
  if (cur && !wide && tab === 'seans') return (
    <Screen key="detay" title={cur.full_name} sub="Antrenman günlüğü" back={<ListBack onPress={() => setSel(null)} />}>
      <TrainLog key={cur.id} athleteId={cur.id} role="antrenor" athletes={athletes} />
    </Screen>
  );

  return (
    <Screen key="liste" title="Antrenman günlüğü" sub="Seans planla · set hedefleri · gerçekleşen değerler ve sporcu notları" maxWidth={1300}>
      <Segmented items={[{ k: 'seans', l: 'Seanslar' }, { k: 'tip', l: 'Branş tipleri' }]} value={tab} onChange={setTab} />
      {tab === 'tip' ? <MetricTypeManager types={types} onSaved={reload} /> : (
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, alignItems: 'flex-start' }}>
          <Card style={{ width: wide ? 300 : '100%', gap: 8 }}>
            <GroupPicker value={group} onChange={setGroup} people={people.map((p) => p.team_group)} all />
            <Field boxStyle={{ flexGrow: 0, flexShrink: 0, flexBasis: 'auto' }} value={q} onChangeText={setQ} placeholder="Sporcu ara" accessibilityLabel="Sporcu ara" />
            <ScrollView style={wide ? { maxHeight: 560 } : undefined} contentContainerStyle={{ gap: 2 }}>
              {list.map((p) => (
                <Pressable key={p.id} onPress={() => setSel(p.id)} accessibilityRole="button" aria-selected={p.id === sel}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, padding: 8, borderRadius: 10, backgroundColor: p.id === sel ? C.greenLight : 'transparent' }}>
                  <Avatar path={p.avatar_path} name={p.full_name} size={30} />
                  <Text style={{ flex: 1, fontFamily: p.id === sel ? F.b : F.s, fontSize: 14, color: C.text }} numberOfLines={1}>{p.full_name}</Text>
                  <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{p.team_group ?? ''}</Text>
                </Pressable>
              ))}
              {list.length === 0 && <Sub>Sporcu yok.</Sub>}
            </ScrollView>
          </Card>
          <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%', gap: 10 }}>
            {cur ? (
              <>
                <Text style={{ fontFamily: F.h, fontSize: 18, color: C.text }}>{cur.full_name}</Text>
                <TrainLog key={cur.id} athleteId={cur.id} role="antrenor" athletes={athletes} />
              </>
            ) : <Card><Sub style={{ fontSize: 14 }}>Günlüğünü görmek için listeden bir sporcu seç.</Sub></Card>}
          </View>
        </View>
      )}
    </Screen>
  );
}
