const THIGH = 42, SHANK = 41, TORSO = 50, UPPER = 28, FORE = 27, HEAD = 21;
const FLAT = [13, 0, 0];
const STAND = { h: [0, 89.8], t: 0, n: FLAT, f: FLAT, an: [2, 8], af: [2, 8] };
const SQUAT = { h: [-20, 46], t: 36 };
const DIP = { h: [-17, 62], t: 40, an: [-45, 10], af: [-45, 10] };
const REACH = { an: [168, 6], af: [168, 6] };
const at = (dx, p, dy = 0) => ({
    ...p, ...(p.h ? { h: [p.h[0] + dx, p.h[1] + dy] } : {}), ...(p.n ? { n: [p.n[0] + dx, p.n[1] + dy, p.n[2]] } : {}), ...(p.f ? { f: [p.f[0] + dx, p.f[1] + dy, p.f[2]] } : {}),
});
const swap = (p) => ({ ...p, n: p.f, f: p.n, an: p.af, af: p.an, pn: p.pf, pf: p.pn });
const SUPINE = { h: [0, 10], t: -90, hd: -90, n: [47, 0, 0], f: [47, 0, 0], an: [80, 6], af: [80, 6] };
const BRIDGE = { h: [-10.6, 41], t: -128, hd: -100, an: [70, 6], af: [70, 6] };
const SPLIT = { h: [0, 48], t: 6, n: [49, 0, 0], f: [-45, 0, 55], an: [-30, 75], af: [40, 80] };
const SPLIT_AIR = { h: [2, 104], t: 4, n: [20, 24, 35], f: [4, 20, 45], an: [0, 80], af: [0, 80] };
const MARCH = { n: [51, 46, 0], an: [-42, 80], af: [42, 85] };
const HUG = { n: [47, 71, 10], pn: [38, 104], pf: [36, 108] };
const WALL = { h: [-9.1, 81.2], t: 35, n: [-50, 0, 35], f: [14, 15, 0], pn: [67, 116], pf: [67, 122] };
const FLY = { h: [6, 122], t: 6, n: [14, 24, 45], f: [14, 24, 45], ...REACH };
const TOE = { h: [9, 96], t: 6, n: [13, 0, 45], f: [13, 0, 45], ...REACH };
const LAND = { h: [-15, 60], t: 36, n: FLAT, f: FLAT, an: [30, 30], af: [30, 30] };
const bridgeMarch = { base: { ...SUPINE, ...BRIDGE }, box: [-95, 75, 110], frames: [{ d: 0.5, w: 0.3 }, { d: 0.7, w: 0.3, n: [47, 74, 0] }, { d: 0.7, w: 0.3 }, { d: 0.7, w: 0.3, f: [47, 74, 0] }] };
const march = { base: { ...STAND, an: [0, 60], af: [0, 60] }, frames: [{ d: 0.4, w: 0.05 }, { d: 0.4, w: 0.25, ...MARCH }, { d: 0.4, w: 0.05 }, { d: 0.4, w: 0.25, ...swap({ ...MARCH, f: FLAT }) }] };
const dropSquat = { base: { ...STAND, h: [9, 96], n: [13, 0, 45], f: [13, 0, 45], ...REACH }, box: [-75, 75, 205], frames: [{ d: 0.8, w: 0.5 }, { d: 0.26, w: 0.9, ...SQUAT, h: [-17, 54], n: FLAT, f: FLAT, an: [-40, 12], af: [-40, 12] }] };
/** Anahtar: EXOS listesindeki İngilizce ad (birebir) */
export const MOVES = {
    'Body Weight Squat / Squat (body weight)': { base: STAND, frames: [{ d: 1.1, w: 0.3 }, { d: 1.4, w: 0.3, ...SQUAT, an: [88, 4], af: [88, 4] }] },
    'Goblet Squat': { base: { ...STAND, an: [22, 122], af: [22, 122] }, props: [{ k: 'kb' }], frames: [{ d: 1.1, w: 0.3 }, { d: 1.5, w: 0.3, ...SQUAT, t: 26, an: [40, 105], af: [40, 105] }] },
    'Front Squat - BB': { base: { ...STAND, an: [75, 163], af: [75, 163] }, props: [{ k: 'bar' }], frames: [{ d: 1.1, w: 0.4 }, { d: 1.6, w: 0.2, ...SQUAT, t: 24 }] },
    'Deadlift - Trap Bar': { base: { ...STAND, an: [2, 0], af: [2, 0] }, props: [{ k: 'bar' }], frames: [{ d: 1.1, w: 0.5 }, { d: 1.5, w: 0.4, h: [-22, 54], t: 48, hd: 32, an: [-8, 0], af: [-8, 0] }] },
    'RDL - 1 Arm KB': { base: { ...STAND, an: [6, 0], af: [0, 6] }, props: [{ k: 'kb' }], frames: [{ d: 1.1, w: 0.3 }, { d: 1.6, w: 0.3, h: [-23, 83], t: 74, hd: 62, an: [-6, 0], af: [4, 14] }] },
    'Swing - 1 Arm KB': { base: { ...STAND, t: -2, an: [86, 0], af: [60, 10] }, props: [{ k: 'kb' }], frames: [{ d: 0.5, w: 0.12 }, { d: 0.6, w: 0.05, h: [-22, 78], t: 62, hd: 45, an: [-46, 0], af: [-30, 8] }] },
    'Bench Press - BB': { base: { h: [8, 51], t: -90, n: [50, 0, 0], f: [50, 0, 0], pn: [-42, 105], pf: [-42, 105] }, props: [{ k: 'sehpa', x: -78, w: 98, h: 42 }, { k: 'bar' }], box: [-95, 75, 140], frames: [{ d: 1, w: 0.4 }, { d: 1.5, w: 0.2, pn: [-34, 65], pf: [-34, 65] }] },
    'Pull-Up': { base: { h: [-4, 91], t: 0, n: [4, 6, 55], f: [4, 6, 55], pn: [2, 198], pf: [2, 198] }, props: [{ k: 'barfiks', x: 2, y: 198 }], box: [-80, 80, 228], frames: [{ d: 1.5, w: 0.4 }, { d: 1.2, w: 0.35, h: [-3, 142], t: -8, hd: -4, n: [0, 57, 55], f: [0, 57, 55] }] },
    'Bicep Curls': { base: { ...STAND, an: [2, 6], af: [2, 6] }, props: [{ k: 'db' }], frames: [{ d: 1.4, w: 0.3 }, { d: 1, w: 0.3, an: [8, 132], af: [8, 132] }] },
    'Curl to OH Press - DB': { base: { ...STAND, an: [2, 6], af: [2, 6] }, props: [{ k: 'db' }], box: [-75, 75, 215], frames: [{ d: 1, w: 0.3 }, { d: 0.9, w: 0.2, an: [12, 138], af: [12, 138] }, { d: 0.9, w: 0.3, an: [174, 4], af: [174, 4] }, { d: 0.9, w: 0.1, an: [12, 138], af: [12, 138] }] },
    'Bent Over Row - Staggered Stance DB': { base: { ...STAND, h: [-14, 80], t: 62, hd: 50, n: [30, 0, 0], f: [-18, 0, 25], an: [0, 4], af: [0, 4] }, props: [{ k: 'db' }], frames: [{ d: 1.2, w: 0.3 }, { d: 0.8, w: 0.35, an: [-78, 84], af: [-78, 84] }] },
    'Reverse Lunge - Racked KB Ipsilateral': { base: { ...STAND, an: [22, 142], af: [2, 8] }, props: [{ k: 'kb' }], box: [-105, 60, 185], frames: [{ d: 1, w: 0.4 }, { d: 1.2, w: 0.3, h: [-36, 48], t: 8, f: [-81, 0, 55], af: [20, 20] }] },
    'Glute Bridge w/ Mini Band': { base: SUPINE, props: [{ k: 'band' }], box: [-95, 75, 110], frames: [{ d: 1.1, w: 0.3 }, { d: 0.9, w: 0.6, ...BRIDGE }] },
    'Glute Bridge Marching': bridgeMarch,
    'Quadruped Rocking': { base: { h: [-5, 46], t: 76, hd: 62, n: [-60, 2, 140], f: [-60, 2, 140], pn: [44, 4], pf: [44, 4] }, box: [-85, 85, 110], frames: [{ d: 1.3, w: 0.2 }, { d: 1.3, w: 0.4, h: [-38, 31], t: 75, hd: 62 }] },
    'Knee Hug - Alternating in Place': { base: { ...STAND, an: undefined, af: undefined, pn: [5, 78], pf: [5, 78] }, frames: [{ d: 0.6, w: 0.15 }, { d: 0.7, w: 0.6, ...HUG }, { d: 0.6, w: 0.15 }, { d: 0.7, w: 0.6, ...swap({ ...HUG, f: FLAT }) }] },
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
export const moveOf = (name) => (name ? MOVES[name] ?? null : null);
export const moveLen = (m) => m.frames.reduce((s, f) => s + f.d + (f.w ?? 0), 0);
const COL = { skin: '#D9A27E', skinF: '#B98362', shirt: '#00845A', shirtF: '#006645', leg: '#1B211E', legF: '#3A4440', shoe: '#F2B544', shoeF: '#C68F2E', hair: '#2A1D16', iron: '#4A5550', ironL: '#8B9691', line: '#D5DCD8', wood: '#CDB79B' };
const RAD = Math.PI / 180;
const mix = (a, b, k) => a + (b - a) * k;
const mixA = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
/** İki kemik: side +1 sola (diz öne), −1 sağa (dirsek geriye). Hedef uzaksa uzuv düz kalır. */
const joint = (a, b, l1, l2, side) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d0 = Math.hypot(dx, dy) || 0.001, d = Math.min(Math.max(d0, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
    const ux = dx / d0, uy = dy / d0, m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m));
    return [[a[0] + ux * m - uy * h * side, a[1] + uy * m + ux * h * side], [a[0] + ux * d, a[1] + uy * d]];
};
export function poseAt(m, time) {
    const full = (i) => { const { d: _, w: __, ...p } = m.frames[(i + m.frames.length) % m.frames.length]; return { ...m.base, ...p }; };
    let t = time % moveLen(m);
    for (let i = 0; i < m.frames.length; i++) {
        const f = m.frames[i], to = full(i);
        if (t < f.d) {
            const k = (1 - Math.cos((t / f.d) * Math.PI)) / 2, fr = full(i - 1);
            const opt = (a, b) => (a && b ? mixA(a, b, k) : b);
            return { h: mixA(fr.h, to.h, k), t: mix(fr.t, to.t, k), hd: mix(fr.hd ?? fr.t, to.hd ?? to.t, k), n: mixA(fr.n, to.n, k), f: mixA(fr.f, to.f, k), an: opt(fr.an, to.an), af: opt(fr.af, to.af), pn: opt(fr.pn, to.pn), pf: opt(fr.pf, to.pf) };
        }
        t -= f.d;
        if (t < (f.w ?? 0))
            return to;
        t -= f.w ?? 0;
    }
    return full(0);
}
