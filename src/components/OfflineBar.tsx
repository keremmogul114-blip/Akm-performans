// Bekleyen (internetsiz) kayıt sayısı ve gönderilemeyenler için ince uyarı şeridi.
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { clearFailed, flush, startOfflineSync, subscribe } from '@/lib/offline';
import { C, F } from '@/theme';

export function OfflineBar({ top = 0 }: { top?: number }) {
  const [s, setS] = useState<{ n: number; failed: { label: string; msg: string }[]; online: boolean }>({ n: 0, failed: [], online: true });
  useEffect(() => { startOfflineSync(); return subscribe((x) => setS({ n: x.ops.length, failed: x.failed, online: x.online })); }, []);
  if (!s.n && !s.failed.length) return null;
  if (s.failed.length) {
    return (
      <Pressable onPress={clearFailed} accessibilityRole="button" style={{ backgroundColor: C.badBg, paddingTop: 8 + top, paddingBottom: 8, paddingHorizontal: 14 }}>
        <Text style={{ fontFamily: F.b, fontSize: 13, color: C.bad }}>
          {s.failed.length} bekleyen kayıt sunucu tarafından kabul edilmedi ({s.failed.map((f) => f.label).join(', ')}). Lütfen tekrar gir. · Kapat
        </Text>
      </Pressable>
    );
  }
  return (
    <View style={{ backgroundColor: C.warnBg, paddingTop: 8 + top, paddingBottom: 8, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Text style={{ flex: 1, fontFamily: F.b, fontSize: 13, color: C.text }}>
        {s.online ? 'Gönderiliyor…' : 'İnternet yok.'} {s.n} kayıt bu cihazda bekliyor; bağlantı gelince otomatik gönderilecek.
      </Text>
      <Pressable onPress={flush} accessibilityRole="button" hitSlop={8}><Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>Şimdi dene</Text></Pressable>
    </View>
  );
}
