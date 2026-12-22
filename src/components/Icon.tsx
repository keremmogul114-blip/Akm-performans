import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'home' | 'calendar' | 'chart' | 'pulse' | 'gps' | 'ball' | 'users' | 'table'
  | 'upload' | 'back' | 'check' | 'logout' | 'sparkle' | 'file' | 'chevron' | 'bell' | 'user' | 'flag' | 'dumbbell' | 'plus' | 'trophy' | 'chat' | 'wallet' | 'heart'
  | 'pencil' | 'horn' | 'flame' | 'bolt' | 'medal' | 'repeat';

export function Icon({ name, size = 22, color = '#111413', stroke = 1.75 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  const p = { fill: 'none', stroke: color, strokeWidth: stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'plus' && (<><Rect {...p} x={3} y={3} width={18} height={18} rx={5} /><Path {...p} d="M12 8v8M8 12h8" /></>)}
      {name === 'trophy' && <Path {...p} d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />}
      {name === 'chat' && <Path {...p} d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />}
      {name === 'wallet' && (<><Rect {...p} x={3} y={6} width={18} height={14} rx={2} /><Path {...p} d="M3 10h18M16 15h2M7 6l9-3 1 3" /></>)}
      {name === 'dumbbell' && <Path {...p} d="M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12" />}
      {name === 'home' && <Path {...p} d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z" />}
      {name === 'calendar' && (<><Rect {...p} x={3} y={4} width={18} height={18} rx={2} /><Path {...p} d="M16 2v4M8 2v4M3 10h18" /></>)}
      {name === 'chart' && (<><Path {...p} d="M3 3v18h18" /><Path {...p} d="m7 15 4-4 3 3 5-6" /></>)}
      {name === 'pulse' && <Path {...p} d="M22 12h-4l-3 9L9 3l-3 9H2" />}
      {name === 'gps' && (<><Circle {...p} cx={12} cy={10} r={3} /><Path {...p} d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z" /></>)}
      {name === 'ball' && (<><Circle {...p} cx={12} cy={12} r={9} /><Path {...p} d="m12 7 4 3-1.5 5h-5L8 10Z" /></>)}
      {name === 'users' && (<><Circle {...p} cx={9} cy={8} r={4} /><Path {...p} d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M22 21c0-3-1.5-5-4-6" /></>)}
      {name === 'table' && (<><Rect {...p} x={3} y={4} width={18} height={16} rx={2} /><Path {...p} d="M3 10h18M3 15h18M9 4v16" /></>)}
      {name === 'upload' && <Path {...p} d="M12 16V4M7 9l5-5 5 5M5 20h14" />}
      {name === 'back' && <Path {...p} d="m15 18-6-6 6-6" />}
      {name === 'chevron' && <Path {...p} d="m9 18 6-6-6-6" />}
      {name === 'check' && <Path {...p} d="M20 6 9 17l-5-5" />}
      {name === 'logout' && <Path {...p} d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />}
      {name === 'sparkle' && <Path {...p} d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />}
      {name === 'file' && (<><Path {...p} d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8Z" /><Path {...p} d="M14 3v5h5" /></>)}
      {name === 'user' && (<><Circle {...p} cx={12} cy={8} r={4} /><Path {...p} d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>)}
      {name === 'flag' && <Path {...p} d="M5 21V4M5 4h11l-2 4 2 4H5" />}
      {name === 'heart' && <Path {...p} d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9Z" />}
      {name === 'pencil' && <Path {...p} d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4ZM13.5 6.5l4 4" />}
      {name === 'horn' && <Path {...p} d="M3 11v3l14 4V6L3 10v1ZM7 15.2V18a2 2 0 0 0 4 0v-1.7M20.5 10v4" />}
      {name === 'flame' && <Path {...p} d="M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2 1-3.5 2-4.5.3 1.6 1 2.4 2 3C11 9 10.5 6 12 3Z" />}
      {name === 'bolt' && <Path {...p} d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z" />}
      {name === 'medal' && (<><Circle {...p} cx={12} cy={15} r={6} /><Path {...p} d="M8.5 10 5 3h5l2 4 2-4h5l-3.5 7M12 13v4" /></>)}
      {name === 'repeat' && <Path {...p} d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" />}
      {name === 'bell' && <Path {...p} d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />}
    </Svg>
  );
}
