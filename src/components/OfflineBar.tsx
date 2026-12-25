// Bekleyen (internetsiz) kayıt sayısı ve gönderilemeyenler için ince uyarı şeridi.
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { flush, Op, removeFailed, retryFailed, startOfflineSync, subscribe } from '@/lib/offline';
import type { Why } from '@/lib/netcache';
import { onUpdate, updateReady } from '@/lib/pwa';
import { trError } from '@/lib/supabase';
import { C, F } from '@/theme';

export function OfflineBar({ top = 0 }: { top?: number }) {
  const [s, setS] = useState<{ n: number; failed: Op[]; online: boolean; at: string | null; why: Why | null; sending: boolean }>({ n: 0, failed: [], online: true, at: null, why: null, sending: false });
  useEffect(() => { startOfflineSync(); return subscribe((x) => setS({ n: x.ops.length, failed: x.failed, online: x.online, at: x.cachedAt, why: x.why, sending: x.sending })); }, []);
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
  if (s.failed.length) return <Failed list={s.failed} top={top} waiting={s.n} />;
  const at = s.at ? new Date(s.at).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  return s.n
    ? <Badge top={top} bg={C.warnBg} fg={C.text} text={waitText(s)} action={s.sending || s.why === 'oturum' ? undefined : 'Şimdi dene'} onPress={() => flush(true)} />
    : <Badge top={top} bg={C.warnBg} fg={C.text} text={`Çevrimdışı · kayıtlı veriler${at ? ` (${at})` : ''}`} />;
}

const waitText = (s: { n: number; online: boolean; why: Why | null; sending: boolean }) =>
  s.sending ? `Gönderiliyor · ${s.n} kayıt`
    : !s.online ? `Çevrimdışı · ${s.n} kayıt bu cihazda bekliyor`
      : s.why === 'oturum' ? `Oturumun kapanmış · ${s.n} kayıt bu cihazda duruyor, çıkış yapıp yeniden girince gönderilecek`
        : s.why === 'sunucu' ? `Sunucu cevap vermiyor · ${s.n} kayıt bu cihazda bekliyor, kendiliğinden yeniden denenecek`
          : `${s.n} kayıt sırada bekliyor`;

// Sunucunun kabul etmediği kayıtlar: silinmez, kullanıcı yeniden dener ya da kendisi siler
function Failed({ list, top, waiting }: { list: Op[]; top: number; waiting: number }) {
  const [open, setOpen] = useState(false);
  const [ask, setAsk] = useState<string | null>(null);
  const link = (t: string, onPress: () => void, color: string = C.green) => (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ fontFamily: F.b, fontSize: 13, color }}>{t}</Text></Pressable>
  );
  return (
    <View style={{ backgroundColor: C.badBg, paddingTop: 4 + top, paddingBottom: 4, paddingHorizontal: 14 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 16 }}>
        <Text accessibilityLiveRegion="polite" style={{ flexShrink: 1, fontFamily: F.b, fontSize: 13, color: C.bad }}>
          {list.length} kayıt gönderilemedi, bu cihazda saklanıyor{waiting ? ` · ${waiting} kayıt daha bekliyor` : ''}
        </Text>
        {link('Tekrar dene', () => { retryFailed().catch(() => {}); })}
        {link(open ? 'Kapat' : 'Göster', () => setOpen(!open))}
      </View>
      {open ? list.map((o) => (
        <View key={o.id} style={{ borderTopWidth: 1, borderColor: C.border2, paddingVertical: 6 }}>
          <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text }}>{o.label} · {new Date(o.at).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text2 }}>{trError(o.err ?? '')}</Text>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            {link('Tekrar dene', () => { retryFailed(o.id).catch(() => {}); })}
            {ask === o.id ? link('Evet, kalıcı olarak sil', () => { removeFailed(o.id).catch(() => {}); setAsk(null); }, C.bad) : link('Sil', () => setAsk(o.id), C.bad)}
            {ask === o.id ? link('Vazgeç', () => setAsk(null), C.text3) : null}
          </View>
        </View>
      )) : null}
    </View>
  );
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
