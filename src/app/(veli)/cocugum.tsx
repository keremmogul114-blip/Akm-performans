// Veli ana sayfası: çocuğun bu haftası, yorgunluk (CMJ), sakatlık, yük ve katılım takibi, test raporu.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { ChildPicker } from '@/components/ChildPicker';
import { CmjStatus } from '@/components/CmjPanel';
import { HealthPanel } from '@/components/HealthPanel';
import { TrainLog } from '@/components/TrainLog';
import { Tracking } from '@/components/Tracking';
import { Btn, Card, H2, Pill, Row, Screen, Sub } from '@/components/ui';
import { useCmj } from '@/data/fatigue';
import { useChildren } from '@/data/guardian';
import { injuryTitle, RTP, STATUS, useInjuries } from '@/data/injury';
import { useStore } from '@/data/store';
import { addDays, today, trDate } from '@/lib/dates';
import { Profile, supabase } from '@/lib/supabase';
import { C, dec, F } from '@/theme';

export default function Cocugum() {
  const { profile } = useStore();
  const { kids, sel, child, setSel } = useChildren(profile?.id);
  if (!kids) return <Screen title="Çocuğum"><ActivityIndicator color={C.green} /></Screen>;
  if (!kids.length || !child) {
    return (
      <Screen title="Çocuğum">
        <Card><H2>Henüz bağlı sporcu yok</H2><Sub style={{ fontSize: 14 }}>Çocuğunuzdan ya da antrenörden davet kodu alıp Hesap sayfasından girin.</Sub>
          <Btn title="Kod gir" onPress={() => router.push('/veli-hesap')} /></Card>
      </Screen>
    );
  }
  return (
    <Screen title={child.full_name} sub={['Futbol', child.position, child.team_group, child.athlete_no ? `No ${child.athlete_no}` : null].filter(Boolean).join(' · ')}>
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
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar path={c.avatar_path} name={c.full_name} size={64} />
        <View style={{ flex: 1, gap: 6 }}>
          <H2>Son 7 gün</H2>
          <Row style={{ flexWrap: 'wrap', gap: 16 }}>
            <Stat l="Hazır olma" v={avg != null ? `${dec(avg, 1)} / 25` : '—'} warn={avg != null && avg < 15} />
            <Stat l="Uyku" v={sleepAvg != null ? `${dec(sleepAvg, 1)} sa` : '—'} warn={sleepAvg != null && sleepAvg < 8} />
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
      <Btn title="Aylık gelişim raporu" onPress={() => router.push(`/aylik/${c.id}`)} />
      <Btn title="Test ve ölçüm raporu" kind="ghost" onPress={() => router.push(`/rapor/${c.id}`)} />
      <Tracking ids={[c.id]} />
      {(c.team_group === 'Sedanter' || c.team_group === 'Atlet') && <HealthPanel athleteId={c.id} mode="parent" />}
      <H2>Antrenman günlüğü</H2>
      <TrainLog athleteId={c.id} role="veli" limit={3} />
    </>
  );
}

const Stat = ({ l, v, warn }: { l: string; v: string; warn?: boolean }) => (
  <View>
    <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{l}</Text>
    <Text style={{ fontFamily: F.h, fontSize: 17, color: warn ? C.warn : C.text }}>{v}</Text>
  </View>
);
