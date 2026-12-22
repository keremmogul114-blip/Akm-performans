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
