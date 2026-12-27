// Antrenör: CMJ ile takım yorgunluk kontrolü. Grup seç, sporcuyu seç, kamerayla ya da elle ölç.
import { ThreePCard } from '@/components/ExosDecision';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { GroupPicker } from '@/components/GroupPicker';
import { Avatar } from '@/components/Avatar';
import { CmjPanel } from '@/components/CmjPanel';
import { ListBack } from '@/components/kit';
import { Card, Chip, H2, Pill, Row, Screen, Sub, useWide } from '@/components/ui';
import { groupLabel } from '@/data/groups';
import { CmjDay, LEVEL_TEXT, teamCmj } from '@/data/fatigue';
import { GROUPS } from '@/data/program';
import { useStore } from '@/data/store';
import { addDays, today } from '@/lib/dates';
import { Profile, supabase } from '@/lib/supabase';
import { C, dec, F } from '@/theme';

export default function CmjCoach() {
  const { a } = useLocalSearchParams<{ a?: string }>();
  const { demo } = useStore();
  const wide = useWide();
  const [people, setPeople] = useState<Profile[]>([]);
  const [group, setGroup] = useState<string>(GROUPS[0]);
  const [sel, setSel] = useState<string | null>(a ?? null);
  const [stat, setStat] = useState<Map<string, CmjDay>>(new Map());
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('*').eq('role', 'sporcu').not('approved_at', 'is', null).order('full_name').then(({ data }) => {
      const ps = (data as Profile[]) ?? [];
      setPeople(ps);
      const s = ps.find((p) => p.id === a);
      if (s?.team_group) setGroup(s.team_group);
    });
  }, [demo, a]);

  const inGroup = people.filter((p) => p.team_group === group);
  useEffect(() => {
    teamCmj(inGroup.map((p) => p.id), addDays(today(), -6)).then(setStat).catch(() => setStat(new Map()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group, people, tick]);

  const groups = GROUPS.filter((g) => people.some((p) => p.team_group === g));
  const chosen = people.find((p) => p.id === sel);

  const detail = chosen ? (
    <>
      <CmjPanel key={chosen.id} athleteId={chosen.id} coach onSaved={() => setTick((x) => x + 1)} />
      <ThreePCard key={`3p-${chosen.id}`} athleteId={chosen.id} context="cmj" />
    </>
  ) : null;
  // Telefonda ölçüm ekranı listenin yerine açılır; geniş ekranda listenin altında kalır
  if (chosen && !wide) return (
    <Screen key="detay" title={chosen.full_name} sub="CMJ yorgunluk kontrolü" back={<ListBack onPress={() => setSel(null)} />} maxWidth={1000}>{detail}</Screen>
  );

  return (
    <Screen key="liste" title="CMJ yorgunluk kontrolü" sub="Sıçrama yüksekliği kişisel ortalamanın %5 altı dikkat, %10 altı yorgun" maxWidth={1000}>
      {demo ? <Card><Sub style={{ fontSize: 14 }}>Örnek modda ölçüm yapılamaz.</Sub></Card> : (
        <>
          <GroupPicker value={group} onChange={(g) => { setGroup(g); setSel(null); }} people={people.map((p) => p.team_group)} />
          <Card style={{ gap: 0, paddingVertical: 4 }}>
            <H2 style={{ paddingVertical: 8 }}>Son 7 gün · {groupLabel(group)}</H2>
            {inGroup.length === 0 && <Sub style={{ paddingBottom: 10 }}>Bu grupta sporcu yok.</Sub>}
            {inGroup.map((p, i) => {
              const d = stat.get(p.id);
              return (
                <Pressable key={p.id} accessibilityRole="button" aria-selected={sel === p.id} onPress={() => setSel(p.id)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, borderTopWidth: i ? 1 : 0, borderColor: C.border3, backgroundColor: sel === p.id ? C.greenLight : undefined, paddingHorizontal: 6 }}>
                  <Avatar path={p.avatar_path} name={p.full_name} size={32} />
                  <Text style={{ flex: 1, fontFamily: F.s, fontSize: 15 }}>{p.full_name}</Text>
                  {d ? (
                    <View style={{ alignItems: 'flex-end', gap: 2 }}>
                      <Text style={{ fontFamily: F.b, fontSize: 14 }}>{dec(d.best, 1)} cm{d.pct != null ? <Text style={{ color: d.pct < 0 ? C.bad : C.greenDark }}> {d.pct >= 0 ? '+' : '−'}%{dec(Math.abs(d.pct) * 100, 0)}</Text> : null}</Text>
                      <Pill text={d.level === 'az' ? 'Ortalama yok' : LEVEL_TEXT[d.level].split(':')[0]} tone={d.level === 'yorgun' ? 'bad' : d.level === 'dikkat' ? 'warn' : d.level === 'iyi' ? 'ok' : 'mute'} />
                    </View>
                  ) : <Sub>ölçüm yok</Sub>}
                </Pressable>
              );
            })}
          </Card>
          {chosen ? (
            <>
              <H2>{chosen.full_name}</H2>
              {detail}
            </>
          ) : <Sub style={{ fontSize: 14 }}>Ölçmek için listeden sporcu seç.</Sub>}
        </>
      )}
    </Screen>
  );
}
