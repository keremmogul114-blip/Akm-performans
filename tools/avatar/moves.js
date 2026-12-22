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
'Glute Bridge - 1 Leg w/ Leg Lock':{base:{...SUPINE,...ARMT,f:[-6,64,20],pn:[-24,66],pf:[-24,62],hx:[-.35,-1.6]},box:[-95,75,110],frames:[{d:1.1,w:.3},{d:.9,w:.6,h:[-10.6,37],t:-124,hd:-100,f:[-20,86,25],pn:[-38,84],pf:[-38,80]}]},
'Glute Bridge – 1 Leg w/ Activation':{base:{...SUPINE,f:[44,52,0]},box:[-95,75,110],frames:[{d:1.1,w:.3},{d:.9,w:.7,...BRIDGE,f:[42,80,0]}]},
'Glute Bridge - 1 Leg w/ Hip Flexion-Extension':{base:{...SUPINE,...BRIDGE},box:[-95,95,120],frames:[{d:.9,w:.35,f:[80,69,-75]},{d:.9,w:.35,f:[16,86,0]}]},
'Glute Bridge – Supine Straight Leg Marching w/ Hip Flexion':{base:{...SUPINE,...BRIDGE},box:[-95,95,135],frames:[{d:.5,w:.2},{d:.8,w:.3,n:[8,133,-75]},{d:.8,w:.2},{d:.8,w:.3,f:[8,133,-75]}]},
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
