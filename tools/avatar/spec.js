const NAR={stance:.68,toe:6};
const SPEC={
 'Body Weight Squat / Squat (body weight)':{m:{quad:1,glut:.6},e:[.1,1]},
 'Goblet Squat':{o:{rack:[.5,-1.1,2.35],poleT:1,pole:[.45,-1,-.1],grip:1,palm:[-1,0,0],fv:[-.05,.75,.6,.75]},prop:[['kb','mid',.6]],m:{quad:1,glut:.6},e:[.1,1]},
 'Front Squat - BB':{o:{rack:[2.35,.62,.95],poleT:1,pole:[.12,-.35,1],grip:.45,palm:[0,1,.2],fv:[0,.5,-1,.6]},prop:[['bar','mid']],m:{quad:1,glut:.6},e:[.1,1],az:38,wx:15},
 'Deadlift - Trap Bar':{o:{abd:13,fin:.16,tw:0,grip:1,stance:.8,toe:8},prop:[['trap','mid']],m:{glut:.9,ham:.9,quad:.6},e:[.15,1],az:42,wx:12},
 'RDL - 1 Arm KB':{o:{abd:4,tw:-60,grip:[1,0],stance:.75,toe:5},prop:[['kb','L','hang']],m:{ham:1,glut:.8},e:[.1,1],az:62},
 'Swing - 1 Arm KB':{o:{abd:[-17,14],tw:-85,grip:[1,0],stance:1.5,toe:20},f:{ab:[[-17,12],[-24,16]],fin:[[-.3,.1],[-.42,.3]]},prop:[['kb','L']],m:{glut:1,ham:.9},e:[.6,1],az:52},
 'Bench Press - BB':{o:{hx:2.9,pole:[1,-.7,.55],grip:1,palm:[0,0,1],fv:[0,1,-.15,.7],stance:1.2,toe:10,noclav:1},prop:[['bar','mid']],m:{chest:1,tri:.7,delt:.5},e:[.3,1],az:48,el:16,wx:15},
 'Pull-Up':{o:{hx:2.8,pole:[1,-.2,.35],grip:1,palm:[0,0,1],fv:[0,1,0,.7],stance:.5,toe:4,nofit:1},m:{back:1,bic:.6},e:[.35,1],az:145,wx:11},
 'Bicep Curls':{o:{abd:9,tw:88,grip:1,...NAR},prop:[['db','L'],['db','R']],m:{bic:1},e:[.1,1],az:35},
 'Curl to OH Press - DB':{o:{abd:9,grip:1,...NAR},f:{tw:[88,40,-70,40]},prop:[['db','L'],['db','R']],m:{delt:1,bic:.6,tri:.6},e:[.1,.6,1,.6],az:35},
 'Bent Over Row - Staggered Stance DB':{o:{abd:7,tw:-5,grip:1,...NAR},prop:[['db','L'],['db','R']],m:{back:1,bic:.4},e:[.15,1],az:60,el:16},
 'Reverse Lunge - Racked KB Ipsilateral':{o:{abd:[4,12],fin:[-.35,.1],tw:[-10,-20],grip:[1,0],...NAR},prop:[['kb','L','rack']],m:{quad:1,glut:.8},e:[.1,1],az:56},
 'Glute Bridge w/ Mini Band':{band:1,o:{stance:.85,toe:4,knee:6,abd:16,tw:-88,flat0:1},m:{glut:1,ham:.5},e:[.1,1],az:62,el:12},
 'Glute Bridge Marching':{o:{stance:.7,toe:4,abd:16,tw:-88},m:{glut:1,ham:.6},e:[.7,1,.7,1],az:62,el:12},
 'Quadruped Rocking':{o:{hx:2,flat:[[0,0,1],[0,-1,0]],pole:[.3,-.1,-1],stance:.62,toe:0,knee:0,nofit:1},m:{},az:62,el:12},
 'Knee Hug - Alternating in Place':{o:{...NAR,stance:.6,pole:[.45,-.5,-1],palm:[-.6,0,-1],grip:.6},f:{hx:[[2.5,-2.5],[1.75,.65],[2.5,-2.5],[-.65,-1.75]]},m:{glut:.8},e:[.1,1,.1,1],az:48},
 'Pillar March - in Place / Marching (in place)':{o:{...NAR,stance:.6,abd:8,grip:.35,tw:-10},m:{quad:.6,glut:.6},e:[.2,1,.2,1]},
 'CM Vertical Jump':{o:{stance:.75,toe:7},m:{quad:1,glut:.8,calf:.8},e:[.1,1,1,.2,.4,.8]},
 'CM Horizontal Jump':{o:{stance:.75,toe:7},m:{quad:1,glut:.9,calf:.7},e:[.1,1,1,.2,.8,.9,.1],az:62},
 'Box Jump':{o:{stance:.75,toe:7},m:{quad:1,glut:.8,calf:.7},e:[.1,1,1,.2,.8,.1],az:58},
 'Depth Jump':{o:{stance:.75,toe:7},m:{quad:1,glut:.7,calf:.9},e:[.1,.1,.5,1,1,.2,.4,.8,.1],az:58},
 'Drop Squat':{o:{stance:.95},m:{quad:1,glut:.7},e:[.1,1]},
 'Split Squat Jump - Alternating':{o:{...NAR,abd:8,grip:.35,tw:-10},m:{quad:1,glut:.8},e:[1,.9,.2,1,.9,.2],az:56},
 'Tall Pogos - bilateral':{o:{...NAR,abd:10,grip:.35,tw:-10},m:{calf:1},e:[1,.3],az:58},
 'Acceleration Wall Drills: Single Leg Exchange':{o:{...NAR,stance:.6,hx:1.9,flat:[[0,1,.05],[0,0,1]],pole:[.35,-1,-.2]},m:{glut:.9,quad:.6,calf:.5},e:[1,1],az:68},
};
const RK={abd:[4,12],fin:[-.35,.1],tw:[-10,-20],grip:[1,0]},RKR={abd:[12,4],fin:[.1,-.35],tw:[-20,-10],grip:[0,1]},QG={quad:1,glut:.8},ST=1.96*.68;
Object.assign(SPEC,{
'Split Squat - 1 Arm KB Racked Contralateral':{o:{...RKR,...NAR},prop:[['kb','R','rack']],m:QG,e:[.1,1],az:40},
'Split Squat - 1 Arm KB Racked Ipsilateral w/ Free Arm Driver':{o:{...RK,...NAR},prop:[['kb','L','rack']],m:QG,e:[.1,1],az:52},
'Split Squat - 1 Arm KB Suitcase Carry Ipsilateral w/ Free Arm Driver':{o:{abd:[9,12],fin:[.05,.1],tw:[0,-20],grip:[1,0],...NAR},prop:[['kb','L','hang']],m:QG,e:[.1,1],az:52},
'Forward Lunge - 1 Arm KB Rack Ipsilateral w/ Free Arm Driver':{o:{...RK,...NAR},prop:[['kb','L','rack']],m:QG,e:[.1,.3,1,.4],az:56},
'Front Squat - 1 Arm KB Racked':{o:{...RK,stance:1.12},prop:[['kb','L','rack']],m:QG,e:[.1,1],az:42},
'Step Up - 1 Arm KB Rack Ipsilateral w/ Free Arm Driver':{o:{...RK,...NAR},prop:[['kb','L','rack']],m:QG,e:[.3,1,.5,1],az:56},
'Lateral Squat - 1 Arm KB Racked Ipsilateral w/ Free Arm Driver':{o:{...RK,toe:8},f:{px:[0,2.9],fx:[[4.8,-4.8],[4.8,-4.8]]},prop:[['kb','L','rack']],m:QG,e:[.1,1],az:22,wx:14},
'Lateral Lunge - 1 Arm KB Rack Ipsilateral w/ Free Arm Driver':{o:{...RK,toe:7},f:{px:[-2.6,-.8,2.6,-.8],fx:[[-1.3,-3.9],[1.8,-3.9],[4.6,-3.9],[1.8,-3.9]]},prop:[['kb','L','rack']],m:QG,e:[.1,.2,1,.3],az:22,wx:15},
'Lateral Lunge - Alternating':{o:{toe:7,abd:8},f:{px:[0,2,5.2,2,0,-2,-5.2,-2],fx:[[ST,-ST],[4.4,-ST],[7.2,-ST],[4.4,-ST],[ST,-ST],[ST,-4.4],[ST,-7.2],[ST,-4.4]]},m:QG,e:[.1,.2,1,.3,.1,.2,1,.3],az:18,wx:19},
'Deadlift - Staggered Stance Hex Bar':{o:{abd:13,fin:.16,tw:0,grip:1,stance:.72,toe:6},prop:[['trap','mid']],m:{glut:.9,ham:.9,quad:.6},e:[.15,1],az:42,wx:12},
'RDL - Staggered Stance 1 Arm KB Contralateral w/ Free Arm Driver (**emphasize rotation)':{o:{abd:[12,2],tw:[-20,-60],grip:[0,1],stance:.75,toe:5},prop:[['kb','R','hang']],m:{ham:1,glut:.8},e:[.1,1],az:50},
'NCM Vertical Jump':{o:{stance:.75,toe:7},m:{quad:1,glut:.8,calf:.8},e:[1,1,.2,.4,.8,.1]},
'Tall Pogos - unilateral':{o:{...NAR,abd:10,grip:.35,tw:-10},f:{px:[.75,.75]},m:{calf:1},e:[1,.3],az:58},
'Drop Squat - 2 to 1 Leg':{o:{...NAR,stance:.75},f:{px:[0,.85]},m:QG,e:[.1,1]},
'Split Squat Jump - Non-Countermovement':{o:{...NAR,abd:10},m:QG,e:[1,1,.2,.5,.9],az:56},
'CM Vertical Hurdle Jump':{o:{stance:.75,toe:7},m:{quad:1,glut:.8,calf:.8},e:[.1,1,1,.2,.4,.8,.1],az:60},
'Linear Hop - Countermovement to Box':{o:{...NAR,abd:12},f:{px:[.8,.85,.8,.7,.85,0]},m:{quad:1,glut:.8,calf:.8},e:[.2,1,1,.2,.9,.1],az:58},
'Lateral Bound - Stabilize':{o:{abd:12,toe:6,grip:.3,tw:-10},f:{px:[-4.2,-1.6,.6,4.2,1.6,-.6],fx:[[-3,-4.4],[.6,-4.4],[3,-1.6],[4.4,3],[4.4,-.6],[1.6,-3]]},m:QG,e:[1,1,.2,1,1,.2],az:16,wx:16},
'Acceleration Wall Drills: 1 Leg Iso Hold':SPEC['Acceleration Wall Drills: Single Leg Exchange'],
'Acceleration Wall Drills: 1 Leg Load & Lift':SPEC['Acceleration Wall Drills: Single Leg Exchange'],
'Acceleration Wall Drills: Double Leg Exchange':SPEC['Acceleration Wall Drills: Single Leg Exchange'],
'Skipping (in place)':{o:{...NAR,stance:.6,abd:8,grip:.35,tw:-10},m:{calf:.9,glut:.5},e:[1,.4,1,.4]},
'Jumping Jacks':{o:{toe:8},f:{fx:[[1.1,-1.1],[2.4,-2.4],[3.7,-3.7],[2.4,-2.4]],lat:[8,85,158,85]},m:{calf:.8,delt:.8},e:[.6,.5,1,.5],az:20,wx:13},
'Inverted Hamstring w/ Arm Reach':{o:{...NAR,stance:.5,abd:8},f:{px:[0,.7,0,-.7]},m:{ham:1,glut:.6},e:[.1,1,.1,1],az:58},
'Forward Lunge with Reach':{o:{...NAR},m:QG,e:[.1,.3,1,.4],az:56},
});
const LO={...NAR,abd:10,grip:.3,tw:-10},FL_={flat:[[0,0,1],[0,-1,0]]},SUP={stance:.7,toe:4,abd:16,tw:-88},GL={glut:1,ham:.5},HUGO={...NAR,stance:.6,pole:[.45,-.5,-1],palm:[-.6,0,-1],grip:.4};
Object.assign(SPEC,{
'Glute Bridge - 1 Leg w/ Leg Lock':{o:{stance:.7,toe:4,pole:[1,.3,-.2],palm:[-.4,-.3,-1],grip:.5},m:GL,e:[.1,1],az:62,el:12},
'Glute Bridge – 1 Leg w/ Activation':{o:SUP,m:GL,e:[.1,1],az:62,el:12},
'Glute Bridge - 1 Leg w/ Hip Flexion-Extension':{o:SUP,m:GL,e:[1,1],az:62,el:12},
'Glute Bridge – Supine Straight Leg Marching w/ Hip Flexion':{o:SUP,m:GL,e:[.7,1,.7,1],az:62,el:12},
'Mini Band - External Rotation':{band:1,o:{stance:.95,toe:4,abd:8,grip:.5},m:GL,e:[.1,1],az:28},
'Int./Ext. Rotation - 2 Legs w/ Mini-band':{band:1,o:{stance:1.05,toe:4,abd:8,grip:.5},m:GL,e:[.1,1],az:28},
'1 Leg Hip-Abduction: Standing w/o mini-band':{o:{...LO,knee:0},m:{glut:1},e:[.1,1],az:18},
'1 Leg Abduction with mini-band':{band:'bilek',o:{...LO,knee:0},m:{glut:1},e:[.1,1],az:18},
'Mini Band – 3 Way Hlp':{band:'bilek',o:{...LO,knee:0},m:{glut:1},e:[.2,1,.2,1,.2,1],az:32},
'Lateral Talk Walk with mini-band':{band:'bilek',o:{...LO,toe:2,knee:0},m:{glut:1},az:14,wx:17},
'Lateral March w/ Mini-band':{band:1,o:{...LO,toe:3},m:{glut:1},az:16,wx:17},
'Lateral Marching':{o:{...LO,toe:3},m:{glut:.8,quad:.5},az:16,wx:17},
'Tall Walk with mini-band':{band:'bilek',o:{...LO,stance:.85,toe:2,knee:0},m:{glut:1},az:52},
'Low March w/ Mini-band':{band:1,o:{...LO,stance:.8},m:{glut:1,quad:.4},az:55},
'Linear March - Tall w/o Mini-band':{o:{...LO,stance:.6},m:{glut:.7,quad:.5},az:58},
'Jumping Rope / Jump Rope':{rope:4,o:{...NAR,stance:.5,abd:24,fin:.42,tw:20,grip:1},m:{calf:1},e:Array(8).fill(.9),az:38,wx:12},
'Quad Stretch + Reach':{o:{...NAR,stance:.6,pole:[.5,-.3,-1],grip:.3},m:{},az:58},
'Forward Lunge + Side Reach':{o:{...NAR,abd:4},m:QG,e:[.1,.3,1,1,1,.4],az:36,wx:10},
'Reverse Lunge + Side Reach':{o:{...NAR,abd:4},m:QG,e:[.1,.3,1,1,1,.4],az:36,wx:10},
'Forward Lunge + Thoracic Rotation':{o:{...NAR,abd:14,fin:-.55,grip:.3},m:QG,e:[.1,.3,1,1,1,.4],az:42,wx:9},
'Forward Lunge + Side Reach + Knee Hug':{o:HUGO,m:QG,e:[.1,.3,1,1,1,.2],az:44,wx:10},
'Knee Hug to Lunge w/ Twist':{o:HUGO,m:QG,e:[.1,.3,1,1,1,.2],az:46,wx:9},
"Inverted Hamstring Stretch + Arms (T's)":{o:{...NAR,stance:.5},m:{ham:1,glut:.6},e:[.1,1,.1,1],az:46,wx:12},
'Inverted Hamstring Stretch + Knee Hug / Inverted Hamstring Stretch Knee Hugs':{o:HUGO,m:{ham:1,glut:.6},e:[.1,.3,1,.1],az:58},
'Inverted Hamstring - w/ Diagonal Arm Reach / Inverted Hamstring Stretch + Diagonal Reach':{o:{...NAR,stance:.6,pole:[.5,.2,-1],grip:.2},m:{ham:1,glut:.6},e:[.1,1,.1,1],az:52},
'Toe Touch, Squat and Reach':{o:{stance:1.05,toe:14,pole:[1,0,-.5],grip:.15,noclav:0},m:{ham:.8,quad:.6},e:[.1,1,.8,.8,.1],az:52},
'Deep Squat + Hamstring Stretch':{o:{stance:1.05,toe:14,pole:[1,0,-.5],grip:.3},m:{ham:1},e:[.2,1],az:58},
'Hand Walks':{o:{...NAR,pole:[.5,0,-1],...FL_},m:{ham:.8},e:[.1,1,.9,.5,.2,.1,.4,.8,1,1,.1],az:66,el:10},
"World's Greatest Stretch":{o:{...NAR,stance:.8,pole:[1,.2,-.4],grip:.1,...FL_,flatH:[0,1]},m:{ham:.7,glut:.5},e:[.4,.4,.4,1],az:50,el:12},
'Lateral Lunge to Drop Lunge':{o:{toe:7,abd:8,grip:.5,fin:-.3},m:QG,e:[.1,.2,1,.3,.1,.3,1,.3],az:18,wx:19},
});
const J1={quad:1,glut:.8,calf:.8},OL={...NAR,abd:12,grip:.25,tw:-10},OT={toe:6,abd:12,grip:.2},LT_={az:16,wx:17};
const eff=n=>MOVES[n].frames.map(f=>f.h&&f.h[1]>95?.2:f.h&&f.h[1]>86&&!(f.n?.[2]===42)&&!(f.f?.[2]===42)?.15:1);
const J4=(n,x={})=>SPEC[n]={o:OL,m:J1,e:eff(n),az:58,...x};
['CM Horizontal Broad-Hop / CM Horizontal Broad Hop','CM Vertical Hurdle Hop','Continuous Vertical Hurdle Hop','Linear Hop - Double Contact Over Hurdle','CM 45° Forward Bound','Continuous 45° Bound','45 Degree Bound - Quick/Stabilize','Linear Hop - Non-Countermovement to Box','Continuous Linear Bound, Vertical Emphasis'].forEach(n=>J4(n));
['CM 45° Forward Bound','Continuous 45° Bound','45 Degree Bound - Quick/Stabilize'].forEach(n=>J4(n,{az:38,wx:13,el:12}));
['Double Contact Vertical Hurdle Jump','Continuous Vertical Hurdle Jump'].forEach(n=>J4(n,{o:OT}));
['CM Vertical Lateral Jump','CM Horizontal Lateral Jump','CM Horizontal Lateral Jump Quick & Stick'].forEach(n=>J4(n,{o:OT,...LT_}));
['CM Vertical Lateral Bound','CM Horizontal Lateral Bound Quick & Stick','CM Lateral Bound to Hop','Low Hurdle Hop Series: Lateral-Medial and Medial-Lateral (NCM, CM, DC)','Lateral Hop - Continuous Over Hurdle','Lateral Hop - Countermovement to Box','Medial Hop - Countermovement to Box'].forEach(n=>J4(n,{...LT_,o:{...OL,stance:.75}}));
J4('CM Lateral Bound to Hop',{az:14,wx:20});
['Rotational Jump - 90 Degree Countermovement to Stabilize','Rotational Jump - 180 Degree Countermovement to Stabilize'].forEach(n=>J4(n,{o:OT,az:20,wx:13,el:12}));
J4('Rotational Bound - 90 Degree Countermovement to Stabilize',{az:20,wx:14,el:12});
const SK={o:{...NAR,stance:.6,abd:8,grip:.35,tw:-10},m:{calf:.9,glut:.6,quad:.4},az:58};
['Linear Skipping','Easy Skip - Forward','Power Skip – Vertical','Straight Leg Skip'].forEach(n=>SPEC[n]=SK);
SPEC['Straight Leg Skip']={...SK,m:{ham:1,glut:.7,calf:.6}};
Object.assign(SPEC,{
'Lateral Skipping':{...SK,o:{...SK.o,toe:3},az:16,wx:17},
'Base Pogo in Place':{o:{abd:12,grip:.4,toe:8},m:{calf:1,quad:.6},e:[1,.4],az:42},
'Base Pogo - Side to Side':{o:{abd:12,grip:.4,toe:8},m:{calf:1,quad:.6},az:18,wx:13},
'Goblet Squat - Staggered Stance (**emphasize rotation)':{...SPEC['Goblet Squat'],o:{...SPEC['Goblet Squat'].o,stance:.8,toe:7},az:44},
'Front Squat - Staggered Stance 1 Arm KB Racked Ipsilateral (**emphasize rotation)':{...SPEC['Front Squat - 1 Arm KB Racked'],o:{...RK,stance:.8,toe:7},az:44},
'Deadlift - Staggered Stance 1 Arm KB Ipsilateral':{o:{abd:[9,8],tw:[0,-20],grip:[1,0],stance:.8,toe:6},prop:[['kb','L','hang']],m:{glut:.9,ham:.9,quad:.6},e:[.15,1],az:50},
'Deadlift - Staggered stance 1 Arm KB Contralateral (**emphasize rotation)':{o:{abd:[10,7],tw:[-20,0],grip:[0,1],stance:.8,toe:6},prop:[['kb','R','hang']],m:{glut:.9,ham:.9,quad:.6},e:[.15,1],az:34},
'Swing - Staggered 1 Arm KB Contralateral':{o:{tw:-85,grip:[0,1],stance:1.3,toe:12},f:{ab:[[12,-17],[14,-24]],fin:[[.1,-.3],[.2,-.42]]},prop:[['kb','R']],m:{glut:1,ham:.9},e:[.6,1],az:44},
'Swing - Staggered 1 Arm KB Suitcase Swing Ipsilateral':{o:{abd:[13,12],fin:[.12,.1],tw:0,grip:[1,0],stance:.8,toe:6},prop:[['kb','L']],m:{glut:1,ham:.9},e:[.6,1],az:52},
'Lateral Squat - 1 Arm KB Contralateral w/ Free Arm Driver':{o:{toe:8,abd:[12,3],tw:[-20,-60],grip:[0,1]},prop:[['kb','R','hang']],m:QG,e:[.1,1],az:22,wx:14},
'Lateral Lunge - 1 Arm KB Contralateral w/ Free Arm Driver':{o:{toe:7,abd:[12,3],tw:[-20,-60],grip:[0,1]},prop:[['kb','R','hang']],m:QG,e:[.1,.2,1,.3],az:22,wx:15},
'Hip Hinge - 1 Leg (Slide)':{slide:1,o:{...NAR,abd:9,grip:.2},m:{ham:1,glut:.8},e:[.1,1],az:62},
});
['Linear Hop - Non-Countermovement to Box','Lateral Hop - Countermovement to Box','Medial Hop - Countermovement to Box'].forEach(n=>SPEC[n].e=[.15,1,1,.2,1,.15]);
J4('CM Horizontal Lateral Bound',{...LT_,o:{...OL,stance:.75}});
const S5OLD=new Set(Object.keys(SPEC));
const MOVES_IN=r=>Object.keys(MOVES).filter(n=>r.test(n)&&MOVES[n]&&!S5OLD.has(n));
const RUN={o:{...NAR,abd:9,fin:.02,grip:.4,tw:-10,toe:3},m:{ham:.8,glut:.8,quad:.6,calf:.6},az:64,lines:'z'},LTR={o:{abd:12,grip:.35,toe:6},m:{glut:1,quad:.8},az:16,wx:14,lines:'x'};
const S5=(l,s)=>l.forEach(n=>{if(!MOVES[n])throw Error('yok '+n);SPEC[n]=s});
S5(['Light Jog / Jog (slow pace)','Dribbles Series: Ankle Dribbles','Dribbles Series: Shin Dribbles','Dribbles Series: Knee Dribbles','Technical Buildups (runs)','Flying Starts (on command)','Flying 10s, 20s, 30s','2 Point Starts','Falling Starts','Rapid Response Starts','Partner Walk to Spring Starts'],RUN);
S5(['Belt Resisted March','Belt Resisted Bound','Belt Resisted Sprint'],{...RUN,belt:1,m:{glut:1,quad:.8,calf:.6}});
SPEC['Buildup Runs with Dowel']={...RUN,o:{...RUN.o,abd:14,grip:1,tw:-90},prop:[['sopa','mid']]};
const SKP={o:{...NAR,stance:.6,abd:8,grip:.35,tw:-10},m:{calf:.9,glut:.6,quad:.4},az:58};
S5(['Easy Skip - Backwards','Ankle Skip','Pillar Skip – Linear Acceleration','Linear Marching + Skipping','Pop-Float-Skip'],SKP);
SPEC['Carioca']={...LTR,o:{grip:.1,toe:4,knee:4},m:{glut:.8,calf:.6},wx:15};
S5(['Crossover Marching','Crossover Skipping'],{...LTR,o:{...LTR.o,toe:3},m:{glut:.9,quad:.4,calf:.5}});
SPEC['Crossover Continuous (5m/yd)']=LTR;
SPEC['Mini Band – Straight Leg Walk']={o:{...NAR,stance:.9,abd:10,grip:.2,knee:0},band:'bilek',m:{glut:1},az:52};
SPEC['Heel to Glute - Moving forward w/ Arm Reach']={o:{...NAR,stance:.6,pole:[.35,-.5,-1],grip:.35},m:{quad:.8},az:60};
S5(['Leg Cradle','Leg Cradle to Drop Lunge'],{o:{...NAR,pole:[.9,-.6,-.6],palm:[-.5,.6,-.6],grip:.4},m:{glut:1},az:30,wx:9});
const QK={o:{abd:12,grip:.4,toe:8},m:{calf:1,quad:.7},az:36};
S5(['Drop Squat to 2" Runs','2 Inch Runs - In and Out','Drop Squat to Lateral Pogos','Drop Squat to Rot. Pogos','Base Rotations','Single Leg Rapid Response - Side to Side'],{...QK,az:24,wx:12});
SPEC['Drop Squat to 2 Inch Runs - Moving Forward']={...QK,az:52,lines:'z'};
J4('Jump, Hurdles (2)',{o:OT});J4('Hop, Hurdles (2)');J4('Box Blast',{e:[.3,1,1,.2,.4,1],az:56});J4('CM Rotational Bound to Quick Stick',{az:20,wx:14,el:12});
const BL={abd:4,fin:-.17,tw:0,grip:.15};
SPEC['Weight Shift - Lateral to Stabilize (Medicine Ball)']={o:{...BL,toe:6},prop:[['top','mid']],m:QG,az:16,wx:15};
SPEC['Weight Shift - 45 Degree to Stabilize (Medicine Ball)']={o:{...BL,toe:6},prop:[['top','mid']],m:QG,az:36,wx:12};
SPEC['Lateral Bound - Stabilize (Medicine Ball)']={o:{...OL,...BL,stance:.75},prop:[['top','mid']],m:J1,az:16,wx:16};
SPEC['45 Degree Bound - Stabilize (Medicine Ball)']={o:{...OL,...BL},prop:[['top','mid']],m:J1,az:38,wx:13,el:12};
S5(['Absolute Speed Wall Drills: Figure 4 Iso-Hold','Absolute Speed Wall Drills: Cycle 3 Positions','Absolute Speed Wall Drills: Cycle Slow to Fast'],{o:{...NAR,stance:.6,hx:1.9,flat:[[0,1,.05],[0,0,1]],pole:[.35,-1,-.2]},m:{glut:.8,ham:.8,calf:.5},az:68});
SPEC['Tall Single/Double/Triple Exchanges']={o:{...NAR,stance:.6,abd:9,grip:.4,tw:-10},m:{glut:.8,calf:.7,quad:.4},az:58};
SPEC['Shuffle / Cutting Iso-Hold']={...LTR,lines:0};
S5(MOVES_IN(/^Shuffle (Resisted|Un-Resisted|Focus|to Base)|^Crossover (Resisted|to Base|Focus)|^Partner Mirror|^Shuffle to Crossover/),LTR);
S5(MOVES_IN(/^Shuffle Resisted/),{...LTR,belt:'x'});S5(MOVES_IN(/^Crossover Resisted/),{...LTR,belt:'x'});
S5(['Shuffle Focus Reactive Drills: 3 Shuffles to Cut to Acceleration (<5m/yds) direction on command','Shuffle to Crossover to Acceleration: 3 Shuffles Back to Crossover to Acceleration'],{...LTR,wx:17,az:14});
S5(['Crossover Wall Drills: Iso-Hold','Crossover Wall Drills: Load & Lift'],{o:{toe:2,flat:[[0,1,.1],[1,0,0]],pole:[.3,-1,-.3],knee:2},m:{glut:1,quad:.7},az:14,wx:15});
// kablo
const CB=(l,t=0)=>({cable:l.map((h,i)=>[h,i+t]),still:0}),PL=[.35,-.45,-1],CO={...NAR,stance:.85,pole:PL,palm:[-1,0,-.1]},gr=(l,r)=>[l,r];
const ROW=(h,m={back:1,bic:.5})=>({o:{...CO,grip:h==='L'?gr(1,.35):gr(.35,1)},...CB([h]),m,e:[.2,1],az:56,wx:8});
S5(MOVES_IN(/^Row .*Ipsi( |$)/),ROW('L'));S5(MOVES_IN(/^Row .*Contra/),ROW('R'));
S5(MOVES_IN(/^Pull Down .*Ipsi( |$)/),ROW('L'));S5(MOVES_IN(/^Pull Down .*Contra/),ROW('R'));
S5(MOVES_IN(/Step Back/),{...ROW('R'),e:[.2,.4,1,.4]});
SPEC['Row - Reverse Lunge to Single Leg Stance 1 Arm Cable Contra']={...ROW('R',{back:1,bic:.5,glut:.7,quad:.6})};
SPEC['RDL to Row - Staggered Stance to Single Leg Stance 1 Arm Cable Contralateral']={...ROW('R',{back:1,ham:.8,glut:.8,bic:.4}),e:[.5,1]};
const PR=(h,m={delt:1,tri:.7})=>({o:{...CO,pole:[.6,-1,.12],palm:[-.3,0,1],grip:h==='L'?gr(1,.35):gr(.35,1)},...CB([h]),m,e:[.3,1],az:52,wx:9});
S5(MOVES_IN(/^Overhead Press .*Cable Contra/),PR('R'));
SPEC['Overhead Press - Staggered Stance 1 Arm Cable (Bar) Ipsi']=PR('L');
SPEC['Overhead Press - Staggered Stance to Step Through 1 Arm Cable (Bar) Ipsi to Contra']={...PR('L'),e:[.3,.4,1,.4]};
SPEC['Overhead Press - Half Kneeling 1 Arm KB Contra w/ Free Hand 1 Arm Row Cable Ipsi']={...PR('R',{delt:1,tri:.6,back:.8}),o:{...CO,pole:[.6,-1,-.25],palm:[-.6,0,.6],grip:1},...CB(['L']),prop:[['kb','R','hang']],az:46};
SPEC['Overhead Press - Staggered Stance to FFE KB Ipsi w/ Free Hand Driver']={...PR('L'),cable:undefined,prop:[['kb','L','hang']],e:[.3,.4,1,.4]};
SPEC['Chest Press - Reverse Lunge to Single Leg Stance 1 Arm Cable Ipsi']={...PR('L',{chest:1,tri:.6,glut:.7,quad:.5}),o:{...CO,pole:[.9,-.3,-.8],palm:[-.3,-1,0],grip:gr(1,.35)}};
SPEC['Rotational Push-Pull - Staggered Stance Cable']={o:{...CO,pole:[.8,-.4,-.9],grip:1},...CB(['L','R']),m:{chest:.8,back:.9,glut:.6},e:[.3,1],az:62,wx:9};
SPEC['Hip Hinge - 1 Leg (Slide) (**emphasize rotation)']={slide:1,o:{...NAR,abd:9,grip:.2},m:{ham:1,glut:.8},e:[.1,1],az:56};
const MB2={palm:[-1,0,.1],grip:.15,pole:[.8,-.8,-.5]};
SPEC['Hip Hinge - 1 Leg w/ Crossbody Rotation Medicine Ball Ipsilateral (Slide)']={slide:1,o:{...NAR,...MB2},prop:[['top','mid']],m:{ham:1,glut:.8},e:[.1,1],az:50};
SPEC['Split Squat - w/ Crossbody Rotation Medicine Ball Ipsilateral (Can be plate, 1 DB/KB 2 hands, etc.)']={o:{...NAR,stance:.8,...MB2},prop:[['top','mid']],m:QG,e:[.1,1],az:42};
SPEC['Lateral Squat - w/ Crossbody Rotation Medicine Ball Ipsilateral (Can be plate, 1 DB/KB 2 hands, etc.)']={o:{toe:8,...MB2},prop:[['top','mid']],m:QG,e:[.1,1],az:20,wx:15};
SPEC['Glute Bridge - 1 Leg 1 Arm Core Activation Contralateral w/ Free Arm Driver']={o:{stance:.7,toe:4,pole:[1,.2,-.4],palm:[0,-1,.4],grip:.1},m:{glut:1,ham:.6},e:[.2,1],az:58};
SPEC['Glute Bridge - 1 Leg w/ Arm Bar - Supine 1 Arm Ipsilateral']={o:{stance:.7,toe:4,pole:[1,0,.3],palm:[-.2,0,1],grip:[1,.05]},prop:[['kb','L','hang']],m:{glut:1,ham:.6,delt:.5},e:[.2,1],az:58};
const LF_={o:{...NAR,stance:.95,pole:[.6,-1,-.2],palm:[0,-1,.2],grip:1},cable:[['bar',0]],m:{back:.5,delt:.6,glut:.6},e:[.3,.6,1,.6],az:16,wx:22,el:9};
S5(MOVES_IN(/^Stability (Chop|Lift)/),LF_);
S5(['Rotational Chop - Standing Cable (Rope)','Rotational Lift - Standing Cable (Rope)'],{o:{pole:[.6,-1,-.3],palm:[-1,0,.1],grip:1},cable:[['mid',0]],m:{glut:.9,back:.6,delt:.5,quad:.4},e:[.3,1],az:14,wx:22});
SPEC['Rotational Row - Standing 1 Arm Cable']={o:{pole:[.8,-.4,-.9],palm:[-.4,-1,0],grip:[1,.35]},cable:[['L',0]],m:{glut:.9,back:1,bic:.4},e:[.3,1],az:14,wx:22};
const NEW6=Object.keys(MOVES).filter(n=>!SPEC[n]);
const s6=(l,s)=>(Array.isArray(l)?l:NEW6.filter(n=>l.test(n))).forEach(n=>{if(!MOVES[n])throw Error('yok '+n);SPEC[n]=s});
const LB={o:{toe:6,palm:[-1,0,.1],grip:.15,pole:[.9,-.7,-.5]},prop:[['top','mid']],m:{chest:.8,tri:.7,delt:.5},az:60,wx:9};
s6(/Chest Pass/,LB);s6(/Overhead Pass|Linear Throw/,{...LB,o:{...LB.o,pole:[.9,-.2,.5]},m:{back:.7,tri:.6,delt:.5}});
s6(/Parallel/,{...LB,m:{glut:.7,back:.5,chest:.4,delt:.4},az:48,wx:11});
s6(/Perpendicular/,{...LB,o:{...LB.o,toe:8},m:{glut:.9,chest:.5,delt:.6,tri:.4},az:15,wx:24});
SPEC['Shuffle to Perpendicular Shoulder Throw']={...SPEC['Perpendicular Shoulder Throw'],lines:'x'};
SPEC['Medicine Ball Overhead Rotational Slam - Staggered Stance']={...LB,o:{...LB.o,pole:[.9,-.4,.2]},m:{back:1,tri:.4,glut:.4},az:46};
s6(/Granny/,{...LB,o:{...LB.o,toe:10,pole:[.9,-.3,-.6]},m:{glut:1,ham:.7,quad:.7,delt:.4},az:58});
SPEC['Chest Press - 1/2 Kneeling w/ Rotation Cable Contralateral']={...PR('R',{chest:1,tri:.6}),o:{...CO,pole:[.9,-.3,-.8],palm:[-.3,-1,0],grip:gr(.35,1)}};
SPEC['Triceps Extension Standing Cable']={o:{...NAR,pole:[.15,-.6,-1],palm:[-.3,-1,.2],grip:1},cable:[['mid',0]],m:{tri:1},e:[.2,1],az:60,wx:9};
SPEC['Bent Over Row - 1 Arm 1 Leg DB Ipsilateral']={o:{abd:7,tw:-5,grip:[1,.2],stance:.68,toe:6},prop:[['db','L']],m:{back:1,bic:.4,ham:.4,glut:.4},e:[.15,1],az:58,el:12};
SPEC['Thoracic Spine Rotation 1/2 Kneeling KB Racked Ipsilateral']={o:{...RK,...NAR},prop:[['kb','L','rack']],m:{back:.5},e:[.1,1],az:42};
SPEC['OH Press - Staggered Stance DB']={o:{...NAR,pole:[.8,-1,.1],palm:[-.3,0,1],grip:1},prop:[['db','L'],['db','R']],m:{delt:1,tri:.7},e:[.2,1],az:42,wx:9};
SPEC['OH Press - 1/2 Kneeling w/ FFE Cable Contralateral']=PR('R');
SPEC['X-Pull Down- Tall Kneeling Cable']={o:{stance:.68,toe:0,knee:0,pole:[.8,-.4,-.5],palm:[-.6,-.6,-.4],grip:1},cable:[['L',1],['R',0]],m:{back:1,tri:.3},e:[.2,1],az:150,wx:20};
SPEC['Leg Extensions']={o:{stance:.8,toe:2,knee:0,pole:[.5,0,-1],palm:[-1,0,0],grip:.8},pad:1,m:{quad:1},e:[.15,1],az:62,wx:9};
SPEC['RDL - 1 Leg 1 Arm KB Contralateral (Vasso)']={o:{abd:[10,4],tw:-60,grip:[.2,1],stance:.68,toe:5},prop:[['kb','R','hang']],m:{ham:1,glut:.9},e:[.1,1],az:50};
const FLR={flat:[[0,0,1],[0,-1,0]]},MOB={m:{},az:58,el:12,wx:9};
s6(['T-Spine Variations'],{...MOB,o:{stance:.62,toe:0,knee:0,nofit:1,pole:[.3,-.1,-1],...FLR,flatH:[1,0],palm:[-.6,0,-.8],grip:.2}});
s6(['Quadruped + Adductor Stretch w/ Thoracic Rotation'],{...MOB,az:32,wx:19,o:{toe:0,knee:0,pole:[.3,-.1,-1],...FLR,flatH:[1,0],palm:[-.6,0,-.8],grip:.2}});
s6(['Adductor Stretch'],{...MOB,az:32,wx:19,o:{toe:0,knee:0,pole:[.3,-.1,-1],...FLR}});
s6(['90/90 Thoracic Mobility'],{...MOB,az:38,el:32,wx:14,o:{ft:[8,8],toe:0,knee:0,nofit:1,pole:[.6,.2,.6],palm:[-1,0,0],grip:.05}});
s6(['Bench Lat/T-Spine Stretch'],{...MOB,o:{toe:0,knee:0,pole:[.08,-.75,1],palm:[-1,0,0],grip:.8}});
s6(['Lat Stretch'],{...MOB,az:64,el:7,o:{...NAR,pole:[.7,-.8,0],palm:[-1,0,0],grip:.8}});
s6(/RFE|^Quad-Hip-Flexor|Closed Chain|^Quad\/Hip/,{...MOB,el:8,az:62,m:{},o:{toe:6,knee:2,pole:[.6,-.5,-.9],palm:[-.2,-1,.2],grip:.15}});
s6(['Hamstring Stretch - Bent Leg'],{...MOB,az:66,o:{toe:3,pole:[1,.3,-.3],palm:[-.4,0,-1],grip:.5}});
s6(['T-Hip Mobility (Vasso)'],{...MOB,az:42,el:9,wx:13,m:{glut:.8},o:{toe:4,pole:[.8,.6,.2],palm:[0,-1,0],grip:.1}});
const STBL={m:{glut:.6},az:60,el:13,wx:10};
s6(['Kettlebell Armbar','Arm Bar - Sidelying w/ Rotation and Press KB'],{...STBL,az:64,wx:15,m:{delt:.8},o:{toe:3,nofit:1,pole:[.8,.2,.7],palm:[-.2,0,1],grip:[.1,1]},prop:[['kb','R','hang']]});
s6(['Side Sit/8-Month Posture'],{...STBL,az:34,wx:15,m:{delt:.7},o:{toe:8,nofit:1,pole:[.6,.2,-1],palm:[0,-1,.2],grip:.05}});
s6(['Turkish Get Up Bridge'],{...STBL,m:{glut:1,delt:.5},o:{toe:5,pole:[.8,-.2,-.8],palm:[-.3,-.6,.3],grip:.2}});
s6(['DNS Star'],{...STBL,az:18,el:9,wx:21,m:{glut:1,delt:.6},o:{toe:4,nofit:1,pole:[.3,.2,-1],palm:[0,-1,.2],grip:.05}});
s6(['Long Lever 1 Leg Glute Bridge'],{...STBL,m:{glut:.9,ham:1},e:[.1,1],o:{...SUP}});
s6(['Pillar Bridge with Arm Lift'],{...STBL,m:{},o:{toe:0,knee:0,pole:[.2,-1,-.6],palm:[-.3,-1,0],grip:.3}});
s6(['Star Pattern w/ Reach'],{...STBL,el:7,az:40,wx:16,m:{glut:.9,quad:.7},o:{toe:6,pole:[.8,-.7,-.5],palm:[-.4,-1,0],grip:.1}});
for(const [n,ft] of [['Kettlebell Armbar',[null,22]],['Arm Bar - Sidelying w/ Rotation and Press KB',[5,5]],['Hamstring Stretch - Bent Leg',[8,null]],['Side Sit/8-Month Posture',[10,null]]])SPEC[n]={...SPEC[n],o:{...SPEC[n].o,ft}};
const RO={m:{},az:64,el:12,wx:9,roll:1};
s6(['Soft Tissue: Latissimus Dorsi'],{...RO,az:68,wx:14,o:{toe:0,nofit:1,pole:[.6,.6,.4],palm:[0,1,0],grip:.1}});
s6(['Soft Tissue: Pec Minor'],{...RO,roll:'top',el:7,az:104,wx:11,o:{toe:6,pole:[.8,-.7,-.4],palm:[0,0,1],grip:.05}});
s6(['Soft Tissue: Lateral Quad','_onuyluk'],{...RO,o:{toe:0,knee:0,nofit:1,pole:[.3,-.9,-.7],palm:[-.3,-1,0],grip:.3}});
s6(['Soft Tissue: Posterior Hip','_baldir'],{...RO,o:{toe:4,nofit:1,pole:[.6,.1,-1],...{flat:[[0,0,-1],[0,-1,0]]}}});
SPEC['Soft Tissue: Posterior Hip']={...SPEC['Soft Tissue: Posterior Hip'],o:{...SPEC['Soft Tissue: Posterior Hip'].o,ft:[-5,null]}};
SPEC['Soft Tissue: Lateral Quad']={...SPEC['Soft Tissue: Lateral Quad'],o:{...SPEC['Soft Tissue: Lateral Quad'].o,ft:[null,12]}};
s6(['_sirt'],{...RO,o:{toe:5,nofit:1,pole:[1,0,.4],palm:[-.2,-.4,-1],grip:.3}});
s6(['_gogus'],{...RO,o:{toe:0,knee:0,nofit:1,pole:[.5,.2,-.8],palm:[0,-1,0],grip:.1}});

// Sıçrama kuralının eklediği kareler: elle yazılmış kare dizilerini aynı yere uzat
for(const [n,m] of Object.entries(MOVES)){const S=SPEC[n];if(!m.ins?.length||!S)continue;const N=m.frames.length,o=N-m.ins.length,ex=a=>{if(!Array.isArray(a)||a.length!==o)return a;const r=[];let j=0;for(let i=0;i<N;i++){const q=m.ins.find(x=>x[0]===i);r.push(q?a[q[1]]:a[j++])}return r};
 SPEC[n]={...S,...(S.e?{e:ex(S.e)}:{}),...(S.f?{f:Object.fromEntries(Object.entries(S.f).map(([k,v])=>[k,ex(v)]))}:{})}}

SPEC['Sabit bisiklet']={gym:'bis',o:{...NAR,toe:3,pole:[.7,-.8,-.4],grip:1,palm:[0,-1,.25]},m:{quad:1,glut:.7,ham:.4,calf:.4},sw:1,az:66};
SPEC['Eliptik']={gym:'eli',o:{...NAR,toe:3,pole:[.6,-1,-.5],grip:1,palm:[-1,0,0]},m:{quad:.9,glut:.8,calf:.4},sw:1,az:58};
SPEC['Koşu bandı']={...SPEC['Light Jog / Jog (slow pace)'],lines:undefined,gym:'bant',az:58};
SPEC['Geri geri koşu']={...SPEC['Light Jog / Jog (slow pace)'],m:{quad:1,calf:.7},az:52};

SPEC['Kürek makinesi']={gym:'kurek',o:{...NAR,toe:4,knee:6,pole:[.7,-.6,-.6],grip:1,palm:[0,-1,.1]},m:{quad:.9,glut:.7,ham:.5,back:1,bic:.6},sw:1,az:64};
