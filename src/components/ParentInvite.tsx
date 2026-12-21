// Veli erişimi kartı: bağlı veliler, davet kodu oluşturma ve paylaşma (sporcu Hesabım'da, antrenör sporcu detayında).
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { Btn, Card, H2, Row, Sub } from '@/components/ui';
import { createCode, useParents } from '@/data/guardian';
import { trDate } from '@/lib/dates';
import { C, F } from '@/theme';

export function ParentInvite({ athleteId, coach }: { athleteId: string; coach?: boolean }) {
  const { list, remove } = useParents(athleteId);
  const [code, setCode] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const make = async () => {
    setBusy(true); setMsg(null);
    const r = await createCode(athleteId);
    setBusy(false);
    if ('error' in r) setMsg(r.error); else setCode(r.code);
  };
  const text = (c: string) => `AKM Performans veli daveti: uygulamada "Veli kaydı oluştur"a dokunun ve ${c} kodunu girin (7 gün geçerli). https://keremmogul114-blip.github.io/Akm-performans/`;
  const share = async () => {
    if (!code || Platform.OS !== 'web') return;
    const t = text(code);
    try {
      if (navigator.share) await navigator.share({ text: t });
      else { await navigator.clipboard.writeText(t); setMsg('Davet metni kopyalandı.'); }
    } catch { /* vazgeçildi */ }
  };

  return (
    <Card style={{ gap: 10 }}>
      <H2>Veli erişimi</H2>
      <Sub style={{ fontSize: 14 }}>Veli; durum, yük, test raporu, CMJ, sakatlık, randevu ve ödemeleri görür, hiçbir şeyi değiştiremez.</Sub>
      {list && list.length > 0 ? list.map((l) => (
        <Row key={l.parent_id} style={{ justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: C.border3, paddingTop: 8 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.s, fontSize: 14 }}>{coach && l.name ? l.name : 'Bağlı veli'}{l.relation ? ` · ${l.relation}` : ''}</Text>
            <Sub>Açık rıza: {trDate(l.consent_at.slice(0, 10))}</Sub>
          </View>
          {coach && <Pressable accessibilityRole="button" onPress={() => remove(l.parent_id)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}><Text style={{ fontFamily: F.b, color: C.bad }}>Kaldır</Text></Pressable>}
        </Row>
      )) : <Sub>Henüz bağlı veli yok.</Sub>}
      {code ? (
        <View style={{ backgroundColor: C.greenLight, borderRadius: 12, padding: 14, gap: 6 }}>
          <Text style={{ fontFamily: F.hBlack, fontSize: 32, letterSpacing: 6, color: C.greenDark }} selectable>{code}</Text>
          <Sub style={{ fontSize: 13 }}>Veli, giriş ekranında "Veli kaydı oluştur"a dokunup bu kodu girer. 7 gün geçerli.</Sub>
          {Platform.OS === 'web' && <Btn title="Paylaş / kopyala" kind="ghost" onPress={share} />}
        </View>
      ) : <Btn title={busy ? 'Oluşturuluyor…' : 'Veli davet kodu oluştur'} kind="ghost" onPress={make} disabled={busy} />}
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 13, color: msg.includes('kopyalandı') ? C.greenDark : C.bad }}>{msg}</Text> : null}
    </Card>
  );
}
