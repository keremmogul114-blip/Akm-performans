// Mesaj balonları + yazma kutusu
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Btn, Row, Sub } from '@/components/ui';
import { Msg, timeLabel } from '@/data/messages';
import { C, F } from '@/theme';

const KIND: Record<Msg['kind'], string> = { mesaj: '', duyuru: 'DUYURU', hatirlatma: 'HATIRLATMA' };

export function Bubbles({ msgs, me, name, older }: { msgs: Msg[]; me: string; name?: (m: Msg) => string; older?: { more: boolean; busy: boolean; load: () => void } }) {
  if (!msgs.length && !older?.more) return <Sub style={{ fontSize: 14, textAlign: 'center', paddingVertical: 20 }}>Henüz mesaj yok.</Sub>;
  return (
    <View style={{ gap: 8 }}>
      {older?.more ? (
        <Pressable accessibilityRole="button" disabled={older.busy} onPress={older.load} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>{older.busy ? 'Yükleniyor…' : 'Eski mesajları göster'}</Text>
        </Pressable>
      ) : null}
      {msgs.map((m) => {
        const mine = m.sender_id === me;
        const special = m.kind !== 'mesaj';
        return (
          <View key={m.id} style={{ alignSelf: special ? 'stretch' : mine ? 'flex-end' : 'flex-start', maxWidth: special ? undefined : '85%' }}>
            <View style={{
              borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, gap: 2,
              backgroundColor: special ? (m.kind === 'duyuru' ? C.black : C.warnBg) : mine ? C.green : C.white,
              borderWidth: mine || special ? 0 : 1, borderColor: C.border2,
            }}>
              {special && <Text style={{ fontFamily: F.b, fontSize: 12, color: m.kind === 'duyuru' ? C.emerald : C.warn }}>{KIND[m.kind]}{m.team_group ? ` · ${m.team_group}` : ''}</Text>}
              {!mine && !special && name ? <Text style={{ fontFamily: F.b, fontSize: 12, color: C.greenDark }}>{name(m)}</Text> : null}
              <Text selectable style={{ fontFamily: F.r, fontSize: 15, lineHeight: 21, color: m.kind === 'duyuru' || (mine && !special) ? C.white : C.text }}>{m.body}</Text>
            </View>
            <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text4, marginTop: 2, alignSelf: mine && !special ? 'flex-end' : 'flex-start' }}>{timeLabel(m.created_at)}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function Compose({ onSend, placeholder, cta = 'Gönder', initial = '' }: { onSend: (t: string) => Promise<string | null>; placeholder: string; cta?: string; initial?: string }) {
  const [t, setT] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);
  const go = async () => {
    if (!t.trim()) return;
    setBusy(true); setErr(''); setSent(false);
    const e = await onSend(t.trim());
    setBusy(false);
    if (e) return setErr('Gönderilemedi. İnternet bağlantını kontrol et.');
    setT(''); setSent(true);
  };
  return (
    <View style={{ gap: 6 }}>
      <Row style={{ alignItems: 'flex-end' }}>
        <TextInput value={t} onChangeText={(x) => { setT(x); setSent(false); }} placeholder={placeholder} placeholderTextColor={C.text4} multiline maxLength={2000} accessibilityLabel="Mesaj"
          style={{ flex: 1, minHeight: initial ? 132 : 48, maxHeight: 140, borderRadius: 14, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 12, fontFamily: F.r, fontSize: 15, color: C.text, backgroundColor: C.white }} />
        <Btn title={busy ? '…' : cta} onPress={go} disabled={busy || !t.trim()} style={{ minHeight: 48 }} />
      </Row>
      {err ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{err}</Text> : null}
      {sent ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.s, fontSize: 14, color: C.greenDark }}>Gönderildi ✓</Text> : null}
    </View>
  );
}
