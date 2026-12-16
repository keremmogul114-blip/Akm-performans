import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { Card, Chip, Grid, H2, NormBadge, Row, Screen, Sub } from '@/components/ui';
import { LAST_TEST_DAY, TEST_MONTHS, TESTS } from '@/data/mock';
import { C, dec, F } from '@/theme';

function LineChart({ vals, lowBetter, width }: { vals: number[]; lowBetter?: boolean; width: number }) {
  const H = 150, top = 18, bottom = 118, pad = 14;
  const min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
  const step = (width - pad * 2) / (vals.length - 1);
  const pts = vals.map((v, i) => ({
    x: pad + i * step,
    y: lowBetter ? top + ((v - min) / span) * (bottom - top) : bottom - ((v - min) / span) * (bottom - top),
  }));
  const line = 'M' + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L');
  const area = `${line} L${pts[pts.length - 1].x} ${bottom + 6} L${pts[0].x} ${bottom + 6} Z`;
  return (
    <Svg width={width} height={H}>
      {[top, (top + bottom) / 2, bottom].map((y) => <Line key={y} x1={0} x2={width} y1={y} y2={y} stroke={C.border3} />)}
      <Path d={area} fill={C.emerald} opacity={0.12} />
      <Path d={line} fill="none" stroke={C.green} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={4.5} fill={C.white} stroke={C.green} strokeWidth={2.5} />)}
      {pts.map((p, i) => (
        <SvgText key={`t${i}`} x={p.x} y={H - 6} fontSize={11} fontFamily="Inter_400Regular" fill={C.text4} textAnchor="middle">{TEST_MONTHS[i]}</SvgText>
      ))}
    </Svg>
  );
}

export default function Testler() {
  const [k, setK] = useState(0);
  const [w, setW] = useState(0);
  const t = TESTS[k];
  const last = t.vals[t.vals.length - 1];
  const diff = last - t.vals[0];
  const unit = t.unit === '/ 21' ? 'puan' : t.unit;
  const improved = t.lowBetter ? diff < 0 : diff > 0;

  return (
    <Screen title="Testlerim" sub="Son 6 ay · yaş ve cinsiyet normuna göre">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {TESTS.map((x, i) => <Chip key={x.key} text={x.name} on={i === k} onPress={() => setK(i)} />)}
      </View>
      <Grid>
        <Card>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View>
              <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 0.5, color: C.text3 }}>{t.cat}</Text>
              <H2 style={{ fontSize: 18 }}>{t.name}</H2>
            </View>
            <NormBadge norm={t.norm} />
          </Row>
          <Row style={{ alignItems: 'baseline' }}>
            <Text style={{ fontFamily: F.hBlack, fontSize: 40, color: C.text }}>{dec(last, t.dp)}</Text>
            <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text3 }}>{t.unit}</Text>
            <Text style={{ marginLeft: 'auto', fontFamily: F.b, fontSize: 13, color: improved ? C.green : C.warn }}>
              {(diff > 0 ? '+' : '') + dec(diff, t.dp)} {unit} (6 ay)
            </Text>
          </Row>
          <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={`${t.name} gelişim grafiği, son 6 ay`}>
            {w > 0 && <LineChart vals={t.vals} lowBetter={t.lowBetter} width={w} />}
          </View>
          <Sub>{t.hint}</Sub>
        </Card>
        <Card style={{ gap: 0, paddingVertical: 8 }}>
          <H2 style={{ marginVertical: 8 }}>Son test günü · {LAST_TEST_DAY.date}</H2>
          {LAST_TEST_DAY.rows.map((r) => (
            <Row key={r.name} style={{ justifyContent: 'space-between', paddingVertical: 11, borderTopWidth: 1, borderColor: C.border3 }}>
              <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text, flex: 1 }}>{r.name}</Text>
              <Text style={{ fontFamily: F.b, fontSize: 14 }}>{r.val}</Text>
              <NormBadge norm={r.norm} />
            </Row>
          ))}
        </Card>
      </Grid>
    </Screen>
  );
}
