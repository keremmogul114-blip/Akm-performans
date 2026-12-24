// ESD hesaplayıcı: belgedeki bölge protokolleri (kaynak değerleriyle) + elle iş/dinlenme/tekrar → seans süresi ve yoğunluk.
// Formüller: süre = (iş + dinlenme) × tekrar (son dinlenme dahil); yoğunluk = iş / (iş + dinlenme) × 100.
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Btn, Chip, Field, Row, Sub } from '@/components/ui';
import {
  ANAEROBIC_ALACTIC, ESD_CALC_NOTE, ESD_COMPLEXITY, ESD_PROTOS, ESD_STIMULUS, ESD_VOLUME_DEF, ESD_WEEK, esdDensity, esdDuration,
  EsdProto, MODALITIES, RED_ZONE_OPTS,
} from '@/data/exosRules';
import { InfoDot } from '@/components/ExosDecision';
import { AerobicBadge, AtpTimer, isAlactic } from '@/components/ExosRecovery';
import { esdInverse, EsdZone, INVERSE_MSG } from '@/data/exosDecision';
import { ExosStage, greenFor, redFor } from '@/data/exosStages';
import { C, F } from '@/theme';

export type EsdAdd = { exercise: string; muscle: string; reps: string; note: string };

const n = (s: string) => { const v = Number(s.replace(',', '.')); return s.trim() && Number.isFinite(v) && v >= 0 ? v : null; };
/** Ondalık en çok 2 basamak, yuvarlamadan kesilir (ör. 33.333… → 33,33; 66.6667 → 66,66); ayraç virgül */
const dec2 = (t: string) => t.replace(/(\d+)\.(\d+)/g, (_m, a: string, b: string) => `${a},${b.slice(0, 2)}`);
const pct = (v: number) => `%${dec2(String(v))}`;
const dur = (sec: number) => (sec % 60 === 0 ? `${sec / 60} dk` : `${Math.floor(sec / 60)} dk ${sec % 60} sn`);

export function EsdCalc({ onAdd, stage }: { onAdd: (a: EsdAdd) => void; stage?: ExosStage | null }) {
  const [p, setP] = useState<EsdProto | null>(null);
  const [w, setW] = useState(''); const [r, setR] = useState(''); const [k, setK] = useState('');
  const [mod, setMod] = useState(MODALITIES[0].k);
  const [rules, setRules] = useState(false);
  const [zone, setZone] = useState<EsdZone | null>(null);
  const m = MODALITIES.find((x) => x.k === mod)!;
  const wn = n(w), rn = n(r), kn = n(k);
  const d = wn != null && rn != null ? esdDensity(wn, rn) : null;
  const t = wn != null && rn != null && kn != null ? esdDuration(wn, rn, kn) : null;
  const inv = esdInverse(zone, d, t);
  const modNote = `${m.k} · Direnç: ${m.resL} · Tempo: ${m.paceL}`;

  return (
    <View style={{ gap: 10, borderWidth: 1, borderColor: C.border2, borderRadius: 10, padding: 12 }}>
      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>ESD hesaplayıcı</Text>
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Modalite</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>{MODALITIES.map((x) => <Chip key={x.k} text={x.k} on={mod === x.k} onPress={() => setMod(x.k)} />)}</Row>
      <Sub>Direnç: {m.resL} (kaynak: {m.res}) · Tempo: {m.paceL} (kaynak: {m.pace})</Sub>

      {stage ? (
        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>{stage.l} basamağına uygun</Text>
          <Sub>{stage.esd}</Sub>
          <Row style={{ flexWrap: 'wrap', gap: 6 }}>
            {greenFor(stage).map((x) => <Chip key={x.id} text={`Green ${x.work} / ${x.rest} × ${x.reps}`} on={p?.id === x.id} onPress={() => setP(p?.id === x.id ? null : x)} />)}
            {redFor(stage).map((x) => {
              const on = zone === 'Red Zone' && w === String(x.w) && r === String(x.r) && k === String(x.k);
              return <Chip key={`${x.w}-${x.k}`} text={`Red ${x.w} / ${x.r} sn × ${x.k}`} on={on} onPress={() => { setP(null); setW(String(x.w)); setR(String(x.r)); setK(String(x.k)); setZone('Red Zone'); }} />;
            })}
          </Row>
          {stage.redWork.length ? <Sub>Red seçince değerler aşağıdaki hesaplayıcıya yazılır; oradan programa eklenir.</Sub> : null}
        </View>
      ) : null}
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Hazır protokoller</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>{ESD_PROTOS.map((x) => <Chip key={x.id} text={x.id} on={p?.id === x.id} onPress={() => setP(p?.id === x.id ? null : x)} />)}</Row>
      {p ? (
        <View style={{ gap: 4, backgroundColor: C.greenLight, borderRadius: 10, padding: 10 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{p.id} · {p.zone}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text }}>İş {p.work} · Dinlenme {p.rest} · Tekrar {p.reps} · Süre {p.time}</Text>
          {p.srcPct ? <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text }}>Kaynak %: {p.srcPct} · Hesaplanan %: {dec2(p.calcPct ?? '')}</Text> : null}
          {p.protocol ? <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text }}>Protokol: {dec2(p.protocol)}</Text> : null}
          {p.note ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.warn }}>Kaynak notu: {p.note}</Text> : null}
          <Btn title={`${p.id} programa ekle`} kind="ghost" onPress={() => onAdd({
            exercise: `ESD ${p.id} (${p.zone})`, muscle: p.grp,
            reps: [`${p.work} iş / ${p.rest} dinlenme x ${p.reps}`, p.time, p.srcPct ? `Density ${p.srcPct}` : null, p.protocol ? dec2(p.protocol) : null].filter(Boolean).join(' · '),
            note: modNote,
          })} />
        </View>
      ) : null}

      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Elle hesapla (saniye)</Text>
      <Row style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <View style={{ width: 110 }}><Field label="İş (sn)" value={w} onChangeText={(x) => setW(x.replace(/[^0-9.,]/g, ''))} keyboardType="decimal-pad" accessibilityLabel="ESD iş süresi saniye" /></View>
        <View style={{ width: 130 }}><Field label="Dinlenme (sn)" value={r} onChangeText={(x) => setR(x.replace(/[^0-9.,]/g, ''))} keyboardType="decimal-pad" accessibilityLabel="ESD dinlenme süresi saniye" /></View>
        <View style={{ width: 100 }}><Field label="Tekrar" value={k} onChangeText={(x) => setK(x.replace(/[^0-9]/g, ''))} keyboardType="number-pad" accessibilityLabel="ESD tekrar sayısı" /></View>
      </Row>
      <Sub>Red Zone değişken seçenekleri: İş [{RED_ZONE_OPTS.work.join(', ')}] sn · Dinlenme [{RED_ZONE_OPTS.rest.join(', ')}] sn · Tekrar [{RED_ZONE_OPTS.reps.join(', ')}]</Sub>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        {RED_ZONE_OPTS.work.map((x, i) => (
          <Chip key={x} text={`Red ${x}/${RED_ZONE_OPTS.rest[i]} sn`} on={w === x && r === RED_ZONE_OPTS.rest[i]} onPress={() => { setW(x); setR(RED_ZONE_OPTS.rest[i]); }} />
        ))}
        {RED_ZONE_OPTS.reps.map((x) => <Chip key={`r${x}`} text={`${x} tekrar`} on={k === x} onPress={() => setK(x)} />)}
      </Row>
      <Row style={{ flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Şiddet bölgesi</Text>
        {(['Green Zone', 'Yellow Zone', 'Red Zone'] as EsdZone[]).map((z) => <Chip key={z} text={z} on={zone === z} onPress={() => setZone(zone === z ? null : z)} />)}
        <InfoDot k="inverse" />
      </Row>
      <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>
        {t != null ? `Seans süresi: ${dur(t)} (${t} sn)` : 'Seans süresi: —'} · {d != null ? `Yoğunluk: ${pct(d)}` : 'Yoğunluk: —'}
      </Text>
      {inv.length ? <Text accessibilityRole="alert" style={{ fontFamily: F.s, fontSize: 13, color: C.warn, backgroundColor: C.warnBg, borderRadius: 8, padding: 8 }}>{INVERSE_MSG}. {inv.join(' ')}</Text> : null}
      {isAlactic(wn) ? <AtpTimer /> : null}
      <AerobicBadge />
      <Btn title="Hesaplananı programa ekle" kind="ghost" disabled={t == null || d == null} onPress={() => t != null && d != null && onAdd({
        exercise: `ESD (${w} sn iş / ${r} sn dinlenme)${zone ? ` · ${zone}` : ''}`, muscle: 'ESD_Custom',
        reps: `${w} sn iş / ${r} sn dinlenme x ${k} · ${dur(t)} · Density ${pct(d)}`, note: modNote,
      })} />

      <Btn title={rules ? 'ESD kurallarını gizle' : 'ESD kurallarını göster'} kind="ghost" onPress={() => setRules(!rules)} />
      {rules ? (
        <View style={{ gap: 6 }}>
          <Sub style={{ fontSize: 13 }}>Haftalık yoğunluk dalgası:</Sub>
          <Row style={{ flexWrap: 'wrap', gap: 6 }}>
            {ESD_WEEK.map((x) => (
              <View key={x.d} style={{ borderWidth: 1, borderColor: C.border2, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, alignItems: 'center' }}>
                <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{x.d}</Text>
                <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text }}>{x.v}</Text>
              </View>
            ))}
          </Row>
          <Sub style={{ fontSize: 13 }}>Anaerobic Alactic: {ANAEROBIC_ALACTIC}</Sub>
          <Sub style={{ fontSize: 13 }}>Karmaşıklık (Complexity): {ESD_COMPLEXITY}</Sub>
          {ESD_STIMULUS.map((x) => <Sub key={x.l} style={{ fontSize: 13 }}>Uyaran · {x.l}: {x.v}</Sub>)}
          <Sub style={{ fontSize: 13 }}>Hacim (Volume): {ESD_VOLUME_DEF}</Sub>
          <Sub style={{ fontSize: 13 }}>Not: {ESD_CALC_NOTE}</Sub>
        </View>
      ) : null}
    </View>
  );
}
