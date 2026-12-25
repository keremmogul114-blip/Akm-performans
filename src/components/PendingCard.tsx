// Hesap sayfası: gönderilmeyi bekleyen kayıtlar. Sayı, dosyaya indirme ve dosyadan geri alma.
import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Platform, Text } from 'react-native';

import { useSyncState } from '@/components/kit';
import { Btn, Card, H2, Row, Sub } from '@/components/ui';
import { downloadJson } from '@/data/kvkk';
import { exportQueue, flush, importQueue } from '@/lib/offline';
import { C, F } from '@/theme';

export function PendingCard() {
  const s = useSyncState();
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  if (Platform.OS !== 'web') return null;
  const total = s.n + s.failed;
  const save = async () => {
    const b = exportQueue();
    if (!b) return;
    await downloadJson(`akm-bekleyen-kayitlar-${b.tarih.slice(0, 16).replace(/[T:]/g, '-')}.json`, b);
    setMsg({ ok: true, t: `${b.kayitlar.length} kayıt dosyaya indirildi. Dosyada kişisel veri var, güvenli bir yerde sakla.` });
  };
  const restore = async () => {
    setMsg(null);
    const r = await DocumentPicker.getDocumentAsync({ type: ['application/json'], copyToCacheDirectory: false });
    const f = r.canceled ? null : r.assets[0].file;
    if (!f) return;
    try {
      const x = await importQueue(await f.text());
      setMsg(x.error ? { ok: false, t: x.error } : { ok: true, t: `${x.added} kayıt sıraya alındı.${x.ask ? ` ${x.ask} kayıt için onayın gerekiyor: üstteki uyarıdan tek tek gönder.` : ''}${x.added + x.ask ? '' : ' Dosyadaki kayıtlar zaten bu cihazda.'}` });
    } catch { setMsg({ ok: false, t: 'Kayıtlar cihaza yazılamadı. Cihaz hafızası dolu olabilir.' }); }
  };
  return (
    <Card style={{ gap: 8 }}>
      <H2>Gönderilmeyi bekleyen kayıtlar</H2>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: total ? C.warn : C.green }}>{total ? `${total} kayıt yalnız bu cihazda` : '✓ Bekleyen kayıt yok, hepsi sunucuda'}</Text>
      {total ? <Sub style={{ fontSize: 14, lineHeight: 20 }}>Gönderilmeden tarayıcı geçmişini ya da site verilerini silersen bu kayıtlar kaybolur. Uzun süre internete çıkamayacaksan dosyaya indir.</Sub> : null}
      <Row style={{ flexWrap: 'wrap' }}>
        {total ? <Btn title="Şimdi gönder" onPress={() => { flush(true); }} /> : null}
        {total ? <Btn title="Dosyaya indir" kind="ghost" onPress={save} /> : null}
        <Btn title="Dosyadan geri al" kind="ghost" onPress={restore} />
      </Row>
      {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.s, fontSize: 14, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}
    </Card>
  );
}
