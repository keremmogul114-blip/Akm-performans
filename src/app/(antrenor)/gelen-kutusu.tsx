// Antrenör: sporcularla birebir yazışmalar + gruba duyuru
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Bubbles, Compose } from '@/components/Chat';
import { Card, Chip, H2, Row, Screen, Sub, useWide } from '@/components/ui';
import { ANNOUNCE_GROUPS, timeLabel, useMessages } from '@/data/messages';
import { useStore } from '@/data/store';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type P = { id: string; name: string; group: string | null; avatar: string | null };

export default function MesajlarAntrenor() {
  const { demo, profile } = useStore();
  const wide = useWide();
  const me = demo ? undefined : profile?.id;
  const m = useMessages(me, { coach: true });
  const [people, setPeople] = useState<P[]>([]);
  const prm = useLocalSearchParams<{ a?: string }>();
  const [sel, setSel] = useState<string | 'duyuru' | null>(prm.a ?? null);
  const [grp, setGrp] = useState('Herkes');
  const [q, setQ] = useState('');

  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('*').eq('role', 'sporcu').order('full_name')
      .then(({ data }) => setPeople((data ?? []).filter((x) => x.approved_at !== null).map((x) => ({ id: x.id, name: x.full_name || '—', group: x.team_group, avatar: x.avatar_path ?? null }))));
  }, [demo]);

  const list = m.list ?? [];
  const thread = sel && sel !== 'duyuru' ? list.filter((x) => x.athlete_id === sel) : [];
  useEffect(() => { if (thread.length) m.markRead(thread.filter((x) => x.sender_id !== me).map((x) => x.id)); }, [sel, m.list]); // eslint-disable-line react-hooks/exhaustive-deps

  if (demo || !profile) return <Screen title="Mesajlar"><Card><Sub style={{ fontSize: 14 }}>Antrenör hesabınla giriş yap.</Sub></Card></Screen>;

  const rows = people.map((p) => {
    const msgs = list.filter((x) => x.athlete_id === p.id);
    return { p, last: msgs[msgs.length - 1], unread: m.unread.filter((x) => x.athlete_id === p.id).length };
  }).filter((r) => (q ? r.p.name.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')) : true))
    .sort((a, b) => b.unread - a.unread || (b.last?.created_at ?? '').localeCompare(a.last?.created_at ?? '') || a.p.name.localeCompare(b.p.name, 'tr'));
  const announcements = list.filter((x) => !x.athlete_id);
  const cur = people.find((p) => p.id === sel);

  const listView = (
    <Card style={{ gap: 0, paddingVertical: 6, flex: wide ? 1 : undefined, maxWidth: wide ? 360 : undefined }}>
      <Pressable accessibilityRole="button" onPress={() => setSel('duyuru')} style={{ paddingVertical: 12, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.black, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 18 }}>📣</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Duyuru gönder</Text>
          <Sub>Gruba ya da herkese · {announcements.length} duyuru</Sub>
        </View>
      </Pressable>
      <View style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 8 }}>
        <TextInput value={q} onChangeText={setQ} placeholder="Sporcu ara…" placeholderTextColor={C.text4} accessibilityLabel="Sporcu ara"
          style={{ height: 42, borderRadius: 12, borderWidth: 1, borderColor: C.border2, paddingHorizontal: 12, fontFamily: F.r, fontSize: 14, color: C.text }} />
      </View>
      {rows.map(({ p, last, unread }) => (
        <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${p.name} ile mesajlar${unread ? `, ${unread} okunmamış` : ''}`} onPress={() => setSel(p.id)}
          style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderColor: C.border3, backgroundColor: sel === p.id ? C.greenLight : undefined }}>
          <Avatar path={p.avatar} name={p.name} size={40} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }} numberOfLines={1}>{p.name} <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{p.group}</Text></Text>
            <Text style={{ fontFamily: unread ? F.b : F.r, fontSize: 13, color: unread ? C.text : C.text3 }} numberOfLines={1}>{last ? last.body : 'Mesaj yok'}</Text>
          </View>
          {unread ? <View style={{ minWidth: 22, height: 22, borderRadius: 11, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}><Text style={{ fontFamily: F.b, fontSize: 12, color: C.white }}>{unread}</Text></View>
            : last ? <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text4 }}>{timeLabel(last.created_at)}</Text> : null}
        </Pressable>
      ))}
    </Card>
  );

  const detail = sel === 'duyuru' ? (
    <View style={{ flex: wide ? 2 : undefined, gap: 12 }}>
      <Card>
        <H2>Duyuru</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {ANNOUNCE_GROUPS.map((g) => <Chip key={g} text={g} on={grp === g} onPress={() => setGrp(g)} />)}
        </View>
        <Compose placeholder={`${grp === 'Herkes' ? 'Herkese' : `${grp} grubuna`} duyuru yaz…`} cta="Duyur" onSend={(text) => m.send({ team_group: grp, kind: 'duyuru', text })} />
      </Card>
      <Bubbles msgs={announcements.slice(-30)} me={profile.id} />
    </View>
  ) : cur ? (
    <View style={{ flex: wide ? 2 : undefined, gap: 12 }}>
      <Row>
        <Avatar path={cur.avatar} name={cur.name} size={40} />
        <H2 style={{ flex: 1 }}>{cur.name}</H2>
      </Row>
      <Bubbles msgs={thread} me={profile.id} name={() => cur.name.split(' ')[0]} />
      <Compose placeholder={`${cur.name.split(' ')[0]}'a yaz…`} onSend={(text) => m.send({ athlete_id: cur.id, text })} />
    </View>
  ) : wide ? <Card style={{ flex: 2 }}><Sub style={{ fontSize: 14 }}>Soldan bir sporcu ya da “Duyuru gönder” seç.</Sub></Card> : null;

  return (
    <Screen title="Mesajlar" sub={m.unread.length ? `${m.unread.length} okunmamış mesaj` : 'Sporcularınla yazış, gruba duyuru gönder'} maxWidth={1100}>
      {m.err ? <Sub style={{ color: C.bad }}>{m.err}</Sub> : null}
      {!m.list ? <ActivityIndicator color={C.green} /> : wide ? (
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>{listView}{detail}</View>
      ) : sel ? (
        <>
          <Pressable accessibilityRole="button" onPress={() => setSel(null)}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>← Tüm yazışmalar</Text></Pressable>
          {detail}
        </>
      ) : listView}
    </Screen>
  );
}
