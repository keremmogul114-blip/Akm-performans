// Hesap sayfası: KVKK hakları. Verilerimi indir, hesabımı sil (veli: çocuğunun hesabı için de).
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Btn, Card, Field, H2, Row, Sub } from '@/components/ui';
import { useChildren } from '@/data/guardian';
import { collectData, downloadJson, useDeletion } from '@/data/kvkk';
import { useStore } from '@/data/store';
import { addDays, today, trDate } from '@/lib/dates';
import { C, F } from '@/theme';

export function KvkkCard() {
  const { profile } = useStore();
  const isParent = profile?.role === 'veli';
  const { kids } = useChildren(isParent ? profile?.id : undefined);
  const people = [
    ...(profile ? [{ id: profile.id, name: 'Kendi hesabım' }] : []),
    ...(isParent ? (kids ?? []).map((k) => ({ id: k.id, name: `${k.full_name} (çocuğum)` })) : []),
  ];
  const del = useDeletion(people.map((p) => p.id));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const sending = useRef(false); // çift dokunuş ikinci talep göndermesin
  if (!profile) return null;

  const download = async () => {
    setBusy(true); setMsg(null);
    try {
      const data = await collectData(profile.id, isParent ? (kids ?? []).map((k) => k.id) : []);
      await downloadJson(`akm-verilerim-${today()}.json`, data);
      setMsg({ ok: true, t: 'Verileriniz indirildi.' });
    } catch { setMsg({ ok: false, t: 'İndirilemedi. Tekrar deneyin.' }); }
    setBusy(false);
  };
  const send = async (id: string) => {
    if (sending.current) return;
    sending.current = true;
    const e = await del.request(id, profile.id, reason);
    sending.current = false;
    setMsg(e ? { ok: false, t: e } : { ok: true, t: 'Silme talebiniz alındı. En geç 30 gün içinde hesap ve tüm veriler silinir.' });
    setAsking(null); setReason('');
  };

  return (
    <Card style={{ gap: 8 }}>
      <H2>Kişisel verilerim (KVKK)</H2>
      <Sub style={{ fontSize: 14 }}>Verilerinizin bir kopyasını alabilir ya da silinmesini isteyebilirsiniz.</Sub>
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={busy ? 'Hazırlanıyor…' : 'Verilerimi indir'} kind="ghost" onPress={download} disabled={busy} style={{ minHeight: 42, paddingHorizontal: 16 }} />
        <Pressable accessibilityRole="link" onPress={() => router.push('/kvkk')} style={{ justifyContent: 'center', minHeight: 42 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>Aydınlatma metni</Text>
        </Pressable>
      </Row>
      {people.map((p) => {
        const r = del.list?.find((x) => x.target_id === p.id);
        return (
          <View key={p.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 6 }}>
            {r ? (
              <>
                <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{p.name}: silme talebi {trDate(r.created_at.slice(0, 10))} tarihinde alındı. En geç {trDate(addDays(r.created_at.slice(0, 10), 30))} tarihine kadar silinir.</Text>
                {r.requested_by === profile.id && <Btn title="Talebi geri al" kind="ghost" onPress={() => del.cancel(r.id)} style={{ alignSelf: 'flex-start', minHeight: 38, paddingHorizontal: 14 }} />}
              </>
            ) : asking === p.id ? (
              <>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{p.name} silinsin mi?</Text>
                <Sub>Hesap ve bağlı tüm kayıtlar (testler, günlük durum, sakatlık, paket ve ödeme geçmişi) kalıcı olarak silinir; geri alınamaz. Önce verilerinizi indirmenizi öneririz.</Sub>
                <Field label="Neden (isteğe bağlı)" value={reason} onChangeText={setReason} maxLength={500} />
                <Row style={{ flexWrap: 'wrap' }}>
                  <Btn title="Evet, silme talebi gönder" onPress={() => send(p.id)} style={{ backgroundColor: C.bad, minHeight: 42 }} />
                  <Btn title="Vazgeç" kind="ghost" onPress={() => setAsking(null)} style={{ minHeight: 42 }} />
                </Row>
              </>
            ) : (
              <Pressable accessibilityRole="button" onPress={() => { setAsking(p.id); setMsg(null); }} style={{ minHeight: 36, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>{people.length > 1 ? `${p.name}: hesabı sil` : 'Hesabımı sil'}</Text>
              </Pressable>
            )}
          </View>
        );
      })}
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 13, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}
    </Card>
  );
}
