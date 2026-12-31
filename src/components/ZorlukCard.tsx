// "Antrenman ne kadar zordu?" kartı: seans bittikten 30 dakika sonra açılır, öncesinde saatini söyler.
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Btn, Card, Chip, Choice, Field, H2, Row, Sub } from '@/components/ui';
import { BEKLE, saat, Seans, useZorluk, vakti } from '@/data/zorluk';
import { today } from '@/lib/dates';
import { C, F } from '@/theme';

export function ZorlukCard({ z, only }: { z: ReturnType<typeof useZorluk>; only?: (s: Seans) => boolean }) {
  const wait = (z.list ?? []).filter((s) => s.rpe == null && (!only || only(s)));
  return <>{wait.map((s) => <Soru key={`${s.k}${s.id}${s.day}`} s={s} due={vakti(s, z.now)} answer={z.answer} />)}</>;
}

function Soru({ s, due, answer }: { s: Seans; due: boolean; answer: ReturnType<typeof useZorluk>['answer'] }) {
  const [early, setEarly] = useState(false);
  const [rpe, setRpe] = useState(0);
  const [min, setMin] = useState(s.min ? String(s.min) : '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (!due && !early) return (
    <Card style={{ gap: 6 }}>
      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{s.title} bitti</Text>
      <Sub style={{ fontSize: 14 }}>Zorluğunu saat {saat(s.end, BEKLE)} olunca burada soracağız. Yarım saat dinlenince verdiğin cevap daha doğru olur.</Sub>
      <Btn title="Bekleyemem, şimdi yaz" kind="ghost" onPress={() => setEarly(true)} style={{ minHeight: 44 }} />
    </Card>
  );
  const dk = Number(min), ok = rpe > 0 && dk >= 1 && dk <= 600;
  return (
    <Card style={{ borderWidth: 1, borderColor: C.greenLine }}>
      <H2>{s.day === today() ? 'Antrenman ne kadar zordu?' : 'Dünkü antrenman ne kadar zordu?'}</H2>
      <Sub style={{ fontSize: 14 }}>{s.title} · 1 çok kolay, 10 en zor</Sub>
      <View style={{ gap: 6 }}>
        {[0, 5].map((o) => (
          <View key={o} style={{ flexDirection: 'row', gap: 6 }}>
            {[1, 2, 3, 4, 5].map((n) => <Choice key={n} label={String(n + o)} a11y={`Zorluk: ${n + o}`} on={rpe === n + o} onPress={() => setRpe(n + o)} style={{ flex: 1, paddingHorizontal: 2 }} />)}
          </View>
        ))}
      </View>
      <Field label="Kaç dakika sürdü?" value={min} onChangeText={(t) => setMin(t.replace(/\D/g, '').slice(0, 3))} keyboardType="number-pad" placeholder="ör. 60" />
      <Row style={{ flexWrap: 'wrap' }}>{[45, 60, 75, 90].map((n) => <Chip key={n} text={`${n} dk`} on={dk === n} onPress={() => setMin(String(n))} />)}</Row>
      {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{err}</Text> : null}
      <View><Btn title={busy ? 'Kaydediliyor…' : ok ? 'Zorluğu kaydet' : 'Zorluğu ve süreyi seç'} disabled={!ok || busy}
        onPress={async () => { setBusy(true); setErr(''); const done = await answer(s, rpe, dk); setBusy(false); if (!done) setErr('Kaydedilemedi. İnterneti kontrol edip tekrar dene.'); }} /></View>
    </Card>
  );
}
