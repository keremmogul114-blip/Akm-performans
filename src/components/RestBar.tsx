// Dinlenme sayacı: set tamamlanınca açılır, menünün hemen üstünde durur. Bitiş saatine göre sayar; ekran kapanıp açılsa da süre doğru kalır.
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, Vibration, View } from 'react-native';

import { C, F } from '@/theme';

export type Rest = { name: string; end: number };
export const restSec = (rest: string | undefined) => Number(((rest ?? '').match(/\d+/) ?? ['0'])[0]);
const mm = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const buzz = () => {
  if (Platform.OS !== 'web') return Vibration.vibrate(500);
  try { navigator.vibrate?.([200, 100, 200]); } catch { /* cihaz titreşimi desteklemiyor (ör. iPhone Safari) */ }
};

export function RestBar({ rest, onChange }: { rest: Rest | null; onChange: (r: Rest | null) => void }) {
  const [now, setNow] = useState(Date.now());
  const rang = useRef(0);
  useEffect(() => {
    if (!rest) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [rest]);
  const left = rest ? Math.max(0, Math.ceil((rest.end - now) / 1000)) : 0;
  const over = !!rest && now >= rest.end;
  useEffect(() => {
    if (!rest || !over || rang.current === rest.end) return;
    rang.current = rest.end; buzz();
  }, [over, rest]);
  useEffect(() => {
    if (!over) return;
    const t = setTimeout(() => onChange(null), 10000); // uyarı 10 sn kalır
    return () => clearTimeout(t);
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!rest) return null;
  const fg = over ? C.black : C.white;
  const b = { minWidth: 44, minHeight: 44, borderRadius: 10, paddingHorizontal: 12, alignItems: 'center' as const, justifyContent: 'center' as const, backgroundColor: over ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.14)' };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: over ? C.emerald : C.text }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1} style={{ fontFamily: F.s, fontSize: 12, color: over ? C.black : C.onDark }}>{rest.name}</Text>
        <Text accessibilityLiveRegion={over ? 'assertive' : 'none'} style={{ fontFamily: F.h, fontSize: 22, color: fg, fontVariant: ['tabular-nums'] }}>{over ? 'Süre doldu' : mm(left)}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="15 saniye ekle" onPress={() => onChange({ ...rest, end: Math.max(rest.end, Date.now()) + 15000 })} style={b}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: fg }}>+15 sn</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Dinlenmeyi atla" onPress={() => onChange(null)} style={b}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: fg }}>{over ? 'Kapat ✕' : 'Atla ✕'}</Text>
      </Pressable>
    </View>
  );
}
