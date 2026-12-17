// Antrenör: yoklama. Grup ve gün seç, her sporcuya tek dokunuş; her dokunuş hemen kaydedilir.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { GroupPicker } from '@/components/GroupPicker';
import { Avatar } from '@/components/Avatar';
import { Btn, Card, Chip, Row, Screen, Sub } from '@/components/ui';
import { Att, ATT } from '@/data/attendance';
import { injuryTitle } from '@/data/injury';
import { GROUPS } from '@/data/program';
import { useStore } from '@/data/store';
import { addDays, longDate, today } from '@/lib/dates';
import { write } from '@/lib/offline';
import { Profile, supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

const SESSIONS = ['Antrenman', 'Maç', 'Kuvvet', 'Bireysel'];

export default function Yoklama() {
  const { demo } = useStore();
  const [people, setPeople] = useState<Profile[]>([]);
  const [group, setGroup] = useState<string>(GROUPS[0]);
  const [day, setDay] = useState(today());
  const [session, setSession] = useState('Antrenman');
  const [marks, setMarks] = useState<Record<string, Att>>({});
  const [inj, setInj] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (demo) return;
    (async () => {
      const [{ data: ps }, { data: is }] = await Promise.all([
        supabase.from('profiles').select('*').eq('role', 'sporcu').not('approved_at', 'is', null).order('full_name'),
        supabase.from('injuries').select('athlete_id, region, side, status').in('status', ['aktif', 'rehab']),
      ]);
      const list = (ps as Profile[]) ?? [];
      setPeople(list);
      const g = GROUPS.find((x) => list.some((p) => p.team_group === x));
      if (g) setGroup(g);
      setInj(Object.fromEntries(((is ?? []) as { athlete_id: string; region: string; side: string | null }[]).map((i) => [i.athlete_id, injuryTitle(i)])));
    })();
  }, [demo]);

  const inGroup = people.filter((p) => p.team_group === group);
  const key = inGroup.map((p) => p.id).join(',');
  const load = useCallback(async () => {
    if (!key) { setMarks({}); setLoading(false); return; }
    setLoading(true);
    const { data } = await supabase.from('attendance').select('athlete_id, status').in('athlete_id', key.split(',')).eq('day', day).eq('session', session);
    setMarks(Object.fromEntries(((data ?? []) as { athlete_id: string; status: Att }[]).map((x) => [x.athlete_id, x.status])));
    setLoading(false);
  }, [key, day, session]);
  useEffect(() => { load(); }, [load]);

  const save = async (rows: { athlete_id: string; status: Att }[]) => {
    setErr('');
    const prev = marks;
    setMarks({ ...marks, ...Object.fromEntries(rows.map((r) => [r.athlete_id, r.status])) });
    const { error, queued } = await write('attendance', 'upsert', rows.map((r) => ({ ...r, day, session, updated_at: new Date().toISOString() })), { onConflict: 'athlete_id,day,session', label: 'Yoklama' });
    if (error) { setMarks(prev); setErr('Kaydedilemedi: ' + error.message); }
    else if (queued) setErr('İnternet yok: yoklama cihazda saklandı, bağlantı gelince gönderilecek.');
  };
  const allIn = () => save(inGroup.filter((p) => !marks[p.id]).map((p) => ({ athlete_id: p.id, status: inj[p.id] ? 'sakat' : 'geldi' })));

  if (demo) return <Screen title="Yoklama"><Card><Sub style={{ fontSize: 14 }}>Örnek modda yoklama alınamaz.</Sub></Card></Screen>;
  const count = (k: Att) => inGroup.filter((p) => marks[p.id] === k).length;
  const left = inGroup.filter((p) => !marks[p.id]).length;

  return (
    <Screen title="Yoklama" sub={`${longDate(day)} · ${session}`} maxWidth={820}>
      <Row style={{ flexWrap: 'wrap' }}>
        {[['Bugün', today()], ['Dün', addDays(today(), -1)]].map(([l, d]) => <Chip key={l} text={l} on={day === d} onPress={() => setDay(d)} />)}
        <Chip text="◀ Önceki gün" on={false} onPress={() => setDay(addDays(day, -1))} />
      </Row>
      <Row style={{ flexWrap: 'wrap' }}>{SESSIONS.map((s) => <Chip key={s} text={s} on={session === s} onPress={() => setSession(s)} />)}</Row>
      <GroupPicker fixed="takim" value={group} onChange={setGroup} people={people.map((p) => p.team_group)} />

      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text2 }}>
            {ATT.map((a) => `${a.l} ${count(a.k)}`).join(' · ')}{left ? ` · işaretsiz ${left}` : ''}
          </Text>
          {left > 0 && <Btn title="Kalanlar geldi" onPress={allIn} style={{ minHeight: 40, paddingHorizontal: 14 }} />}
        </Row>
        {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{err}</Text> : null}
        {loading ? <ActivityIndicator color={C.green} /> : inGroup.length === 0 ? <Sub>Bu grupta sporcu yok.</Sub> : inGroup.map((p) => (
          <View key={p.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 10, gap: 8 }}>
            <Row style={{ alignItems: 'center' }}>
              <Avatar path={p.avatar_path} name={p.full_name} size={34} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.s, fontSize: 15 }}>{p.full_name}</Text>
                {inj[p.id] ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.warn }}>Sakatlık: {inj[p.id]}</Text> : null}
              </View>
            </Row>
            <Row style={{ gap: 6 }}>
              {ATT.map((a) => {
                const on = marks[p.id] === a.k;
                return (
                  <Pressable key={a.k} accessibilityRole="button" accessibilityLabel={`${p.full_name} ${a.l}`} accessibilityState={{ selected: on }}
                    onPress={() => save([{ athlete_id: p.id, status: a.k }])}
                    style={{ flex: 1, minHeight: 40, borderRadius: 10, borderWidth: 1, borderColor: on ? a.c : C.border, backgroundColor: on ? a.c : C.white, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontFamily: F.b, fontSize: 13, color: on ? C.white : C.text2 }}>{a.l}</Text>
                  </Pressable>
                );
              })}
            </Row>
          </View>
        ))}
      </Card>
      <Sub>Her dokunuş hemen kaydedilir. Yoklama, Takip ekranındaki katılıma ve veli görünümüne yansır.</Sub>
    </Screen>
  );
}
