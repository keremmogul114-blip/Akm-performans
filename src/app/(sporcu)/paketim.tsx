// Sporcu / üye: paketi, kalan seans, randevular, ödeme durumu (salt okunur)
import { ActivityIndicator, Text, View } from 'react-native';

import { Card, H2, Pill, Row, Screen, Sub } from '@/components/ui';
import { APPT_STATUS, apptTime, localDay, pkgState, tl, useClients } from '@/data/clients';
import { useStore } from '@/data/store';
import { longDate, trDate } from '@/lib/dates';
import { C, F } from '@/theme';

export default function Paketim() {
  const { demo, profile } = useStore();
  const { data, err } = useClients(demo ? undefined : profile?.id ?? '__');
  if (demo || !profile) return <Screen title="Paketim"><Card><Sub style={{ fontSize: 14 }}>Giriş yapınca paketini ve randevularını görürsün.</Sub></Card></Screen>;
  if (!data) return <Screen title="Paketim"><ActivityIndicator color={C.green} /></Screen>;
  const now = new Date().toISOString();
  const upcoming = data.appts.filter((a) => a.starts_at >= now && a.status === 'planli').sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const pk = data.pkgs.map((p) => ({ p, s: pkgState(p, data.appts, data.pays) }));
  const act = pk.find((x) => !x.s.done);
  return (
    <Screen title="Paketim" sub="Seanslar, randevular ve ödemeler">
      {err ? <Sub style={{ color: C.bad }}>{err}</Sub> : null}
      {!act ? (
        <Card><H2>Aktif paketin yok</H2><Sub style={{ fontSize: 14 }}>Bireysel antrenman paketi almak için antrenörünle konuş.</Sub></Card>
      ) : (
        <Card style={{ backgroundColor: C.black }}>
          <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 0.8, color: C.emerald }}>AKTİF PAKET</Text>
          <Text style={{ fontFamily: F.h, fontSize: 20, color: C.white }}>{act.p.name}</Text>
          {act.s.left != null && <Text style={{ fontFamily: F.hBlack, fontSize: 40, color: C.emerald }}>{act.s.left}<Text style={{ fontFamily: F.s, fontSize: 15, color: C.onDark }}> seans kaldı</Text></Text>}
          {act.p.sessions_total != null && (
            <View style={{ flexDirection: 'row', gap: 3 }}>
              {Array.from({ length: act.p.sessions_total }, (_, k) => <View key={k} style={{ flex: 1, height: 8, borderRadius: 3, backgroundColor: k < act.s.used ? C.emerald : 'rgba(255,255,255,0.15)' }} />)}
            </View>
          )}
          <Text style={{ fontFamily: F.r, fontSize: 13, color: C.onDark }}>
            {[act.p.ends_on ? `Bitiş ${trDate(act.p.ends_on)}` : null, act.s.debt > 0 ? `Kalan ödeme ${tl(act.s.debt)}` : 'Ödendi ✓'].filter(Boolean).join(' · ')}
          </Text>
        </Card>
      )}
      <Card style={{ gap: 0, paddingVertical: 6 }}>
        <H2 style={{ marginVertical: 8 }}>Yaklaşan randevular</H2>
        {upcoming.length === 0 && <Sub style={{ fontSize: 14, paddingBottom: 8 }}>Planlı randevu yok.</Sub>}
        {upcoming.map((a) => (
          <Row key={a.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 10 }}>
            <Text style={{ fontFamily: F.b, fontSize: 15, flex: 1 }}>{longDate(localDay(a.starts_at))}</Text>
            <Text style={{ fontFamily: F.h, fontSize: 15 }}>{apptTime(a.starts_at)}</Text>
          </Row>
        ))}
      </Card>
      {data.appts.some((a) => a.starts_at < now) && (
        <Card style={{ gap: 0, paddingVertical: 6 }}>
          <H2 style={{ marginVertical: 8 }}>Geçmiş seanslar</H2>
          {data.appts.filter((a) => a.starts_at < now).slice(0, 15).map((a) => (
            <Row key={a.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 8 }}>
              <Text style={{ fontFamily: F.s, fontSize: 14, flex: 1 }}>{trDate(localDay(a.starts_at))} {apptTime(a.starts_at)}</Text>
              <Pill text={APPT_STATUS[a.status].l} tone={APPT_STATUS[a.status].tone} />
            </Row>
          ))}
        </Card>
      )}
    </Screen>
  );
}
