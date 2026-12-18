// Basit vücut haritası (ön + arka). Bölgeye dokununca bölge ve taraf seçilir.
import Svg, { Circle, G, Rect, Text as SvgText } from 'react-native-svg';

import { REGIONS } from '@/data/injury';
import { C } from '@/theme';

type Spot = { k: string; x: number; y: number; side: 'Sağ' | 'Sol' | 'Orta' };
// Ön görünümde sporcunun sağı izleyicinin solunda; arka görünümde aynı tarafta.
const FRONT: Spot[] = [
  { k: 'bas', x: 100, y: 30, side: 'Orta' }, { k: 'gogus', x: 100, y: 92, side: 'Orta' }, { k: 'karin', x: 100, y: 148, side: 'Orta' },
  ...(['Sağ', 'Sol'] as const).flatMap((side) => {
    const s = side === 'Sağ' ? -1 : 1;
    return [
      { k: 'omuz', x: 100 + s * 34, y: 66, side }, { k: 'kol', x: 100 + s * 49, y: 128, side }, { k: 'el', x: 100 + s * 50, y: 204, side },
      { k: 'kasik', x: 100 + s * 11, y: 196, side }, { k: 'on_uyluk', x: 100 + s * 16, y: 246, side }, { k: 'diz', x: 100 + s * 16, y: 298, side },
      { k: 'kaval', x: 100 + s * 16, y: 344, side }, { k: 'ayak_bilegi', x: 100 + s * 16, y: 386, side }, { k: 'ayak', x: 100 + s * 18, y: 410, side },
    ];
  }),
];
const BACK: Spot[] = [
  { k: 'sirt', x: 100, y: 98, side: 'Orta' }, { k: 'bel', x: 100, y: 160, side: 'Orta' },
  ...(['Sağ', 'Sol'] as const).flatMap((side) => {
    const s = side === 'Sağ' ? 1 : -1;
    return [
      { k: 'kalca', x: 100 + s * 16, y: 200, side }, { k: 'hamstring', x: 100 + s * 16, y: 254, side },
      { k: 'baldir', x: 100 + s * 16, y: 330, side }, { k: 'asil', x: 100 + s * 16, y: 386, side },
    ];
  }),
];

function Figure({ dx }: { dx: number }) {
  const f = { fill: '#E6ECE9' };
  return (
    <G x={dx}>
      <Circle cx={100} cy={30} r={19} {...f} />
      <Rect x={92} y={47} width={16} height={12} {...f} />
      <Rect x={62} y={56} width={76} height={150} rx={22} {...f} />
      <Rect x={40} y={60} width={20} height={146} rx={10} {...f} />
      <Rect x={140} y={60} width={20} height={146} rx={10} {...f} />
      <Rect x={70} y={196} width={28} height={204} rx={13} {...f} />
      <Rect x={102} y={196} width={28} height={204} rx={13} {...f} />
      <Rect x={66} y={400} width={34} height={16} rx={8} {...f} />
      <Rect x={100} y={400} width={34} height={16} rx={8} {...f} />
    </G>
  );
}

export function BodyMap({ sel, onSel, marks = [], width = 320 }: {
  sel?: { region: string; side: string | null } | { region: string; side: string | null }[] | null; onSel?: (region: string, side: 'Sağ' | 'Sol' | 'Orta') => void;
  marks?: { region: string; side: string | null; tone: string }[]; width?: number;
}) {
  const spot = (s: Spot, dx: number) => {
    const on = (Array.isArray(sel) ? sel : sel ? [sel] : []).some((x) => x.region === s.k && (x.side ?? 'Orta') === s.side);
    const mark = marks.find((m) => m.region === s.k && (m.side ?? 'Orta') === s.side);
    return (
      <G key={`${dx}${s.k}${s.side}`} onPress={onSel ? () => onSel(s.k, s.side) : undefined}>
        <Circle cx={s.x + dx} cy={s.y} r={14} fill="transparent" />
        <Circle cx={s.x + dx} cy={s.y} r={on ? 9 : 7} fill={on ? C.bad : mark ? mark.tone : '#FFFFFF'} stroke={on ? C.bad : mark ? mark.tone : C.green} strokeWidth={2}
          accessibilityLabel={`${REGIONS[s.k]}${s.side === 'Orta' ? '' : ` ${s.side}`}`} />
      </G>
    );
  };
  return (
    <Svg width={width} height={width * (440 / 420)} viewBox="0 0 420 440" accessibilityLabel="Vücut haritası">
      <Figure dx={0} />
      <Figure dx={220} />
      <SvgText x={100} y={436} fontSize={12} fill={C.text3} textAnchor="middle">ÖN</SvgText>
      <SvgText x={320} y={436} fontSize={12} fill={C.text3} textAnchor="middle">ARKA</SvgText>
      <SvgText x={46} y={20} fontSize={10} fill={C.text4} textAnchor="middle">SAĞ</SvgText>
      <SvgText x={154} y={20} fontSize={10} fill={C.text4} textAnchor="middle">SOL</SvgText>
      <SvgText x={266} y={20} fontSize={10} fill={C.text4} textAnchor="middle">SOL</SvgText>
      <SvgText x={374} y={20} fontSize={10} fill={C.text4} textAnchor="middle">SAĞ</SvgText>
      {FRONT.map((s) => spot(s, 0))}
      {BACK.map((s) => spot(s, 220))}
    </Svg>
  );
}
