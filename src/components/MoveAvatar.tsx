// Hareketi gösteren çizim avatar: sessiz, durmadan döner; durdurulabilir, yarı hızda izlenir.
// Cihazda "hareketi azalt" açıksa kendiliğinden oynamaz.
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Text, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';

import { Chip } from '@/components/ui';
import { drawMove, moveLen, moveOf, viewOf } from '@/data/moves';
import { C, F } from '@/theme';

/** Sporcu ekranında göster: antrenör animasyonların tekniğini onaylayınca true yapılır */
export const MOVES_FOR_ATHLETES = false;

export function MoveAvatar({ name, height = 230 }: { name: string; height?: number }) {
  const m = moveOf(name);
  const [t, setT] = useState(0);
  const [play, setPlay] = useState(true);
  const [slow, setSlow] = useState(false);
  const pos = useRef(0);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (v) setPlay(false); }).catch(() => {}); }, []);
  useEffect(() => {
    if (!m || !play) return;
    let raf = 0, last = 0;
    const len = moveLen(m);
    const tick = (now: number) => {
      const dt = last ? (now - last) / 1000 : 0;
      if (!last || dt >= 1 / 40) { last = now; pos.current = (pos.current + Math.min(dt, 0.1) * (slow ? 0.5 : 1)) % len; setT(pos.current); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [m, play, slow]);
  if (!m) return null;
  const v = viewOf(m);
  return (
    <View style={{ gap: 8 }}>
      <View accessible accessibilityRole="image" accessibilityLabel={`${name}: hareketi gösteren animasyon`} style={{ backgroundColor: C.bg, borderRadius: 14, padding: 8 }}>
        <Svg width="100%" height={height} viewBox={`${v.l} ${-v.top} ${v.w} ${v.h}`} preserveAspectRatio="xMidYMax meet">
          {drawMove(m, t).map((s, i) => s.k === 'l' ? <Line key={i} x1={s.a[0]} y1={-s.a[1]} x2={s.b[0]} y2={-s.b[1]} stroke={s.c} strokeWidth={s.w} strokeLinecap="round" />
            : s.k === 'c' ? <Circle key={i} cx={s.a[0]} cy={-s.a[1]} r={s.r} fill={s.c} stroke={s.s ?? 'none'} strokeWidth={s.w ?? 0} />
              : <Rect key={i} x={s.a[0]} y={-s.a[1]} width={s.w} height={s.h} rx={s.r ?? 0} fill={s.c} />)}
        </Svg>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <Chip text={play ? 'Durdur' : 'Oynat'} on={false} onPress={() => setPlay(!play)} />
        <Chip text="Yavaş" on={slow} onPress={() => setSlow(!slow)} />
        <Text style={{ flex: 1, fontFamily: F.r, fontSize: 12.5, color: C.text3 }}>Yandan görünüş, çizim.</Text>
      </View>
    </View>
  );
}
