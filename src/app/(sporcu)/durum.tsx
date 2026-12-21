import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Btn, Card, Field, Row, Screen, Scale, Sub, SubTabs } from '@/components/ui';
import { PillarFlow, RecoveryReminders } from '@/components/ExosDecision';
import { BreathTimer, CircadianCard, NutritionIfNeeded } from '@/components/ExosRecovery';
import { DURUM_TABS } from '@/data/tabs';
import { todayKey, useStore, Wellness } from '@/data/store';
import { C, F } from '@/theme';

const Q: { key: keyof Wellness; name: string; hint: string }[] = [
  { key: 'sleep', name: 'Uyku kalitesi', hint: '1 Çok kötü · 5 Çok iyi' },
  { key: 'energy', name: 'Zindelik', hint: '1 Çok yorgun · 5 Çok zinde' },
  { key: 'soreness', name: 'Kas ağrısı', hint: '1 Çok ağrılı · 5 Ağrı yok' },
  { key: 'stress', name: 'Stres', hint: '1 Çok yüksek · 5 Yok' },
  { key: 'mood', name: 'Ruh hali', hint: '1 Çok kötü · 5 Çok iyi' },
];

export default function Durum() {
  const { wellness, addWellness, profile, demo } = useStore();
  const existing = wellness.find((w) => w.date === todayKey());
  const [v, setV] = useState<Wellness>(existing ?? { date: todayKey(), sleep: 0, energy: 0, soreness: 0, stress: 0, mood: 0, hours: '', rpe: '' });
  const [sent, setSent] = useState(!!existing);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true); setErr('');
    const e = await addWellness(v);
    setBusy(false);
    if (e) setErr(e); else setSent(true);
  };
  const complete = Q.every((q) => (v[q.key] as number) > 0);
  const score = Q.reduce((s, q) => s + (v[q.key] as number), 0);
  const date = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

  return (
    <Screen title="Bugün nasılsın?" sub={`${date} · 30 saniyede doldur`}>
      <SubTabs items={DURUM_TABS} />
      {Q.map((q) => (
        <Card key={q.key} style={{ gap: 10, padding: 14 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{q.name}</Text>
            <Sub>{q.hint}</Sub>
          </Row>
          <Scale value={v[q.key] as number} onChange={(n) => { setV({ ...v, [q.key]: n }); setSent(false); }} />
        </Card>
      ))}
      <Row style={{ alignItems: 'flex-start' }}>
        <Field label="Uyku süresi (saat)" keyboardType="decimal-pad" placeholder="7,5" value={v.hours} onChangeText={(t) => setV({ ...v, hours: t })} />
        <Field label="Dünkü seans RPE (1–10)" keyboardType="number-pad" placeholder="7" value={v.rpe} onChangeText={(t) => setV({ ...v, rpe: t.replace(/[^0-9]/g, '').slice(0, 2) })} />
      </Row>
      {sent ? (
        <View style={{ backgroundColor: C.greenLight, borderColor: C.greenLine, borderWidth: 1, borderRadius: 14, padding: 14, gap: 4 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.greenDark }}>Gönderildi · hazır olma puanı {score} / 25</Text>
          <Sub>Antrenörün bugünkü durumunu görebilir. Değiştirmek istersen seçimlerini düzeltip tekrar gönder.</Sub>
        </View>
      ) : null}
      {sent && v.soreness > 0 && v.soreness <= 2 ? (
        <Card style={{ gap: 10 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Kas ağrısı bildirdin</Text>
          <Sub>Belirli bir yer ağrıyorsa bildir; antrenörün görsün. Antrenman öncesi hazırlık sırası aşağıda.</Sub>
          <Btn title="Ağrıyan yeri bildir" kind="ghost" onPress={() => router.push('/sakatlik')} />
          <PillarFlow regions={[]} />
        </Card>
      ) : sent ? <RecoveryReminders /> : null}
      {sent ? null : (
        <>
          {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{err}</Text> : null}
          <Btn title={busy ? 'Gönderiliyor…' : complete ? 'Gönder' : 'Tüm soruları yanıtla'} disabled={!complete || busy} onPress={send} />
        </>
      )}
      {profile && !demo ? (
        <>
          <NutritionIfNeeded athleteId={profile.id} stress={sent ? v.stress : undefined} />
          <BreathTimer athleteId={profile.id} />
          <CircadianCard athleteId={profile.id} />
        </>
      ) : null}
    </Screen>
  );
}
