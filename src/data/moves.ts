// Hareket animasyonları: kod ile çizilen avatar (dışarıdan görsel ya da video alınmaz).
// Yandan görünüş, avatar sağa bakar. Birim ≈ cm, y yukarı, zemin 0. Ana pozlar arası yumuşak geçiş yapılır;
// diz ve dirsek iki kemikli çözümle bulunur, bu yüzden kol ve bacak boyu hiç değişmez.
type P2 = [number, number];
type Foot = [number, number, number]; // ayak ucu (basan nokta) x, y ve topuk kalkış açısı
type Pose = {
  h: P2; t: number; hd?: number; // kalça, gövde açısı (0 dik, + öne), baş açısı (yoksa gövdeyle aynı)
  n: Foot; f: Foot; // yakın / uzak ayak
  an?: P2; af?: P2; // yakın / uzak kol: üst kol açısı (0 aşağı, 90 öne, 180 yukarı), dirsek bükülmesi
  pn?: P2; pf?: P2; // ya da el noktası (bar, duvar, yer)
};
type Frame = Partial<Pose> & { d: number; w?: number }; // d: bu poza geliş süresi (0 = atla), w: bekleme (sn)
type Prop = { k: 'bar' | 'kb' | 'db' | 'band' } | { k: 'kutu' | 'sehpa'; x: number; w: number; h: number } | { k: 'barfiks'; x: number; y: number } | { k: 'duvar'; x: number };
export type Move = { base: Pose; frames: Frame[]; props?: Prop[]; box?: [number, number, number] }; // box: görünen alan [sol, sağ, üst]

const THIGH = 42, SHANK = 41, TORSO = 50, UPPER = 28, FORE = 27, HEAD = 21;
const FLAT: Foot = [13, 0, 0];
const STAND: Pose = { h: [0, 89.8], t: 0, n: FLAT, f: FLAT, an: [2, 8], af: [2, 8] };
const SQUAT: Partial<Pose> = { h: [-20, 46], t: 36 };
const DIP: Partial<Pose> = { h: [-17, 62], t: 40, an: [-45, 10], af: [-45, 10] };
const REACH: Partial<Pose> = { an: [168, 6], af: [168, 6] };
const at = (dx: number, p: Partial<Pose>, dy = 0): Partial<Pose> => ({
  ...p, ...(p.h ? { h: [p.h[0] + dx, p.h[1] + dy] as P2 } : {}), ...(p.n ? { n: [p.n[0] + dx, p.n[1] + dy, p.n[2]] as Foot } : {}), ...(p.f ? { f: [p.f[0] + dx, p.f[1] + dy, p.f[2]] as Foot } : {}),
});
const swap = (p: Partial<Pose>): Partial<Pose> => ({ ...p, n: p.f, f: p.n, an: p.af, af: p.an, pn: p.pf, pf: p.pn });

const SUPINE: Pose = { h: [0, 10], t: -90, hd: -90, n: [47, 0, 0], f: [47, 0, 0], an: [90, 0], af: [90, 0] };
const BRIDGE: Partial<Pose> = { h: [-10.6, 41], t: -128 };
const SPLIT: Partial<Pose> = { h: [0, 48], t: 6, n: [49, 0, 0], f: [-45, 0, 55], an: [-30, 75], af: [40, 80] };
const SPLIT_AIR: Partial<Pose> = { h: [2, 104], t: 4, n: [20, 24, 35], f: [4, 20, 45], an: [0, 80], af: [0, 80] };
const MARCH: Partial<Pose> = { n: [51, 46, 0], an: [-42, 80], af: [42, 85] };
const HUG: Partial<Pose> = { n: [47, 71, 10], pn: [38, 104], pf: [36, 108] };
const WALL: Pose = { h: [-9.1, 81.2], t: 35, n: [-50, 0, 35], f: [14, 15, 0], pn: [67, 116], pf: [67, 122] };
const FLY: Partial<Pose> = { h: [6, 122], t: 6, n: [14, 24, 45], f: [14, 24, 45], ...REACH };
const TOE: Partial<Pose> = { h: [9, 96], t: 6, n: [13, 0, 45], f: [13, 0, 45], ...REACH };
const LAND: Partial<Pose> = { h: [-15, 60], t: 36, n: FLAT, f: FLAT, an: [30, 30], af: [30, 30] };

const bridgeMarch: Move = { base: { ...SUPINE, ...BRIDGE }, box: [-95, 75, 110], frames: [{ d: 0.5, w: 0.3 }, { d: 0.7, w: 0.3, n: [47, 74, 0] }, { d: 0.7, w: 0.3 }, { d: 0.7, w: 0.3, f: [47, 74, 0] }] };
const march: Move = { base: { ...STAND, an: [0, 60], af: [0, 60] }, frames: [{ d: 0.4, w: 0.05 }, { d: 0.4, w: 0.25, ...MARCH }, { d: 0.4, w: 0.05 }, { d: 0.4, w: 0.25, ...swap({ ...MARCH, f: FLAT }) }] };
const dropSquat: Move = { base: { ...STAND, h: [9, 96], n: [13, 0, 45], f: [13, 0, 45], ...REACH }, box: [-75, 75, 205], frames: [{ d: 0.8, w: 0.5 }, { d: 0.26, w: 0.9, ...SQUAT, h: [-17, 54], n: FLAT, f: FLAT, an: [-40, 12], af: [-40, 12] }] };

/** Anahtar: EXOS listesindeki İngilizce ad (birebir) */
export const MOVES: Record<string, Move> = {
  'Body Weight Squat / Squat (body weight)': { base: STAND, frames: [{ d: 1.1, w: 0.3 }, { d: 1.4, w: 0.3, ...SQUAT, an: [88, 4], af: [88, 4] }] },
  'Goblet Squat': { base: { ...STAND, an: [22, 122], af: [22, 122] }, props: [{ k: 'kb' }], frames: [{ d: 1.1, w: 0.3 }, { d: 1.5, w: 0.3, ...SQUAT, t: 26, an: [40, 105], af: [40, 105] }] },
  'Front Squat - BB': { base: { ...STAND, an: [75, 163], af: [75, 163] }, props: [{ k: 'bar' }], frames: [{ d: 1.1, w: 0.4 }, { d: 1.6, w: 0.2, ...SQUAT, t: 24 }] },
  'Deadlift - Trap Bar': { base: { ...STAND, an: [2, 0], af: [2, 0] }, props: [{ k: 'bar' }], frames: [{ d: 1.1, w: 0.5 }, { d: 1.5, w: 0.4, h: [-21, 47], t: 50, hd: 35, an: [-12, 0], af: [-12, 0] }] },
  'RDL - 1 Arm KB': { base: { ...STAND, an: [6, 0], af: [0, 6] }, props: [{ k: 'kb' }], frames: [{ d: 1.1, w: 0.3 }, { d: 1.6, w: 0.3, h: [-23, 83], t: 74, hd: 62, an: [-6, 0], af: [40, 10] }] },
  'Swing - 1 Arm KB': { base: { ...STAND, t: -2, an: [86, 0], af: [60, 10] }, props: [{ k: 'kb' }], frames: [{ d: 0.5, w: 0.12 }, { d: 0.6, w: 0.05, h: [-22, 78], t: 62, hd: 45, an: [-46, 0], af: [-30, 8] }] },
  'Bench Press - BB': { base: { h: [8, 51], t: -90, n: [50, 0, 0], f: [50, 0, 0], pn: [-42, 105], pf: [-42, 105] }, props: [{ k: 'sehpa', x: -78, w: 98, h: 42 }, { k: 'bar' }], box: [-95, 75, 140], frames: [{ d: 1, w: 0.4 }, { d: 1.5, w: 0.2, pn: [-34, 65], pf: [-34, 65] }] },
  'Pull-Up': { base: { h: [-4, 94], t: 0, n: [6, 8, 55], f: [6, 8, 55], pn: [2, 198], pf: [2, 198] }, props: [{ k: 'barfiks', x: 2, y: 198 }], box: [-80, 80, 228], frames: [{ d: 1.5, w: 0.4 }, { d: 1.2, w: 0.35, h: [-2, 136], t: -10, hd: 0, n: [0, 51, 55], f: [0, 51, 55] }] },
  'Bicep Curls': { base: { ...STAND, an: [2, 6], af: [2, 6] }, props: [{ k: 'db' }], frames: [{ d: 1.4, w: 0.3 }, { d: 1, w: 0.3, an: [8, 132], af: [8, 132] }] },
  'Curl to OH Press - DB': { base: { ...STAND, an: [2, 6], af: [2, 6] }, props: [{ k: 'db' }], box: [-75, 75, 215], frames: [{ d: 1, w: 0.3 }, { d: 0.9, w: 0.2, an: [12, 138], af: [12, 138] }, { d: 0.9, w: 0.3, an: [174, 4], af: [174, 4] }, { d: 0.9, w: 0.1, an: [12, 138], af: [12, 138] }] },
  'Bent Over Row - Staggered Stance DB': { base: { ...STAND, h: [-14, 80], t: 62, hd: 50, n: [30, 0, 0], f: [-18, 0, 25], an: [0, 4], af: [0, 4] }, props: [{ k: 'db' }], frames: [{ d: 1.2, w: 0.3 }, { d: 0.8, w: 0.35, an: [-78, 84], af: [-78, 84] }] },
  'Reverse Lunge - Racked KB Ipsilateral': { base: { ...STAND, an: [22, 142], af: [2, 8] }, props: [{ k: 'kb' }], box: [-105, 60, 185], frames: [{ d: 1, w: 0.4 }, { d: 1.2, w: 0.3, h: [-36, 48], t: 8, f: [-81, 0, 55], af: [20, 20] }] },
  'Glute Bridge w/ Mini Band': { base: SUPINE, props: [{ k: 'band' }], box: [-95, 75, 110], frames: [{ d: 1.1, w: 0.3 }, { d: 0.9, w: 0.6, ...BRIDGE }] },
  'Glute Bridge Marching': bridgeMarch,
  'Quadruped Rocking': { base: { h: [-5, 46], t: 76, n: [-60, 2, 140], f: [-60, 2, 140], pn: [44, 4], pf: [44, 4] }, box: [-85, 85, 110], frames: [{ d: 1.3, w: 0.2 }, { d: 1.3, w: 0.4, h: [-38, 31], t: 75 }] },
  'Knee Hug - Alternating in Place': { base: { ...STAND, an: undefined, af: undefined, pn: [6, 85], pf: [6, 85] }, frames: [{ d: 0.6, w: 0.15 }, { d: 0.7, w: 0.6, ...HUG }, { d: 0.6, w: 0.15 }, { d: 0.7, w: 0.6, ...swap({ ...HUG, f: FLAT }) }] },
  'Pillar March - in Place / Marching (in place)': march,
  'CM Vertical Jump': { base: STAND, box: [-80, 80, 235], frames: [{ d: 0.5, w: 0.5 }, { d: 0.45, ...DIP }, { d: 0.2, ...TOE }, { d: 0.28, ...FLY }, { d: 0.28, ...TOE, an: [90, 20], af: [90, 20] }, { d: 0.18, w: 0.5, ...LAND }] },
  'CM Horizontal Jump': { base: { ...STAND, ...at(-70, { h: [0, 89.8], n: FLAT, f: FLAT }) }, box: [-105, 115, 200], frames: [{ d: 0, w: 0.6 }, { d: 0.45, ...at(-70, { ...DIP }) }, { d: 0.2, t: 28, h: [-42, 86], n: [-57, 0, 50], f: [-57, 0, 50], ...REACH }, { d: 0.28, t: 24, h: [4, 98], n: [20, 28, 10], f: [20, 28, 10], an: [100, 10], af: [100, 10] }, { d: 0.28, h: [42, 58], t: 40, n: [73, 0, 0], f: [73, 0, 0], an: [30, 20], af: [30, 20] }, { d: 0.15, w: 0.6, h: [42, 52], t: 42, n: [73, 0, 0], f: [73, 0, 0], an: [30, 30], af: [30, 30] }, { d: 0.6, w: 0.4, h: [60, 89], n: [73, 0, 0], f: [73, 0, 0] }] },
  'Box Jump': { base: { ...STAND, ...at(-55, { h: [0, 89.8], n: FLAT, f: FLAT }) }, props: [{ k: 'kutu', x: 12, w: 62, h: 40 }], box: [-100, 100, 225], frames: [{ d: 0, w: 0.6 }, { d: 0.45, ...at(-55, { ...DIP }) }, { d: 0.2, ...at(-55, TOE), t: 14 }, { d: 0.3, h: [6, 122], t: 24, n: [30, 62, 10], f: [30, 62, 10], an: [110, 10], af: [110, 10] }, { d: 0.22, w: 0.5, ...at(35, LAND, 40) }, { d: 0.6, w: 0.6, ...at(35, { h: [0, 89.8], n: FLAT, f: FLAT }, 40) }] },
  'Depth Jump': { base: { ...STAND, ...at(-62, { h: [0, 89.8], n: FLAT, f: FLAT }, 34) }, props: [{ k: 'kutu', x: -100, w: 58, h: 34 }], box: [-105, 90, 240], frames: [{ d: 0, w: 0.6 }, { d: 0.5, h: [-48, 118], n: [-16, 32, 0] }, { d: 0.32, h: [-3, 84], t: 12, n: [13, 0, 20], f: [13, 0, 20], an: [-20, 10], af: [-20, 10] }, { d: 0.14, h: [-14, 66], t: 32, n: FLAT, f: FLAT, an: [-45, 10], af: [-45, 10] }, { d: 0.18, ...TOE }, { d: 0.3, ...FLY, h: [6, 126], n: [14, 28, 45], f: [14, 28, 45] }, { d: 0.3, ...TOE, an: [90, 20], af: [90, 20] }, { d: 0.18, w: 0.5, ...LAND }, { d: 0.5, w: 0.4, h: [0, 89.8], n: FLAT, f: FLAT }] },
  'Drop Squat': dropSquat,
  'Split Squat Jump - Alternating': { base: { ...STAND, ...SPLIT }, frames: [{ d: 0.26, w: 0.25 }, { d: 0.22, h: [2, 82], n: [49, 0, 30], f: [-38, 0, 65], an: [0, 80], af: [0, 80] }, { d: 0.22, ...SPLIT_AIR }, { d: 0.26, w: 0.25, ...swap(SPLIT) }, { d: 0.22, h: [2, 82], f: [49, 0, 30], n: [-38, 0, 65], an: [0, 80], af: [0, 80] }, { d: 0.22, ...SPLIT_AIR }] },
  'Tall Pogos - bilateral': { base: { ...STAND, h: [3, 91], n: [13, 0, 18], f: [13, 0, 18], an: [-12, 70], af: [-12, 70] }, box: [-75, 75, 200], frames: [{ d: 0.2 }, { d: 0.2, h: [5, 112], n: [15, 17, 28], f: [15, 17, 28], an: [8, 80], af: [8, 80] }] },
  'Acceleration Wall Drills: Single Leg Exchange': { base: WALL, props: [{ k: 'duvar', x: 71 }], box: [-85, 95, 185], frames: [{ d: 0.24, w: 0.9 }, { d: 0.24, w: 0.9, n: WALL.f, f: WALL.n }] },
};
/** Animasyonu olan hareket mi */
export const moveOf = (name: string | null | undefined): Move | null => (name ? MOVES[name] ?? null : null);
export const moveLen = (m: Move) => m.frames.reduce((s, f) => s + f.d + (f.w ?? 0), 0);

// ---- Çizim ----
export type Shape =
  | { k: 'l'; a: P2; b: P2; w: number; c: string }
  | { k: 'c'; a: P2; r: number; c: string; s?: string; w?: number }
  | { k: 'r'; a: P2; w: number; h: number; c: string; r?: number };
const COL = { skin: '#D9A27E', skinF: '#B98362', shirt: '#00845A', shirtF: '#006645', leg: '#1B211E', legF: '#3A4440', shoe: '#F2B544', shoeF: '#C68F2E', hair: '#2A1D16', iron: '#4A5550', ironL: '#8B9691', line: '#D5DCD8', wood: '#CDB79B' };

const RAD = Math.PI / 180;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixA = <T extends number[]>(a: T, b: T, k: number) => a.map((v, i) => mix(v, b[i], k)) as T;
/** İki kemik: side +1 sola (diz öne), −1 sağa (dirsek geriye). Hedef uzaksa uzuv düz kalır. */
const joint = (a: P2, b: P2, l1: number, l2: number, side: 1 | -1): [P2, P2] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d0 = Math.hypot(dx, dy) || 0.001, d = Math.min(Math.max(d0, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const ux = dx / d0, uy = dy / d0, m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m));
  return [[a[0] + ux * m - uy * h * side, a[1] + uy * m + ux * h * side], [a[0] + ux * d, a[1] + uy * d]];
};

export function poseAt(m: Move, time: number): Pose {
  const full = (i: number): Pose => { const { d: _, w: __, ...p } = m.frames[(i + m.frames.length) % m.frames.length]; return { ...m.base, ...p }; };
  let t = time % moveLen(m);
  for (let i = 0; i < m.frames.length; i++) {
    const f = m.frames[i], to = full(i);
    if (t < f.d) {
      const k = (1 - Math.cos((t / f.d) * Math.PI)) / 2, fr = full(i - 1);
      const opt = (a?: P2, b?: P2) => (a && b ? mixA(a, b, k) : b);
      return { h: mixA(fr.h, to.h, k), t: mix(fr.t, to.t, k), hd: mix(fr.hd ?? fr.t, to.hd ?? to.t, k), n: mixA(fr.n, to.n, k), f: mixA(fr.f, to.f, k), an: opt(fr.an, to.an), af: opt(fr.af, to.af), pn: opt(fr.pn, to.pn), pf: opt(fr.pf, to.pf) };
    }
    t -= f.d;
    if (t < (f.w ?? 0)) return to;
    t -= f.w ?? 0;
  }
  return full(0);
}

export function skeleton(p: Pose) {
  const sh: P2 = [p.h[0] + TORSO * Math.sin(p.t * RAD), p.h[1] + TORSO * Math.cos(p.t * RAD)];
  const ha = (p.hd ?? p.t) * RAD, head: P2 = [sh[0] + HEAD * Math.sin(ha), sh[1] + HEAD * Math.cos(ha)];
  const leg = (f: Foot) => {
    const r = f[2] * RAD, rot = (x: number, y: number): P2 => [f[0] + x * Math.cos(r) + y * Math.sin(r), f[1] - x * Math.sin(r) + y * Math.cos(r)];
    const [knee, ankle] = joint(p.h, rot(-13, 7), THIGH, SHANK, 1);
    return { knee, ankle, want: rot(-13, 7), heel: rot(-18, 3.5), toe: rot(3, 3.5) };
  };
  const arm = (a?: P2, pt?: P2) => {
    if (pt) { const [el, hand] = joint(sh, pt, UPPER, FORE, -1); return { el, hand }; }
    const [u, b] = a ?? [0, 0], el: P2 = [sh[0] + UPPER * Math.sin(u * RAD), sh[1] - UPPER * Math.cos(u * RAD)], v = (u + b) * RAD;
    return { el, hand: [el[0] + FORE * Math.sin(v), el[1] - FORE * Math.cos(v)] as P2 };
  };
  return { sh, head, n: leg(p.n), f: leg(p.f), an: arm(p.an, p.pn), af: arm(p.af, p.pf) };
}

export function drawMove(m: Move, time: number): Shape[] {
  const p = poseAt(m, time), s = skeleton(p), out: Shape[] = [], props = m.props ?? [], has = (k: string) => props.some((x) => x.k === k);
  const [L, R] = m.box ?? [-80, 80, 185];
  const line = (a: P2, b: P2, w: number, c: string) => out.push({ k: 'l', a, b, w, c });
  line([L, -1], [R, -1], 2, COL.line);
  props.forEach((x) => {
    if (x.k === 'kutu') out.push({ k: 'r', a: [x.x, x.h], w: x.w, h: x.h, c: COL.wood, r: 3 });
    if (x.k === 'sehpa') { out.push({ k: 'r', a: [x.x, x.h], w: x.w, h: 7, c: COL.iron, r: 3 }); line([x.x + 12, x.h - 7], [x.x + 12, 0], 5, COL.ironL); line([x.x + x.w - 14, x.h - 7], [x.x + x.w - 14, 0], 5, COL.ironL); }
    if (x.k === 'duvar') out.push({ k: 'r', a: [x.x, 170], w: 8, h: 170, c: COL.ironL });
  });
  const leg = (l: typeof s.n, far: boolean) => {
    line(p.h, l.knee, far ? 14 : 16, far ? COL.legF : COL.leg); line(l.knee, l.ankle, far ? 10 : 11.5, far ? COL.legF : COL.leg);
    line(l.heel, l.toe, 7, far ? COL.shoeF : COL.shoe);
    if (has('band')) { const q: P2 = [mix(p.h[0], l.knee[0], 0.82), mix(p.h[1], l.knee[1], 0.82)], dx = (l.knee[0] - p.h[0]) / THIGH, dy = (l.knee[1] - p.h[1]) / THIGH; if (!far) line([q[0] - dy * 8, q[1] + dx * 8], [q[0] + dy * 8, q[1] - dx * 8], 5, COL.shoe); }
  };
  const arm = (a: typeof s.an, far: boolean) => {
    line(s.sh, [mix(s.sh[0], a.el[0], 0.45), mix(s.sh[1], a.el[1], 0.45)], far ? 10 : 12, far ? COL.shirtF : COL.shirt);
    line([mix(s.sh[0], a.el[0], 0.5), mix(s.sh[1], a.el[1], 0.5)], a.el, far ? 7.5 : 8.5, far ? COL.skinF : COL.skin); line(a.el, a.hand, far ? 7 : 8, far ? COL.skinF : COL.skin);
  };
  const bell = (h: P2) => { out.push({ k: 'c', a: h, r: 5, c: 'none', s: COL.iron, w: 3 }); out.push({ k: 'c', a: [h[0], h[1] - 11], r: 8.5, c: COL.iron }); };
  const dumb = (h: P2) => out.push({ k: 'c', a: h, r: 7, c: COL.iron, s: COL.ironL, w: 2 });
  arm(s.af, true); if (has('db')) dumb(s.af.hand);
  leg(s.f, true);
  line(p.h, s.sh, 21, COL.shirt);
  line(s.sh, s.head, 8, COL.skin);
  out.push({ k: 'c', a: s.head, r: 11.5, c: COL.skin });
  { // burun önde, saç arkada: baktığı yön belli olsun
    const a = (p.hd ?? p.t) * RAD, up: P2 = [Math.sin(a), Math.cos(a)], back: P2 = [-Math.cos(a), Math.sin(a)];
    out.push({ k: 'c', a: [s.head[0] - back[0] * 11.5 - up[0], s.head[1] - back[1] * 11.5 - up[1]], r: 2.8, c: COL.skin });
    out.push({ k: 'c', a: [s.head[0] + up[0] * 4 + back[0] * 5, s.head[1] + up[1] * 4 + back[1] * 5], r: 9, c: COL.hair });
  }
  leg(s.n, false);
  if (has('bar')) out.push({ k: 'c', a: s.an.hand, r: 17, c: COL.iron, s: COL.ironL, w: 2.5 });
  if (has('kb')) bell(s.an.hand);
  if (has('db')) dumb(s.an.hand);
  arm(s.an, false);
  if (has('barfiks')) { const b = props.find((x) => x.k === 'barfiks') as { x: number; y: number }; out.push({ k: 'c', a: [b.x, b.y], r: 6, c: COL.iron, s: COL.ironL, w: 2 }); }
  if (has('bar')) out.push({ k: 'c', a: s.an.hand, r: 4, c: COL.ironL });
  return out;
}
export const viewOf = (m: Move) => { const [l, r, top] = m.box ?? [-80, 80, 185]; return { l, top, w: r - l, h: top + 10 }; };
