import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { Btn, Card, Field, Row, Screen, Scale, Sub, SubTabs } from '@/components/ui';
import { PillarFlow, RecoveryReminders } from '@/components/ExosDecision';
import { BreathTimer, CircadianCard, NutritionIfNeeded } from '@/components/ExosRecovery';
import { ZorlukCard } from '@/components/ZorlukCard';
import { useZorluk } from '@/data/zorluk';
import { addDays } from '@/lib/dates';
import { Fold } from '@/components/kit';
import { Sheet } from '@/components/Sheet';
import { useCmj } from '@/data/fatigue';
import { DURUM_TABS } from '@/data/tabs';
import { todayKey, useStore, Wellness } from '@/data/store';
import { C, F } from '@/theme';

const Q: { key: keyof Wellness; name: string; hint: string }[] = [
  { key: 'sleep', name: 'Uyku kalitesi', hint: '1: Çok kötü · 5: Çok iyi' },
  { key: 'energy', name: 'Zindelik', hint: '1: Çok yorgun · 5: Çok zinde' },
  { key: 'soreness', name: 'Kas ağrısı', hint: '1: Çok ağrılı · 5: Ağrı yok' },
  { key: 'stress', name: 'Stres', hint: '1: Çok yüksek · 5: Yok' },
  { key: 'mood', name: 'Ruh hali', hint: '1: Çok kötü · 5: Çok iyi' },
];

export default function Durum() {
  const { wellness, addWellness, clubLogs, profile, demo } = useStore();
  const existing = wellness.find((w) => w.date === todayKey());
  const [v, setV] = useState<Wellness>(existing ?? { date: todayKey(), sleep: 0, energy: 0, soreness: 0, stress: 0, mood: 0, hours: '', rpe: '' });
  const [sent, setSent] = useState(!!existing);
  const [err, setErr] = useState('');
  // Sayfa doğrudan açılınca bugünün kaydı sonradan gelir; sporcu formu değiştirmeye başlamadıysa kayıt gösterilir
  const touched = useRef(false);
  const edit = (p: Partial<Wellness>) => { touched.current = true; setV((x) => ({ ...x, ...p })); setSent(false); };
  useEffect(() => { if (existing && !touched.current) { setV(existing); setSent(true); } }, [existing]);
  const [busy, setBusy] = useState(false);
  const [askCmj, setAskCmj] = useState(false);
  const cmj = useCmj(demo ? undefined : profile?.id);
  // Dünkü zorluk antrenmandan sonra yazıldıysa yeniden sorulmaz; yazılmadıysa seansın kendi kartı çıkar (cevap yüke de girer)
  const z = useZorluk(demo ? undefined : profile?.id);
  const dun = addDays(todayKey(), -1), dunku = (z.list ?? []).filter((s) => s.day === dun);
  const dunRpe = dunku.find((s) => s.rpe != null)?.rpe ?? (demo ? null : clubLogs.find((l) => l.date === dun)?.rpe) ?? null;
  const bekleyen = dunku.some((s) => s.rpe == null), sor = !!v.rpe || (dunRpe == null && !bekleyen);
  const send = async () => {
    setBusy(true); setErr('');
    const e = await addWellness({ ...v, rpe: v.rpe || (dunRpe == null ? '' : String(dunRpe)) });
    setBusy(false);
    if (e) return setErr(e);
    setSent(true);
    if (profile && !demo && cmj.rows && cmj.days.at(-1)?.day !== todayKey()) setAskCmj(true); // bugün ölçtüyse sorma
  };
  const complete = Q.every((q) => (v[q.key] as number) > 0);
  const score = Q.reduce((s, q) => s + (v[q.key] as number), 0);
  const date = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

  return (
    <Screen title="Bugün nasılsın?" sub={`${date} · 30 saniyede doldur`}>
      <SubTabs items={DURUM_TABS} />
      <Card style={{ gap: 10, paddingVertical: 12, paddingHorizontal: 14 }}>
      {Q.map((q) => (
        <View key={q.key} style={{ gap: 4 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{q.name}</Text>
            <Text style={{ fontFamily: F.s, fontSize: 12, color: C.text2 }}>{q.hint}</Text>
          </Row>
          <Scale mood label={q.name} value={v[q.key] as number} onChange={(n) => edit({ [q.key]: n })} />
        </View>
      ))}
      </Card>
      <ZorlukCard z={z} only={(s) => s.day === dun} />
      <Row style={{ alignItems: 'flex-start' }}>
        <Field label="Uyku süresi (saat)" keyboardType="decimal-pad" placeholder="7,5" value={v.hours} onChangeText={(t) => edit({ hours: t })} />
        {sor ? <Field label="Dünkü seansın zorluğu (RPE, 1–10)" keyboardType="number-pad" placeholder="7" value={v.rpe} onChangeText={(t) => edit({ rpe: t.replace(/[^0-9]/g, '').slice(0, 2) })} />
          : dunRpe != null ? <View style={{ flex: 1, gap: 6 }}><Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Dünkü seansın zorluğu</Text><Text style={{ fontFamily: F.b, fontSize: 17, color: C.text }}>{dunRpe}/10 · yazılmış</Text></View> : null}
      </Row>
      {sent ? (
        <View style={{ backgroundColor: C.greenLight, borderColor: C.greenLine, borderWidth: 1, borderRadius: 14, padding: 14, gap: 4 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.greenDark }}>Kaydedildi · hazır olma puanı {score} / 25</Text>
          <Sub>Antrenörün bugünkü durumunu görebilir. Değiştirmek istersen seçimlerini düzeltip tekrar kaydet.</Sub>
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
          <Btn title={busy ? 'Kaydediliyor…' : complete ? 'Kaydet' : 'Tüm soruları yanıtla'} disabled={!complete || busy} onPress={send} />
        </>
      )}
      {profile && !demo ? (
        <Fold title="Toparlanma araçları" sub={sent && v.stress > 0 && v.stress <= 2 ? 'Stresin yüksek: beslenme ve nefes önerin burada' : 'Beslenme, nefes çalışması, gün ışığı'}>
          <NutritionIfNeeded athleteId={profile.id} stress={sent ? v.stress : undefined} />
          <BreathTimer athleteId={profile.id} />
          <CircadianCard athleteId={profile.id} />
        </Fold>
      ) : null}
      <Sheet open={askCmj} onClose={() => setAskCmj(false)} title="Günlük durumun kaydedildi" kicker="Sıçrama (CMJ)"
        footer={<><Btn title="Evet, CMJ ölç" onPress={() => { setAskCmj(false); router.push('/sicrama'); }} /><Btn title="Şimdilik geç" kind="ghost" onPress={() => setAskCmj(false)} /></>}>
        <Text style={{ fontFamily: F.r, fontSize: 17, lineHeight: 23, color: C.text }}>Bugün kamera ile sıçrama (CMJ) ölçümü yapacak mısın?</Text>
        <Sub style={{ fontSize: 14 }}>Video telefonundan çıkmaz, yalnız sonuç kaydedilir.</Sub>
      </Sheet>
    </Screen>
  );
}
