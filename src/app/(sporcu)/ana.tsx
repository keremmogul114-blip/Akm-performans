import { Image } from 'expo-image';
import { Href, router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Icon, IconName } from '@/components/Icon';
import { Btn, Card, H2, Pill, Row, Sub, useWide } from '@/components/ui';
import { GPS_SESSIONS, PROGRAM } from '@/data/mock';
import { useAthleteDays } from '@/data/program';
import { todayKey, useStore } from '@/data/store';
import { daysToMatch, today } from '@/lib/dates';
import { C, F, fmt } from '@/theme';

function Stat({ v, l }: { v: string; l: string }) {
  return (
    <View style={{ flex: 1, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', padding: 12, gap: 2 }}>
      <Text style={{ fontFamily: F.h, fontSize: 20, color: C.emerald }}>{v}</Text>
      <Text style={{ fontFamily: F.m, fontSize: 12, color: C.onDark }}>{l}</Text>
    </View>
  );
}

function Quick({ icon, title, sub, href, accent }: { icon: IconName; title: string; sub: string; href: string; accent?: boolean }) {
  const wide = useWide();
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push(href as Href)}
      style={({ pressed }) => ({
        flexGrow: 1, flexBasis: wide ? 0 : '100%', flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 16, opacity: pressed ? 0.85 : 1,
        backgroundColor: accent ? C.greenLight : C.white, borderWidth: 1, borderColor: accent ? C.greenLine : C.border2,
      })}>
      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: accent ? C.green : C.black, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={19} color={accent ? C.white : C.emerald} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{title}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{sub}</Text>
      </View>
    </Pressable>
  );
}

export default function Ana() {
  const wide = useWide();
  const insets = useSafeAreaInsets();
  const { wellness, done, profile, demo } = useStore();
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Günaydın,' : hour < 18 ? 'İyi günler,' : 'İyi akşamlar,';
  const filled = wellness.some((w) => w.date === todayKey());
  const last = GPS_SESSIONS[0];
  const doneCount = PROGRAM.items.filter((e) => done[e.id]).length;
  const w = useAthleteDays(demo ? undefined : profile?.id, profile?.team_group, today(), 1, profile?.squad);
  const t = today();
  const md = w.mdOf(t);
  const toMatch = daysToMatch(t, w.matchDays);
  const prog = w.dayPrograms(t)[0];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ backgroundColor: C.black, borderBottomLeftRadius: wide ? 0 : 28, borderBottomRightRadius: wide ? 0 : 28, paddingTop: (wide ? 28 : 16) + insets.top, paddingBottom: 22, paddingHorizontal: wide ? 32 : 20 }}>
        <View style={{ maxWidth: 720, width: '100%', gap: 16 }}>
          {!wide && (
            <Row style={{ justifyContent: 'space-between' }}>
              <Image source={require('@/assets/brand/akm_white.png')} style={{ width: 110, height: 40 }} contentFit="contain" accessibilityLabel="AKM" />
              <Pressable accessibilityRole="link" accessibilityLabel="Hesabım" onPress={() => router.push('/hesabim')}>
                <Avatar path={profile?.avatar_path} name={profile?.full_name} size={44} dark />
              </Pressable>
            </Row>
          )}
          <View>
            <Text style={{ fontFamily: F.m, fontSize: 14, color: C.onDark }}>{hello}</Text>
            <Text style={{ fontFamily: F.h, fontSize: 28, color: C.white }}>{profile?.full_name}</Text>
            <Text style={{ fontFamily: F.r, fontSize: 13, color: C.onDark, marginTop: 2 }}>Sporcu No: {profile?.athlete_no ?? '—'} · Futbol · {[profile?.team_group, profile?.position].filter(Boolean).join(' · ')}</Text>
          </View>
          {demo ? (
            <Row>
              <Stat v="%92" l="Katılım" />
              <Stat v="3/4" l="Bu hafta" />
              <Stat v="MD-3" l="Maça 3 gün" />
            </Row>
          ) : (
            <Row>
              <Stat v={md ?? '—'} l={toMatch === 0 ? 'Maç günü' : toMatch != null ? `Maça ${toMatch} gün` : 'Maç girilmedi'} />
              <Stat v={prog ? `${prog.items.filter((e) => w.done.has(`${prog.id}:${t}:${e.id}`)).length}/${prog.items.length}` : '—'} l="Bugünkü hareket" />
              <Stat v={filled ? '✓' : '—'} l="Bugün durum" />
            </Row>
          )}
        </View>
      </View>

      <View style={{ maxWidth: 784, width: '100%', paddingHorizontal: wide ? 32 : 20, paddingTop: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <Quick icon="pulse" title="Günlük durum" sub={filled ? 'Bugün gönderildi ✓' : '30 sn · henüz girilmedi'} href="/durum" accent={!filled} />
          <Quick icon="ball" title="Kulüp antrenmanı" sub="Antrenman / maç kaydı" href="/kulup" />
          <Quick icon="gps" title="GPS verilerim" sub={demo ? `Son: ${last.day} · ${fmt(last.dist)} m` : 'Onaylı seans verilerin'} href="/gps" />
        </View>

        {demo ? (
          <>
            <Card>
              <Row style={{ justifyContent: 'space-between' }}>
                <H2 style={{ fontSize: 17 }}>Bugünkü antrenman</H2>
                <Pill text={PROGRAM.place} />
              </Row>
              {PROGRAM.items.slice(0, 3).map((e) => (
                <Row key={e.id} style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
                  <Text style={{ fontFamily: F.m, fontSize: 14, color: C.text, flex: 1 }}>{e.name}</Text>
                  <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text3 }}>{e.dose}</Text>
                </Row>
              ))}
              <Sub>{doneCount} / {PROGRAM.items.length} hareket tamamlandı</Sub>
              <Btn title="Antrenmana başla" onPress={() => router.push('/program')} />
            </Card>
            <Card>
              <H2 style={{ fontSize: 17 }}>Antrenörden not</H2>
              <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 21, color: C.text2 }}>Sprint çıkışların gelişiyor. Bu hafta hamstring esnetmelerini ihmal etme.</Text>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <Row style={{ justifyContent: 'space-between' }}>
                <H2 style={{ fontSize: 17, flex: 1 }}>{prog ? prog.title : 'Bugünkü antrenman'}</H2>
                {prog?.place ? <Pill text={prog.place} /> : md ? <Pill text={md} tone="mute" /> : null}
              </Row>
              {w.loading ? <Sub>Yükleniyor…</Sub> : !prog ? (
                <Sub style={{ fontSize: 14 }}>{toMatch === 0 ? 'Bugün maç günü. Başarılar!' : 'Bugün için antrenörünün yazdığı program yok.'}</Sub>
              ) : (
                <>
                  {prog.items.slice(0, 4).map((e) => (
                    <Row key={e.id} style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
                      <Text style={{ fontFamily: F.m, fontSize: 14, color: C.text, flex: 1 }}>{w.done.has(`${prog.id}:${t}:${e.id}`) ? '✓ ' : ''}{e.name}</Text>
                      {e.dose ? <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text3 }}>{e.dose}</Text> : null}
                    </Row>
                  ))}
                  {prog.items.length > 4 && <Sub>+{prog.items.length - 4} hareket daha</Sub>}
                  {w.complete.has(`${prog.id}:${t}`) ? <Pill text="Tamamlandı" /> : null}
                </>
              )}
              <Btn title={prog && !w.complete.has(`${prog.id}:${t}`) ? 'Antrenmana başla' : 'Programı aç'} kind={prog ? 'primary' : 'ghost'} onPress={() => router.push('/program')} />
            </Card>
            {prog?.note ? (
              <Card>
                <H2 style={{ fontSize: 17 }}>Antrenörden not</H2>
                <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 21, color: C.text2 }}>{prog.note}</Text>
              </Card>
            ) : null}
          </>
        )}
      </View>
    </ScrollView>
  );
}
