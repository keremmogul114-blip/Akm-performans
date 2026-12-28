// Veli ana sayfası: çocuğun bu haftası, yorgunluk (CMJ), sakatlık; raporlar, ödeme ve iletişime hızlı erişim.
import { Href, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Highlights } from '@/components/Highlights';
import { ChildPicker } from '@/components/ChildPicker';
import { CmjStatus } from '@/components/CmjPanel';
import { HealthPanel } from '@/components/HealthPanel';
import { Notice, QuickAction } from '@/components/kit';
import { NoChild } from '@/components/NoChild';
import { Btn, Card, H2, Pill, Row, Screen, Sub } from '@/components/ui';
import { apptTime, localDay, pkgState, useClients } from '@/data/clients';
import { useCmj } from '@/data/fatigue';
import { useChildren } from '@/data/guardian';
import { injuryTitle, RTP, STATUS, useInjuries } from '@/data/injury';
import { useStore } from '@/data/store';
import { addDays, longDate, today, trDate } from '@/lib/dates';
import { Profile, supabase } from '@/lib/supabase';
import { C, F, num2 } from '@/theme';

export default function Cocugum() {
  const { profile } = useStore();
  const { kids, sel, child, setSel } = useChildren(profile?.id);
  if (!kids) return <Screen title="Çocuğum"><ActivityIndicator color={C.green} /></Screen>;
  if (!kids.length || !child) {
    return (
      <Screen title="Çocuğum">
        <NoChild />
      </Screen>
    );
  }
  return (
    <Screen title={child.full_name} sub={[child.team_name, child.position, child.team_group, child.athlete_no ? `No ${child.athlete_no}` : null].filter(Boolean).join(' · ')}>
      <ChildPicker kids={kids} sel={sel} onSel={setSel} />
      <ChildView key={child.id} c={child} />
    </Screen>
  );
}

type W = { day: string; sleep: number; energy: number; soreness: number; stress: number; mood: number; sleep_hours: number | null };

function ChildView({ c }: { c: Profile }) {
  const [w, setW] = useState<W[] | null>(null);
  const { days } = useCmj(c.id);
  const { list: inj } = useInjuries(c.id);
  useEffect(() => {
    supabase.from('wellness').select('day, sleep, energy, soreness, stress, mood, sleep_hours').eq('athlete_id', c.id).gte('day', addDays(today(), -6)).order('day')
      .then(({ data }) => setW((data as W[]) ?? []));
  }, [c.id]);
  const score = (x: W) => x.sleep + x.energy + x.soreness + x.stress + x.mood;
  const avg = w && w.length ? w.reduce((s, x) => s + score(x), 0) / w.length : null;
  const hrs = w?.filter((x) => x.sleep_hours != null) ?? [];
  const sleepAvg = hrs.length ? hrs.reduce((s, x) => s + Number(x.sleep_hours), 0) / hrs.length : null;
  const active = (inj ?? []).filter((i) => i.status !== 'iyilesti');
  const last = days.at(-1);

  return (
    <>
      <Next id={c.id} />
      <Highlights athleteId={c.id} />
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar path={c.avatar_path} name={c.full_name} size={64} />
        <View style={{ flex: 1, gap: 6 }}>
          <H2>Son 7 gün</H2>
          <Row style={{ flexWrap: 'wrap', gap: 16 }}>
            <Stat l="Hazır olma" v={avg != null ? `${num2(avg)} / 25` : '—'} warn={avg != null && avg < 15} />
            <Stat l="Uyku" v={sleepAvg != null ? `${num2(sleepAvg)} sa` : '—'} warn={sleepAvg != null && sleepAvg < 8} />
            <Stat l="Durum girişi" v={w ? `${w.length} / 7 gün` : '—'} warn={!!w && w.length < 4} />
          </Row>
        </View>
      </Card>
      {sleepAvg != null && sleepAvg < 8 && c.birth_year != null && new Date().getFullYear() - c.birth_year < 18 && (
        <Card style={{ backgroundColor: '#FFF6E5' }}><Sub style={{ fontSize: 14, color: C.text }}>Ergenlik döneminde 8-10 saat uyku önerilir; uyku süresi toparlanmayı ve gelişimi doğrudan etkiler.</Sub></Card>
      )}
      {active.length > 0 && (
        <Card style={{ gap: 8 }}>
          <H2>Sakatlık takibi</H2>
          {active.map((i) => (
            <View key={i.id} style={{ gap: 4 }}>
              <Row style={{ justifyContent: 'space-between' }}><Text style={{ fontFamily: F.b, fontSize: 15 }}>{injuryTitle(i)}</Text><Pill text={STATUS[i.status].l} tone={STATUS[i.status].tone} /></Row>
              <Sub>Sahaya dönüş: {i.rtp_stage}/6 · {RTP[i.rtp_stage]}{i.expected_return ? ` · tahmini ${trDate(i.expected_return)}` : ''}</Sub>
              {i.coach_note ? <Sub>Antrenör notu: {i.coach_note}</Sub> : null}
            </View>
          ))}
        </Card>
      )}
      {last && (
        <Card style={{ gap: 8 }}>
          <H2>Yorgunluk (sıçrama testi) · {trDate(last.day)}</H2>
          <CmjStatus d={last} />
        </Card>
      )}
      {c.team_group === 'Sedanter' && <HealthPanel athleteId={c.id} mode="parent" />}
      <Card>
        <H2>Hızlı erişim</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <QuickAction icon="chart" label="Gelişim raporları" href="/veli-rapor" />
          <QuickAction icon="wallet" label="Paket ve ödemeler" href="/odemeler" />
          <QuickAction icon="chat" label="Antrenöre yaz" href="/veli-mesaj" />
        </View>
      </Card>
    </>
  );
}

// En çok sorulan iki şey en üstte: sıradaki randevu ve kalan seans
function Next({ id }: { id: string }) {
  const { data, err, reload } = useClients(id);
  if (!data) return <Card><ActivityIndicator color={C.green} /></Card>;
  // Okunamadıysa “randevu yok” denmez: yanlış bilgi olurdu
  if (err) return <Notice tone="warn" title="Randevu ve paket bilgisi yüklenemedi" action={<Btn title="Tekrar dene" kind="ghost" onPress={reload} />}>İnternet bağlantınızı kontrol edin.</Notice>;
  const now = new Date().toISOString();
  const a = data.appts.filter((x) => x.starts_at >= now && x.status === 'planli').sort((x, y) => x.starts_at.localeCompare(y.starts_at))[0];
  const s = data.pkgs.map((p) => pkgState(p, data.appts, data.pays)).find((x) => !x.done);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      <Tile l="Sıradaki randevu" v={a ? longDate(localDay(a.starts_at)) : 'Randevu yok'} s={a ? `Saat ${apptTime(a.starts_at)}` : 'Boş saat seçmek için dokunun'} href="/odemeler" />
      <Tile l="Kalan seans" v={!s ? 'Aktif paket yok' : s.left != null ? `${s.left} seans` : 'Seans sınırı yok'} s={s?.warn ? 'Paket bitmek üzere' : 'Paket ve ödemeler'} warn={!!s?.warn} href="/odemeler" />
    </View>
  );
}
const Tile = ({ l, v, s, href, warn }: { l: string; v: string; s: string; href: string; warn?: boolean }) => (
  <Pressable accessibilityRole="link" accessibilityLabel={`${l}: ${v}. ${s}`} onPress={() => router.push(href as Href)}
    style={({ pressed }) => ({ flexGrow: 1, flexBasis: '45%', minHeight: 92, padding: 14, gap: 4, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: warn ? C.warn : C.border2, opacity: pressed ? 0.8 : 1 })}>
    <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>{l}</Text>
    <Text style={{ fontFamily: F.h, fontSize: 18, lineHeight: 23, color: C.text }}>{v}</Text>
    <Text style={{ fontFamily: F.r, fontSize: 13, color: warn ? C.warn : C.text3 }}>{s}</Text>
  </Pressable>
);

const Stat = ({ l, v, warn }: { l: string; v: string; warn?: boolean }) => (
  <View>
    <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{l}</Text>
    <Text style={{ fontFamily: F.h, fontSize: 17, color: warn ? C.warn : C.text }}>{v}</Text>
  </View>
);
