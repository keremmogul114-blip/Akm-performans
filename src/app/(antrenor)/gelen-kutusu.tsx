// Antrenör: sporcularla birebir yazışmalar + gruba duyuru
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Bubbles, Compose } from '@/components/Chat';
import { Icon } from '@/components/Icon';
import { Card, Chip, H2, Row, Screen, Sub, useWide } from '@/components/ui';
import { ANNOUNCE_GROUPS, Thread, timeLabel, useMessages } from '@/data/messages';
import { useStore } from '@/data/store';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type P = { id: string; name: string; group: string | null; avatar: string | null };
// Veli kanalı: bir veli + çocuğu (sporcu bu yazışmayı görmez)
type V = { key: string; parent: string; athlete: string; pname: string; aname: string };

export default function MesajlarAntrenor() {
  const { demo, profile } = useStore();
  const wide = useWide();
  const me = demo ? undefined : profile?.id;
  const m = useMessages(me, { coach: true });
  const [people, setPeople] = useState<P[]>([]);
  const prm = useLocalSearchParams<{ a?: string; v?: string; taslak?: string }>();
  // v: veli kimliği (a ile birlikte o çocuğun veli yazışmasını açar) · taslak: kutuya hazır gelen metin (gönderilmez)
  const want = prm.v && prm.a ? `v:${prm.v}:${prm.a}` : prm.a ?? null;
  const [sel, setSel] = useState<string | 'duyuru' | null>(want);
  useEffect(() => { if (want) setSel(want); }, [want]);
  const draft = sel === want ? prm.taslak ?? '' : '';
  const [grp, setGrp] = useState('Herkes');
  const [q, setQ] = useState('');
  const [vel, setVel] = useState<V[]>([]);

  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('*').eq('role', 'sporcu').order('full_name')
      .then(({ data }) => setPeople((data ?? []).filter((x) => x.approved_at !== null).map((x) => ({ id: x.id, name: x.full_name || '—', group: x.team_group, avatar: x.avatar_path ?? null }))));
    (async () => {
      const { data: g } = await supabase.from('guardians').select('parent_id, athlete_id');
      const gs = (g ?? []) as { parent_id: string; athlete_id: string }[];
      if (!gs.length) return;
      const ids = [...new Set(gs.flatMap((x) => [x.parent_id, x.athlete_id]))];
      const { data: ps } = await supabase.from('profiles').select('id, full_name').in('id', ids);
      const nm = new Map(((ps ?? []) as { id: string; full_name: string | null }[]).map((x) => [x.id, x.full_name || '—']));
      setVel(gs.map((x) => ({ key: `v:${x.parent_id}:${x.athlete_id}`, parent: x.parent_id, athlete: x.athlete_id, pname: nm.get(x.parent_id) ?? 'Veli', aname: nm.get(x.athlete_id) ?? 'Sporcu' })));
    })();
  }, [demo]);

  const list = m.list ?? [];
  const curV = vel.find((v) => v.key === sel);
  const thread = curV ? list.filter((x) => x.parent_id === curV.parent && x.athlete_id === curV.athlete)
    : sel && sel !== 'duyuru' ? list.filter((x) => x.athlete_id === sel && !x.parent_id) : [];
  useEffect(() => { if (thread.length) m.markRead(thread.filter((x) => x.sender_id !== me).map((x) => x.id)); }, [sel, m.list]); // eslint-disable-line react-hooks/exhaustive-deps

  const th: Thread | undefined = sel === 'duyuru' ? 'duyuru' : curV ? { athlete: curV.athlete, parent: curV.parent } : sel && !sel.startsWith('v:') ? { athlete: sel } : undefined;
  const older = th ? { more: m.hasOlder(th), busy: m.busy, load: () => m.older(th) } : undefined;
  // Son mesajları açılış sayfasına girmeyen yazışma açılınca eskileri kendiliğinden gelir
  useEffect(() => { if (m.list && th && th !== 'duyuru' && !thread.length) m.older(th); }, [sel, !m.list]); // eslint-disable-line react-hooks/exhaustive-deps
  const noMsg = (t: Thread) => (m.hasOlder(t) ? 'Eski yazışmayı aç' : 'Mesaj yok');

  if (demo || !profile) return <Screen title="Mesajlar"><Card><Sub style={{ fontSize: 14 }}>Antrenör hesabınla giriş yap.</Sub></Card></Screen>;

  const rows = people.map((p) => {
    const msgs = list.filter((x) => x.athlete_id === p.id && !x.parent_id);
    return { p, last: msgs[msgs.length - 1], unread: m.unread.filter((x) => x.athlete_id === p.id && !x.parent_id).length };
  }).filter((r) => (q ? r.p.name.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')) : true))
    .sort((a, b) => b.unread - a.unread || (b.last?.created_at ?? '').localeCompare(a.last?.created_at ?? '') || a.p.name.localeCompare(b.p.name, 'tr'));
  const announcements = list.filter((x) => !x.athlete_id);
  const cur = people.find((p) => p.id === sel);

  const listView = (
    <Card style={{ gap: 0, paddingVertical: 6, flex: wide ? 1 : undefined, maxWidth: wide ? 360 : undefined }}>
      <Pressable accessibilityRole="button" onPress={() => setSel('duyuru')} style={{ paddingVertical: 12, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.greenLight, alignItems: 'center', justifyContent: 'center' }}><Icon name="horn" size={20} color={C.greenDark} /></View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Duyuru gönder</Text>
          <Sub>Gruba ya da herkese · {announcements.length}{m.hasOlder('duyuru') ? '+' : ''} duyuru</Sub>
        </View>
      </Pressable>
      <View style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 8 }}>
        <TextInput value={q} onChangeText={setQ} placeholder="Sporcu ara" placeholderTextColor={C.text4} accessibilityLabel="Sporcu ara"
          style={{ height: 42, borderRadius: 10, borderWidth: 1, borderColor: C.border2, paddingHorizontal: 12, fontFamily: F.r, fontSize: 14, color: C.text }} />
      </View>
      {rows.map(({ p, last, unread }) => (
        <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${p.name} ile mesajlar${unread ? `, ${unread} okunmamış` : ''}`} onPress={() => setSel(p.id)}
          style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderColor: C.border3, backgroundColor: sel === p.id ? C.greenLight : undefined }}>
          <Avatar path={p.avatar} name={p.name} size={40} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }} numberOfLines={1}>{p.name} <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{p.group}</Text></Text>
            <Text style={{ fontFamily: unread ? F.b : F.r, fontSize: 13, color: unread ? C.text : C.text3 }} numberOfLines={1}>{last ? last.body : noMsg({ athlete: p.id })}</Text>
          </View>
          {unread ? <View style={{ minWidth: 22, height: 22, borderRadius: 11, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}><Text style={{ fontFamily: F.b, fontSize: 12, color: C.white }}>{unread}</Text></View>
            : last ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text4 }}>{timeLabel(last.created_at)}</Text> : null}
        </Pressable>
      ))}
      {vel.length ? <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3, paddingTop: 14, paddingBottom: 4 }}>Veliler</Text> : null}
      {vel.map((v) => {
        const msgs = list.filter((x) => x.parent_id === v.parent && x.athlete_id === v.athlete);
        const last = msgs[msgs.length - 1];
        const unread = m.unread.filter((x) => x.parent_id === v.parent && x.athlete_id === v.athlete).length;
        return (
          <Pressable key={v.key} accessibilityRole="button" accessibilityLabel={`${v.pname}, ${v.aname} velisi, ile mesajlar${unread ? `, ${unread} okunmamış` : ''}`} onPress={() => setSel(v.key)}
            style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderColor: C.border3, backgroundColor: sel === v.key ? C.greenLight : undefined }}>
            <Avatar path={null} name={v.pname} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }} numberOfLines={1}>{v.pname} <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{v.aname} velisi</Text></Text>
              <Text style={{ fontFamily: unread ? F.b : F.r, fontSize: 13, color: unread ? C.text : C.text3 }} numberOfLines={1}>{last ? last.body : noMsg({ athlete: v.athlete, parent: v.parent })}</Text>
            </View>
            {unread ? <View style={{ minWidth: 22, height: 22, borderRadius: 11, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}><Text style={{ fontFamily: F.b, fontSize: 12, color: C.white }}>{unread}</Text></View>
              : last ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text4 }}>{timeLabel(last.created_at)}</Text> : null}
          </Pressable>
        );
      })}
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
      <Bubbles msgs={announcements} me={profile.id} older={older} />
    </View>
  ) : curV ? (
    <View style={{ flex: wide ? 2 : undefined, gap: 12 }}>
      <Row>
        <Avatar path={null} name={curV.pname} size={40} />
        <View style={{ flex: 1 }}><H2>{curV.pname}</H2><Sub>{curV.aname} velisi · bu yazışmayı sporcu görmez</Sub></View>
      </Row>
      <Bubbles msgs={thread} me={profile.id} name={() => curV.pname.split(' ')[0]} older={older} />
      <Compose key={curV.key} initial={draft} placeholder="Veliye yaz…" onSend={(text) => m.send({ athlete_id: curV.athlete, parent_id: curV.parent, text })} />
    </View>
  ) : cur ? (
    <View style={{ flex: wide ? 2 : undefined, gap: 12 }}>
      <Row>
        <Avatar path={cur.avatar} name={cur.name} size={40} />
        <H2 style={{ flex: 1 }}>{cur.name}</H2>
      </Row>
      <Bubbles msgs={thread} me={profile.id} name={() => cur.name.split(' ')[0]} older={older} />
      <Compose key={cur.id} initial={draft} placeholder={`${cur.name.split(' ')[0]}'a yaz…`} onSend={(text) => m.send({ athlete_id: cur.id, text })} />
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
