import { Image } from 'expo-image';
import { Href, router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, IconName } from '@/components/Icon';
import { Btn, Card, H2, Pill, Row, Sub, useWide } from '@/components/ui';
import { GPS_SESSIONS, PROGRAM } from '@/data/mock';
import { todayKey, useStore } from '@/data/store';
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

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ backgroundColor: C.black, borderBottomLeftRadius: wide ? 0 : 28, borderBottomRightRadius: wide ? 0 : 28, paddingTop: (wide ? 28 : 16) + insets.top, paddingBottom: 22, paddingHorizontal: wide ? 32 : 20 }}>
        <View style={{ maxWidth: 720, width: '100%', gap: 16 }}>
          {!wide && (
            <Row style={{ justifyContent: 'space-between' }}>
              <Image source={require('@/assets/brand/akm_white.png')} style={{ width: 110, height: 40 }} contentFit="contain" accessibilityLabel="AKM" />
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="bell" size={20} color={C.white} />
              </View>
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
              <Stat v={String(wellness.length)} l="Durum girişi" />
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

        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2 style={{ fontSize: 17 }}>Bugünkü antrenman</H2>
            <Pill text={demo ? PROGRAM.place : 'Örnek program'} />
          </Row>
          {PROGRAM.items.slice(0, 3).map((e) => (
            <Row key={e.id} style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
              <Text style={{ fontFamily: F.m, fontSize: 14, color: C.text, flex: 1 }}>{e.name}</Text>
              <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text3 }}>{e.dose.replace(' · ', ' · ')}</Text>
            </Row>
          ))}
          <Sub>{doneCount} / {PROGRAM.items.length} hareket tamamlandı</Sub>
          <Btn title="Antrenmana başla" onPress={() => router.push('/program')} />
        </Card>

        <Card>
          <H2 style={{ fontSize: 17 }}>Antrenörden not</H2>
          <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 21, color: C.text2 }}>
            {demo ? 'Sprint çıkışların gelişiyor. Bu hafta hamstring esnetmelerini ihmal etme.' : 'Antrenörün henüz not bırakmadı.'}
          </Text>
        </Card>
      </View>
    </ScrollView>
  );
}
