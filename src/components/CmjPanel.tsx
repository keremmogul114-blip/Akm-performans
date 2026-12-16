// CMJ yorgunluk paneli: ölçüm (kamera / elle), bugünkü denemeler, kişisel ortalamaya göre durum ve son günlerin grafiği.
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { CmjCamera, CmjResult } from '@/components/CmjCamera';
import { Btn, Card, Field, H2, Pill, Row, Sub } from '@/components/ui';
import { CmjDay, LEVEL_TEXT, useCmj } from '@/data/fatigue';
import { trDate } from '@/lib/dates';
import { C, dec, F } from '@/theme';

const tone = (d: CmjDay) => (d.level === 'yorgun' ? 'bad' : d.level === 'dikkat' ? 'warn' : d.level === 'iyi' ? 'ok' : 'mute') as 'bad' | 'warn' | 'ok' | 'mute';
const pctText = (p: number | null) => (p == null ? '' : `${p >= 0 ? '+' : '−'}%${dec(Math.abs(p) * 100, 1)}`);

export function CmjStatus({ d }: { d: CmjDay }) {
  return (
    <Row style={{ flexWrap: 'wrap', alignItems: 'center' }}>
      <Text style={{ fontFamily: F.hBlack, fontSize: 30, color: C.text }}>{dec(d.best, 1)}<Text style={{ fontFamily: F.s, fontSize: 14, color: C.text3 }}> cm</Text></Text>
      <View style={{ gap: 4, flex: 1, minWidth: 160 }}>
        <Pill text={LEVEL_TEXT[d.level]} tone={tone(d)} />
        {d.base != null && <Sub>Kişisel ortalama {dec(d.base, 1)} cm · {pctText(d.pct)}</Sub>}
      </View>
    </Row>
  );
}

export function CmjTrend({ days }: { days: CmjDay[] }) {
  const last = days.slice(-14);
  if (!last.length) return null;
  const max = Math.max(...last.map((d) => d.best), ...last.map((d) => d.base ?? 0));
  const min = Math.min(...last.map((d) => d.best)) * 0.85;
  const y = (v: number) => ((v - min) / (max - min || 1)) * 100;
  return (
    <View style={{ gap: 6 }}>
      <View style={{ height: 120, flexDirection: 'row', alignItems: 'flex-end', gap: 4 }}>
        {last.map((d) => (
          <View key={d.day} style={{ flex: 1, height: '100%', justifyContent: 'flex-end' }} accessibilityLabel={`${trDate(d.day)} ${dec(d.best, 1)} cm`}>
            {d.base != null && <View style={{ position: 'absolute', left: -2, right: -2, bottom: `${y(d.base)}%`, height: 2, backgroundColor: C.text3 }} />}
            <View style={{ height: `${Math.max(4, y(d.best))}%`, borderRadius: 4, backgroundColor: d.level === 'yorgun' ? C.bad : d.level === 'dikkat' ? C.warn : C.green }} />
          </View>
        ))}
      </View>
      <Row style={{ justifyContent: 'space-between' }}>
        <Sub>{trDate(last[0].day)}</Sub>
        <Sub>çizgi: kişisel ortalama</Sub>
        <Sub>{trDate(last[last.length - 1].day)}</Sub>
      </Row>
    </View>
  );
}

export function CmjPanel({ athleteId, coach, onSaved }: { athleteId: string; coach?: boolean; onSaved?: () => void }) {
  const { rows, days, add, remove } = useCmj(athleteId);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [manual, setManual] = useState('');
  const [help, setHelp] = useState(!coach);

  if (!rows) return <ActivityIndicator color={C.green} />;
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  const todays = rows.filter((r) => r.day === todayKey);
  const latest = days.at(-1);

  const saveCam = async (r: CmjResult) => {
    setBusy(true); setMsg(null);
    const e = await add({ ...r, method: 'kamera' });
    if (!e) onSaved?.();
    setBusy(false); setMsg(e ?? `Kaydedildi: ${dec(r.height_cm, 1)} cm. En iyi 3 deneme önerilir.`);
  };
  const saveManual = async () => {
    const v = Number(manual.replace(',', '.'));
    if (!(v > 5 && v < 100)) return setMsg('Yüksekliği cm olarak yaz (ör. 38,5).');
    setBusy(true); setMsg(null);
    const e = await add({ height_cm: Math.round(v * 10) / 10, method: 'elle' });
    if (!e) onSaved?.();
    setBusy(false); setManual(''); setMsg(e ?? 'Kaydedildi.');
  };

  return (
    <>
      {latest && (
        <Card style={{ gap: 10 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>{latest.day === todayKey ? 'Bugün' : `Son ölçüm · ${trDate(latest.day)}`}</H2>
            <Sub>{latest.tries} deneme · en iyisi</Sub>
          </Row>
          <CmjStatus d={latest} />
          <CmjTrend days={days} />
        </Card>
      )}

      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>Kamerayla ölç</H2>
          <Pressable accessibilityRole="button" onPress={() => setHelp(!help)}><Text style={{ fontFamily: F.b, color: C.green }}>{help ? 'Nasıl? (gizle)' : 'Nasıl?'}</Text></Pressable>
        </Row>
        {help && (
          <View style={{ gap: 3 }}>
            {[
              'Telefonu yere ya da 30-40 cm yüksekliğe koy, 1,5-2 m uzaktan ayaklar görünecek şekilde yandan çek.',
              'En yüksek kare hızını seç: ağır çekim (120/240 fps) en iyisi, olmazsa 60 fps. 30 fps\'de hata payı ~4 cm olur.',
              'Eller belde, dizler bükülü hızlı in-kalk, dizler düz in. 3 sıçrama yap, en iyisi sayılır.',
              'Her gün aynı saatte, ısınmadan sonra ölç. Kişisel ortalamanın %5 altı "dikkat", %10 altı "yorgun".',
              'Video telefondan çıkmaz; yalnız sonuç kaydedilir.',
            ].map((t) => <Sub key={t} style={{ fontSize: 13, lineHeight: 19 }}>• {t}</Sub>)}
          </View>
        )}
        <CmjCamera onResult={saveCam} busy={busy} />
        <Row style={{ alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}><Field label="Ya da elle gir (cm)" keyboardType="decimal-pad" placeholder="38,5" value={manual} onChangeText={setManual} onSubmitEditing={saveManual} /></View>
          <Btn title="Ekle" kind="ghost" onPress={saveManual} disabled={busy || !manual} />
        </Row>
        {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: msg.startsWith('Kaydedil') ? C.greenDark : C.bad }}>{msg}</Text> : null}
        {todays.length > 0 && (
          <View style={{ gap: 4 }}>
            <Sub>Bugünkü denemeler</Sub>
            {todays.map((r) => (
              <Row key={r.id} style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontFamily: F.s, fontSize: 14 }}>{dec(Number(r.height_cm), 1)} cm <Text style={{ color: C.text3 }}>· {r.method === 'kamera' ? `kamera ${r.flight_ms} ms, ${r.fps} fps` : 'elle'}</Text></Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Denemeyi sil" onPress={() => remove(r.id)}><Text style={{ fontFamily: F.b, color: C.bad }}>Sil</Text></Pressable>
              </Row>
            ))}
          </View>
        )}
      </Card>
    </>
  );
}
