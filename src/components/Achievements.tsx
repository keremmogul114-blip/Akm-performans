// Rekorlar + rozetler ekranı (sporcu kendi; antrenör detayda görür)
import { ActivityIndicator, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Card, H2, Row, Sub } from '@/components/ui';
import { useAchievements } from '@/data/badges';
import { trDate } from '@/lib/dates';
import { C, dec, F } from '@/theme';

export function Achievements({ athleteId, compact }: { athleteId: string; compact?: boolean }) {
  const a = useAchievements(athleteId);
  if (!a) return <ActivityIndicator color={C.green} />;
  const got = a.badges.filter((b) => b.got);
  const fresh = a.prs.filter((p) => p.isNew);
  return (
    <>
      {fresh.length > 0 && (
        <Card style={{ backgroundColor: C.black }}>
          <Text style={{ fontFamily: F.b, fontSize: 12, color: C.emerald }}>Yeni rekor{fresh.length > 1 ? 'lar' : ''}</Text>
          {fresh.map((p) => (
            <Text key={p.key} style={{ fontFamily: F.h, fontSize: 18, color: C.white }}>
              {p.name}: {dec(p.best, p.dp)} {p.unit}
              <Text style={{ fontFamily: F.r, fontSize: 13, color: C.onDark }}>  (önceki {dec(p.prev!, p.dp)})</Text>
            </Text>
          ))}
        </Card>
      )}
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>Rozetler · {got.length}/{a.badges.length}</H2>
          <Sub>Seri: {a.streak} gün</Sub>
        </Row>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(compact ? [...got, ...a.badges.filter((b) => !b.got)].slice(0, 6) : a.badges).map((b) => (
            <View key={b.k} accessibilityLabel={`${b.t} ${b.got ? 'kazanıldı' : `${b.now}/${b.goal}`}`}
              style={{ flexBasis: 150, flexGrow: 1, borderRadius: 14, padding: 12, gap: 4, borderWidth: 1, borderColor: b.got ? C.greenLine : C.border2, backgroundColor: b.got ? C.greenLight : C.white }}>
              <Icon name={b.icon} size={22} color={b.got ? C.green : C.text4} />
              <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{b.t}</Text>
              <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{b.d}</Text>
              {!b.got && (
                <View style={{ height: 5, borderRadius: 3, backgroundColor: C.border3, overflow: 'hidden' }}>
                  <View style={{ width: `${(b.now / b.goal) * 100}%`, height: 5, backgroundColor: C.emerald }} />
                </View>
              )}
              <Text style={{ fontFamily: F.b, fontSize: 12, color: b.got ? C.greenDark : C.text3 }}>{b.got ? 'Kazanıldı' : `${b.now} / ${b.goal}`}</Text>
            </View>
          ))}
        </View>
      </Card>
      {!compact && (
        <Card style={{ gap: 0, paddingVertical: 8 }}>
          <H2 style={{ marginVertical: 8 }}>Kişisel rekorlarım</H2>
          {a.prs.length === 0 && <Sub style={{ fontSize: 14, paddingBottom: 8 }}>Test sonuçların girildikçe rekorların burada görünür.</Sub>}
          {a.prs.map((p) => (
            <Row key={p.key} style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>{p.name}{p.isNew ? <Text style={{ color: C.green }}> · yeni</Text> : null}</Text>
                <Sub>{trDate(p.on)} · {p.count} ölçüm</Sub>
              </View>
              <Text style={{ fontFamily: F.h, fontSize: 16, color: C.text }}>{dec(p.best, p.dp)} <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{p.unit}</Text></Text>
            </Row>
          ))}
        </Card>
      )}
    </>
  );
}
