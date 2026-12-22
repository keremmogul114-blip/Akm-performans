// Bekleyen (internetsiz) kayıt sayısı ve gönderilemeyenler için ince uyarı şeridi.
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { clearFailed, flush, startOfflineSync, subscribe } from '@/lib/offline';
import { onUpdate, updateReady } from '@/lib/pwa';
import { C, F } from '@/theme';

export function OfflineBar({ top = 0 }: { top?: number }) {
  const [s, setS] = useState<{ n: number; failed: { label: string; msg: string }[]; online: boolean; at: string | null }>({ n: 0, failed: [], online: true, at: null });
  useEffect(() => { startOfflineSync(); return subscribe((x) => setS({ n: x.ops.length, failed: x.failed, online: x.online, at: x.cachedAt })); }, []);
  const [fresh, setFresh] = useState(updateReady());
  useEffect(() => onUpdate(() => setFresh(updateReady())), []);
  // Kuyruk boşalınca 3 sn "eşitlendi" yazar
  const [synced, setSynced] = useState(false);
  const had = useRef(false);
  useEffect(() => {
    if (s.n) { had.current = true; setSynced(false); return; }
    if (!had.current || !s.online) return;
    had.current = false;
    if (s.failed.length) return;
    setSynced(true);
    const t = setTimeout(() => setSynced(false), 3000);
    return () => clearTimeout(t);
  }, [s.n, s.online]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!s.n && !s.failed.length && s.online) {
    if (synced) return <Badge top={top} bg={C.greenLight} fg={C.greenDark} text="Tüm kayıtlar eşitlendi ✓" />;
    if (!fresh) return null;
    return (
      <Pressable onPress={() => location.reload()} accessibilityRole="button" style={{ backgroundColor: C.warnBg, minHeight: 44, justifyContent: 'center', paddingTop: 8 + top, paddingBottom: 8, paddingHorizontal: 14 }}>
        <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text }}>Yeni sürüm hazır. Yazdığını kaydettikten sonra buraya dokun, sayfa yenilensin.</Text>
      </Pressable>
    );
  }
  if (s.failed.length) {
    return (
      <Pressable onPress={clearFailed} accessibilityRole="button" style={{ backgroundColor: C.badBg, paddingTop: 8 + top, paddingBottom: 8, paddingHorizontal: 14 }}>
        <Text style={{ fontFamily: F.b, fontSize: 13, color: C.bad }}>
          {s.failed.length} bekleyen kayıt sunucu tarafından kabul edilmedi ({s.failed.map((f) => f.label).join(', ')}). Lütfen tekrar gir. · Kapat
        </Text>
      </Pressable>
    );
  }
  const at = s.at ? new Date(s.at).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  return s.n
    ? <Badge top={top} bg={C.warnBg} fg={C.text} text={`${s.online ? 'Gönderiliyor' : 'Çevrimdışı'} · ${s.n} kayıt sırada bekliyor`} action="Şimdi dene" onPress={flush} />
    : <Badge top={top} bg={C.warnBg} fg={C.text} text={`Çevrimdışı · kayıtlı veriler${at ? ` (${at})` : ''}`} />;
}

// Başlığın üstünde, sağa yaslı küçük rozet
function Badge({ top, bg, fg, text, action, onPress }: { top: number; bg: string; fg: string; text: string; action?: string; onPress?: () => void }) {
  return (
    <View style={{ paddingTop: 6 + top, paddingHorizontal: 12, alignItems: 'flex-end', backgroundColor: C.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, backgroundColor: bg, paddingHorizontal: 12, minHeight: 32 }}>
        <Text accessibilityLiveRegion="polite" style={{ flexShrink: 1, fontFamily: F.b, fontSize: 12, color: fg }}>{text}</Text>
        {action ? <Pressable onPress={onPress} accessibilityRole="button" hitSlop={10}><Text style={{ fontFamily: F.b, fontSize: 12, color: C.green }}>{action}</Text></Pressable> : null}
      </View>
    </View>
  );
}
