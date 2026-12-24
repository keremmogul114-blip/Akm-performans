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
const bridgeMarch = { base: { ...SUPINE, ...BRIDGE }, box: [-95, 75, 110], frames: [{ d: 0.5, w: 0.3 }, { d: 0.7, w: 0.3, n: [42.4,94.7,-88] }, { d: 0.7, w: 0.3 }, { d: 0.7, w: 0.3, f: [42.4,94.7,-88] }] };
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
// ---- 2. grup ----
const RACK=[22,142],DRV=[48,70],DOWN=[2,8];
const TOPS={h:[0,80],t:4,n:[49,0,0],f:[-45,0,50]},BOTS={h:[0,48],t:8,n:[49,0,0],f:[-45,0,55]};
const S58={...STAND,...at(-58,{h:[0,89.8],n:FLAT,f:FLAT})},MIDF={h:[-32,85],t:4,n:[-6,14,8],f:[-45,0,25]};
const LATM={n:[13,12,0],h:[-3,86],t:6},LATB={h:[-20,50],t:38,hd:14};
const HAM1={h:[-8,84],t:80,hd:68,n:FLAT,f:[-97,70,92],an:[98,2],af:[98,2]};
const BND={h:[-14,64],t:36,hd:14},UPK={h:[2,101],t:0,n:[53,57,0],f:[14,10,32],an:[-38,80],af:[40,85]};
Object.assign(MOVES,{
'Split Squat - 1 Arm KB Racked Contralateral':{base:{...STAND,...TOPS,an:DOWN,af:RACK},frames:[{d:1.1,w:.3},{d:1.3,w:.3,...BOTS}]},
'Split Squat - 1 Arm KB Racked Ipsilateral w/ Free Arm Driver':{base:{...STAND,...TOPS,an:RACK,af:[-20,20]},frames:[{d:1.1,w:.3},{d:1.3,w:.3,...BOTS,af:DRV}]},
'Split Squat - 1 Arm KB Suitcase Carry Ipsilateral w/ Free Arm Driver':{base:{...STAND,...TOPS,an:[2,2],af:[-20,20]},frames:[{d:1.1,w:.3},{d:1.3,w:.3,...BOTS,af:DRV}]},
'Forward Lunge - 1 Arm KB Rack Ipsilateral w/ Free Arm Driver':{base:{...S58,an:RACK,af:DOWN},box:[-95,85,185],frames:[{d:.5,w:.5},{d:.45,...MIDF},{d:.6,w:.3,...BOTS,af:DRV},{d:.6,...MIDF}]},
'Front Squat - 1 Arm KB Racked':{base:{...STAND,an:RACK,af:DOWN},frames:[{d:1.1,w:.3},{d:1.5,w:.3,...SQUAT,t:26,hd:10,an:[34,135],af:[70,10]}]},
'Step Up - 1 Arm KB Rack Ipsilateral w/ Free Arm Driver':{base:{...STAND,h:[-9,89],n:[40,40,0],f:[0,0,0],an:RACK,af:[20,20]},props:[{k:'kutu',x:14,w:52,h:40}],box:[-60,90,240],frames:[{d:.6,w:.5},{d:.7,h:[18,100],t:20,hd:8,f:[-4,14,45],af:[0,30]},{d:.55,w:.5,h:[27,129.8],f:[78,86,0],af:[40,85]},{d:.7,h:[18,100],t:20,hd:8,f:[-4,14,45],af:[0,30]}]},
'Lateral Squat - 1 Arm KB Racked Ipsilateral w/ Free Arm Driver':{base:{...STAND,h:[-2,79],an:RACK,af:DOWN},frames:[{d:1.1,w:.3},{d:1.3,w:.3,...LATB,af:[60,20]}]},
'Lateral Lunge - 1 Arm KB Rack Ipsilateral w/ Free Arm Driver':{base:{...STAND,an:RACK,af:DOWN},frames:[{d:.5,w:.4},{d:.4,...LATM},{d:.6,w:.3,...LATB,af:[60,20]},{d:.55,...LATM}]},
'Lateral Lunge - Alternating':{base:{...STAND},frames:[{d:.45,w:.2},{d:.4,...LATM},{d:.6,w:.3,...LATB,an:[70,10],af:[70,10]},{d:.5,...LATM},{d:.45,w:.2},{d:.4,...LATM,n:FLAT,f:[13,12,0]},{d:.6,w:.3,...LATB,an:[70,10],af:[70,10]},{d:.5,...LATM,n:FLAT,f:[13,12,0]}]},
'Deadlift - Staggered Stance Hex Bar':{base:{...STAND,h:[2,89],n:[19,0,0],f:[-6,0,28],an:[2,0],af:[2,0]},frames:[{d:1.1,w:.5},{d:1.5,w:.4,h:[-21,55],t:49,hd:32,an:[-8,0],af:[-8,0]}]},
'RDL - Staggered Stance 1 Arm KB Contralateral w/ Free Arm Driver (**emphasize rotation)':{base:{...STAND,h:[4,89],n:[18,0,0],f:[-14,0,35],an:[0,6],af:[4,0]},frames:[{d:1.1,w:.3},{d:1.6,w:.3,h:[-20,81],t:72,hd:60,an:[-55,30],af:[0,0]}]},
'NCM Vertical Jump':{base:{...STAND,...DIP},box:[-80,80,235],frames:[{d:.7,w:1.1},{d:.2,...TOE},{d:.28,...FLY},{d:.28,...TOE,an:[90,20],af:[90,20]},{d:.18,w:.5,...LAND},{d:.5,w:.3,h:[0,89.8],t:0,n:FLAT,f:FLAT,an:[2,8],af:[2,8]}]},
'Tall Pogos - unilateral':{base:{...STAND,h:[3,91],n:[13,0,18],f:[-6,32,50],an:[-12,70],af:[-12,70]},box:[-75,75,200],frames:[{d:.2},{d:.2,h:[5,109],n:[15,14,28],f:[-4,50,50],an:[8,80],af:[8,80]}]},
'Drop Squat - 2 to 1 Leg':{base:{...STAND,h:[9,96],n:[13,0,45],f:[13,0,45],...REACH},box:[-75,75,205],frames:[{d:.8,w:.5},{d:.26,w:1,...BND,n:FLAT,f:[-24,24,55],an:[-40,12],af:[-40,12]}]},
'Split Squat Jump - Non-Countermovement':{base:{...STAND,...SPLIT,an:[-30,20],af:[-30,20]},box:[-85,85,235],frames:[{d:.4,w:1},{d:.2,h:[2,86],n:[49,0,35],f:[-38,0,65],an:[90,20],af:[90,20]},{d:.26,h:[4,112],t:3,n:[40,26,35],f:[-34,24,60],...REACH},{d:.26,h:[2,82],n:[49,0,20],f:[-40,0,60],an:[80,20],af:[80,20]},{d:.18,w:.4,...SPLIT,an:[20,20],af:[20,20]}]},
'CM Vertical Hurdle Jump':{base:{...STAND,...at(-52,{h:[0,89.8],n:FLAT,f:FLAT})},props:[{k:'engel',x:0,h:32}],box:[-100,95,230],frames:[{d:0,w:.6},{d:.45,...at(-52,{...DIP})},{d:.2,...at(-48,TOE),t:12},{d:.27,h:[-2,128],t:20,n:[14,58,15],f:[14,58,15],an:[120,10],af:[120,10]},{d:.3,...at(48,{...TOE,n:[13,0,12],f:[13,0,12]}),h:[42,84],t:14,an:[70,20],af:[70,20]},{d:.15,w:.6,...at(42,LAND)},{d:.6,w:.5,...at(42,{h:[0,89.8],n:FLAT,f:FLAT})}]},
'Linear Hop - Countermovement to Box':{base:{...STAND,...at(-52,{h:[0,89.8],n:FLAT}),f:[-52,24,45]},props:[{k:'kutu',x:12,w:62,h:28}],box:[-100,100,215],frames:[{d:0,w:.6},{d:.45,...at(-52,{h:[-14,68],t:34,n:FLAT,f:[-26,26,55]}),an:[-45,10],af:[-45,10]},{d:.2,...at(-50,{h:[9,95],n:[13,0,42],f:[34,32,10]}),t:12,an:[120,10],af:[120,10]},{d:.28,h:[4,112],t:18,n:[24,46,12],f:[4,52,45],an:[110,10],af:[110,10]},{d:.2,w:.7,h:[22,92],t:34,n:[48,28,0],f:[10,50,50],an:[30,30],af:[30,30]},{d:.6,w:.5,h:[35,117.8],n:[48,28,0],f:[48,28,0]}]},
'Lateral Bound - Stabilize':{base:{...STAND,...BND,n:[-14,24,55],f:FLAT,an:[40,60],af:[-30,40]},box:[-60,60,200],frames:[{d:.25,w:.8},{d:.22,h:[4,88],t:14,n:[14,20,10],f:[13,0,35],an:[20,60],af:[20,60]},{d:.24,h:[2,102],t:8,n:[14,20,8],f:[2,26,30],an:[30,60],af:[30,60]},{d:.24,w:.9,n:FLAT,f:[-14,24,55],an:[-30,40],af:[40,60]},{d:.22,h:[4,88],t:14,f:[14,20,10],n:[13,0,35],an:[20,60],af:[20,60]},{d:.24,h:[2,102],t:8,f:[14,20,8],n:[2,26,30],an:[30,60],af:[30,60]}]},
'Acceleration Wall Drills: 1 Leg Iso Hold':{base:WALL,props:[{k:'duvar',x:71}],box:[-85,95,185],frames:[{d:0,w:3}]},
'Acceleration Wall Drills: 1 Leg Load & Lift':{base:WALL,props:[{k:'duvar',x:71}],box:[-85,95,185],frames:[{d:.3,w:.7},{d:.7,w:.2,f:[-36,1,40]}]},
'Acceleration Wall Drills: Double Leg Exchange':{base:WALL,props:[{k:'duvar',x:71}],box:[-85,95,185],frames:[{d:.24,w:1},{d:.24,w:.03,n:WALL.f,f:WALL.n}]},
'Skipping (in place)':{base:{...STAND,an:[0,70],af:[0,70]},box:[-80,80,195],frames:[{d:.2,h:[2,87],n:[13,0,8],f:[13,0,8]},{d:.22,w:.04,...UPK},{d:.2,h:[2,87],n:[13,0,8],f:[13,0,8]},{d:.22,w:.04,...swap(UPK),h:[2,101],t:0}]},
'Jumping Jacks':{base:{...STAND,h:[-1,88]},box:[-60,60,225],frames:[{d:.16},{d:.17,h:[1,99],n:[13,10,25],f:[13,10,25]},{d:.16,w:.02,h:[-2,82],n:[13,0,5],f:[13,0,5]},{d:.17,h:[1,99],n:[13,10,25],f:[13,10,25]}]},
'Inverted Hamstring w/ Arm Reach':{base:{...STAND},box:[-112,95,190],frames:[{d:.8,w:.3},{d:1.2,w:.6,...HAM1},{d:.9,w:.3},{d:1.2,w:.6,...swap(HAM1),h:HAM1.h,t:HAM1.t,hd:HAM1.hd}]},
'Forward Lunge with Reach':{base:S58,box:[-95,85,205],frames:[{d:.5,w:.4},{d:.45,...MIDF,an:[60,15],af:[60,15]},{d:.6,w:.6,...BOTS,t:0,...REACH},{d:.6,...MIDF,an:[60,15],af:[60,15]}]},
});
// ---- 3. grup: mini bant, kalça, ısınma ----
const S0=Math.round(1.96*.68*100)/100, HANG=[5,78];
const ARMT={an:undefined,af:undefined};
const QS={h:[-9,74],t:20,hd:8,n:FLAT,f:FLAT,an:[28,95],af:[28,95]};
const latWalk=(base,up,w,lift)=>{const F=[],a=1.25;let x=-w; // iki adım sola, iki adım sağa
 const put=(px,l,r,ny,fy,d,wt=0)=>F.push({d,w:wt,px,fx:[l,r],n:[13+(ny?lift[0]:0),ny,0],f:[13+(fy?lift[0]:0),fy,0]});
 for(let k=0;k<2;k++){put(x-.7,x+a,x-a,lift[1],0,up[0],up[1]);put(x+w/2,x+w+a,x-a,0,0,up[2]);put(x+w+.7,x+w+a,x-a+w*.5,0,lift[1],up[0],up[1]);x+=w;put(x,x+a,x-a,0,0,up[2])}
 for(let k=0;k<2;k++){put(x+.7,x+a,x-a,0,lift[1],up[0],up[1]);put(x-w/2,x+a,x-w-a,0,0,up[2]);put(x-w-.7,x+a-w*.5,x-w-a,lift[1],0,up[0],up[1]);x-=w;put(x,x+a,x-a,0,0,up[2])}
 return {base,frames:F}};
const fwdWalk=(base,n,len,o)=>{const F=[];let zn=-len*n/2,zf=zn; // n adım ileri; döngü başa keser
 F.push({d:0,w:.25,h:[zn-13+(o.hz??0),o.h],n:[zn,0,0],f:[zf,0,0]});
 for(let k=0;k<n;k++){const L=k%2===0,s=L?zf:zn,z=s+len*(k===0||k===n-1?(k===0?.5:1):1),A=L?'n':'f',B=L?'f':'n';
  F.push({d:o.d[0],w:o.d[1],h:[s-12+(o.hz??0),o.h],[A]:[s+o.lift[0],o.lift[1],o.lift[2]??0],[B]:[s,0,0],px:L?-.45:.45,...(o.arm?{[L?'an':'af']:o.arm[0],[L?'af':'an']:o.arm[1]}:{})});
  F.push({d:o.d[2],h:[(s+z)/2-11+(o.hz??0),o.h],[A]:[z,0,0],[B]:[s,0,22],px:0,...(o.arm?{an:o.arm[2],af:o.arm[2]}:{})});
  if(L)zn=z;else zf=z}
 const e=Math.max(zn,zf);F.push({d:o.d[0],w:.35,h:[e-13+(o.hz??0),o.h],n:[e,0,0],f:[e,0,0],px:0,...(o.arm?{an:o.arm[2],af:o.arm[2]}:{})});
 return {base,box:[-len*n/2-45,len*n/2+45,190],frames:F}};
const HUGK=dz=>({h:[dz,89.8],t:0,n:[47+dz,71,10],f:[13+dz,0,0],pn:[38+dz,104],pf:[36+dz,108],hx:[1.75,.65],px:-.5});
const STK=dz=>({h:[dz,89.8],t:0,n:[13+dz,0,0],f:[13+dz,0,0],pn:[5+dz,78],pf:[5+dz,78],hx:[2.5,-2.5],px:0});
const LUNT={...BOTS,t:2,pn:[50,92],pf:[50,92],hx:[1.7,-1.7]};
const TOES={h:[-12,88],t:126,hd:140,pn:[17,9],pf:[17,9]},DEEP={h:[-17,38],t:46,hd:20,pn:[17,9],pf:[17,9]};
const PLK={h:[26,40],t:73,hd:60,pn:[67,3],pf:[67,3],n:[-55,0,70],f:[-55,0,70]};
const WG={base:{...STAND,...ARMT,h:[-2,36],t:68,hd:40,n:[49,0,0],f:[-62,0,62],pn:[42,14],pf:[46,3],hx:[.9,-1.9],yaw:0},box:[-90,90,140]};
const HAMH={...HAM1,...ARMT};
const LEGUP=[30,66,0];
Object.assign(MOVES,{
'Glute Bridge - 1 Leg w/ Leg Lock':{base:{...SUPINE,...ARMT,f:[-25.0,87.9,-160],pn:[-24,66],pf:[-24,62],hx:[-.35,-1.6]},box:[-95,75,110],frames:[{d:1.1,w:.3},{d:.9,w:.6,h:[-10.6,37],t:-124,hd:-100,f:[-36.8,111.5,-155],pn:[-38,84],pf:[-38,80]}]},
'Glute Bridge – 1 Leg w/ Activation':{base:{...SUPINE,f:[37.1,74.0,-98]},box:[-95,75,110],frames:[{d:1.1,w:.3},{d:.9,w:.7,...BRIDGE,f:[34.6,102.2,-100]}]},
'Glute Bridge - 1 Leg w/ Hip Flexion-Extension':{base:{...SUPINE,...BRIDGE},box:[-95,95,120],frames:[{d:.9,w:.35,f:[80,69,-75]},{d:.9,w:.35,f:[5.5,109.1,-112]}]},
'Glute Bridge – Supine Straight Leg Marching w/ Hip Flexion':{base:{...SUPINE,...BRIDGE},box:[-95,95,135],frames:[{d:.5,w:.2},{d:.8,w:.3,n:[-12.6,134.5,-160]},{d:.8,w:.2},{d:.8,w:.3,f:[-12.6,134.5,-160]}]},
'Mini Band - External Rotation':{base:{...STAND,...QS,kn:[2,2]},frames:[{d:.8,w:.2},{d:.7,w:.5,kn:[30,30]}]},
'Int./Ext. Rotation - 2 Legs w/ Mini-band':{base:{...STAND,...QS,kn:[4,4]},frames:[{d:.8,w:.25,kn:[-18,-18]},{d:.9,w:.4,kn:[30,30]}]},
'1 Leg Hip-Abduction: Standing w/o mini-band':{base:{...STAND,n:FLAT,f:FLAT,px:-.7,fx:[1.1,-1.1],toe:[0,3]},frames:[{d:.9,w:.15,n:[13,3,0]},{d:.8,w:.45,n:[11,13,0],fx:[4.6,-1.1],lean:-5}]},
'1 Leg Abduction with mini-band':{base:{...STAND,px:-.7,fx:[1.1,-1.1],toe:[0,3]},frames:[{d:.9,w:.15,n:[13,3,0]},{d:.8,w:.45,n:[11,10,0],fx:[3.9,-1.1],lean:-4}]},
'Mini Band – 3 Way Hlp':{base:{...STAND,h:[-3,86],t:6,n:[13,3,0],px:-.7,fx:[1.1,-1.1],toe:[0,3]},frames:[{d:.45,w:.1},{d:.45,w:.3,n:[38,6,-12]},{d:.45,w:.1},{d:.45,w:.3,n:[11,7,0],fx:[3.8,-1.1]},{d:.45,w:.1},{d:.45,w:.3,n:[-18,6,28]}]},
'Lateral Talk Walk with mini-band':latWalk({...STAND},[.24,0,.26],1.9,[0,5]),
'Lateral March w/ Mini-band':latWalk({...STAND,an:[0,70],af:[0,70]},[.34,.12,.3],1.9,[26,34]),
'Lateral Marching':latWalk({...STAND,an:[0,70],af:[0,70]},[.34,.12,.3],2.1,[36,44]),
'Tall Walk with mini-band':fwdWalk({...STAND},6,17,{h:89.8,d:[.26,0,.26],lift:[10,5,0]}),
'Low March w/ Mini-band':fwdWalk({...STAND,t:24,hd:10,an:[20,80],af:[20,80]},6,17,{h:73,hz:-6,d:[.3,.06,.28],lift:[14,16,0]}),
'Linear March - Tall w/o Mini-band':fwdWalk({...STAND,an:[0,70],af:[0,70]},4,30,{h:89.8,d:[.4,.2,.34],lift:[38,46,0],arm:[[-42,80],[42,85],[0,70]]}),
'Jumping Rope / Jump Rope':{base:{...STAND,h:[1,88],n:[13,0,12],f:[13,0,12],an:[8,48],af:[8,48]},box:[-75,75,212],frames:[0,1,2,3].flatMap(()=>[{d:.23,h:[2,97],n:[13,8,22],f:[13,8,22]},{d:.23}])},
'Quad Stretch + Reach':{base:{...STAND,...ARMT,...STK(0)},box:[-80,80,220],frames:[{d:.6,w:.2},{d:.8,w:.9,f:[-38,74,150],pf:[-26,80],pn:[6,196],hx:[1.7,-1.4],px:.5},{d:.7,w:.2},{d:.8,w:.9,n:[-38,74,150],pn:[-26,80],pf:[6,196],hx:[1.4,-1.7],px:-.5}]},
'Forward Lunge + Side Reach':{base:{...S58,an:[160,8],af:[160,8],lean:0},box:[-95,85,205],frames:[{d:.5,w:.3},{d:.45,...MIDF},{d:.6,w:.2,...BOTS,t:0},{d:.6,w:.6,...BOTS,t:0,lean:24},{d:.5,...BOTS,t:0},{d:.6,...MIDF}]},
'Reverse Lunge + Side Reach':{base:{...STAND,h:[36,89.8],n:[49,0,0],f:[49,0,0],an:[160,8],af:[160,8],lean:0},box:[-85,95,205],frames:[{d:.5,w:.3},{d:.45,h:[20,84],t:4,f:[-2,12,30]},{d:.6,w:.2,...BOTS,t:0},{d:.6,w:.6,...BOTS,t:0,lean:24},{d:.5,...BOTS,t:0},{d:.6,h:[20,84],t:4,f:[-2,12,30]}]},
'Forward Lunge + Thoracic Rotation':{base:{...S58,an:[62,46],af:[62,46],yaw:0},box:[-95,85,185],frames:[{d:.5,w:.3},{d:.45,...MIDF},{d:.6,w:.15,...BOTS,t:4},{d:.7,w:.5,...BOTS,t:4,yaw:58},{d:.6,...BOTS,t:4},{d:.6,...MIDF}]},
'Forward Lunge + Side Reach + Knee Hug':{base:{...S58,...ARMT,...STK(-58),lean:0},box:[-95,85,205],frames:[{d:.5,w:.2},{d:.6,w:.5,...HUGK(-58)},{d:.7,w:.1,...BOTS,t:0,pn:[8,178],pf:[8,178],hx:[1.9,-1.9],px:0},{d:.6,w:.6,...BOTS,t:0,pn:[8,166],pf:[8,176],hx:[4,1.4],px:0,lean:24},{d:.5,...BOTS,t:0,pn:[8,178],pf:[8,178],hx:[1.9,-1.9],px:0},{d:.8,...STK(-58)}]},
'Knee Hug to Lunge w/ Twist':{base:{...S58,...ARMT,...STK(-58),yaw:0},box:[-95,85,185],frames:[{d:.5,w:.2},{d:.6,w:.5,...HUGK(-58)},{d:.75,w:.15,...LUNT},{d:.6,w:.5,...LUNT,pn:[27,94],pf:[33,94],hx:[5.2,3],yaw:52},{d:.5,...LUNT},{d:.8,...STK(-58)}]},
"Inverted Hamstring Stretch + Arms (T's)":{base:{...STAND,lat:88,px:0},box:[-112,85,190],frames:[{d:.8,w:.3},{d:1.2,w:.6,...HAM1,px:.6},{d:.9,w:.3},{d:1.2,w:.6,...swap(HAM1),h:HAM1.h,t:HAM1.t,hd:HAM1.hd,px:-.6}]},
'Inverted Hamstring Stretch + Knee Hug / Inverted Hamstring Stretch Knee Hugs':{base:{...STAND,...ARMT,...STK(0)},box:[-112,95,190],frames:[{d:.7,w:.2},{d:.7,w:.6,...HUGK(0)},{d:1.2,w:.6,...HAMH,n:HAM1.f,f:FLAT,px:-.6,pn:[92,95],pf:[92,95],hx:[1.9,-1.9]},{d:1.1,w:.1}]},
'Inverted Hamstring - w/ Diagonal Arm Reach / Inverted Hamstring Stretch + Diagonal Reach':{base:{...STAND,...ARMT,...STK(0),yaw:0},box:[-112,75,190],frames:[{d:.8,w:.3},{d:1.2,w:.6,...HAMH,hd:80,px:.6,yaw:24,pf:[34,34],pn:[-6,84],hx:[2.9,2.6]},{d:1,w:.3},{d:1.2,w:.6,...HAMH,n:HAM1.f,f:FLAT,hd:80,px:-.6,yaw:-24,pn:[34,34],pf:[-6,84],hx:[-2.6,-2.9]}]},
'Toe Touch, Squat and Reach':{base:{...STAND,...ARMT,pn:[2,76],pf:[2,76],hx:[2.4,-2.4]},box:[-80,80,205],frames:[{d:.8,w:.3},{d:1.1,w:.4,...TOES,hx:[1.7,-1.7]},{d:.9,w:.3,...DEEP,hx:[1.1,-1.1]},{d:.9,w:.5,h:[-19,40],t:20,hd:4,pn:[8,131],pf:[8,131],hx:[2,-2]},{d:1,w:.3,pn:[8,197],pf:[8,197],hx:[2,-2]}]},
'Deep Squat + Hamstring Stretch':{base:{...STAND,...ARMT,...DEEP,hx:[1.1,-1.1]},frames:[{d:1,w:.6},{d:1.2,w:.7,...TOES,h:[-11,84],hx:[1.7,-1.7]}]},
'Hand Walks':{base:{...STAND,...ARMT},box:[-112,112,185],frames:[{d:0,w:.4,h:[-68,89.8],n:[-55,0,0],f:[-55,0,0],pn:[-64,76],pf:[-64,76],hx:[2.4,-2.4]},{d:.9,w:.1,h:[-78,86],t:128,hd:130,n:[-55,0,0],f:[-55,0,0],pn:[-32,4],pf:[-32,4],hx:[1.8,-1.8]},{d:.4,h:[-62,82],t:122,hd:112,n:[-55,0,22],f:[-55,0,22],pn:[8,3],pf:[-20,3],hx:[1.9,-1.9]},{d:.4,h:[-36,72],t:106,hd:92,n:[-55,0,42],f:[-55,0,42],pn:[14,3],pf:[40,3],hx:[1.9,-1.9]},{d:.4,h:[0,56],t:90,hd:74,n:[-55,0,58],f:[-55,0,58],pn:[67,3],pf:[48,3],hx:[1.9,-1.9]},{d:.4,w:.5,...PLK,hx:[1.9,-1.9]},{d:.4,h:[24,60],t:94,hd:84,pn:[67,3],pf:[67,3],n:[-22,0,55],f:[-55,0,62],hx:[1.9,-1.9]},{d:.4,h:[24,74],t:108,hd:100,pn:[67,3],pf:[67,3],n:[-20,0,40],f:[8,0,30],hx:[1.9,-1.9]},{d:.4,h:[22,84],t:122,hd:120,pn:[67,4],pf:[67,4],n:[34,0,10],f:[10,0,22],hx:[1.8,-1.8]},{d:.35,w:.1,h:[22,86],t:127,hd:128,pn:[64,4],pf:[64,4],n:[42,0,0],f:[42,0,0],hx:[1.8,-1.8]},{d:.9,w:.4,h:[29,89.8],n:[42,0,0],f:[42,0,0],pn:[33,76],pf:[33,76],hx:[2.4,-2.4]}]},
"World's Greatest Stretch":{...WG,frames:[{d:.8,w:.6},{d:.9,w:.8,pn:[34,106],hx:[3.1,-1.9],yaw:62,hd:46},{d:.9,w:.15},{d:.9,w:.7,h:[-30,64],t:92,hd:92,n:[49,0,-22],f:[-62,0,40],pn:[36,4],pf:[36,4],hx:[2.6,-1.6]}]},
'Lateral Lunge to Drop Lunge':{base:{...STAND,px:0,fx:[1.33,-1.33],an:[36,66],af:[36,66]},frames:[{d:.5,w:.15},{d:.4,...LATM,px:2,fx:[4.4,-1.33]},{d:.6,w:.3,...LATB,px:5.2,fx:[7.2,-1.33]},{d:.5,...LATM,px:2,fx:[4.4,-1.33]},{d:.45,w:.1},{d:.45,h:[-3,84],t:4,px:.9,f:[-14,12,30],fx:[1.33,.6]},{d:.6,w:.3,h:[-9,52],t:10,px:.9,f:[-52,0,52],fx:[1.33,3.4]},{d:.5,h:[-3,84],t:4,px:.9,f:[-14,12,30],fx:[1.33,.6]}]},
});
// ---- 4. grup: sıçrama, sekme, skipping, kettlebell ----
const LOADA={an:[-45,10],af:[-45,10]},UPA={an:[120,10],af:[120,10]},LANDA={an:[30,30],af:[30,30]},W2=1.47;
const mir=(s,p)=>s==='L'?p:{...p,n:p.f,f:p.n};
const ONE=(s,x,z,o={})=>({h:[z-14,o.h??66],t:o.t??34,hd:14,...mir(s,{n:[z+13,o.y??0,o.r??0],f:[z-14,24+(o.y??0),55]}),px:x+(s==='L'?-.2:.2),fx:s==='L'?[x,x-1.5]:[x+1.5,x]});
const PUSH=(s,x,z,dx=0,dz=0,knee=0)=>({h:[z+6+dz*.22,91-Math.hypot(dx*10,dz)*.05],t:8+dz*.12,...mir(s,{n:[z+13,0,42],f:knee?[z+44,42,5]:[z+16+dz*.2,22,10]}),px:x+dx*.28,fx:s==='L'?[x,x-1.5+dx*.4]:[x+1.5+dx*.4,x],...UPA});
const AIR1=(s,x,z,H,tuck=0)=>({h:[z,H],t:12,...mir(s,{n:[z+18,H-80+tuck,12],f:[z-6,H-72+tuck,42]}),px:x,fx:s==='L'?[x+.6,x-1.2]:[x+1.2,x-.6],...UPA});
const TWO=(x,z,p)=>({...at(z,{n:FLAT,f:FLAT,...p}),px:x,fx:[x+W2,x-W2]});
const UP2=(x,z)=>TWO(x,z,{h:[0,89.8],t:0,hd:0,n:FLAT,f:FLAT,an:[2,8],af:[2,8]});
const DIP2=(x,z)=>({...TWO(x,z,DIP),hd:14}),PSH2=(x,z,dx=0)=>({...TWO(x,z,{h:[9,95],n:[13,0,42],f:[13,0,42]}),px:x+dx*.25,t:10,hd:6,...UPA});
const AIR2=(x,z,H,tuck=0)=>({h:[z-2,H],t:tuck?20:8,hd:8,n:[z+14,H-80+tuck,14],f:[z+14,H-80+tuck,14],px:x,fx:[x+W2,x-W2],...UPA});
const LND2=(x,z)=>({...TWO(x,z,LAND),hd:12}),HIT2=(x,z)=>({...TWO(x,z,{h:[-5,78],n:[13,0,8],f:[13,0,8]}),t:18,hd:8,an:[-20,30],af:[-20,30]});
const HIT1=(s,x,z)=>({...ONE(s,x,z,{h:78,t:18,r:8}),an:[-20,40],af:[-20,40]});
const one=(s,x,z)=>({...ONE(s,x,z,{h:88,t:4}),hd:4,an:[4,14],af:[4,14]});
const LD=(s,x,z)=>({...ONE(s,x,z),...LOADA}),LN=(s,x,z)=>({...ONE(s,x,z,{h:63}),...LANDA});
const opp=s=>s==='L'?'R':'L';
const E3=[-48,0,48];
const contHurdle=(two)=>{const P=[-78,-26,26,78],F=[{d:0,w:.5,...(two?UP2(0,P[0]):one('L',0,P[0]))},{d:.4,...(two?DIP2(0,P[0]):LD('L',0,P[0]))}];
 for(let i=0;i<3;i++){F.push({d:i?.13:.2,...(two?PSH2(0,P[i]):PUSH('L',0,P[i],0,20))},{d:.25,...(two?AIR2(0,P[i]+26,122,44):AIR1('L',0,P[i]+26,116,36))});if(i<2)F.push({d:.25,...(two?HIT2(0,P[i+1]):HIT1('L',0,P[i+1]))})}
 F.push({d:.28,w:.7,...(two?LND2(0,P[3]):LN('L',0,P[3]))},{d:.5,w:.3,...(two?UP2(0,P[3]):one('L',0,P[3]))});return F};
const dblHurdle=(two)=>{const P=[-62,0,62],F=[{d:0,w:.5,...(two?UP2(0,P[0]):one('L',0,P[0]))},{d:.4,...(two?DIP2(0,P[0]):LD('L',0,P[0]))}];
 for(let i=0;i<2;i++){F.push({d:.18,...(two?PSH2(0,P[i]):PUSH('L',0,P[i],0,20))},{d:.25,...(two?AIR2(0,P[i]+24,122,44):AIR1('L',0,P[i]+24,116,36))},{d:.24,...(two?HIT2(0,P[i]+(i?62:48)):HIT1('L',0,P[i]+(i?62:48)))});
  if(!i)F.push({d:.13,...(two?AIR2(0,P[1]-7,96,0):AIR1('L',0,P[1]-7,94))},{d:.13,...(two?DIP2(0,P[1]):LD('L',0,P[1]))})}
 F.push({d:.2,w:.7,...(two?LND2(0,P[2]):LN('L',0,P[2]))},{d:.5,w:.3,...(two?UP2(0,P[2]):one('L',0,P[2]))});return F};
const sideTwo=(X,H,quick)=>quick?[{d:.4,w:.4,...DIP2(-X,0)},{d:.18,...PSH2(-X,0,X)},{d:.24,...AIR2(0,0,H)},{d:.22,...HIT2(X,0)},{d:.13,...PSH2(X,0,-X)},{d:.24,...AIR2(0,0,H)},{d:.25,w:.9,...LND2(-X,0)}]
 :[{d:.4,w:.3,...DIP2(-X,0)},{d:.18,...PSH2(-X,0,X)},{d:.25,...AIR2(0,0,H)},{d:.26,w:.8,...LND2(X,0)},{d:.4,w:.3,...DIP2(X,0)},{d:.18,...PSH2(X,0,-X)},{d:.25,...AIR2(0,0,H)},{d:.26,w:.8,...LND2(-X,0)}];
const sideOne=(X,H,quick)=>quick?[{d:.4,w:.4,...LD('R',-X,0)},{d:.2,...PUSH('R',-X,0,X*2)},{d:.24,...AIR1('L',0,0,H)},{d:.22,...HIT1('L',X,0)},{d:.14,...PUSH('L',X,0,-X*2)},{d:.24,...AIR1('R',0,0,H)},{d:.25,w:.9,...LN('R',-X,0)}]
 :[{d:.4,w:.3,...LD('R',-X,0)},{d:.2,...PUSH('R',-X,0,X*2)},{d:.25,...AIR1('L',0,0,H)},{d:.26,w:.8,...LN('L',X,0)},{d:.4,w:.3,...LD('L',X,0)},{d:.2,...PUSH('L',X,0,-X*2)},{d:.25,...AIR1('R',0,0,H)},{d:.26,w:.8,...LN('R',-X,0)}];
const diag=(n,quick)=>{const F=[],st=46,z0=-st*n/2;let s='R',x=-2.6;F.push({d:0,w:.5,...one(s,x,z0)},{d:.4,w:.1,...LD(s,x,z0)});
 for(let k=0;k<n;k++){const z=z0+st*k,o=opp(s);F.push({d:quick&&k?.14:.2,...PUSH(s,x,z,-x*2,st)},{d:.25,...AIR1(o,0,z+st/2,101)});s=o;x=-x;const e=k===n-1;F.push(quick&&!e?{d:.22,...HIT1(s,x,z+st)}:{d:.26,w:.8,...LN(s,x,z+st)});if(!quick&&!e)F.push({d:.3,w:.1,...LD(s,x,z+st)})}
 F.push({d:.5,w:.3,...one(s,x,z0+st*n)});return F};
const toBox=(side,ncm)=>{const x0=side?side*3.6:0,z0=side?0:-52,zb=side?0:22,y=28,hop=side?x0:0; // side: başlangıç yönü
 const top=(p)=>({...p,h:[p.h[0],p.h[1]+y],n:[p.n[0],p.n[1]+y,p.n[2]],f:[p.f[0],p.f[1]+y,p.f[2]]});
 return [{d:0,w:ncm?.2:.6,...one('L',hop,z0)},{d:ncm?.6:.42,w:ncm?1:0,...LD('L',hop,z0)},{d:.2,...PUSH('L',hop,z0,-hop,side?0:40),...(side>0?{f:[-4,44,30]}:{})},{d:.27,...AIR1('L',hop*.4,side?0:-12,122,6)},{d:.24,w:.7,...top(LN('L',0,zb))},{d:.6,w:.5,...top(UP2(0,zb))}]};
const spin=(deg)=>{const R0={ry:0},R1={ry:deg};return [{d:.35,w:.35,...DIP2(0,0),...R0},{d:.18,...PSH2(0,0),ry:deg*.12},{d:.27,...AIR2(0,0,112),ry:deg*.6},{d:.27,w:.8,...LND2(0,0),...R1},{d:.35,w:.35,...DIP2(0,0),...R1},{d:.18,...PSH2(0,0),ry:deg*.88},{d:.27,...AIR2(0,0,112),ry:deg*.4},{d:.27,w:.8,...LND2(0,0),...R0}]};
// dönerek bound: sağ ayaktan it, havada 90° sola dön, sol ayağa in
const rotB=[{d:0,w:.4,...one('R',-2.4,0),ry:0},{d:.4,w:.2,...LD('R',-2.4,0),ry:0},{d:.2,...PUSH('R',-2.4,0,4),ry:14},{d:.27,...AIR1('L',-.3,8,102),ry:52},{d:.27,w:.9,...LN('L',.3,20),ry:90},{d:.5,w:.3,...one('L',.3,20),ry:90}];
const skip=(n,len,{knee=[38,46,0],hop=9,up=.2,arm=[[-38,80],[40,85],[0,70]],lean=2,high=0}={})=>{const F=[];let zn=-len*n/2,zf=zn;F.push({d:0,w:.15,h:[zn-13,88],n:[zn,0,0],f:[zf,0,0],an:arm[2],af:arm[2],t:lean});
 for(let k=0;k<n;k++){const L=k%2===0,s=L?zf:zn,z=s+len*(k===0||k===n-1?.6:1),A=L?'n':'f',B=L?'f':'n',a={[L?'an':'af']:arm[0],[L?'af':'an']:arm[1],t:lean},m=s+len*.22;
  F.push({d:up,w:.04,h:[m-11,90+hop+4],[A]:[m+knee[0],knee[1]+hop,knee[2]],[B]:[m+2,hop,36],px:L?-.4:.4,...a});
  F.push({d:.18,h:[m-10,87],[A]:[m+knee[0]*.7,knee[1]*.4+2,0],[B]:[m,0,6],px:L?-.4:.4,an:arm[2],af:arm[2],t:lean});
  F.push({d:.15,h:[(m+z)/2-10,88],[A]:[z,0,8],[B]:[m,0,26],px:0,an:arm[2],af:arm[2],t:lean});if(L){zn=z;zf=m}else{zf=z;zn=m}}
 const e=Math.max(zn,zf);F.push({d:.25,w:.3,h:[e-13,88],n:[e,0,0],f:[e,0,0],px:0,an:arm[2],af:arm[2],t:lean});return F};
const latSkip=()=>{const m=latWalk({...STAND,an:[0,70],af:[0,70]},[.22,.04,.24],2.1,[36,42]);m.frames=m.frames.map(f=>{const L=f.n[1]>0,R=f.f[1]>0;if(!L&&!R)return {...f,h:[0,87]};return {...f,h:[2,102],n:L?[f.n[0],52,0]:[14,9,32],f:R?[f.f[0],52,0]:[14,9,32],...(L?{an:[-38,80],af:[40,85]}:{af:[-38,80],an:[40,85]})}});return m};
const bounds=()=>{const n=3,len=62,F=[];let s='R',z=-len*n/2;F.push({d:0,w:.4,...one(s,0,z)},{d:.35,...LD(s,0,z)});
 for(let k=0;k<n;k++){const o=opp(s);F.push({d:.17,...PUSH(s,0,z,0,len,1)});F.push({d:.24,w:.03,h:[z+len*.5,114],t:4,...mir(o,{n:[z+len*.5+46,78,0],f:[z+len*.5-26,38,62]}),px:0,fx:[1,-1],...(o==='L'?{an:[-30,80],af:[60,85]}:{af:[-30,80],an:[60,85]})});s=o;z+=len;F.push(k===n-1?{d:.26,w:.7,...LN(s,0,z)}:{d:.24,...HIT1(s,0,z)})}
 F.push({d:.5,w:.3,...one(s,0,z)});return F};
const BASE={h:[-13,70],t:28,hd:8,n:FLAT,f:FLAT,an:[25,85],af:[25,85]};
const STG={n:[20,0,0],f:[-10,0,30]};
Object.assign(MOVES,{
'CM Horizontal Broad-Hop / CM Horizontal Broad Hop':{base:STAND,box:[-105,105,205],frames:[{d:0,w:.5,...one('L',0,-60)},{d:.42,...LD('L',0,-60)},{d:.2,...PUSH('L',0,-60,0,95)},{d:.27,...AIR1('L',0,-8,99,8)},{d:.27,w:.8,...LN('L',0,42)},{d:.5,w:.4,...one('L',0,42)}]},
'Double Contact Vertical Hurdle Jump':{base:STAND,props:[{k:'engel',x:-32,h:30},{k:'engel',x:32,h:30}],box:[-105,105,220],frames:dblHurdle(true)},
'Continuous Vertical Hurdle Jump':{base:STAND,props:[-52,0,52].map(x=>({k:'engel',x,h:30})),box:[-115,115,220],frames:contHurdle(true)},
'CM Vertical Hurdle Hop':{base:STAND,props:[{k:'engel',x:0,h:22}],box:[-95,95,215],frames:[{d:0,w:.5,...one('L',0,-46)},{d:.42,...LD('L',0,-46)},{d:.2,...PUSH('L',0,-46,0,30)},{d:.26,...AIR1('L',0,-2,118,36)},{d:.28,w:.8,...LN('L',0,42)},{d:.5,w:.4,...one('L',0,42)}]},
'Continuous Vertical Hurdle Hop':{base:STAND,props:[-52,0,52].map(x=>({k:'engel',x,h:20})),box:[-115,115,212],frames:contHurdle(false)},
'Linear Hop - Double Contact Over Hurdle':{base:STAND,props:[{k:'engel',x:-32,h:20},{k:'engel',x:32,h:20}],box:[-105,105,212],frames:dblHurdle(false)},
'CM Vertical Lateral Jump':{base:STAND,box:[-60,60,232],frames:sideTwo(2.2,122)},
'CM Horizontal Lateral Jump':{base:STAND,box:[-60,60,205],frames:sideTwo(4.6,100)},
'CM Horizontal Lateral Jump Quick & Stick':{base:STAND,box:[-60,60,205],frames:sideTwo(4.2,100,1)},
'CM Vertical Lateral Bound':{base:STAND,box:[-60,60,225],frames:sideOne(2.6,118)},
'CM Horizontal Lateral Bound Quick & Stick':{base:STAND,box:[-60,60,205],frames:sideOne(4.4,102,1)},
'CM Lateral Bound to Hop':{base:STAND,box:[-60,60,205],frames:[{d:0,w:.4,...one('R',-5.4,0)},{d:.4,...LD('R',-5.4,0)},{d:.2,...PUSH('R',-5.4,0,7)},{d:.25,...AIR1('L',-1.6,0,101)},{d:.22,...HIT1('L',1.6,0)},{d:.14,...PUSH('L',1.6,0,3.4)},{d:.22,...AIR1('L',3.6,0,99)},{d:.25,w:.8,...LN('L',5.4,0)},{d:.5,w:.3,...one('L',5.4,0)}]},
'Low Hurdle Hop Series: Lateral-Medial and Medial-Lateral (NCM, CM, DC)':{base:STAND,props:[{k:'engelz',x:0,h:15}],box:[-60,60,205],frames:[{d:.4,w:.3,...LD('L',-2.6,0)},{d:.18,...PUSH('L',-2.6,0,5)},{d:.24,...AIR1('L',0,0,110,30)},{d:.26,w:.6,...LN('L',2.6,0)},{d:.35,w:.2,...LD('L',2.6,0)},{d:.18,...PUSH('L',2.6,0,-5)},{d:.24,...AIR1('L',0,0,110,30)},{d:.26,w:.6,...LN('L',-2.6,0)}]},
'Lateral Hop - Continuous Over Hurdle':{base:STAND,props:[{k:'engelz',x:0,h:15}],box:[-60,60,205],frames:[{d:.2,...HIT1('L',-2.4,0)},{d:.13,...PUSH('L',-2.4,0,5)},{d:.22,...AIR1('L',0,0,108,30)},{d:.22,...HIT1('L',2.4,0)},{d:.13,...PUSH('L',2.4,0,-5)},{d:.22,...AIR1('L',0,0,108,30)}]},
'CM 45° Forward Bound':{base:STAND,box:[-95,95,205],frames:diag(2,0)},
'Continuous 45° Bound':{base:STAND,box:[-120,120,205],frames:diag(4,1)},
'45 Degree Bound - Quick/Stabilize':{base:STAND,box:[-95,95,205],frames:diag(2,1)},
'Rotational Jump - 90 Degree Countermovement to Stabilize':{base:STAND,box:[-75,75,222],frames:spin(90)},
'Rotational Jump - 180 Degree Countermovement to Stabilize':{base:STAND,box:[-75,75,222],frames:spin(180)},
'Rotational Bound - 90 Degree Countermovement to Stabilize':{base:STAND,box:[-70,70,205],frames:rotB},
'Linear Hop - Non-Countermovement to Box':{base:STAND,props:[{k:'kutu',x:-6,w:62,h:28}],box:[-95,90,222],frames:toBox(0,1)},
'Lateral Hop - Countermovement to Box':{base:STAND,props:[{k:'kutu',x:-22,w:62,h:28,lx:0,gw:4.4}],box:[-60,60,222],frames:toBox(-1.25,0)},
'Medial Hop - Countermovement to Box':{base:STAND,props:[{k:'kutu',x:-22,w:62,h:28,lx:0,gw:4.4}],box:[-60,60,222],frames:toBox(1.25,0)},
'Continuous Linear Bound, Vertical Emphasis':{base:STAND,box:[-125,125,225],frames:bounds()},
'Linear Skipping':{base:STAND,box:[-100,100,200],frames:skip(4,40)},
'Easy Skip - Forward':{base:STAND,box:[-100,100,195],frames:skip(4,40,{knee:[26,26,6],hop:6,arm:[[-22,60],[26,65],[0,50]]})},
'Power Skip – Vertical':{base:STAND,box:[-100,100,225],frames:skip(4,42,{knee:[38,48,0],hop:26,up:.27,arm:[[-30,60],[150,25],[-10,60]]})},
'Straight Leg Skip':{base:STAND,box:[-105,115,200],frames:skip(4,40,{knee:[64,40,-40],hop:8,arm:[[-30,60],[45,60],[0,50]]})},
'Lateral Skipping':latSkip(),
'Base Pogo in Place':{base:{...STAND,...BASE},frames:[{d:.17},{d:.17,h:[-10,82],n:[13,9,16],f:[13,9,16]}]},
'Base Pogo - Side to Side':{base:{...STAND,...BASE},box:[-60,60,185],frames:[[-1.1,0],[0,1],[1.1,0],[0,1]].map(([x,u])=>({d:.17,px:x,fx:[x+2,x-2],h:[-12,u?82:70],n:[13,u?9:0,u?16:4],f:[13,u?9:0,u?16:4]}))},
'Goblet Squat - Staggered Stance (**emphasize rotation)':{base:{...STAND,...STG,h:[2,88],an:[22,122],af:[22,122]},frames:[{d:1.1,w:.3},{d:1.5,w:.3,...SQUAT,h:[-14,48],t:26}]},
'Front Squat - Staggered Stance 1 Arm KB Racked Ipsilateral (**emphasize rotation)':{base:{...STAND,...STG,h:[2,88],an:RACK,af:DOWN},frames:[{d:1.1,w:.3},{d:1.5,w:.3,h:[-14,48],t:26,hd:10,an:[34,135],af:[70,10]}]},
'Deadlift - Staggered Stance 1 Arm KB Ipsilateral':{base:{...STAND,...STG,h:[2,88],an:[2,0],af:[2,6]},frames:[{d:1.1,w:.5},{d:1.5,w:.4,h:[-20,54],t:50,hd:32,an:[-4,0],af:[30,20]}]},
'Deadlift - Staggered stance 1 Arm KB Contralateral (**emphasize rotation)':{base:{...STAND,...STG,h:[2,88],an:[2,6],af:[2,0]},frames:[{d:1.1,w:.5},{d:1.5,w:.4,h:[-20,54],t:50,hd:32,an:[-40,30],af:[2,0]}]},
'Swing - Staggered 1 Arm KB Contralateral':{base:{...STAND,...STG,h:[2,88],t:-2,an:[-20,20],af:[86,0]},frames:[{d:.5,w:.12},{d:.6,w:.05,h:[-20,77],t:62,hd:45,an:[-50,20],af:[-46,0]}]},
'Swing - Staggered 1 Arm KB Suitcase Swing Ipsilateral':{base:{...STAND,...STG,h:[2,88],t:-2,an:[80,0],af:[-20,20]},frames:[{d:.5,w:.12},{d:.6,w:.05,h:[-20,77],t:58,hd:42,an:[-44,0],af:[40,20]}]},
'Lateral Squat - 1 Arm KB Contralateral w/ Free Arm Driver':{base:{...STAND,h:[-2,79],an:DOWN,af:[2,2],px:0,fx:[4.8,-4.8]},frames:[{d:1.1,w:.3},{d:1.3,w:.3,...LATB,an:[60,20],af:[4,0],px:2.9}]},
'Lateral Lunge - 1 Arm KB Contralateral w/ Free Arm Driver':{base:{...STAND,an:DOWN,af:[2,2]},frames:[{d:.5,w:.4,px:-2.6,fx:[-1.3,-3.9]},{d:.4,...LATM,px:-.8,fx:[1.8,-3.9]},{d:.6,w:.3,...LATB,an:[60,20],af:[4,0],px:2.6,fx:[4.6,-3.9]},{d:.55,...LATM,px:-.8,fx:[1.8,-3.9]}]},
'Hip Hinge - 1 Leg (Slide)':{base:{...STAND,h:[1,89],an:[4,10],af:[4,10],px:.4},box:[-95,85,185],frames:[{d:1.1,w:.3},{d:1.6,w:.4,h:[-15,79],t:66,hd:52,f:[-66,1,48],an:[62,14],af:[62,14],px:.5}]},
});
Object.assign(MOVES,{
'CM Horizontal Lateral Bound':{base:STAND,box:[-60,60,205],frames:sideOne(4.4,102)},
});
// ---- 5. grup: koşu, shuffle, crossover, kablo, top ----
const DT=1/30,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},lerpA=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k,KU=.0985;
const track=(ks,t)=>{if(!Array.isArray(ks)||!Array.isArray(ks[0]))return ks;if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0])return lerpA(ks[i-1][1],ks[i][1],sm((t-ks[i-1][0])/(ks[i][0]-ks[i-1][0])));return ks.at(-1)[1]};
const gau=(a,s)=>{const w=Math.ceil(s*30*2.5),N=a.length;return a.map((_,i)=>{let q=0,z=0;for(let j=-w;j<=w;j++){const g=Math.exp(-.5*(j/(s*30))**2);q+=g;z+=g*a[Math.max(0,Math.min(N-1,i+j))]}return z/q})};
// adım planı → sık kareler. L/R: [kalkış,iniş,x,z,yükseklik,öne diz,ayak açısı]
const mk=({T,L0=[2.6,13],R0=[-2.6,13],L=[],R=[],tr={},cut,s=.13,cs=.4})=>{const N=Math.round(T*30),foot=(p0,S,t)=>{let x=p0[0],z=p0[1],y=0,r=0;for(const [a,b,X,Z,l=8,kz=0,pit=18] of S){if(t<a)break;if(t>=b){x=X;z=Z;continue}const u=(t-a)/(b-a),k=sm(u),q=Math.sin(Math.PI*u);x+=(X-x)*k;z+=(Z-z)*k+kz*q;y=l*Math.pow(q,.8);r=pit*Math.sin(Math.PI*Math.min(1,u*1.1))*(u<.6?1:(1-u)/.4);break}return [x,z,y,r]};
 const ts=[...Array(N+1).keys()].map(i=>i/30),l=ts.map(t=>foot(L0,L,t)),r=ts.map(t=>foot(R0,R,t)),mean=j=>ts.map((_,i)=>{const wl=l[i][2]>1?.35:.5,wr=r[i][2]>1?.35:.5;return (l[i][j]*wl+r[i][j]*wr)/(wl+wr)});
 const px=gau(mean(0),s),pz=gau(mean(1),s),cx=gau(px,cs),cz=gau(pz,cs);
 let F=ts.map((t,i)=>{const o={d:DT,hd:8,px:0};for(const k in tr)if(!['h','hz','dx','up'].includes(k))o[k]=track(tr[k],t);const dx=track(tr.dx??0,t),up=track(tr.up??0,t),X=px[i]+dx,Z=pz[i];
  return {...o,h:[-13+track(tr.hz??0,t),track(tr.h??70,t)+up],n:[l[i][1]-Z,l[i][2]+up,l[i][3]+(up>1?18:0)],f:[r[i][1]-Z,r[i][2]+up,r[i][3]+(up>1?18:0)],fx:[l[i][0]-X,r[i][0]-X],wx:X,wz:Z-13,cx:cx[i],cz:cz[i]-13}});
 if(cut){F=F.slice(Math.round(cut[0]*30),Math.round(cut[1]*30))}return F};
const still=F=>{F[0]={...F[0],d:0,w:DT};return F};
const hold=(f,t)=>Array.from({length:Math.round(t*30)},()=>({...f,d:DT}));
const fade=(A,B,n)=>{const a=A.at(-1),ox=a.wx??0,oz=a.wz??0,C=B.map(f=>({...f,wx:(f.wx??0)+ox,wz:(f.wz??0)+oz,cx:(f.cx??0)+ox,cz:(f.cz??0)+oz}));for(let i=0;i<Math.min(n,C.length);i++){const k=sm((i+1)/(n+1)),o={...C[i]};for(const q in o)if(!['d','w','wx','wz'].includes(q)&&a[q]!=null&&o[q]!=null)o[q]=lerpA(a[q],o[q],k);for(const [q,j] of [['n',0],['f',1]]){const c=C[i][q],b=a[q];if(!b||!c||b[1]>2)continue;const D=Math.hypot(c[0]-b[0],((C[i].fx?.[j]??0)-(a.fx?.[j]??0))/KU);if(c[1]>2)o[q]=[o[q][0],Math.max(o[q][1],c[1]*Math.min(1,3*k)),o[q][2]];if(D>3.5)o[q]=[o[q][0],o[q][1]+Math.min(12,.35*D)*Math.sin(Math.PI*k),o[q][2]]}C[i]=o}return [...A,...C]};
// koşu döngüsü: [faz,z,y,ayak açısı]
const TB={
 jog:{L:171,h:86,k:[[0,30,0,0],[.17,1,0,12],[.35,-28,2,48],[.48,-44,24,80],[.62,-10,32,62],[.78,28,20,20],[.92,40,5,-2]]},
 spr:{L:320,h:87,k:[[0,36,0,0],[.11,2,0,10],[.22,-34,2,52],[.34,-50,34,98],[.47,-24,50,110],[.6,16,50,68],[.72,48,47,20],[.85,62,24,-4],[.95,48,5,-2]]},
 acc:{L:200,h:84,k:[[0,16,0,14],[.18,-20,0,28],[.36,-56,2,58],[.5,-50,22,80],[.66,0,38,50],[.8,40,44,20],[.92,40,16,12]]},
 ank:{L:80,h:88,k:[[0,24,0,0],[.25,6,0,12],[.5,-14,1,34],[.62,-10,13,38],[.76,8,15,18],[.9,24,6,2]]},
 shi:{L:110,h:88,k:[[0,27,0,0],[.22,3,0,12],[.44,-20,1,40],[.56,-18,24,60],[.7,8,31,36],[.85,30,16,6]]},
 kne:{L:150,h:88,k:[[0,31,0,0],[.18,3,0,12],[.36,-24,1,46],[.48,-28,32,82],[.62,8,46,60],[.76,38,38,16],[.9,42,10,-2]]},
 two:{L:16,h:69,k:[[0,16,0,0],[.25,13,0,3],[.5,10,0,8],[.75,13,8,8]]},
 bnd:{L:230,h:90,k:[[0,30,0,0],[.14,2,0,14],[.28,-34,2,56],[.42,-48,24,80],[.58,-6,40,60],[.74,46,54,10],[.9,50,20,-4]]},
};
const cyc=(K,p)=>{p=((p%1)+1)%1;const n=K.length,g=i=>{const q=Math.floor(i/n),a=K[((i%n)+n)%n];return [a[0]+q,a[1],a[2],a[3]]};let i=n-1;while(i>0&&K[i][0]>p)i--;const [a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)],h=c[0]-b[0],u=(p-b[0])/h;return [1,2,3].map(j=>{const m1=(c[j]-a[j])/(c[0]-a[0])*h,m2=(d[j]-b[j])/(d[0]-b[0])*h;const v=(2*u**3-3*u*u+1)*b[j]+(u**3-2*u*u+u)*m1+(-2*u**3+3*u*u)*c[j]+(u**3-u*u)*m2;return j===2?Math.max(0,v):v})};
const gait=(w,p,{lean=6,arm=1,bob=2.5}={})=>{const mx=(q)=>{let s=[0,0,0];for(const k in w){const c=cyc(TB[k].k,q);s=s.map((v,i)=>v+c[i]*w[k])}return s},h=Object.keys(w).reduce((s,k)=>s+TB[k].h*w[k],0),a=q=>{const c=Math.cos(2*Math.PI*(q-.72));return [-2-44*c*arm,88-14*c*arm]};
 return {d:DT,h:[0,h-bob*Math.cos(4*Math.PI*(p-.12))],t:lean,hd:Math.min(lean,12),n:mx(p),f:mx(p+.5),an:a(p),af:a(p+.5),px:Math.cos(2*Math.PI*(p-.12))*.18,fx:[.75,-.75],yaw:9*Math.cos(2*Math.PI*(p-.72))*arm,ry:0}};
const LW=w=>Object.keys(w).reduce((s,k)=>s+TB[k].L*w[k],0);
const cycle=(w,rate,o={})=>{const N=Math.round(30/rate),L=LW(w);return Array.from({length:N},(_,i)=>{const p=i/N;return {...gait(w,p,o),wz:p*L,cz:p*L,...(o.x??{})}})};
const runTo=(T,fn,p0=0)=>{const F=[];let p=p0,z=0;for(let i=0;i<T*30;i++){const {w,r,...o}=fn(i/30);F.push({...gait(w,p,o),wz:z,cz:z});p+=r/30;z+=r/30*LW(w)}return F};
const accel=(T,v0=.9)=>runTo(T,t=>{const k=sm(t/2.4)*.75;return {w:{acc:1-k,spr:k},r:v0+.5*sm(t/1.2),lean:42-30*sm(t/2.4)}},.93);
const head=(F,deg)=>F.map(f=>({...f,ry:deg,wx:(f.wz??0)*KU*Math.sign(deg),cx:(f.cz??0)*KU*Math.sign(deg),wz:0,cz:0}));
const ATH={h:[-13,70],t:28,hd:8,n:FLAT,f:FLAT,an:[25,85],af:[25,85],fx:[2.6,-2.6],px:0,yaw:0,lean:0,ry:0,hy:0,d:DT};
// shuffle: +1 sola, -1 sağa, sayı <1 ise bekleme süresi
const SHUF=(plan,{D=5,q=.5,a=2.6,z=0,h=69,gap=0,cutW=.12}={})=>{let x=0,zz=13,t=.35;const L=[],R=[],lean=[[0,0]],dx=[[0,0]],hh=[[0,h]];let last=0;
 for(const s of plan){if(typeof s==='object'){lean.push([t+.12,0]);dx.push([t+.12,0]);t+=s[0];last=0;continue}
  if(last&&last!==s){lean.push([t+cutW,-9*last]);dx.push([t+cutW,-last*.3]);hh.push([t,h],[t+cutW,h-5],[t+cutW+.2,h]);t+=cutW+.08}
  const A=s>0?L:R,B=s>0?R:L;lean.push([t+.1,7*s]);dx.push([t+.1,.5*s]);A.push([t,t+q*.48,x+s*(D+a),zz+z,7]);B.push([t+q*.42,t+q*.92,x+s*(D-a),zz+z,6]);x+=s*D;zz+=z;t+=q+gap;last=s}
 lean.push([t+.15,0]);dx.push([t+.15,0]);return {T:t+.35,L0:[a,13],R0:[-a,13],L,R,tr:{h:hh,t:28,lean,dx,an:[25,85],af:[25,85],yaw:0,hy:0,ry:0},end:x}};
// crossover: karşı bacak önden geçer
const CROSS=(plan,{D=6.4,q=.75,a=2.6,z=0,lift=26,h=72,hop=0,first=.35,up=0}={})=>{let x=0,zz=13,t=first;const L=[],R=[],hy=[[0,0]],lean=[[0,0]],hh=[[0,h]],an=[[0,[25,85]]],af=[[0,[25,85]]],upk=[[0,0]];
 for(const s of plan){if(typeof s==='object'){t+=s[0];continue}const A=s>0?R:L,B=s>0?L:R;
  A.push([t,t+q*.5,x+s*(a+2.0),zz+z+16,lift,12]);B.push([t+q*.5,t+q*.95,x+s*(D+a),zz+z,10]);const AA=s>0?R:L;AA.push([t+q*.97,t+q*.97+.2,x+s*(D-a),zz+z,5]);
  hy.push([t,0],[t+q*.4,s*34],[t+q*.95,0]);lean.push([t+q*.3,s*7],[t+q,0]);const F1=s>0?an:af,F2=s>0?af:an;F1.push([t,[25,85]],[t+q*.3,[62,85]],[t+q*.9,[25,85]]);F2.push([t,[25,85]],[t+q*.3,[-30,80]],[t+q*.9,[25,85]]);
  if(hop)upk.push([t+q*.1,0],[t+q*.25,hop],[t+q*.42,0]);x+=s*D;zz+=z;t+=q*.97+.2+.05}
 return {T:t+.3,L0:[a,13],R0:[-a,13],L,R,tr:{h:hh,up:upk,t:up?4:20,hy,lean,an,af,yaw:0,ry:0},end:x}};
const lat=(base,F,sp,box=[-62,62,190])=>({base,box,sp,frames:still(F)});
const lin=(F,sp,box=[-75,75,192],loop)=>({base:{...STAND},box,sp,frames:loop?F:still(F)});
const SB={...STAND,...ATH};
const xWalk=(o)=>{ // sola sürekli çapraz yürüyüş/sekme (ortadaki tur kesilir)
 const q=o.q,D=o.D??6,L=[],R=[],hy=[],an=[],af=[],up=[],n=4,a=o.a??1.4;for(let k=0;k<n;k++){const t=k*q,x=k*D;
  R.push([t+q*.02,t+q*(o.st??.48),x+a+2.6,13+15,o.lift,15]);L.push([t+q*.52,t+q*.97,x+D+a,13,o.lift2??8]);
  hy.push([t,0],[t+q*.28,30],[t+q*.5,24],[t+q*.95,0]);an.push([t,[0,70]],[t+q*.25,[42,85]],[t+q*.75,[-12,70]],[t+q*.98,[0,70]]);af.push([t,[0,70]],[t+q*.25,[-38,80]],[t+q*.75,[24,75]],[t+q*.98,[0,70]]);
  if(o.hop)up.push([t+q*.06,0],[t+q*.25,o.hop],[t+q*.44,0]);else up.push([t,0])}
 const F=mk({T:n*q,L0:[a,13],R0:[a+2.6-D,28],L,R,tr:{h:o.h??86,hz:4,up,t:3,hy,an,af,yaw:0},cut:[q,2*q],s:.18,cs:2});const x0=F[0].wx;F.forEach((f,i)=>{f.wx=x0+D*i/F.length+(f.wx-(x0+D*i/F.length));f.cx=x0+D*i/F.length});return {base:{...STAND},box:[-62,62,195],sp:D,frames:F}};
const carioca=()=>{const q=1.0,D=8.4,n=4,L=[],R=[],hy=[],yaw=[];for(let k=0;k<n;k++){const t=k*q,x=k*D;R.push([t+.02,t+.26,x+2.7,30,20,10]);L.push([t+.25,t+.5,x+4.2+1.3,13,6]);R.push([t+.5,t+.75,x+4.2+2.7,-6,8]);L.push([t+.75,t+.99,x+D+1.3,13,6]);hy.push([t,0],[t+.2,38],[t+.45,0],[t+.7,-38],[t+.97,0]);yaw.push([t,0],[t+.2,-10],[t+.45,0],[t+.7,10],[t+.97,0])}
 const F=mk({T:n*q,L0:[1.3,13],R0:[-4.2+2.7,-6],L,R,tr:{h:82,t:10,hy,yaw,lat:58},cut:[q,2*q],s:.16,cs:2});const x0=F[0].wx;F.forEach((f,i)=>{f.cx=x0+D*i/F.length});return {base:{...STAND},box:[-68,68,190],sp:D/2,frames:F}};
const quick=(T,fn)=>Array.from({length:Math.round(T*30)},(_,i)=>({...ATH,...fn(i/30,i)}));
const dropTo=(tail)=>{const up={...ATH,h:[9,96],t:0,hd:0,n:[13,0,45],f:[13,0,45],an:[168,6],af:[168,6],fx:[1.5,-1.5]},lo={...ATH,h:[-17,60],t:34,an:[-35,14],af:[-35,14],fx:[2.4,-2.4]};let F=hold(up,.6);for(let i=1;i<=8;i++){const o={};const k=(i/8)**1.6;for(const q in lo)o[q]=typeof lo[q]==='number'||Array.isArray(lo[q])?lerpA(up[q],lo[q],k):lo[q];o.d=DT;F.push(o)}F=[...F,...hold(lo,.4)];F=fade(F,tail,6);return fade(F,hold({...up},.35),14)};
const tap=(t,r=5,H=8)=>{const s=Math.sin(2*Math.PI*r*t);return [Math.max(0,s)*H,Math.max(0,-s)*H]};
const twoIn=(T,vz=0,inout=0)=>quick(T,t=>{const [a,b]=tap(t),w=inout?1.2+1.5*sm(.5-.5*Math.cos(2*Math.PI*t/(8/5))):1.7,z=vz*t;return {n:[13,a,a*1.2],f:[13,b,b*1.2],fx:[w,-w],an:[10+18*Math.sin(2*Math.PI*5*t),88],af:[10-18*Math.sin(2*Math.PI*5*t),88],wz:z,cz:z}});
const pogo=(T,fn,per=.4)=>quick(T,t=>{const k=Math.floor(t/per+1e-6),u=Math.max(0,t/per-k),q=u<.35?0:Math.sin((u-.35)/.65*Math.PI),e=sm((u-.35)/.65);return {h:[-11,71+11*q-(u<.35?3*Math.sin(u/.35*Math.PI):0)],an:[4+30*q,80],af:[4+30*q,80],n:[13,9*q,16*q],f:[13,9*q,16*q],...fn(k,e,q)}});
const ONEB={...ATH,h:[-11,72],f:[-6,26,55],fx:[0,-1.6]};
// --- salon pozisyonları ---
const HK={h:[0,47],t:2,hd:2,n:[52,0,0],f:[-37,0,75]},RFE={h:[0,60],t:4,hd:4,n:[48,0,0],f:[-50,30,58]},STAG={h:[1,85],t:7,hd:4,n:[27,0,0],f:[-18,0,34]};
const NA={an:undefined,af:undefined},KNEEUP={h:[0,89.5],t:2,hd:2,n:FLAT,f:[48,46,0]},RL={h:[-36,48],t:8,hd:4,n:FLAT,f:[-81,0,55]};
const hp=(l,lx,r,rx)=>({pn:l,pf:r,hx:[lx,rx]});
const REST=y=>[[8,y],-1.5];
const T1=(z,y,x=0)=>({k:'kule',z,y,x});
const rowK=(y,{arm='R',rot=0,drv=0,free=null})=>{const S=arm==='L'?1:-1,mkp=(p,x,q,qx)=>arm==='L'?hp(p,x,q,qx):hp(q,qx,p,x);const fr=free??[[8,y-31],-S*2.1];
 return [{...mkp([57+(rot?5:0),y],S*(rot?1.3:1.8),...(drv?[[10,y-6],-S*2.1]:fr)),yaw:-S*rot*.7},{...mkp([10-(rot?5:0),y-10],S*(rot?2.9:2.4),...(drv?[[55,y+2],S*.6]:fr)),yaw:S*rot}]};
const two=(base,a,b,d=1.2,e=1)=>({base,frames:[{d,w:.35,...a},{d:e,w:.5,...b}]});
const LIFT=(yw,deep=0)=>{const x=deep?5.0:3.9,z=deep?8:27;return [{...hp([z+10,66],-x+2.7,[z,58],-x),yaw:-yw},{...hp([34,100],1.4,[31,91],-1.2),yaw:0},{...hp([z,138],x-.2,[z+10,126],x-2.8),yaw:yw}]};
const three=(base,[a,b,c],box)=>({base,box,frames:[{d:.8,w:.4,...a},{d:.7,w:.12,...b},{d:.7,w:.5,...c},{d:.8,w:.05,...b}]});
const HKB={...STAND,...NA,...HK},STB={...STAND,...NA,...STAG};
const bx=(a,b,c=200)=>[a,b,c];
const WTALL={h:[4,90],t:4,hd:4,f:[10,0,24],pn:[57,128],pf:[57,128]};
const F4=[22,44,38],EXT=[47,30,-6],BACK=[-26,8,62],HEEL=[-14,54,108];
const cyW=[[0,[14,2,6]],[.18,BACK],[.36,HEEL],[.56,F4],[.74,[50,40,8]],[.88,[34,14,-2]],[1,[14,2,6]]];
const wallCyc=(ds)=>{const F=[];for(const d of ds){const N=Math.round(d*30);for(let i=0;i<N;i++)F.push({d:DT,n:track(cyW.map(([a,b])=>[a,b]),i/N)})}for(let i=0;i<8;i++)F.push({d:DT,n:cyW[0][1]});return F};
const XW={h:[0,85],t:4,hd:4,px:1.1,lean:15,yaw:0,hy:0,n:FLAT,f:FLAT,fx:[-1.7,-3.4],an:undefined,af:undefined,pn:[12,132],pf:[26,122],hx:[6.0,6.0]};
const XUP={f:[44,48,0],fx:[-1.7,1.0],hy:24};
const CRD={h:[0,89],t:2,n:[24,82,10],f:FLAT,fx:[-.5,-1.1],kw:[1,0],px:-.5,pn:[30,92],pf:[33,90],hx:[2.6,-.9]};
const CRDR={...CRD,n:FLAT,f:[24,82,10],fx:[1.1,.5],kw:[0,1],px:.5,pn:[33,90],pf:[30,92],hx:[.9,-2.6]};
const STX={...STK(0),fx:[1.33,-1.33],kw:[0,0]};
const BALLC={an:[34,98],af:[34,98]};
const ballz=m=>({...m,frames:m.frames.map(f=>({...f,...BALLC}))});
const heelWalk=()=>{const F=[],P=[-66,-22,22,66];let zn=P[0],zf=P[0];const S=z=>({h:[z-13,89.8],pn:[z-8,78],pf:[z-8,78],hx:[2.5,-2.5],px:0});F.push({d:0,w:.3,...S(P[0]),n:[P[0],0,0],f:[P[0],0,0]});
 for(let k=0;k<3;k++){const l=k%2===0,z=P[k],y=P[k+1],dz=z-13;F.push(l?{d:.6,w:.6,h:[dz,89.8],n:[-38+dz,74,150],f:[z,0,0],pn:[-26+dz,80],pf:[6+dz,196],hx:[1.7,-1.4],px:-.5}:{d:.6,w:.6,h:[dz,89.8],f:[-38+dz,74,150],n:[z,0,0],pf:[-26+dz,80],pn:[6+dz,196],hx:[1.4,-1.7],px:.5});
  F.push({d:.6,w:.05,...S((z+y)/2),h:[(z+y)/2-12,87],n:l?[y,0,0]:[z,0,24],f:l?[z,0,24]:[y,0,0]})}
 F.push({d:.45,w:.3,...S(P[3]),n:[P[3],0,0],f:[P[3],0,0]});return F};
const revF=F=>{const n=F.length,o=[{...F[n-1],d:0,w:.2}];for(let i=n-1;i>0;i--)o.push({...F[i-1],d:F[i].d,w:F[i-1].w??0});return o};
const skipV=(cfg,len)=>{ // her adım için ayrı ayar
 const n=cfg.length,out=[];let z=-len*n/2;const full=skip(n,len,cfg[0]);cfg.forEach((c,k)=>{const F=skip(n,len,c);if(!k)out.push(F[0]);out.push(...F.slice(1+k*3,4+k*3))});out.push(full.at(-1));return out};
const MAR={hop:0,up:.38},NOR={};
const hurd2=t=>{const P=[-56,0,56],F=[{d:0,w:.5,...(t?UP2(0,P[0]):one('L',0,P[0]))},{d:.4,...(t?DIP2(0,P[0]):LD('L',0,P[0]))}];for(let i=0;i<2;i++){F.push({d:i?.13:.2,...(t?PSH2(0,P[i]):PUSH('L',0,P[i],0,20))},{d:.26,...(t?AIR2(0,P[i]+28,122,44):AIR1('L',0,P[i]+28,116,36))});if(!i)F.push({d:.25,...(t?HIT2(0,0):HIT1('L',0,0))})}F.push({d:.28,w:.8,...(t?LND2(0,P[2]):LN('L',0,P[2]))},{d:.5,w:.3,...(t?UP2(0,P[2]):one('L',0,P[2]))});return F};
const startF=(pre)=>lin(fade(pre,accel(2.3),7),100,[-88,82,190]);
const P2={...ATH,h:[2,66],t:44,hd:22,n:[24,0,10],f:[-26,0,48],an:[-68,12],af:[42,84],fx:[1,-1]};
const TWR=z=>T1(z,96);
Object.assign(MOVES,{
'Light Jog / Jog (slow pace)':lin(cycle({jog:1},1.35,{lean:5,arm:.6}),171/2,undefined,1),
'Easy Skip - Backwards':{base:STAND,box:[-100,100,195],frames:revF(skip(4,40,{knee:[26,26,6],hop:6,arm:[[-22,60],[26,65],[0,50]]}))},
'Carioca':carioca(),
'Mini Band – Straight Leg Walk':fwdWalk({...STAND},6,17,{h:89.8,d:[.28,.02,.26],lift:[24,8,-14]}),
'Heel to Glute - Moving forward w/ Arm Reach':{base:{...STAND,...ARMT},box:[-100,100,220],frames:heelWalk()},
'Leg Cradle':{base:{...STAND,...ARMT,...STX},frames:[{d:.6,w:.2},{d:.8,w:.7,...CRD},{d:.6,w:.2},{d:.8,w:.7,...CRDR}]},
'Leg Cradle to Drop Lunge':{base:{...STAND,...ARMT,...STX},frames:[{d:.6,w:.2},{d:.8,w:.6,...CRDR},{d:.6,w:.05,kw:[0,0],h:[-3,84],t:4,px:.9,f:[-14,12,30],fx:[1.33,.6],pn:[30,112],pf:[30,112],hx:[1.2,-1.2]},{d:.7,w:.5,kw:[0,0],h:[-9,52],t:10,px:.9,f:[-52,0,52],fx:[1.33,3.4],pn:[30,82],pf:[30,82],hx:[1.6,-.6]},{d:.6,kw:[0,0],h:[-3,84],t:4,px:.9,f:[-14,12,30],fx:[1.33,.6],pn:[30,112],pf:[30,112],hx:[1.2,-1.2]}]},
'Ankle Skip':{base:STAND,box:[-90,90,190],frames:skip(6,24,{knee:[14,15,8],hop:5,up:.17,arm:[[-14,70],[16,74],[0,70]]})},
'Pillar Skip – Linear Acceleration':{base:STAND,box:[-100,115,195],frames:skip(4,42,{knee:[40,42,14],hop:8,lean:20,arm:[[-42,80],[48,85],[4,75]]})},
'Linear Marching + Skipping':{base:STAND,box:[-125,125,200],frames:skipV([MAR,MAR,MAR,NOR,NOR,NOR],38)},
'Pop-Float-Skip':{base:STAND,box:[-135,135,218],frames:skipV([{hop:22,up:.24,arm:[[-34,70],[80,75],[0,70]]},{hop:4,knee:[24,20,8],arm:[[-16,65],[20,70],[0,65]]},{hop:9},{hop:22,up:.24,arm:[[-34,70],[80,75],[0,70]]},{hop:4,knee:[24,20,8],arm:[[-16,65],[20,70],[0,65]]},{hop:9}],42)},
'Crossover Marching':xWalk({q:1.35,lift:46,h:88}),
'Crossover Skipping':xWalk({q:.95,lift:42,h:87,hop:9}),
'Drop Squat to 2" Runs':{base:SB,box:[-75,75,205],frames:still(dropTo(twoIn(1.6)))},
'Drop Squat to 2 Inch Runs - Moving Forward':{base:SB,box:[-75,75,205],sp:50,frames:still(dropTo(twoIn(2,50)))},
'2 Inch Runs - In and Out':{base:SB,frames:twoIn(3.2,0,1)},
'Drop Squat to Lateral Pogos':{base:SB,box:[-75,75,205],frames:still(dropTo(pogo(2.4,(k,e)=>{const a=k%2?1:-1,x=k?-a*1.1+a*2.2*e:-1.1*e;return {wx:x,cx:0}})))},
'Drop Squat to Rot. Pogos':{base:SB,box:[-75,75,205],frames:still(dropTo(pogo(2.4,(k,e)=>{const a=k%2?1:-1;return {ry:k?(-a+2*a*e)*22:-22*e}})))},
'Base Rotations':{base:SB,frames:pogo(3.2,(k,e,q)=>{const a=k%2?1:-1,r=(-a+2*a*e);return {h:[-13,69+4*q],n:[13+r*-9,4*q,8*q],f:[13+r*9,4*q,8*q],hy:r*34,toe:[8+r*32,8-r*32],yaw:0}},.4)},
'Single Leg Rapid Response - Side to Side':{base:{...SB},frames:pogo(3.2,(k,e,q)=>{const a=k%2?1:-1,x=-a*.8+a*1.6*e;return {h:[-11,74+8*q],n:[13,7*q,12*q],f:[-6,26+7*q,55],fx:[0,-1.6],wx:x,cx:0}},.4)},
'Jump, Hurdles (2)':{base:STAND,props:[{k:'engel',x:-28,h:30},{k:'engel',x:28,h:30}],box:[-100,100,220],frames:hurd2(true)},
'Hop, Hurdles (2)':{base:STAND,props:[{k:'engel',x:-28,h:20},{k:'engel',x:28,h:20}],box:[-100,100,212],frames:hurd2(false)},
'Box Blast':{base:{...STAND,h:[0,84],n:[36,30,0],f:[-6,0,0]},props:[{k:'kutu',x:14,w:52,h:30}],box:[-75,85,232],frames:[{d:.5,w:.4},{d:.4,h:[4,72],t:26,hd:10,an:[-45,10],af:[-45,10]},{d:.22,h:[20,112],t:8,n:[36,30,40],f:[-2,14,55],...UPA},{d:.26,h:[20,136],t:4,n:[38,54,30],f:[12,52,45],...UPA,an:[160,8],af:[160,8]},{d:.26,h:[16,108],t:10,n:[36,30,12],f:[2,12,40],an:[70,20],af:[70,20]},{d:.18,w:.4,h:[2,74],t:24,hd:10,f:[-6,0,8],an:[-20,20],af:[-20,20]}]},
'CM Rotational Bound to Quick Stick':{base:STAND,box:[-70,70,205],frames:[{d:0,w:.4,...one('R',-2.4,0),ry:0},{d:.4,w:.1,...LD('R',-2.4,0),ry:0},{d:.2,...PUSH('R',-2.4,0,4),ry:14},{d:.26,...AIR1('L',-.3,8,102),ry:52},{d:.22,...HIT1('L',.3,20),ry:90},{d:.15,...PUSH('L',.3,20,-3),ry:78},{d:.25,...AIR1('R',-1.2,8,101),ry:40},{d:.26,w:.9,...LN('R',-2.4,0),ry:0},{d:.5,w:.2,...one('R',-2.4,0),ry:0}]},
'Weight Shift - Lateral to Stabilize (Medicine Ball)':{base:{...STAND,h:[-13,70],t:26,hd:8,...BALLC,px:0,fx:[3.2,-3.2]},box:[-62,62,185],frames:[{d:.7,w:.2,px:-2.0,h:[-14,62]},{d:.55,w:1,px:2.5,h:[-12,70],f:[2,16,30],fx:[3.0,-1.2]},{d:.6,w:.2,px:2.0,h:[-14,62]},{d:.55,w:1,px:-2.5,h:[-12,70],n:[2,16,30],fx:[1.2,-3.0]}]},
'Weight Shift - 45 Degree to Stabilize (Medicine Ball)':{base:{...STAND,h:[-13,70],t:26,hd:8,...BALLC,px:0,n:[36,0,0],f:[-12,0,10],fx:[2.6,-2.0]},box:[-72,82,185],frames:[{d:.7,w:.2,h:[-26,62],px:-1.4},{d:.55,w:1.1,h:[20,72],px:2.1,f:[12,18,32],fx:[2.6,-.4]}]},
'Lateral Bound - Stabilize (Medicine Ball)':ballz({base:STAND,box:[-60,60,200],frames:sideOne(3.8,100)}),
'45 Degree Bound - Stabilize (Medicine Ball)':ballz({base:STAND,box:[-95,95,200],frames:diag(2,0)}),
'Belt Resisted March':lin(cycle({acc:1},.62,{lean:38,arm:.9,bob:1}),100,[-85,80,180],1),
'Belt Resisted Bound':lin(cycle({acc:.4,bnd:.6},.95,{lean:26,bob:6}),109,[-85,85,192],1),
'Belt Resisted Sprint':lin(cycle({acc:1},1.45,{lean:38,bob:2}),100,[-85,80,182],1),
'2 Point Starts':lin(fade(hold(P2,1),accel(2.3),9),100,[-88,82,190]),
'Falling Starts':startF((()=>{const a={...ATH,...STAND,h:[0,89.8],fx:[1.1,-1.1],an:[2,8],af:[2,8],t:0,hd:0},b={...a,h:[30,83],t:30,hd:16,n:[13,0,22],f:[13,0,22],an:[-6,30],af:[14,40]},F=hold(a,.6);for(let i=1;i<=20;i++){const k=(i/20)**2,o={...b};for(const q in b)if(q!=='d'&&b[q]!=null)o[q]=lerpA(a[q]??b[q],b[q],k);o.d=DT;F.push(o)}return F})()),
'Rapid Response Starts':startF(twoIn(1.4)),
'Partner Walk to Spring Starts':lin((()=>{const w=runTo(1.8,()=>({w:{ank:1},r:.8,lean:2,arm:.4,bob:1}));return fade(w,accel(2.2),8)})(),100,[-88,82,190]),
'Absolute Speed Wall Drills: Figure 4 Iso-Hold':{base:{...STAND,...NA,...WTALL,n:F4},props:[{k:'duvar',x:63}],box:[-70,80,190],frames:[{d:.5,w:1.6},{d:.45,w:.35,n:FLAT}]},
'Absolute Speed Wall Drills: Cycle 3 Positions':{base:{...STAND,...NA,...WTALL,n:F4},props:[{k:'duvar',x:63}],box:[-70,80,190],frames:[{d:.4,w:.7},{d:.35,w:.7,n:EXT},{d:.2,n:[14,2,6]},{d:.22,w:.7,n:BACK},{d:.22,n:HEEL}]},
'Absolute Speed Wall Drills: Cycle Slow to Fast':{base:{...STAND,...NA,...WTALL,n:FLAT},props:[{k:'duvar',x:63}],box:[-70,80,190],frames:wallCyc([1.6,1.2,.8,.6,.5])},
'Dribbles Series: Ankle Dribbles':lin(cycle({ank:1},1.7,{lean:3,arm:.6,bob:1}),80,undefined,1),
'Dribbles Series: Shin Dribbles':lin(cycle({shi:1},1.6,{lean:3,arm:.75,bob:1.4}),110,undefined,1),
'Dribbles Series: Knee Dribbles':lin(cycle({kne:1},1.5,{lean:3,arm:.9,bob:1.8}),75,undefined,1),
'Technical Buildups (runs)':lin(runTo(5,t=>{const k=sm(t/4);return {w:{jog:1-k,spr:k},r:1.1+.55*k,lean:7,arm:.6+.4*k}}),100),
'Buildup Runs with Dowel':lin(runTo(4.6,t=>{const k=sm(t/4)*.85;return {w:{jog:1-k,spr:k},r:1.1+.45*k,lean:4}}).map(f=>({...f,an:[172,10],af:[172,10],yaw:0})),100,[-75,75,222]),
'Tall Single/Double/Triple Exchanges':(()=>{const A={h:[3,91],t:3,hd:3,n:[48,48,8],f:[13,0,20],an:[-38,85],af:[40,88]},B={...A,n:A.f,f:A.n,an:A.af,af:A.an},M={...A,h:[3,94],n:[28,24,22],f:[24,24,24],an:[0,86],af:[0,86]};const F=[];let c=0;for(const n of [1,2,3]){for(let i=0;i<n;i++){c^=1;F.push({d:.12,...M},{d:.12,w:i===n-1?.75:.02,...(c?B:A)})}}F.push({d:.12,...M});return {base:{...STAND,...A},box:[-75,75,195],frames:[{d:.12,w:.75},...F]}})(),
'Flying Starts (on command)':lin(runTo(4.4,t=>{const k=sm((t-1.4)/1.3);return {w:{jog:1-k,spr:k},r:1.25+.45*k,lean:6+9*sm((t-1.2)/.5)-9*sm((t-2.2)/1),arm:.6+.4*k}}),100),
'Flying 10s, 20s, 30s':lin(cycle({spr:1},1.7,{lean:7}),80,undefined,1),
'Shuffle / Cutting Iso-Hold':{base:{...STAND,...ATH,hy:0},box:[-66,66,180],frames:[{d:.6,w:1.5,px:1.5,lean:10,fx:[3.6,-3.6],h:[-15,60]},{d:.6,w:1.5,px:-1.5,lean:-10,fx:[3.6,-3.6],h:[-15,60]}]},
'Shuffle Resisted Drills: Lateral Push to Base-Single':lat(SB,mk(SHUF([1,[.9],-1,[.35]],{D:6,q:.62})),6),
'Shuffle Resisted Drills: Lateral Push to Base-Double':lat(SB,mk(SHUF([1,1,[.9],-1,-1,[.35]],{q:.56})),5),
'Shuffle Resisted Drills: Lateral Push to Base-Triple':lat(SB,mk(SHUF([1,1,1,[.9],-1,-1,-1,[.35]],{q:.54})),5),
'Shuffle Un-Resisted Drills: Lateral Push to Base-Double to Cut and Back (slow)':lat(SB,mk(SHUF([1,1,-1,-1,[.6]],{q:.7,cutW:.3})),5),
'Shuffle Un-Resisted Drills: Lateral Push to Base-Double to Cut and Back (fast)':lat(SB,mk(SHUF([1,1,-1,-1,[.6]],{q:.4})),5),
'Shuffle Focus Reactive Drills: 3 Shuffles to Cut and Back - direction on command':lat(SB,mk(SHUF([1,1,1,-1,-1,-1,[.5],-1,-1,-1,1,1,1,[.5]],{q:.42})),5),
'Shuffle Focus Reactive Drills: 3 Shuffles to Cut to Acceleration (<5m/yds) direction on command':lat(SB,fade(mk(SHUF([1,1,1],{q:.44})),head(accel(1.6,1.1),-90),9),5,[-80,80,190]),
'Shuffle to Base':lat(SB,mk(SHUF([1,1,[1],-1,-1,[.6]],{q:.52})),5),
'Crossover Wall Drills: Iso-Hold':{base:{...STAND,...XW,...XUP},props:[{k:'duvarx',x:6.3}],box:[-72,72,185],frames:[{d:.5,w:1.7},{d:.5,w:.35,f:FLAT,fx:XW.fx,hy:0}]},
'Crossover Wall Drills: Load & Lift':{base:{...STAND,...XW},props:[{k:'duvarx',x:6.3}],box:[-72,72,185],frames:[{d:.6,w:.45,h:[-5,78]},{d:.3,w:.6,...XUP,h:[2,87]}]},
'Crossover Resisted Drills: Crossover to Base-Single':lat(SB,mk(CROSS([1,[.8],-1,[.3]],{q:.85})),6.4),
'Crossover Resisted Drills: Crossover to Base & Back':lat(SB,mk(CROSS([1,-1,[.5]],{q:.7})),6.4),
'Crossover to Base':lat(SB,mk(CROSS([1,[.9],-1,[.9]],{q:.7})),6.4),
'Crossover Continuous (5m/yd)':(()=>{const m=xWalk({q:.78,D:9,a:2.1,lift:24,lift2:12,h:74});m.frames=m.frames.map(f=>({...f,t:18,hd:8}));return {...m,sp:4.5}})(),
'Shuffle to Crossover to Acceleration: 3 Shuffles Back to Crossover to Acceleration':lat(SB,fade(fade(mk(SHUF([1,1,1],{q:.46,z:-22})),mk(CROSS([1],{q:.6,first:.02})),4),head(accel(1.6,1.1),90),9),5,[-80,80,190]),
'Crossover Focus Reactive Drills: Crossover Backwards (defending mode) - switching directions on command':lat(SB,mk(CROSS([1,1,-1,-1],{q:.6,z:-34})),6.4),
'Partner Mirror Drill: Shuffle to Crossover to Shuffle (5-10m/yd) - offense / defense mode':lat(SB,(()=>{const A=mk(SHUF([1,1],{q:.46})),B=mk(CROSS([1,1],{q:.6,first:.02})),C=mk(SHUF([1,1,[.4]],{q:.46}));return fade(fade(A,B,4),C,4)})(),5),
// --- kablo ---
'Row - Half Kneeling 1 Arm Cable Contra (anti rotation)':{...two(HKB,...rowK(98,{arm:'R'})),props:[T1(118,98,-1.8)],box:bx(-62,128)},
'Row - Half Kneeling 1 Arm Cable Ipsi (anti rotation)':{...two(HKB,...rowK(98,{arm:'L'})),props:[T1(118,98,1.8)],box:bx(-62,128)},
'Row - Half Kneeling 1 Arm Cable Ipsi w/ Rotation Over Lead Leg':{...two(HKB,...rowK(98,{arm:'L',rot:36})),props:[T1(118,98,1.2)],box:bx(-62,128)},
'Row - Half Kneeling 1 Arm Cable Ipsi w/ Rotation + Free Hand Driver Across Midline':{...two(HKB,...rowK(98,{arm:'L',rot:36,drv:1})),props:[T1(118,98,1.6)],box:bx(-62,128)},
'Row - Staggered Stance 1 Arm Cable Ipsi w/ Rotation + Free Hand Driver Across Midline':{...two(STB,...rowK(134,{arm:'L',rot:36,drv:1})),props:[T1(118,130,1.6)],box:bx(-62,128)},
'Row - Staggered Stance to Step Back 1 Arm Cable Contra to Ipsi':{base:STB,props:[T1(124,130,-1.8)],box:bx(-85,134),frames:(()=>{const [a,b]=rowK(134,{arm:'R'}),sh=(p,z)=>({...p,pn:[p.pn[0]+z,p.pn[1]],pf:[p.pf[0]+z,p.pf[1]]});return [{d:.9,w:.4,...a},{d:.4,...sh(a,-12),h:[-10,84],n:[0,12,20],f:[-16,0,14]},{d:.55,w:.6,...sh(b,-24),h:[-26,82],n:[-52,0,34],f:[-10,0,0]},{d:.55,...sh(a,-12),h:[-14,84],n:[-10,12,20],f:[-14,0,8]}]})()},
'Row - Reverse Lunge to Single Leg Stance 1 Arm Cable Contra':{base:{...STAND,...NA,...RL},props:[T1(112,96,-1.8)],box:bx(-100,122),frames:[{d:1.1,w:.3,...hp([-30,68],2.1,[26,106],-1.8)},{d:1,w:.6,...KNEEUP,...hp([8,106],2.1,[10,128],-2.4)}]},
'Chest Press - Reverse Lunge to Single Leg Stance 1 Arm Cable Ipsi':{base:{...STAND,...NA,...RL},props:[T1(-128,120,2.4)],box:bx(-138,75),frames:[{d:1.1,w:.3,...hp([-18,96],2.7,[-30,68],-2.1)},{d:1,w:.6,...KNEEUP,...hp([56,136],1.5,[8,106],-2.1)}]},
'Overhead Press - Half Kneeling 1 Arm Cable Contra (anti rotation)':{...two(HKB,hp([8,67],2.1,[22,106],-2.3),hp([8,67],2.1,[6,154],-1.9)),props:[T1(-108,26,-2.2)],box:bx(-118,72)},
'Overhead Press - Half Kneeling 1 Arm Cable Contra w/ Rotation & free hand driver':{...two(HKB,{...hp([50,100],1.4,[18,106],-2.6),yaw:-28},{...hp([6,84],2.6,[16,153],-1.0),yaw:26}),props:[T1(-108,26,-2.2)],box:bx(-118,72)},
'Overhead Press - Half Kneeling 1 Arm KB Contra w/ Free Hand 1 Arm Row Cable Ipsi':{...two(HKB,hp([57,98],1.8,[22,106],-2.3),hp([10,88],2.4,[4,154],-1.9)),props:[T1(118,98,1.8)],box:bx(-62,128)},
'Overhead Press - Staggered Stance 1 Arm Cable (Bar) Ipsi':{...two(STB,hp([25,140],2.3,[8,103],-2.1),hp([18,192],1.9,[8,103],-2.1)),props:[T1(-108,26,2.2)],box:bx(-118,72,215)},
'Overhead Press - Staggered Stance to Step Through 1 Arm Cable (Bar) Ipsi to Contra':{base:STB,props:[T1(-108,26,2.2)],box:bx(-118,105,215),frames:[{d:.9,w:.4,...hp([25,140],2.3,[8,103],-2.1)},{d:.4,h:[16,86],n:[27,0,10],f:[28,14,16],...hp([39,146],2.3,[22,103],-2.1)},{d:.5,w:.6,h:[38,84],n:[20,0,34],f:[68,0,0],...hp([54,191],1.9,[44,103],-2.1)},{d:.55,h:[16,86],n:[27,0,14],f:[28,14,16],...hp([39,146],2.3,[22,103],-2.1)}]},
'Overhead Press - Staggered Stance to FFE KB Ipsi w/ Free Hand Driver':{base:{...STB,h:[-8,87],n:[13,0,0],f:[-24,0,28]},props:[{k:'kutu',x:18,w:52,h:22}],box:bx(-70,90,225),frames:[{d:.9,w:.4,...hp([14,141],2.4,[-10,86],-2.6)},{d:.4,h:[-2,87],n:[30,38,8],...hp([20,146],2.4,[16,110],-2.2)},{d:.5,w:.6,h:[16,92],n:[44,22,0],f:[-24,0,42],...hp([30,202],1.9,[58,150],-1.2)},{d:.6,h:[-2,87],n:[30,38,8],...hp([20,146],2.4,[16,110],-2.2)}]},
'Pull Down - Half Kneeling 1 Arm Cable Contra (anti rotation)':{...two(HKB,hp([8,67],2.1,[40,140],-1.9),hp([8,67],2.1,[16,98],-2.5)),props:[T1(105,206,-1.9)],box:bx(-62,118,214)},
'Pull Down - Half Kneeling 1 Arm Cable Ipsi (anti rotation)':{...two(HKB,hp([40,140],1.9,[8,67],-2.1),hp([16,98],2.5,[8,67],-2.1)),props:[T1(105,206,1.9)],box:bx(-62,118,214)},
'Pull Down - Half Kneeling 1 Arm Cable Ipsi w/ Rotation Over Lead Leg':{...two(HKB,{...hp([46,138],1.3,[8,67],-2.1),yaw:-24},{...hp([10,97],3.0,[8,67],-1.8),yaw:36}),props:[T1(105,206,1.3)],box:bx(-62,118,214)},
'Pull Down - Half Kneeling 1 Arm Cable Ipsi w/ Rotation + Free Hand Driver Across Midline':{...two(HKB,{...hp([46,138],1.3,[8,90],-2.1),yaw:-24},{...hp([10,97],3.0,[46,132],.5),yaw:36}),props:[T1(105,206,1.6)],box:bx(-62,118,214)},
'Pull Down - Staggered Stance 1 Arm Cable Ipsi w/ Rotation + Free Hand Driver Across Midline':{...two(STB,{...hp([52,168],1.3,[14,124],-2.1),yaw:-24},{...hp([16,132],3.0,[56,162],.5),yaw:36}),props:[T1(112,212,1.6)],box:bx(-62,122,220)},
'Pull Down - Staggered Stance to Step Back 1 Arm Cable Contra to Ipsi':{base:STB,props:[T1(118,212,-1.8)],box:bx(-85,128,220),frames:[{d:.9,w:.4,...hp([10,103],2.1,[52,170],-1.9)},{d:.4,...hp([-2,103],2.1,[38,166],-1.9),h:[-10,84],n:[0,12,20],f:[-16,0,14]},{d:.55,w:.6,...hp([-14,102],2.1,[-6,132],-2.5),h:[-26,82],n:[-52,0,34],f:[-10,0,0]},{d:.55,...hp([-2,103],2.1,[38,166],-1.9),h:[-14,84],n:[-10,12,20],f:[-14,0,8]}]},
'RDL to Row - Staggered Stance to Single Leg Stance 1 Arm Cable Contralateral':{base:{...STB},props:[T1(122,34,-1.8)],box:bx(-75,132),frames:[{d:1.3,w:.3,h:[-22,80],t:66,hd:48,n:[13,0,0],f:[-18,0,32],...hp([20,66],2.0,[56,76],-1.7)},{d:1.1,w:.6,...KNEEUP,...hp([8,106],2.1,[10,124],-2.4)}]},
'Hip Hinge - 1 Leg (Slide) (**emphasize rotation)':{base:{...STAND,h:[1,89],an:[4,10],af:[4,10],px:.4,yaw:0},box:[-95,85,185],frames:[{d:1.1,w:.3},{d:1.6,w:.4,h:[-15,79],t:60,hd:48,f:[-66,1,48],an:[-30,20],af:[66,14],px:.5,yaw:26}]},
'Hip Hinge - 1 Leg w/ Crossbody Rotation Medicine Ball Ipsilateral (Slide)':{base:{...STAND,...NA,h:[1,89],px:.4,yaw:0,...hp([30,124],1.3,[30,124],-1.3)},box:[-95,85,185],frames:[{d:1.1,w:.3,...hp([26,128],-.6,[24,124],-3.0),yaw:-24},{d:1.6,w:.4,h:[-15,79],t:58,hd:46,f:[-66,1,48],px:.5,yaw:28,...hp([32,64],4.0,[36,64],1.5)}]},
'Split Squat - w/ Crossbody Rotation Medicine Ball Ipsilateral (Can be plate, 1 DB/KB 2 hands, etc.)':{base:{...STAND,...NA,...TOPS,yaw:0},frames:[{d:1.1,w:.3,...hp([22,124],-.4,[18,122],-2.8),yaw:-26},{d:1.4,w:.4,...BOTS,...hp([14,64],4.4,[24,64],2.0),yaw:36}]},
'Lateral Squat - w/ Crossbody Rotation Medicine Ball Ipsilateral (Can be plate, 1 DB/KB 2 hands, etc.)':{base:{...STAND,...NA,h:[-2,79],px:0,fx:[4.8,-4.8],yaw:0},box:[-64,64,185],frames:[{d:1.1,w:.3,...hp([26,118],-.6,[24,116],-3.0),yaw:-22},{d:1.4,w:.4,...LATB,px:2.9,...hp([20,58],6.6,[30,58],4.2),yaw:26}]},
'Glute Bridge - 1 Leg 1 Arm Core Activation Contralateral w/ Free Arm Driver':{base:{...SUPINE,...NA,f:[-3.7,96.0,-146],...hp([-10,64],-.6,[-38,14],-3.4)},box:[-105,75,120],frames:[{d:1.1,w:.3},{d:.9,w:.7,h:[-10.6,41],t:-128,hd:-100,f:[-14.2,123.8,-148],...hp([-18,92],-.6,[-58,78],-2.2)}]},
'Glute Bridge - 1 Leg w/ Arm Bar - Supine 1 Arm Ipsilateral':{base:{...SUPINE,...NA,f:[37.1,74.0,-98],...hp([-46,68],1.9,[-12,4],-3.6)},box:[-105,75,120],frames:[{d:1.1,w:.3},{d:.9,w:.7,h:[-10.6,41],t:-128,hd:-100,f:[34.6,102.2,-100],...hp([-46,70],1.9,[-12,4],-3.6)}]},
'Stability Chop - Half Kneeling Cable (Bar) (**anti rotation)':{...three(HKB,[hp([22,142],4.0,[32,130],1.2),hp([33,102],1.3,[31,94],-1.2),hp([34,74],-1.0,[24,62],-3.8)],[-74,74,214]),props:[T1(4,206,10.5)]},
'Stability Lift - Half Kneeling Cable (Bar)':{...three(HKB,LIFT(0),[-74,74,196]),props:[T1(4,22,-10.5)]},
'Stability Lift - Half Kneeling Cable (Bar) Inside to Outside (**emphasize rotation across midline)':{...three(HKB,LIFT(36),[-74,74,196]),props:[T1(4,22,-10.5)]},
'Stability Lift - Half Kneeling Cable (Bar) Rear Foot Elevated Inside to Outside (**emphasize rotation across midline)':{...three({...HKB,...RFE},LIFT(36).map(p=>({...p,pn:[p.pn[0],p.pn[1]+13],pf:[p.pf[0],p.pf[1]+13]})),[-90,74,206]),props:[T1(4,22,-10.5),{k:'kutu',x:-88,w:44,h:30,gw:4.6}]},
'Stability Lift - Half Kneeling Cable (Bar) 180 Degree (**emphasize rotation across midline)':{...three(HKB,LIFT(62,1),[-74,74,196]),props:[T1(-14,22,-10.8)]},
'Stability Lift - Half Kneeling Cable (Bar) 180 Degree, Rear Foot Elevated (**emphasize rotation across midline)':{...three({...HKB,...RFE},LIFT(62,1).map(p=>({...p,pn:[p.pn[0],p.pn[1]+13],pf:[p.pf[0],p.pf[1]+13]})),[-90,74,206]),props:[T1(-14,22,-10.8),{k:'kutu',x:-88,w:44,h:30,gw:4.6}]},
'Rotational Chop - Standing Cable (Rope)':{base:{...STAND,...NA,h:[-6,80],t:12,hd:6,px:0,fx:[2.9,-2.9],yaw:0,hy:0},props:[T1(6,206,10.5)],box:[-74,74,214],frames:[{d:.9,w:.4,px:1.2,yaw:44,hy:22,toe:[26,-20],f:[13,0,24],...hp([26,168],4.4,[28,162],3.8)},{d:.45,w:.6,px:-1.4,h:[-10,70],t:26,yaw:-44,hy:-24,toe:[-22,28],n:[13,0,24],...hp([28,66],-3.6,[26,60],-4.2)}]},
'Rotational Lift - Standing Cable (Rope)':{base:{...STAND,...NA,h:[-6,80],t:12,hd:6,px:0,fx:[2.9,-2.9],yaw:0,hy:0},props:[T1(6,22,10.5)],box:[-74,74,205],frames:[{d:.9,w:.4,px:1.4,h:[-10,68],t:28,yaw:44,hy:22,toe:[26,-20],f:[13,0,24],...hp([28,64],4.2,[30,60],3.6)},{d:.45,w:.6,px:-1.2,h:[-2,86],t:2,yaw:-44,hy:-26,toe:[-22,28],n:[13,0,30],...hp([28,164],-3.6,[26,158],-4.2)}]},
'Rotational Row - Standing 1 Arm Cable':{base:{...STAND,...NA,h:[-8,78],t:16,hd:6,px:0,fx:[2.9,-2.9],yaw:0,hy:0},props:[T1(8,92,-10.5)],box:[-74,74,196],frames:[{d:.9,w:.4,px:-1.3,h:[-11,68],t:28,yaw:-44,hy:-22,toe:[-18,26],n:[13,0,22],...hp([30,86],-4.4,[14,96],-2.6)},{d:.45,w:.6,px:1.3,h:[-3,84],t:4,yaw:46,hy:24,toe:[26,-20],f:[13,0,28],...hp([12,108],3.6,[24,120],-.2)}]},
'Rotational Push-Pull - Staggered Stance Cable':{base:{...STB,yaw:0,hy:0},props:[T1(118,130,1.8),T1(-112,130,-2.2)],box:bx(-122,128,200),frames:[{d:.9,w:.35,h:[-8,82],yaw:-30,hy:-12,...hp([52,132],1.2,[2,130],-3.2)},{d:.45,w:.6,h:[6,84],f:[-18,0,46],yaw:36,hy:16,...hp([10,128],3.2,[62,136],-.9)}]},
});
MOVES['Crossover Focus Reactive Drills: Shuffle Back to Crossover to Acceleration (3-6m/yd) switching directions on command']=MOVES['Shuffle to Crossover to Acceleration: 3 Shuffles Back to Crossover to Acceleration'];
delete MOVES['Crossover Focus Reactive Drills: Shuffle Back to Crossover to Acceleration (3-6m/yd) switching directions on command'];
// ---- 6. grup: sağlık topu, mobilite, yer çalışmaları ----
const KF=(K,base={})=>{ // seyrek anahtar → 30 kare/sn (o: yumuşatma üssü)
 const full=K.map(({d,w,cb,...p})=>({...base,...p})),F=[];let T=0;const L=K.reduce((s,k)=>s+k.d+(k.w??0),0),N=Math.round(L*30);
 for(let i=0;i<N;i++){let t=i/30,j=0,k=1;for(;j<K.length;j++){if(t<K[j].d){k=sm(t/K[j].d);break}t-=K[j].d;k=1;if(t<(K[j].w??0))break;t-=K[j].w??0}if(j>=K.length){j=K.length-1;k=1}
  const a=full[(j-1+K.length)%K.length],b=full[j],o={d:DT};for(const q in b){if(b[q]==null)continue;o[q]=a[q]==null||q==='bw'?b[q]:lerpA(a[q],b[q],k)}
  for(const [q,s] of [['n',0],['f',1]]){if(b.noLift||!a[q]||a[q][1]>2||b[q][1]>2||k<=0||k>=1)continue;const D=Math.hypot(b[q][0]-a[q][0],((b.fx?.[s]??0)-(a.fx?.[s]??0))/KU);if(D>3.5)o[q]=[o[q][0],o[q][1]+Math.min(12,1.5+.3*D)*Math.pow(Math.sin(Math.PI*k),.6),o[q][2]]}
  delete o.noLift;F.push(o)}return F};
// yatık/yan duruş: HW,FW dünya hedefleri [x birim, z cm, y cm]; rz dönüş, ax→ay eksen yüksekliği
const toBody=(o,[x,z,y])=>{const r=(o.rz??0)*Math.PI/180,ax=o.ax??0,ay=o.ay??0,X=x-(o.wx??0),Y=(y-ay)*KU;return [X*Math.cos(r)+Y*Math.sin(r),z,(-X*Math.sin(r)+Y*Math.cos(r))/KU+ax]};
const RL6=F=>F.map(o=>{const {HL,HR,WL,WR,...p}=o;if(HL||HR){const l=HL?toBody(o,HL):[p.hx[0],...p.pn],r=HR?toBody(o,HR):[p.hx[1],...p.pf];p.pn=[l[1],l[2]];p.pf=[r[1],r[2]];p.hx=[l[0],r[0]]}
 if(WL||WR){p.fx=[...(p.fx??[1.3,-1.3])];if(WL){const l=toBody(o,WL);p.n=[l[1],l[2],WL[3]??0];p.fx[0]=l[0]}if(WR){const r=toBody(o,WR);p.f=[r[1],r[2],WR[3]??0];p.fx[1]=r[0]}}return p});
const FM=(base,K,box,props)=>({base:{...STAND,...NA,...base},box,props,frames:still(RL6(KF(K,base)))});
// top: iki el top merkezinin (x,z,y) iki yanında, φ gövde dönüşü
const BH=(x,z,y,p=0)=>{const c=Math.cos(p*Math.PI/180),s=Math.sin(p*Math.PI/180);return hp([z-11.5*s,y],x+1.15*c,[z+11.5*s,y],x-1.15*c)};
const mid=f=>[(f.hx[0]+f.hx[1])/2,(f.pn[0]+f.pf[0])/2,(f.pn[1]+f.pf[1])/2];
// atış: rel anında el bırakır, hit noktasına gider, tc anında geri yakalanır
const TH=(base,K,{rel,hit,tc,box,props,v=.2,g=1})=>{const F=KF(K,base),i0=Math.round(rel*30),ih=i0+Math.round(v*30),i1=tc==null?F.length:Math.round(tc*30),p0=mid(F[i0]);
 for(let i=i0+1;i<Math.min(i1,F.length);i++){if(i<=ih){const u=(i-i0)/(ih-i0);F[i].bw=[0,1,2].map(j=>p0[j]+(hit[j]-p0[j])*u)}else if(tc!=null){const u=(i-ih)/(i1-ih),e=mid(F[i1]),T=(i1-ih)/30;F[i].bw=[0,1,2].map(j=>hit[j]+(e[j]-hit[j])*u+(j===2?490*T*T*u*(1-u)*g:0))}}
 return {base:{...STAND,...NA,...base},box,props,frames:still(F)}};
const OPEN=F=>F;
const WZ=165,WL_={k:'duvar',x:WZ},LBOX=[-55,170,195],HITZ=y=>[0,WZ-11,y];
const B6={h:[-14,68],t:26,hd:6,n:FLAT,f:FLAT,fx:[2.7,-2.7],px:0,yaw:0,hy:0},ST6={h:[4,86],t:6,hd:4,n:[28,0,0],f:[-20,0,32],fx:[1.3,-1.3],px:0,yaw:0,hy:0},HK6={h:[0,48],t:3,hd:2,n:[49,0,0],f:[-52,2,140],fx:[1.3,-1.3],px:0,yaw:0,hy:0},SL6={h:[-3,87],t:8,hd:4,n:FLAT,f:[-20,34,60],fx:[.9,-1.3],px:.6,yaw:0,hy:0},HS6={h:[2,78],t:4,hd:3,n:[46,0,0],f:[-42,0,50],fx:[1.3,-1.3],px:0,yaw:0,hy:0},LS6={...HS6,h:[0,50],t:8};
const dn=(p,y,t=0,z=0)=>({h:[p.h[0]+z,p.h[1]-y],t:p.t+t});
const CP=(p,step)=>{const y=p.h[1]+36;return TH(p,[{d:.5,w:.35,...BH(0,24,y-2)},{d:.3,...BH(0,19,y-3),...dn(p,3,-3,-2)},{d:.2,w:.12,...BH(0,64,y+3),...dn(p,-1,8,3),...(step??{})},{d:.45,w:.1,...BH(0,50,y),...(step?{...dn(p,1,4,3),...step}:{})},{d:.4,w:.1,...BH(0,24,y-2)}],{rel:1.33,hit:HITZ(y+4),tc:1.9,box:LBOX,props:[WL_]})};
const OP=(p,p2)=>{const y=p.h[1];return TH(p,[{d:.5,w:.3,...BH(0,26,y+36)},{d:.5,w:.12,...BH(0,-6,y+88),...dn(p,2,-6,-1)},{d:.22,w:.12,...BH(0,(p2??p).h[0]+52,(p2??p).h[1]+78),...(p2??p),...dn(p2??p,0,12,4)},{d:.5,w:.1,...BH(0,(p2??p).h[0]+48,(p2??p).h[1]+44),...(p2??p)},{d:.6,w:.1,...BH(0,26,y+36)}],{rel:1.6,hit:HITZ(y+72),tc:2.2,box:[-55,170,p2?200:y>60?200:165],props:[WL_]})};
// paralel: göğüs duvara dönük, top kalça yanından; s=-1 sağdan yüklenir
const PAR=(p,s=-1,{ncm,cm}={})=>{const y=p.h[1],a={...BH(s*3.4,6,y+2,s*42),yaw:s*38,hy:p.kneel?0:s*14,px:p.px+(p.kneel?0:s*.7)},c={...BH(0,28,y+22)};return TH(p,[{d:.55,w:cm?.12:.3,...(ncm?a:c)},{d:ncm?.05:.42,w:ncm?.7:.03,...a,...dn(p,p.kneel?0:3,4)},{d:.24,w:.12,...BH(-s*.4,56,y+26,-s*12),yaw:-s*20,hy:p.kneel?0:-s*10,px:p.px-(p.kneel?0:s*.4),...dn(p,-1,4,3)},{d:.45,w:.1,...BH(0,46,y+24)},{d:.45,w:.1,...(ncm?a:c)}],{rel:(ncm?.55+.3+.05+.7:.55+(cm?.12:.3)+.42+.03)+.2,hit:HITZ(y+30),tc:(ncm?1.6:.55+(cm?.12:.3)+.45)+.24+.12+.45,box:LBOX,props:[WL_]})};
// dik: sol omuz duvara (x+) dönük
const PWX=13,PBOX=[-60,60,195];
const PER=(p,{sh,to,end=p,fastLoop,wall=PWX,pre=[]}={})=>{const y=p.h[1],e=end.h[1],k=p.split,ly=sh?y+38:y+4,ry_=sh?e+52:e+32;
 const load={...BH(sh?-2.6:-4.2,sh?16:10,ly,-46),yaw:-44,hy:k?-8:-22,px:p.px-(k?.2:1.2),...dn(p,4,2),...(k?{}:{toe:[-14,26],n:[p.n[0],0,16]})},
  go={...end,...BH(sh?6.0:5.6,sh?16:20,ry_,66),yaw:62,hy:k?14:34,px:end.px+(k?.4:1.4),...dn(end,-2,-6),...(k?{f:[end.f[0],0,end.f[2]+6]}:{toe:[34,-30],f:[end.f[0],0,34]})},
  c={...BH(0,30,y+(sh?34:26)),toe:[8,8]},ct={...end,...BH(4.4,26,e+36,48),yaw:40,hy:k?8:18,px:end.px+.4,toe:[20,-10]};
 const P0=pre.reduce((s,q)=>s+q.d+(q.w??0),0),w0=fastLoop?.05:.3,t0=P0+.45+w0+.42+.05;return TH(p,[...pre.map(q=>({...c,...q})),{d:.45,w:w0,...c},{d:.42,w:.05,...load},{d:.24,w:.16,...go},{d:.42,w:.06,...ct},...(fastLoop?[{d:.36,w:.02,...load},{d:.24,w:.16,...go},{d:.42,w:.06,...ct}]:[])],{rel:t0+.19,hit:[wall-1.2,18,ry_+4],tc:t0+.24+.16+.4,v:.14,g:.8,box:PBOX,props:[{k:'duvarx',x:wall}]})};
const twice=(m)=>{const F=m.frames,t0=.45+.05+.42+.05,P=.24+.16+.42+.06+.36+.02,s=Math.round(P*30);const a=Math.round((t0+.19)*30);for(let i=a;i+s<F.length;i++)if(F[i].bw&&i<a+Math.round(.62*30))F[i+s].bw=F[i].bw;m.frames=F.map(f=>({...f,cx:4.4}));return m};
const cxs=(m,x)=>{m.frames=m.frames.map(f=>({...f,cx:(f.cx??0)+x}));return m};
const P_=(p,o)=>cxs(PER(p,o),4.4);
const HSO={...HS6,split:1,n:[-42,0,50],f:[46,0,0]},HSI={...HS6,split:1};
const TALL={...B6,h:[-4,84],t:8,fx:[1.7,-1.7]};
// kablo & kuvvet
const SUP6={...SUPINE,an:undefined,af:undefined};
const QD={h:[-5,46],t:76,hd:62,n:[-60,2,140],f:[-60,2,140],fx:[1.3,-1.3],yaw:0};
const RFE6={n:[49,0,0],f:[-66,34,150]};
const RUL=(z,y=7.5)=>({rl:[z,y]});
Object.assign(MOVES,{
'Medicine Ball Chest Pass - Staggered Stance':CP(ST6),
'Single Leg Chest Pass / Medicine Ball Chest Pass - Single Leg':CP(SL6),
'Medicine Ball Chest Pass - Base to Step':CP({...B6,h:[-8,74],t:20},{n:[46,0,0],f:[-6,0,30],h:[22,76],t:18}),
'Half Kneeling Chest Pass':CP(HK6),
'High Split Chest Pass':CP(HS6),
'Base Position Chest Pass':CP(B6),
'Medicine Ball Overhead Pass - Staggered Stance':OP(ST6),
'High Split Linear Throw':OP(HS6),
'Single Leg Linear Throw':OP(SL6),
'Low to High Split Linear Throw':OP(LS6,HS6),
'Medicine Ball Parallel Rotational Throw - Half Kneeling Contralateral':PAR({...HK6,kneel:1},-1),
'Medicine Ball Parallel Rotational Throw - Half Kneeling Ipsilateral':PAR({...HK6,kneel:1},1),
'Medicine Ball Parallel Rotational Throw - Standing Non-Counter Movement':PAR({...B6,h:[-8,78],t:16},-1,{ncm:1}),
'Medicine Ball Parallel Rotational Throw - Standing':PAR({...B6,h:[-8,78],t:16},-1,{cm:1}),
'Base Position Parallel Hip Throw':PAR({...B6,fx:[3.1,-3.1]},-1),
'High Split Parallel Throw':PAR({...HS6,kneel:1},-1),
'Medicine Ball Perpendicular Rotational Throw - Standing':P_({...B6,h:[-6,80],t:14}),
'Medicine Ball Perpendicular Shot - Standing':P_({...B6,h:[-6,80],t:12},{sh:1}),
'Medicine Ball Perpendicular Shot To Base':P_(TALL,{sh:1,end:{...B6,fx:[3.6,-2.2],px:.6}}),
'Base Position Perpendicular Hip Throw':P_({...B6,fx:[3.1,-3.1]}),
'High Split Perpendicular Throw':P_(HSO),
'High Split Perpendicular Throw (Inside Leg Forward)':P_(HSI),
'Perpendicular Shoulder Throw':P_({...B6,h:[-8,77],t:16},{sh:1}),
'Shuffle to Perpendicular Shoulder Throw':(()=>{const b={...B6,h:[-13,69],t:28,hd:8,fx:[2.6,-2.6]},s=SHUF([1,1],{q:.5}),c=BH(0,30,103);s.tr={...s.tr,an:undefined,af:undefined,...c,toe:[8,8]};for(const k in s.tr)if(s.tr[k]===undefined)delete s.tr[k];const A=mk(s).map(f=>({...f,cx:f.cx+4.4})),m=PER(b,{sh:1}),B=m.frames.map(f=>({...f,cx:4.4,cz:0,wx:0,wz:0,d:DT}));const F=fade(A,B.slice(8),6);B.forEach(()=>0);return {...m,props:[{k:'duvarx',x:10+PWX}],sp:5,frames:still(F.map(f=>f))}})(),
'Base Position Perpendicular Shoulder Throw Countermovement':P_(B6,{sh:1}),
'Base Position Perpendicular Shoulder Throw Continuous':twice(PER(B6,{sh:1,fastLoop:1})),
'Jump to Perpendicular Shoulder Throw':P_(B6,{sh:1,pre:[{d:.35,w:.02,h:[-15,60],t:34},{d:.2,h:[5,96],t:8,n:[13,4,40],f:[13,4,40]},{d:.2,h:[2,106],t:10,n:[13,20,30],f:[13,20,30]},{d:.22,h:[-4,86],t:16,n:[13,0,14],f:[13,0,14]},{d:.14,w:.1,h:[-15,64],t:30}]}),
'Medicine Ball Overhead Rotational Slam - Staggered Stance':TH({...ST6,h:[2,82]},[{d:.5,w:.25,...BH(0,28,116)},{d:.5,w:.08,...BH(-1.2,6,194,-14),yaw:-16,...dn({h:[2,85],t:-3},0)},{d:.26,w:.2,...BH(3.4,48,62,34),yaw:34,h:[-10,70],t:46,hd:30,px:.3},{d:.55,w:.1,...BH(3.0,50,84,30),yaw:24,h:[-6,74],t:34,hd:24},{d:.6,w:.1,...BH(0,28,116)}],{rel:1.53,hit:[4.2,58,11],tc:2.25,v:.1,g:1,box:[-65,85,208],props:[]}),
'Granny Toss Vertical':TH({...B6,h:[-2,88],t:4,hd:2,fx:[2.9,-2.9]},[{d:.5,w:.3,...BH(0,32,84)},{d:.5,w:.05,...BH(0,2,44),h:[-20,62],t:56,hd:34},{d:.24,...BH(0,34,150),h:[6,95],t:-2,hd:-10,n:[13,0,38],f:[13,0,38]},{d:.16,w:.02,...BH(0,16,196),h:[4,108],t:-6,hd:-22,n:[13,12,42],f:[13,12,42]},{d:.2,...BH(0,16,190),h:[2,92],t:-2,hd:-16,n:[13,0,16],f:[13,0,16]},{d:.3,w:1.1,...BH(0,24,120),h:[-6,82],t:10,hd:-6}],{rel:1.6,hit:[0,34,400],tc:null,v:.34,box:[-70,85,250],props:[]}),
'Granny Toss Horizontal':TH({...B6,h:[-2,88],t:4,hd:2,fx:[2.9,-2.9]},[{d:.5,w:.3,...BH(0,32,84)},{d:.5,w:.05,...BH(0,2,44),h:[-22,62],t:58,hd:34},{d:.26,...BH(0,66,120),h:[16,90],t:14,hd:4,n:[13,0,46],f:[13,0,46]},{d:.24,...BH(0,72,150),h:[40,86],t:14,hd:4,n:[44,8,12],f:[2,10,46]},{d:.24,w:.9,...BH(0,70,120),h:[42,80],t:18,hd:6,n:[64,0,0],f:[24,0,34]}],{rel:1.62,hit:[0,330,200],tc:null,v:.5,box:[-70,150,195],props:[]}),
// kablo / kuvvet
'Chest Press - 1/2 Kneeling w/ Rotation Cable Contralateral':{...two({...HKB,yaw:0},{...hp([8,67],2.1,[-10,94],-3.2),yaw:-26},{...hp([8,67],2.1,[60,104],-.6),yaw:22}),props:[T1(-112,100,-2.4)],box:bx(-122,78)},
'Triceps Extension Standing Cable':{base:{...STAND,...NA,h:[-4,88],t:8,hd:4},props:[T1(66,206,0)],box:bx(-55,82,216),frames:[{d:1.1,w:.3,...hp([28,124],.9,[28,124],-.9)},{d:.9,w:.4,...hp([18,82],1.2,[18,82],-1.2)}]},
'Bent Over Row - 1 Arm 1 Leg DB Ipsilateral':{base:{...STAND,h:[-10,82],t:66,hd:52,n:FLAT,f:[-86,48,88],an:[0,3],af:[10,8],px:.5,fx:[.8,-1]},box:[-110,80,175],frames:[{d:1.2,w:.3},{d:.8,w:.35,an:[-74,82]}]},
'Thoracic Spine Rotation 1/2 Kneeling KB Racked Ipsilateral':{base:{...STAND,...HK6,an:[22,142],af:[30,60],yaw:0},frames:[{d:1,w:.25,yaw:-18},{d:1.2,w:.5,yaw:42}]},
'OH Press - Staggered Stance DB':{base:{...STB},box:bx(-75,80,216),frames:[{d:1.1,w:.3,...hp([16,140],2.7,[16,140],-2.7)},{d:.9,w:.4,...hp([8,197],2.1,[8,197],-2.1)}]},
'OH Press - 1/2 Kneeling w/ FFE Cable Contralateral':{...two({...HKB,h:[2,49],n:[46,18,0]},hp([10,68],2.1,[24,107],-2.3),hp([10,68],2.1,[8,155],-1.9)),props:[T1(-108,26,-2.2),{k:'kutu',x:26,w:42,h:18,gw:5}],box:bx(-118,82)},
'X-Pull Down- Tall Kneeling Cable':{base:{...STAND,...NA,h:[0,49],t:6,hd:0,n:[-54,2,140],f:[-54,2,140]},props:[T1(50,206,8.5),T1(50,206,-8.5)],box:bx(-75,75,216),frames:[{d:1.1,w:.3,...hp([34,146],-1.0,[34,140],1.0)},{d:.9,w:.5,t:2,...hp([2,72],3.7,[2,72],-3.7)}]},
'Leg Extensions':{base:{...STAND,...NA,h:[0,58],t:-10,hd:-4,...hp([2,54],2.3,[2,54],-2.3)},props:[{k:'legext'}],box:[-60,105,150],frames:[{d:1.4,w:.2,n:[52,9,0],f:[52,9,0]},{d:1,w:.4,n:[92,68,-72],f:[92,68,-72]}]},
'RDL - 1 Leg 1 Arm KB Contralateral (Vasso)':{base:{...STAND,an:[2,8],af:[2,0],px:.4,fx:[.8,-1.1],f:[4,8,20]},box:[-112,80,185],frames:[{d:1.1,w:.3},{d:1.6,w:.4,h:[-10,84],t:74,hd:58,f:[-92,62,90],an:[-20,20],af:[0,0]}]},
// esnetme / mobilite
'T-Spine Variations':FM({...QD},[{d:1.1,w:.25,...hp([46,3],2.0,[62,52],-.4),yaw:22,pR:[-.2,-1,.1]},{d:1.3,w:.5,...hp([46,3],2.0,[54,76],-1.3),yaw:-46,pR:[-.7,1,-.2]}],[-85,90,112]),
'90/90 Thoracic Mobility':FM({...SUP6,rz:-90,ax:10,ay:20,h:[0,10],n:[41,54,0],f:[41,56,0],fx:[.9,-.9],hd:-90,pL:[-1,.1,.3],pR:[.6,.2,.6]},[{d:.7,w:.35,...hp([-46,70],1.4,[-46,70],-.5),yaw:0},{d:.8,...hp([-46,70],1.4,[-46,26],-7.4),yaw:-28},{d:.8,w:.6,...hp([-46,70],1.4,[-48,-56],.6),pR:[-1,.1,.1],yaw:-66},{d:.8,...hp([-46,70],1.4,[-46,26],-7.4),yaw:-28}],[-85,75,98]),
'Quadruped + Adductor Stretch w/ Thoracic Rotation':FM({...QD,f:[-4,0,0],fx:[1.0,-7.8],toe:[0,10],h:[-6,44]},[{d:1.1,w:.25,...hp([44,3],2.0,[60,50],-.2),yaw:22,pR:[-.2,-1,.1]},{d:1.3,w:.5,...hp([44,3],2.0,[52,74],-1.3),yaw:-46,pR:[-.7,1,-.2]}],[-85,90,112]),
'Adductor Stretch':FM({...QD,f:[-4,0,0],fx:[1.0,-7.8],toe:[0,10],...hp([46,3],2,[46,3],-2)},[{d:1.3,w:.3,h:[-2,45],t:78},{d:1.4,w:.6,h:[-36,33],t:77}],[-90,85,112]),
'Bench Lat/T-Spine Stretch':FM({n:[-78,2,140],f:[-78,2,140],fx:[1.2,-1.2]},[{d:1.3,w:.3,h:[-30,47],t:84,hd:80,...hp([38,79],.9,[38,79],-.9)},{d:1.5,w:.9,h:[-34,43],t:98,hd:96,...hp([29,79],.8,[29,79],-.8)}],[-100,85,125],[{k:'sehpa',x:34,w:50,h:42}]),
'Lat Stretch':FM({n:[8,0,0],f:[8,0,0],fx:[1.4,-1.4]},[{d:1.1,w:.3,h:[-8,84],t:34,hd:24,...hp([64,116],.5,[64,106],-.5)},{d:1.5,w:.9,h:[-42,74],t:74,hd:68,...hp([64,116],.5,[64,106],-.5),px:-.6}],[-80,88,190],[{k:'kule',x:0,z:70,y:112}]),
'RFE QHF Stretch / Quad-Hip-Flexor Stretch w/ Rear Foot Elevated':FM({...HK6,...RFE6},[{d:1.2,w:.3,h:[-8,48],t:14,...hp([33,56],1.7,[31,56],.5)},{d:1.4,w:.8,h:[6,46],t:-4,hd:0,...hp([40,54],1.7,[38,54],.5)}],[-95,80,150],[{k:'kutu',x:-94,w:42,h:30,gw:4.6}]),
'Quad/Hip-Flexor Stretch 1/2 Kneeling RFE w/ Rotation':FM({...HK6,...RFE6,h:[4,47],t:0},[{d:1.2,w:.3,yaw:0,...hp([60,94],.4,[60,94],-.4)},{d:1.4,w:.7,yaw:44,...hp([40,94],4.3,[46,94],3.7)}],[-95,80,150],[{k:'kutu',x:-94,w:42,h:30,gw:4.6}]),
'Quad-Hip-Flexor Stretch':FM({...HK6},[{d:1.1,w:.3,h:[-6,49],t:6,...hp([34,56],1.5,[6,60],-2.2)},{d:.7,h:[3,47],t:1,hd:1,...hp([38,55],1.5,[52,112],-1.9)},{d:.8,w:.8,h:[12,45],t:-4,hd:0,...hp([44,53],1.5,[12,154],-1.4)},{d:.7,h:[3,47],t:1,hd:1,...hp([38,55],1.5,[52,112],-1.9)}],[-80,80,175]),
'Quad-Hip-Flexor Stretch @ Different Angles':FM({...HK6,toe:[6,6]},[{d:1,w:.25,h:[-4,48],t:4,...hp([34,56],1.5,[6,60],-2.2),lean:0},{d:.6,h:[4,46],t:0,...hp([38,55],1.5,[52,112],-1.9),lean:0},{d:.7,w:.6,h:[12,45],t:-3,...hp([44,53],1.5,[12,154],-1.2),lean:0},{d:1,w:.6,h:[11,45],t:-2,...hp([44,53],1.5,[10,146],1.2),lean:18},{d:1,w:.6,h:[9,45],t:0,...hp([44,53],1.5,[26,140],2.6),lean:8,yaw:34},{d:.7,h:[4,46],t:0,...hp([38,55],1.5,[52,112],-1.9),lean:0,yaw:0}],[-80,80,175]),
'Closed Chain Ankle Dorsiflexion':FM({...HK6,n:[40,0,0]},[{d:1,w:.25,h:[-8,49],t:6,...hp([30,56],1.7,[29,56],.5)},{d:1.2,w:.6,h:[14,45],t:16,hd:6,...hp([50,52],1.7,[49,52],.5)}],[-75,85,145]),
'Hamstring Stretch - Bent Leg':FM({...SUP6,h:[0,10],hd:-84,f:[84,12,-66],fx:[1.2,-1.2]},[{d:1.1,w:.3,n:[30,58,0],...hp([-2,46],1.9,[0,44],.4)},{d:1.4,w:.9,n:[2,92,-70],...hp([-8,48],1.9,[-6,46],.4)}],[-85,100,120]),
'T-Hip Mobility (Vasso)':FM({h:[-10,85],t:74,hd:60,ax:0,ay:0,px:.4,fx:[.8,-1.1]},[{d:1.1,w:.35,rz:-22,f:[-90,68,90],WL:[.8,13,0,0],yaw:-8},{d:1.3,w:.5,rz:24,f:[-90,68,90],WL:[.8,13,0,0],yaw:10}].map(k=>({...k,ax:85,ay:85,...hp([38,98],7.4,[38,98],-7.4)})),[-112,80,170]),
// stabilite
'Kettlebell Armbar':FM({...SUP6,hd:-90,n:[88,8,-60],fx:[1.0,-1.2],ax:10},[{d:1.1,w:.4,rz:0,ay:10,f:[46,0,0],HR:[-1.9,-48,74],HL:[1.9,-100,8]},{d:1.5,w:1.2,rz:-88,ay:21,f:[40,46,30],fx:[1.0,1.5],HR:[.5,-46,107],HL:[.8,-104,9]}],[-115,100,130]),
'Arm Bar - Sidelying w/ Rotation and Press KB':FM({...SUP6,hd:-90,rz:-88,ax:10,ay:21,n:[41,50,0],f:[41,54,0],fx:[.9,-.6]},[{d:1.1,w:.3,yaw:16,HR:[1.6,-44,62],HL:[1.2,-100,9]},{d:1.2,w:.7,yaw:-24,HR:[-.2,-46,106],HL:[.6,-104,9]}],[-115,75,130]),
'Side Sit/8-Month Posture':FM({t:4,hd:4,ax:16,kw:[1,0]},[{d:1.1,w:.3,rz:-25,ay:22,h:[0,16],WL:[.7,29,3,0],WR:[-1.6,52,0,0],HL:[5.4,6,3],HR:[-1.6,56,48],yaw:8},{d:1.1,w:.8,rz:-17,ay:22,h:[0,16],WL:[.7,29,3,0],WR:[-1.6,52,0,0],HL:[5.4,6,3],HR:[-2.6,66,86],yaw:-14}],[-60,85,110]),
'Turkish Get Up Bridge':FM({fx:[1.5,-1.7],hd:-20},[{d:1.1,w:.3,h:[0,11],t:-52,n:[84,12,-60],f:[40,0,0],...hp([-62,3],3.4,[-38,102],-2.4)},{d:1.1,w:.8,h:[8,45],t:-66,hd:-34,n:[88,10,-50],f:[42,0,0],...hp([-62,3],3.4,[-38,126],-2.4)}],[-95,105,140]),
'DNS Star':FM({t:3,hd:3,ax:90},[{d:1.2,w:.3,rz:-46,ay:26,h:[0,90],n:[-46,44,120],fx:[.9,-1.8],WR:[-3.4,34,0,0],HL:[6.6,8,3],HR:[1.0,34,62]},{d:1.3,w:1,rz:-50,ay:44,h:[0,90],n:[-46,50,120],fx:[.9,-1.8],WR:[-8.2,10,0,0],HL:[6.6,8,3],HR:[1.0,2,150]}],[-70,70,165]),
'Long Lever 1 Leg Glute Bridge':{base:{...SUPINE,n:[68,2,-30],f:[72,50,-60]},box:[-100,90,115],frames:[{d:1.1,w:.3},{d:.9,w:.7,h:[-6,35],t:-120,hd:-100,an:[74,6],af:[74,6],f:[66,72,-60]}]},
'Pillar Bridge with Arm Lift':FM({h:[2,31],t:84,hd:74,n:[-80.5,0,62],f:[-80.5,0,62],fx:[1.6,-1.6]},[{d:.7,w:.5,...hp([80,5],1.9,[80,5],-1.9)},{d:.7,w:.7,...hp([80,5],1.9,[106,42],-2.4)},{d:.7,w:.5,...hp([80,5],1.9,[80,5],-1.9)},{d:.7,w:.7,...hp([106,42],2.4,[80,5],-1.9)}],[-105,115,90]),
'Star Pattern w/ Reach':FM({px:.6,fx:[.8,-1.3]},[{d:.7,w:.15,h:[0,88],t:2,f:[10,10,10],...hp([14,112],2.2,[14,112],-2.2)},{d:.9,w:.35,h:[-14,72],t:26,f:[66,6,-10],...hp([20,104],2.2,[66,96],-.6)},{d:.7,w:.1,h:[0,88],t:2,f:[10,10,10],...hp([14,112],2.2,[14,112],-2.2)},{d:.9,w:.35,h:[-10,72],t:18,f:[12,6,10],fx:[.8,-7.4],...hp([20,104],2.2,[14,118],-6.6),lean:-6},{d:.7,w:.1,h:[0,88],t:2,f:[10,10,10],...hp([14,112],2.2,[14,112],-2.2)},{d:.9,w:.35,h:[-6,72],t:40,hd:20,f:[-72,6,60],...hp([20,96],2.2,[62,122],-1.4)}],[-95,90,185]),
// yumuşak doku
'Soft Tissue: Latissimus Dorsi':FM({...SUP6,hd:-90,rz:-78,ax:10,n:[84,10,-30],f:[34,20,0],fx:[1.2,-2.6],ay:26},[{d:1.3,w:.1,h:[2,10],WR:[1.6,40,0,0],HL:[1.4,-108,18],HR:[4.4,-20,3],...RUL(-40)},{d:1.3,w:.1,h:[14,10],WR:[1.6,40,0,0],HL:[1.4,-96,18],HR:[4.4,-20,3],...RUL(-34)}],[-115,105,90]),
'Soft Tissue: Pec Minor':FM({h:[-2,88],t:9,hd:4,n:[8,0,0],f:[-24,0,24],fx:[1.4,-1.4]},[{d:1.1,w:.15,...hp([44,150],4.4,[14,96],-2.8),px:-.15,rl:[24.5,132]},{d:1.1,w:.15,...hp([44,146],4.6,[14,96],-2.8),px:.25,rl:[24.5,134]}],[-60,60,192],[{k:'duvar',x:28}]),
'Soft Tissue: Lateral Quad':FM({t:84,hd:70,ax:30,rz:-34,ay:29,n:[-82,6,62],fx:[1.0,-2.4]},[{d:1.3,w:.1,h:[2,30],WR:[-3.8,-30,0,30],HL:[3.4,74,4],HR:[-.6,70,4],...RUL(-26)},{d:1.3,w:.1,h:[-12,30],WR:[-3.8,-30,0,30],HL:[3.4,74,4],HR:[-.6,70,4],...RUL(-33)}],[-105,100,85]),
'Soft Tissue: Posterior Hip':FM({t:-34,hd:-4,ax:26,rz:-12,ay:26,n:[39,39,20],kw:[1,0],fx:[-1.7,-1.6],f:[50,0,0]},[{d:1.2,w:.1,h:[0,26],WR:[-1.8,50,0,0],HL:[3.0,-52,3],HR:[-2.4,-52,3],...RUL(-1)},{d:1.2,w:.1,h:[11,26],WR:[-1.8,50,0,0],HL:[3.0,-52,3],HR:[-2.4,-52,3],...RUL(5)}],[-85,80,105]),
// 5 duraklı karma videoların durakları
'_baldir':FM({t:-22,hd:0,h:[0,14],n:[88,20,-62],f:[88,20,-62],fx:[1.1,-1.1]},[{d:1,w:.05,h:[-4,17],...hp([-46,3],2.8,[-46,3],-2.8),n:[82,20,-62],f:[82,20,-62],...RUL(58)},{d:1,w:.05,h:[8,17],...hp([-46,3],2.8,[-46,3],-2.8),n:[94,20,-62],f:[94,20,-62],...RUL(64)}],[-75,110,95]),
'_onuyluk':FM({t:84,hd:68,n:[-84,8,66],f:[-84,8,66],fx:[1.2,-1.2]},[{d:1,w:.05,h:[2,24],...hp([76,4],2.2,[76,4],-2.2),...RUL(-20)},{d:1,w:.05,h:[-10,24],...hp([76,4],2.2,[76,4],-2.2),...RUL(-26)}],[-105,100,80]),
'_sirt':FM({...SUP6,t:-84,hd:-66,n:[48,0,0],f:[48,0,0],fx:[1.4,-1.4]},[{d:1,w:.05,h:[2,22],...hp([-60,46],.9,[-60,46],-.9),...RUL(-36)},{d:1,w:.05,h:[12,22],...hp([-50,46],.9,[-50,46],-.9),...RUL(-31)}],[-95,80,95]),
'_gogus':FM({t:86,hd:72,n:[-84,0,66],f:[-82,0,64],fx:[1.2,-1.9]},[{d:1,w:.05,h:[0,20],...hp([84,12],4.6,[58,3],-2.6),...RUL(44)},{d:1,w:.05,h:[-8,20],...hp([78,12],4.8,[58,3],-2.6),...RUL(38)}],[-105,105,80]),
});

// ---- Sıçrama kuralı: kol salınımı bacakla aynı anda. İtişte (d) kollar bacakla birlikte hızlanır, tepeye uçuşta varır;
// yere değince (T) iner, kalça ve diz bükülürken kollar da aynı anda aşağı-geri gider (l). ez: d itiş, u yükseliş, f düşüş, l iniş
const JA={s:[4,14],c:[-45,12],t:[100,22],a:[158,10],T:[62,30],h:[-34,18],l:[-42,14],b:[-20,40]};
const fallT=dh=>Math.max(.12,Math.min(.27,Math.sqrt(2*Math.max(4,dh)/981)*.97));
const jfix=(name,ph,{arms=JA,cm=0,keep=0}={})=>{const m=MOVES[name];if(!m)throw Error('jfix '+name);const full=m.frames.map(f=>({...m.base,...f})),out=[],ins=[];
 if(!ph){ph='';full.forEach((f,i)=>{const a=f.an[0],p=ph[i-1];ph+=a===2||a===4?'s':a===-45?'c':a===30?'l':a===-20?'h':p==='c'?'t':p==='h'?(full[i+1]?.an[0]===-45?'b':'t'):'a'})}
 if(ph.length!==full.length)throw Error(name+' '+ph+' '+full.length);
 const arm=(f,p)=>keep?f:{...f,an:arms[p],af:arms[p]},lowOf=f=>Math.min(f.n[1],f.f[1]);
 const stand=L=>{const g=lowOf(L),two=L.n[1]===L.f[1];return arm({...L,h:[two?Math.min(L.n[0],L.f[0])-13:L.h[0],g+(two?89.5:88)],t:two?0:4,hd:two?0:4,d:.5,w:.12},'s')};
 full.forEach((f,i)=>{const p=ph[i],pr=ph[(i-1+ph.length)%ph.length],prevF=full[(i-1+ph.length)%ph.length];
  if(cm&&p==='c'&&pr==='l'&&i){ins.push([out.length,i-1]);out.push(stand(prevF))}
  if((p==='l'||p==='h')&&pr==='a'){const g=lowOf(f),up=v=>v[1]<=g+1?[v[0],v[1],Math.max(v[2],0)+14]:v;ins.push([out.length,i]);
   const T=arm({...f,h:[f.h[0]+(Math.abs(f.h[0]-prevF.h[0])>17?-1:p==='l'?7:2),g+85],t:14,hd:6,n:up(f.n),f:up(f.f),w:0,ez:'f'},'T');T.d=fallT(prevF.h[1]-T.h[1]);if(f.ry!=null)T.ry=f.ry;out.push(T);
   out.push({...arm(f,p),d:p==='l'?.24:.11,ez:'l'});return}
  const g={...arm(f,p)};
  if(p==='t'){g.d=pr==='h'?.16:.26;g.ez='d'}
  if(p==='a'){g.d=fallT(f.h[1]-prevF.h[1]);g.ez='u'}
  if(p==='b'){g.d=.13;g.ez='u'}
  if(p==='T'){g.d=fallT(prevF.h[1]-f.h[1]);g.ez='f'}
  if(p==='l'){g.d=.24;g.ez='l'}
  if(p==='h'){g.d=.13;g.ez='l'}
  if(p==='c'&&pr==='b')g.ez='l';
  if(p==='c'&&cm)g.w=.04;
  out.push(g)});
 if(cm&&ph[0]==='c'&&ph.at(-1)==='l'){ins.push([out.length,full.length-1]);out.push(stand(full.at(-1)))}
 MOVES[name]={...m,frames:out,ins,jf:1}};
const setF=(n,i,o)=>{MOVES[n].frames=MOVES[n].frames.map((f,j)=>j===i?{...f,...o}:f)};
const TCH={h:[1,87],t:14,hd:6,n:[13,0,22],f:[13,0,22]};
setF('CM Vertical Jump',4,TCH);setF('NCM Vertical Jump',3,TCH);setF('Depth Jump',6,TCH);
setF('CM Horizontal Jump',4,{h:[42,80],t:22,hd:10,n:[73,0,8],f:[73,0,8]});
jfix('CM Vertical Jump','sctaTl');jfix('NCM Vertical Jump','ctaTls');jfix('CM Horizontal Jump','sctaTls');jfix('Box Jump','sctals');jfix('CM Vertical Hurdle Jump','sctaTls');jfix('Linear Hop - Countermovement to Box','sctals');
jfix('Split Squat Jump - Non-Countermovement','ctaTl');jfix('Box Blast','sctaTl');
{const D=MOVES['Depth Jump'].frames;MOVES['Depth Jump'].frames=D.map((f,i)=>i===1?{...f,an:[20,16],af:[20,16]}:i===2?{...f,d:.24,ez:'f',an:[-8,16],af:[-8,16]}:i===3?{...f,d:.15,ez:'l',an:JA.c,af:JA.c}:i===4?{...f,d:.2,ez:'d',an:JA.t,af:JA.t}:i===5?{...f,d:.25,ez:'u',an:JA.a,af:JA.a}:i===6?{...f,d:.27,ez:'f',an:JA.T,af:JA.T}:i===7?{...f,d:.24,ez:'l',an:JA.l,af:JA.l}:f);MOVES['Depth Jump'].jf=1}
{const m=MOVES['Lateral Bound - Stabilize'],o={...m.base};jfix('Lateral Bound - Stabilize','ltalta',{arms:{...JA,a:[118,24],t:[80,34]}});const F=MOVES['Lateral Bound - Stabilize'].frames,L0=F[0];/* başa sarma: son uçuştan ilk inişe */}
['CM Horizontal Broad-Hop / CM Horizontal Broad Hop','Double Contact Vertical Hurdle Jump','Continuous Vertical Hurdle Jump','CM Vertical Hurdle Hop','Continuous Vertical Hurdle Hop','Linear Hop - Double Contact Over Hurdle','CM Lateral Bound to Hop','Lateral Hop - Continuous Over Hurdle','Continuous 45° Bound','45 Degree Bound - Quick/Stabilize','Rotational Bound - 90 Degree Countermovement to Stabilize','Linear Hop - Non-Countermovement to Box','Lateral Hop - Countermovement to Box','Medial Hop - Countermovement to Box','Jump, Hurdles (2)','Hop, Hurdles (2)','CM Rotational Bound to Quick Stick'].forEach(n=>jfix(n));
['CM Vertical Lateral Jump','CM Horizontal Lateral Jump','CM Horizontal Lateral Jump Quick & Stick','CM Vertical Lateral Bound','CM Horizontal Lateral Bound','CM Horizontal Lateral Bound Quick & Stick','Low Hurdle Hop Series: Lateral-Medial and Medial-Lateral (NCM, CM, DC)','CM 45° Forward Bound','Rotational Jump - 90 Degree Countermovement to Stabilize','Rotational Jump - 180 Degree Countermovement to Stabilize'].forEach(n=>jfix(n,null,{cm:1}));
jfix('Lateral Bound - Stabilize (Medicine Ball)','ctalctal',{keep:1,cm:1});jfix('45 Degree Bound - Stabilize (Medicine Ball)','sctalctals',{keep:1,cm:1});
// Bound: karşı kol karşı bacakla; itişte savrulur, temasta yanlardan geçer
{const n='Continuous Linear Bound, Vertical Emphasis',F=MOVES[n].frames.map(f=>({...f}));for(let i=2,k=0;k<3;k++,i+=3){const L=k%2===0,a={[L?'an':'af']:[-34,80],[L?'af':'an']:[62,82]};Object.assign(F[i],{an:L?[-24,80]:[44,84],af:L?[44,84]:[-24,80],ez:'d',d:k?.18:.24});Object.assign(F[i+1],a,{ez:'u',d:.24});if(k<2)Object.assign(F[i+2],{an:[4,72],af:[4,72],ez:'f',d:.25})}
 const T=F[10];Object.assign(T,{an:JA.l,af:JA.l});MOVES[n]={...MOVES[n],frames:F,jf:1}}
// Alternatif split sıçrama: iki kol sıçramayla yukarı, inişte karşı kol-bacak düzenine iner
{const n='Split Squat Jump - Alternating',F=MOVES[n].frames;MOVES[n]={...MOVES[n],jf:1,frames:F.map((f,i)=>i%3===0?{...f,d:.3,ez:'x'}:i%3===1?{...f,an:[34,84],af:[34,84],ez:'d',d:.24}:{...f,an:[62,80],af:[62,80],ez:'u',d:.21})}}
// Pogo: kollar temasta iner, uçuşta kalkar
for(const [n,c,a] of [['Tall Pogos - bilateral',[-22,62],[22,72]],['Tall Pogos - unilateral',[-22,62],[22,72]],['Base Pogo in Place',[2,76],[34,84]],['Base Pogo - Side to Side',[2,76],[34,84]]])MOVES[n]={...MOVES[n],frames:MOVES[n].frames.map((f,i)=>({...f,an:i%2?a:c,af:i%2?a:c}))};
const TEK={'Pull-Down - 1/2 Kneeling w/ Rotation Cable Ipsilateral':'Pull Down - Half Kneeling 1 Arm Cable Ipsi w/ Rotation Over Lead Leg','DNS 8mo Posture':'Side Sit/8-Month Posture'};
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
/** Dikey zamanlama; ezV kolları, gövdeyi ve bacakları birlikte sürer. Uçuşta yatay hız sabit (ezH). */
export const ezV = (e, u) => e === 'd' || e === 'f' ? u * u : e === 'u' || e === 'l' ? 1 - (1 - u) * (1 - u) : (1 - Math.cos(u * Math.PI)) / 2;
export const ezH = (e, u) => e === 'u' || e === 'f' ? u : ezV(e, u);
export function poseAt(m, time) {
    const full = (i) => { const { d: _, w: __, ...p } = m.frames[(i + m.frames.length) % m.frames.length]; return { ...m.base, ...p }; };
    let t = time % moveLen(m);
    for (let i = 0; i < m.frames.length; i++) {
        const f = m.frames[i], to = full(i);
        if (t < f.d) {
            const k = ezV(f.ez, t / f.d), kx = ezH(f.ez, t / f.d), fr = full(i - 1), mx = (a, b) => [mix(a[0], b[0], kx), ...mixA(a.slice(1), b.slice(1), k)];
            const opt = (a, b) => (a && b ? mixA(a, b, k) : b);
            return { h: mx(fr.h, to.h), t: mix(fr.t, to.t, k), hd: mix(fr.hd ?? fr.t, to.hd ?? to.t, k), n: mx(fr.n, to.n), f: mx(fr.f, to.f), an: opt(fr.an, to.an), af: opt(fr.af, to.af), pn: opt(fr.pn, to.pn), pf: opt(fr.pf, to.pf) };
        }
        t -= f.d;
        if (t < (f.w ?? 0))
            return to;
        t -= f.w ?? 0;
    }
    return full(0);
}

Object.assign(MOVES,(()=>{const C2=(n,fn)=>Array.from({length:n},(_,i)=>({d:1/30,t:0,hd:0,yaw:0,lean:0,ry:0,hy:0,px:0,...fn(2*Math.PI*2*i/n)}));
 // bisiklet: pedal önde iken a=0; ileri çevirme (üstten öne)
 const ped=a=>[12+16*Math.cos(a),34-16*Math.sin(a),12+9*Math.sin(a+.5)];
 const bis=C2(48,a=>({h:[-17,102],t:32,hd:14,n:ped(a),f:ped(a+Math.PI),pn:[47,115],pf:[47,115],hx:[2,-2],fx:[1.45,-1.45],px:.06*Math.sin(a)}));
 const el=a=>[8+23*Math.cos(a),22-8*Math.sin(a),12-13*Math.cos(a)];
 const eli=C2(54,a=>({h:[-5,98.5+.8*Math.cos(2*a)],t:6,hd:2,n:el(a),f:el(a+Math.PI),pn:[37-12*Math.cos(a),128],pf:[37+12*Math.cos(a),128],hx:[2.35,-2.35],fx:[1.35,-1.35],hy:-4*Math.cos(a),yaw:4*Math.cos(a)}));
 const jog=cycle({jog:1},1.35,{lean:5,arm:.6}),bp=cycle({jog:1},1.35,{lean:14,arm:.6}).reverse();
 return {'Sabit bisiklet':{base:{...STAND,...ARMT},box:[-62,82,172],frames:bis},'Eliptik':{base:{...STAND,...ARMT},box:[-70,84,186],frames:eli},
 'Koşu bandı':lin(jog,171/8,[-92,92,212],1),'Geri geri koşu':lin(bp,171/2,undefined,1)}})());

Object.assign(MOVES,(()=>{const N=78,D=30,s=(a,b,x)=>sm((x-a)/(b-a));
 // kürek: önce bacak, sonra gövde, en son kol; dönüşte tersi
 const F=Array.from({length:N},(_,i)=>{let L,T,A;if(i<D){const u=i/D;L=s(0,.72,u);T=s(.32,.88,u);A=s(.52,1,u)}else{const u=(i-D)/(N-D);A=1-s(0,.34,u);T=1-s(.14,.5,u);L=1-s(.36,1,u)}
  const hz=1-46*L,t=30-48*T,sh=[hz+50*Math.sin(t*Math.PI/180),40+50*Math.cos(t*Math.PI/180)],far=[sh[0]+50,68],near=[hz+14,67];
  return {d:1/30,h:[hz,40],t,hd:t*.45,yaw:0,lean:0,ry:0,hy:0,px:0,n:[44,34,-40],f:[44,34,-40],fx:[1.35,-1.35],pn:[far[0]+(near[0]-far[0])*A,far[1]+(near[1]-far[1])*A],pf:[far[0]+(near[0]-far[0])*A,far[1]+(near[1]-far[1])*A],hx:[1.7,-1.7]}});
 return {'Kürek makinesi':{base:{...STAND,...ARMT},box:[-88,112,138],frames:F}}})());
