const iron=new T.MeshStandardMaterial({color:'#2b3134',roughness:.45,metalness:.55}),steel=new T.MeshStandardMaterial({color:'#c4cbce',roughness:.28,metalness:.9}),rub=new T.MeshStandardMaterial({color:'#23282b',roughness:.75}),gold=new T.MeshStandardMaterial({color:'#f0b23c',roughness:.6}),green=new T.MeshStandardMaterial({color:'#00845a',roughness:.6}),wood=new T.MeshStandardMaterial({color:'#d8b98c',roughness:.75}),pad=new T.MeshStandardMaterial({color:'#262c2f',roughness:.6});
let dyn=new T.Group();sc.add(dyn);
const M=(g,m,p,par)=>{const o=new T.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=o.receiveShadow=true;(par??dyn).add(o);return o};
const cylX=(r,l,m,p,par,n=40)=>{const g=new T.CylinderGeometry(r,r,l,n);g.rotateZ(Math.PI/2);return M(g,m,p,par)};
const rbox=(w,h,d,r,m,p,par)=>{const s=new T.Shape(),a=w/2-r,b=d/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,1.5*Math.PI);s.absarc(a,-b,r,1.5*Math.PI,2*Math.PI);const g=new T.ExtrudeGeometry(s,{depth:h-.12,bevelSize:.06,bevelThickness:.06,bevelSegments:3,curveSegments:8});g.rotateX(-Math.PI/2);return M(g,m,p,par)};
const tube=(pts,r,m,closed,par)=>M(new T.TubeGeometry(new T.CatmullRomCurve3(pts,!!closed,'centripetal'),64,r,10,!!closed),m,null,par);
const MK={
 bar(){const g=new T.Group();cylX(.14,16,steel,null,g);for(const s of [1,-1]){cylX(2.25,.42,rub,[s*5.6,0,0],g,64);cylX(1.55,.46,green,[s*5.6,0,0],g,64);cylX(.55,.5,steel,[s*5.6,0,0],g);cylX(.26,2,steel,[s*6.9,0,0],g)}return g},
 trap(){const g=new T.Group();tube([[-3.4,-1.3],[-3.4,1.3],[-1.9,3.3],[1.9,3.3],[3.4,1.3],[3.4,-1.3],[1.9,-3.3],[-1.9,-3.3]].flatMap((p,i,a)=>{const q=a[(i+1)%a.length];return [0.02,.35,.65,.98].map(k=>V(p[0]+(q[0]-p[0])*k,0,p[1]+(q[1]-p[1])*k))}),.15,iron,true,g);for(const s of [1,-1]){cylX(.2,3,steel,[s*4.8,0,0],g);cylX(2.25,.42,rub,[s*4.6,0,0],g,64);cylX(1.55,.46,green,[s*4.6,0,0],g,64)}return g},
 kb(){const g=new T.Group();tube([[-.42,-1.05],[-.62,-.55],[-.5,-.08],[-.2,0],[.2,0],[.5,-.08],[.62,-.55],[.42,-1.05]].map(p=>V(p[0],p[1],0)),.15,iron,false,g);const s=M(new T.SphereGeometry(.98,40,30),iron,[0,-1.72,0],g);s.scale.y=.94;const c=new T.CylinderGeometry(.42,.42,.1,32);c.rotateX(Math.PI/2);M(c,gold,[0,-1.72,.93],g);M(c,gold,[0,-1.72,-.93],g);return g},
 top(){const g=new T.Group();M(new T.SphereGeometry(1.12,40,30),rub,null,g);for(const q of [0,1]){const t=new T.TorusGeometry(1.115,.05,10,60);if(q)t.rotateY(Math.PI/2);M(t,gold,null,g)}return g},
 sopa(){const g=new T.Group();cylX(.13,13,wood,null,g);return g},
 db(){const g=new T.Group();cylX(.14,1.3,steel,null,g);for(const s of [1,-1]){const c=new T.CylinderGeometry(.62,.62,.8,6);c.rotateZ(Math.PI/2);M(c,rub,[s*.95,0,0],g);cylX(.4,.05,gold,[s*1.36,0,0],g)}return g},
};
let st=null,BW=null;
const setup=(m,S)=>{sc.remove(dyn);dyn=new T.Group();sc.add(dyn);st={o:[]};
 for(const x of m.props??[]){
  if(x.k==='kutu'){const h=x.h*K,w=x.w*K,b=rbox(x.gw??6.6,h,w,.12,wood,[0,FL,(x.x+x.w/2)*K]);rbox((x.gw??6.6)+.1,.14,w+.1,.12,green,[0,FL+h-.1,(x.x+x.w/2)*K])}
  if(x.k==='sehpa'){const z=(x.x+x.w/2)*K,l=x.w*K,y=FL+x.h*K;rbox(3,.75,l,.3,pad,[0,y-.75,z]);for(const s of [1,-1]){M(new T.BoxGeometry(.35,y-FL-.7,.35),iron,[0,(y+FL-.7)/2,z+s*(l/2-1.3)]);M(new T.BoxGeometry(3.4,.3,.4),iron,[0,FL+.15,z+s*(l/2-1.3)])}M(new T.BoxGeometry(.3,.3,l-2.6),iron,[0,FL+.5,z])}
  if(x.k==='engel'){const y=FL+x.h*K,z=x.x*K;rbox(6.4,.3,.3,.1,gold,[0,y-.3,z]);for(const s of [1,-1]){M(new T.BoxGeometry(.22,y-FL,.22),iron,[s*3,(y+FL)/2,z]);M(new T.BoxGeometry(.3,.18,3),iron,[s*3,FL+.09,z])}}
  if(x.k==='engelz'){const y=FL+x.h*K;rbox(.3,.3,5.6,.1,gold,[x.x,y-.3,.3]);for(const s of [1,-1]){M(new T.BoxGeometry(.22,y-FL,.22),iron,[x.x,(y+FL)/2,.3+s*2.6]);M(new T.BoxGeometry(2.2,.18,.3),iron,[x.x,FL+.09,.3+s*2.6])}}
  if(x.k==='legext'){const y=FL+48*K;rbox(3.8,.7,4.6,.3,pad,[0,y,1.9]);const b=rbox(3.6,.7,5.4,.3,pad,[0,FL+58*K,-1.75]);b.rotation.x=-Math.PI/2-.17;b.position.set(0,FL+78*K,-1.75);M(new T.BoxGeometry(.6,48*K-.1,.6),iron,[0,FL+24*K,1]);M(new T.BoxGeometry(4.4,.3,7),iron,[0,FL+.15,1]);cylX(.2,6.4,steel,[0,FL+57*K-.2,4.2])}
  if(x.k==='duvarx'){const w=M(new T.BoxGeometry(.7,17,9),new T.MeshStandardMaterial({color:'#cfdad4',roughness:.95}),[x.x+.35,FL+8.5,1]);w.castShadow=false}
  if(x.k==='kule'){const z=x.z*K,H=218*K,sx=Math.abs(x.x)>8;M(new T.BoxGeometry(.8,H,.8),iron,[x.x+(sx?Math.sign(x.x)*.9:0),FL+H/2,z+(sx?0:Math.sign(z)*.9)]);rbox(sx?3:4.6,.3,sx?4.6:3,.2,iron,[x.x+(sx?Math.sign(x.x)*.9:0),FL,z+(sx?0:Math.sign(z)*.9)]);M(new T.BoxGeometry(1.15,1,1.15),green,[x.x+(sx?Math.sign(x.x)*.9:0),FL+x.y*K,z+(sx?0:Math.sign(z)*.9)]);M(new T.SphereGeometry(.3,20,16),gold,[x.x,FL+x.y*K,z]);(st.T??=[]).push(V(x.x,FL+x.y*K,z))}
  if(x.k==='duvar'){const w=M(new T.BoxGeometry(9,17,.7),new T.MeshStandardMaterial({color:'#cfdad4',roughness:.95}),[0,FL+8.5,x.x*K+.35]);w.castShadow=false}
  if(x.k==='barfiks'){const y=FL+x.y*K,z=x.x*K;cylX(.16,10.4,steel,[0,y,z]);for(const s of [1,-1]){M(new T.BoxGeometry(.5,y-FL+.6,.5),iron,[s*5.2,(y+FL+.6)/2,z]);rbox(.9,.2,5,.2,iron,[s*5.2,FL,z])}}
 }
 if(S.gym)gymStatic(S.gym);
 for(const n of S.prop??[]){const g=MK[n[0]]();dyn.add(g);st.o.push([g,n])}
};
const upd=(S)=>{for(const [g,[k,mode,w]] of st.o){const s=mode==='R'?'R':'L';
  if(mode==='mid'&&BW){g.position.copy(BW);g.rotation.x+=.35}else if(mode==='mid'){g.position.copy(J.gL).add(J.gR).multiplyScalar(.5);if(k==='trap')g.position.y=Math.max(g.position.y,FL+2.26);g.quaternion.identity();if(w)g.quaternion.copy(rx(J.t*w))}
  else{const p=J['g'+s];g.position.copy(p).addScaledVector(J['n'+s],-.12);const x=J['x'+s].clone();if(s==='R')x.negate();
   const down=w==='hang'?V(0,-1,0):w==='rack'?J['f'+s].clone().multiplyScalar(-1).addScaledVector(J['n'+s],-1.1):J['f'+s].clone();g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...(()=>{const y=down.normalize().negate();const xx=x.addScaledVector(y,-x.dot(y)).normalize();return [xx,y,xx.clone().cross(y)]})()))}}
 if(st.band){dyn.remove(st.band);st.band.geometry.dispose()}
 if(S.band){const lo=S.band==='bilek',c=['L','R'].map(s=>lo?J['k'+s].clone().lerp(J['a'+s],.74):J['h'+s].clone().lerp(J['k'+s],.8)),mid=c[0].clone().add(c[1]).multiplyScalar(.5),half=c[0].distanceTo(c[1])/2,ax=(lo?J.aL.clone().add(J.aR).sub(J.kL).sub(J.kR):J.kL.clone().add(J.kR).sub(J.hL).sub(J.hR)).normalize(),u=c[0].clone().sub(c[1]).normalize(),v=ax.clone().cross(u).normalize(),r=lo?.58:.86,rows=9,P=[],I=[],n=72;
  for(let i=0;i<=n;i++){const a=(i+.5)/n*2*Math.PI,cx=Math.cos(a),sy=Math.sin(a);for(const w of [-.28,.28])P.push(...mid.clone().addScaledVector(u,(cx>=0?1:-1)*half+cx*r).addScaledVector(v,sy*r*1.03).addScaledVector(ax,w).toArray());if(i<n)I.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();st.band=M(g,new T.MeshStandardMaterial({color:'#f0b23c',roughness:.7,side:T.DoubleSide}))}
};
const rope=f=>{if(st.rope){dyn.remove(st.rope);st.rope.geometry.dispose()}const a=J.gL,b=J.gR,mid=a.clone().add(b).multiplyScalar(.5),h=mid.y-FL-.12,p=[];for(let i=0;i<=40;i++){const s=i/40,w=Math.pow(Math.sin(Math.PI*s),.55),c=a.clone().lerp(b,s);c.x*=1+.15*w;p.push(c.add(V(0,-Math.cos(f)*w*(Math.cos(f)>0?h:h*1.12),-Math.sin(f)*w*h)))}st.rope=tube(p,.055,gold,false)};
const stick=(a,b,r,m)=>{const d=b.clone().sub(a),o=M(new T.CylinderGeometry(r,r,d.length(),14),m,a.clone().add(b).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};
const lineM=new T.MeshBasicMaterial({color:'#b9cbc1'});
const extra=(m,S,P,cx,czz,R0)=>{for(const o of st.tmp??[]){dyn.remove(o);o.geometry.dispose()}st.tmp=[];const add=o=>st.tmp.push(o);
 for(const [h,i] of S.cable??[]){const t=st.T[i];if(h==='bar'){const [a,b]=J.gL.distanceTo(t)<J.gR.distanceTo(t)?[J.gL,J.gR]:[J.gR,J.gL],u=a.clone().sub(b).normalize(),e=a.clone().addScaledVector(u,1.1);add(stick(b.clone().addScaledVector(u,-1),e,.15,steel));add(stick(e,t,.05,iron))}
  else if(h==='mid'){const c=J.gL.clone().add(J.gR).multiplyScalar(.5),u=t.clone().sub(c).normalize(),e=c.clone().addScaledVector(u,1.5);add(stick(J.gL,e,.13,gold));add(stick(J.gR,e,.13,gold));add(stick(e,t,.05,iron))}
  else{const g=J['g'+h],x=J['x'+h],a=g.clone().addScaledVector(x,.55),b=g.clone().addScaledVector(x,-.55),e=g.clone().addScaledVector(t.clone().sub(g).normalize(),1.1);add(stick(a,b,.16,steel));add(stick(a,e,.06,gold));add(stick(b,e,.06,gold));add(stick(e,t,.05,iron))}}
 if(S.belt){const c=J.hip.clone().add(V(0,.7,0)),far=S.belt==='x'?c.clone().add(V(-14,-.2,0)):c.clone().add(V(0,.4,-15));const g=new T.TorusGeometry(1.86,.17,10,48);g.rotateX(Math.PI/2);g.scale(1,2.2,.86);const o=M(g,gold,c.toArray());o.quaternion.copy(rx(P.t*.35));add(o);for(const s of [1,-1])add(stick(S.belt==='x'?c.clone().add(V(-.3,0,s*1.25)):c.clone().add(V(s*1.5,0,-.3)),far,.09,gold))}
 if(S.gym){P0=P;gymMove(S.gym,m,czz,add)}
 if(S.lines){const ax=S.lines==='x',sp=ax?m.sp:m.sp*K,c=ax?cx:czz;for(let i=Math.ceil((c-R0)/sp);i*sp<c+R0;i++){const q=i*sp-c,l=2*Math.sqrt(Math.max(0,R0*R0-q*q));if(l<.4)continue;const o=new T.Mesh(new T.BoxGeometry(ax?.16:l,.02,ax?l:.16),lineM);o.receiveShadow=true;o.position.set(ax?i*sp:cx,FL+.012,ax?czz:i*sp);dyn.add(o);add(o)}}};
// Kardiyo makineleri (cm: z ileri, y yukarı; x sahne birimi)
const GP=(x,z,y)=>V(x,FL+y*K,z*K),DECK=15;
const gymStatic=(k)=>{const S=(a,b,r,m)=>stick(a,b,r,m);
 if(k==='bis'){rbox(4.6,.32,.8,.14,iron,[0,FL,-44*K]);rbox(4.6,.32,.8,.14,iron,[0,FL,72*K]);S(GP(0,-44,4),GP(0,72,4),.24,iron);S(GP(0,10,6),GP(0,12,34),.3,iron);
  S(GP(0,12,34),GP(0,-21,86),.26,iron);S(GP(0,-14,75),GP(0,-22,89),.17,steel);const s=rbox(2.1,.55,2.7,.45,pad,[0,FL+88*K,-20*K]);
  S(GP(0,-6,62),GP(0,42,78),.22,iron);S(GP(0,54,6),GP(0,40,92),.26,iron);S(GP(0,41,86),GP(0,39,110),.17,steel);S(GP(0,39,109),GP(0,47,112),.17,steel);cylX(.17,5.2,rub,[0,FL+113*K,47*K]);rbox(1.5,.9,.25,.1,rub,[0,FL+113*K,41*K]);
  cylX(24*K,.4,iron,[0,FL+31*K,54*K],undefined,72);cylX(20*K,.44,green,[0,FL+31*K,54*K],undefined,72);cylX(17*K,.48,iron,[0,FL+31*K,54*K],undefined,72);S(GP(.34,12,34),GP(.34,54,31),.5,iron)}
 if(k==='eli'){rbox(5.4,.34,.9,.14,iron,[0,FL,-62*K]);rbox(5.4,.34,.9,.14,iron,[0,FL,74*K]);S(GP(0,-62,4),GP(0,74,4),.3,iron);
  S(GP(0,64,6),GP(0,52,132),.32,iron);rbox(2.4,1.5,.35,.14,rub,[0,FL+130*K,51*K]);cylX(.16,4.6,steel,[0,FL+72*K,56*K]);
  cylX(21*K,1.1,iron,[0,FL+27*K,-54*K],undefined,64);cylX(15*K,1.16,green,[0,FL+27*K,-54*K],undefined,64)}
 if(k==='kurek'){rbox(1.15,.5,15.6,.12,iron,[0,FL+19*K,-4*K]);rbox(.4,.08,11.5,.03,steel,[0,FL+24*K,-26*K]);rbox(4,.3,.8,.14,iron,[0,FL,-78*K]);S(GP(0,-78,3),GP(0,-76,20),.24,iron);rbox(4.8,.3,.9,.14,iron,[0,FL,84*K]);S(GP(0,84,3),GP(0,80,40),.3,iron);
  cylX(25*K,1.1,iron,[0,FL+42*K,82*K],undefined,72);cylX(20*K,1.16,green,[0,FL+42*K,82*K],undefined,72);cylX(15*K,1.2,iron,[0,FL+42*K,82*K],undefined,72);S(GP(0,80,62),GP(0,66,108),.18,iron);const e=rbox(1.9,1.3,.3,.12,rub,[0,FL+104*K,65*K]);e.rotation.x=-.2;S(GP(0,52,22),GP(0,80,30),.3,iron)}
 if(k==='bant')st.gym=1};
const gymMove=(k,m,cz,add)=>{
 if(k==='bis'){add(cylX(8*K,.3,steel,[.62,FL+34*K,12*K],undefined,48));for(const [s,sg] of [['L',1],['R',-1]]){const b=J['b'+s],y=(b.y-FL)/K-2,z=b.z/K;add(stick(GP(sg*.75,12,34),GP(sg*.8,z,y),.13,steel));const p=rbox(1.05,.2,.8,.08,rub,[b.x,FL+y*K-.05,z*K]);add(p);add(stick(GP(sg*.75,z,y),V(b.x,FL+y*K,z*K),.08,steel))}}
 if(k==='eli')for(const [s,sg] of [['L',1],['R',-1]]){const b=J['b'+s],g=J['g'+s],pv=GP(sg*2.3,56,72),u=pv.clone().sub(g).setX(0),lo=pv.clone().addScaledVector(u,.62).setX(sg*2.3),ft=P0[s==='L'?'n':'f'],a=ft[2]*R,dir=V(0,-Math.sin(a),Math.cos(a)),up=V(0,Math.cos(a),Math.sin(a));
  add(stick(g.clone().addScaledVector(u.clone().normalize(),-1).setX(g.x),pv,.15,iron));add(stick(g.clone().addScaledVector(u.clone().normalize(),-1.05),g.clone().addScaledVector(u.clone().normalize(),.75),.2,rub));add(stick(pv,lo,.15,iron));
  const c=b.clone().addScaledVector(dir,-.35).addScaledVector(up,-.3),p=rbox(1.5,.22,3.3,.3,rub,c.toArray());p.rotation.x=a;add(p);const fr=c.clone().addScaledVector(dir,1.6),bk=c.clone().addScaledVector(dir,-1.6);add(stick(fr,lo,.15,steel));
  const an=Math.atan2(b.y-FL-22*K,b.z-8*K);add(stick(bk,V(sg*.9,FL+27*K+12*K*Math.sin(an),-54*K+12*K*Math.cos(an)),.15,steel))}
 if(k==='kurek'){const c=J.gL.clone().add(J.gR).multiplyScalar(.5);add(rbox(2.7,.5,2.5,.45,pad,[0,FL+28.5*K,(P0.h[0]-2)*K]));add(cylX(.17,5.4,rub,[0,c.y,c.z]));add(stick(c,GP(0,64,66),.05,steel));
  for(const s of ['L','R']){const b=J['b'+s],a=-40*R,dir=V(0,-Math.sin(a),Math.cos(a)),up=V(0,Math.cos(a),Math.sin(a)),q=rbox(1.35,.16,3.3,.25,rub,b.clone().addScaledVector(dir,-.35).addScaledVector(up,-.2).toArray());q.rotation.x=a;add(q);add(stick(b.clone().addScaledVector(up,-.25),GP(0,54,24),.14,steel))}}
 if(k==='bant'){const z0=cz-1,L=17.6;const o=q=>{add(q);return q};o(rbox(6.6,DECK*K-.05,L,.3,iron,[0,FL-DECK*K,z0]));o(rbox(4.6,.05,L-.5,.1,rub,[0,FL-.045,z0]));for(const s of [1,-1]){o(rbox(.7,.1,L-.6,.1,green,[s*2.75,FL-.05,z0]));o(stick(V(s*3,FL-DECK*K,z0+L/2-1.6),V(s*3,FL+112*K,z0+L/2-.6),.2,iron));o(stick(V(s*3,FL+92*K,z0+L/2-.8),V(s*3,FL+88*K,z0+L/2-4.8),.17,rub))}
  const c=o(rbox(6.4,1.5,.4,.14,rub,[0,FL+108*K,z0+L/2-.7]));c.rotation.x=-.35;const sp=m.sp*K;for(let i=Math.ceil((z0-L/2+.6)/sp);i*sp<z0+L/2-.6;i++){const q=new T.Mesh(new T.BoxGeometry(4.4,.02,.12),new T.MeshBasicMaterial({color:'#4a5357'}));q.position.set(0,FL+.012,i*sp);dyn.add(q);add(q)}}};
let P0=null;
const mixv=(a,b,k)=>a==null||b==null?b:typeof a==='number'?a+(b-a)*k:a.map((v,i)=>v+(b[i]-v)*k);
window.names=Object.keys(MOVES);window.len=n=>moveLen(MOVES[n]);
let cur=null;
// Kare kare ön hesap: dirsek/diz/el bir karede ters dönüyorsa dönüşü komşu karelere yay
const param=(n,time)=>{const m=MOVES[n],S=SPEC[n]??{},P=poseAt(m,time);let t=time%moveLen(m),N=m.frames.length,i=0,k=1,kx=1;for(;i<N;i++){const f=m.frames[i];if(t<f.d){k=ezV(f.ez,t/f.d);kx=ezH(f.ez,t/f.d);break}t-=f.d;k=kx=1;if(t<(f.w??0))break;t-=f.w??0}if(i>=N)i=0;
 const at=(a,z=k)=>mixv(a[(i-1+N)%N],a[i],z),HZ=q=>/^(px|fx|wx|wz|ry|cx|cz)$/.test(q)?kx:k;for(const q of ['tw','hx','ab','fin','px','fx','lat'])if(S.f?.[q])P[q]=at(S.f[q],HZ(q));
 for(const q of ['px','fx','yaw','lean','toe','kn','lat','ry','hx','tw','ab','hy','wx','wz','cx','cz','kw','rz','ax','ay','pL','pR','rl']){const a=m.frames.map(f=>f[q]??m.base[q]);if(a[i]!=null)P[q]=at(a,HZ(q))}
 if(N<26&&k>0&&k<1){const j=(i-1+N)%N,fxa=S.f?.fx??m.frames.map(f=>f.fx??m.base.fx);for(const [q,s] of [['n',0],['f',1]]){if(S.slide&&q==='f')continue;const g=f=>f[q]??m.base[q],a=g(m.frames[j]),b=g(m.frames[i]);if(!a||!b||a[1]>2||b[1]>2)continue;const dx=fxa[i]&&fxa[j]?((fxa[i][s]+at(m.frames.map(f=>f.px??m.base.px??0))*0)-fxa[j][s])/K:0,D=Math.hypot(b[0]-a[0],dx);if(D<3.5)continue;const u=Math.sin(Math.PI*k),l=Math.min(12,1.5+.3*D)*Math.pow(u,.6);P[q]=[P[q][0],P[q][1]+l,P[q][2]+Math.min(16,D*.5)*u]}}
 return {P,at,S,m}};
let AUX=1;let BK=null;const sm5=x=>x*x*(3-2*x);
const bake=n=>{const L=moveLen(MOVES[n]),N=Math.round(L*30),R=[],JF=MOVES[n].jf?2.6:1;FIX=null;const A=[];for(let k=0;k<N;k++){const {P,S}=param(n,k/N*L);A.push(P)}
 const X=Array.from({length:N},()=>({}));for(const [a,b] of [['an','pn'],['af','pf']]){const mk=Array(N).fill(0);for(let k=0;k<N-1;k++)if(A[k][a]&&A[k+1][a]&&!A[k][b]&&!A[k+1][b]&&Math.abs(A[k+1][a][0]-A[k][a][0])>17*JF)for(let d=-8;d<=9;d++)if(k+d>=0&&k+d<N)mk[k+d]=Math.max(mk[k+d],Math.min(1,1-(Math.abs(d-.5)-4.5)/5));
  for(let k=0;k<N;k++){if(!mk[k])continue;const sg=3*mk[k]+.01,w=Math.ceil(sg*2.5);let s=[0,0],z=0;for(let d=-w;d<=w;d++){const v=A[Math.max(0,Math.min(N-1,k+d))];if(!v[a]||v[b])continue;const g=Math.exp(-.5*(d/sg)**2);s=s.map((x,i)=>x+v[a][i]*g);z+=g}if(z)X[k][a]=s.map(x=>x/z)}}
 for(let k=0;k<N;k++){Object.assign(A[k],X[k]);REC={};pose(A[k],SPEC[n]?.o);R.push(REC)}REC=null;
 const deg=(a,b)=>a.angleTo(b)*180/Math.PI,at=k=>((k%N)+N)%N;
 const cam=P=>[P.h[0]+((P.wz??0)-(P.cz??0)),((P.wx??0)-(P.cx??0))/K+(P.px??0)/K],e0=cam(A[N-1]),e1=cam(A[0]),W=q=>{const f=A[at(q)];return [f.n,f.f]};
 const fd=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),dz=(A[N-1].wz??0)-(A[N-1].cz??0)-((A[0].wz??0)-(A[0].cz??0));
 const seam=Math.max(Math.hypot(e0[0]-e1[0],e0[1]-e1[1]),fd([A[N-1].n[0]+dz,A[N-1].n[1]],A[0].n),fd([A[N-1].f[0]+dz,A[N-1].f[1]],A[0].f),Math.abs((A[N-1].ry??0)-(A[0].ry??0)))>24;
 const SG=3.2,WN=9,idx=k=>seam?(k<0||k>=N?-1:k):at(k);let c=0;
 for(const key of ['kL','kR','aL','aR']){const arm=key[0]==='a',mk=Array(N).fill(0);
  for(let k=0;k<N;k++){const j=idx(k+1);if(j<0)continue;const a=R[k][key],b=R[j][key];const bad=arm?(deg(a.ud,b.ud)>24*JF||deg(a.fd,b.fd)>30*JF||deg(a.hq,b.hq)>24*JF||a.T!==b.T||(a.l>.12&&b.l>.12&&deg(a.p,b.p)>22)):(Math.min(a.l,b.l)>3&&deg(a.v,b.v)>22);
   if(bad){c++;for(let d=-WN;d<=WN+1;d++){const q=idx(k+d);if(q<0)continue;const e=Math.abs(d-.5);mk[q]=Math.max(mk[q],e<=4.5?1:Math.max(0,1-(e-4.5)/5))}}}
  for(let k=0;k<N;k++){if(!mk[k])continue;const sg=SG*mk[k]+.01,w=Math.ceil(sg*2.5);const f=arm?['ud','fd','b1','b2','p']:['v'],o={};for(const q of f)o[q]=V(0,0,0);let hq=null,allT=true;const h0=R[k][key].hq;
   for(let d=-w;d<=w;d++){let q=idx(k+d);if(q<0)q=k+d<0?0:N-1;const g=Math.exp(-.5*(d/sg)**2),r=R[q][key];for(const z of f)o[z].addScaledVector(r[z],g);if(arm){if(!r.T)allT=false;const s=h0.dot(r.hq)<0?-g:g;hq??=new T.Quaternion(0,0,0,0);hq.x+=r.hq.x*s;hq.y+=r.hq.y*s;hq.z+=r.hq.z*s;hq.w+=r.hq.w*s}}
   for(const z of f)o[z].normalize();X[k][key]=arm?{...o,hq:hq.normalize(),T:allT}:o.v}}
 for(const [key,sg] of [['aL',1],['aR',-1]]){const G=[];for(let k=0;k<N;k++){const j=idx(k+1);if(j<0)continue;const a=R[k][key],b=R[j][key],fp=a.T&&b.T&&a.l>.12&&b.l>.12&&deg(a.p,b.p)>40,fh=deg(a.hq,b.hq)>42*JF;if(!fp&&!fh)continue;const g=G.at(-1);if(g&&k-g.b<=9){g.b=k;g.fp||=fp;g.fh||=fh}else G.push({a:k,b:k,fp,fh})}
 for(const {a:ka,b:kb,fp,fh} of G){const H=7,ids=[];for(let q=ka-H;q<=kb+1+H;q++){const z=idx(q);if(z>=0&&ids.length<N)ids.push(z)}const s=R[ids[0]][key],e=R[ids.at(-1)][key];
  const wd=q=>{const r=R[q][key];return r.ud.clone().multiplyScalar(LU).addScaledVector(r.fd,LF).normalize()},n1=ids.length-1;let tp=[],th=0;
  if(fp){let v=s.p.clone(),w0=wd(ids[0]);for(const q of ids){const w=wd(q);v.applyQuaternion(Q().setFromUnitVectors(w0,w)).addScaledVector(w,-v.dot(w)).normalize();tp.push([v.clone(),w]);w0=w}const [pe,we]=tp[n1],pr=e.p.clone().addScaledVector(we,-e.p.dot(we)).normalize();th=Math.atan2(we.dot(pe.clone().cross(pr)),pe.dot(pr));const m=tp[n1>>1],mid=t=>m[0].clone().applyQuaternion(Q().setFromAxisAngle(m[1],t)),out=V(sg,-.6,-.2),t2=th>0?th-2*Math.PI:th+2*Math.PI;if(Math.abs(th)>1.9&&mid(t2/2).dot(out)>mid(th/2).dot(out))th=t2}
  ids.forEach((q,z)=>{const u=sm5(z/n1),r=R[q][key],o=X[q][key]??={ud:r.ud.clone(),fd:r.fd.clone(),b1:r.b1.clone(),b2:r.b2.clone(),p:r.p.clone(),hq:r.hq.clone(),T:r.T};if(fh)o.hq=s.hq.clone().slerp(e.hq,u);if(fp){o.p=tp[z][0].clone().applyQuaternion(Q().setFromAxisAngle(tp[z][1],th*u));o.b1=o.p.clone().multiplyScalar(-1);o.b2=o.b1.clone();o.T=true}})}}
 return {X,N,L,seam,c}};
window.info=n=>{const b=bake(n);return {seam:b.seam,c:b.c}};
window.show=(n,time,frac=0)=>{const m=MOVES[n],S=SPEC[n]??{};if(cur!==n){cur=n;setup(m,S);BK=bake(n)}
 const {P,at}=param(n,time);FIX=BK.X[Math.round(time/BK.L*BK.N)%BK.N];if(FIX.an)P.an=FIX.an;if(FIX.af)P.af=FIX.af;
 pose(P,S.o);FIX=null;{const f=m.frames[Math.round(time/BK.L*BK.N)%BK.N];BW=m.frames.length>25&&f?.bw?V(f.bw[0]+(P.wx??0),FL+K*f.bw[2],(f.bw[1]+(P.wz??0))*K):null}const ef=S.e?at(S.e):.7;const w=Array(9).fill(0);const W=S.m??{};['quad','glut','ham','calf','chest','back','bic','delt','tri'].forEach((q,j)=>w[j]=(W[q]??0)*(S.sw?1:ef));heat(w);upd(S);if(S.slide){st.slide??=M(new T.CylinderGeometry(1,1.05,.1,48),green);st.slide.position.set(J.aR.x,FL+.05,K*P.f[0])}if(S.roll&&P.rl){st.roll??=S.roll==='top'?M(new T.SphereGeometry(.36,30,24),gold):(()=>{const g=new T.Group();cylX(.74,6.4,rub,null,g,48);for(const s of [1,-1]){cylX(.75,.12,green,[s*3.1,0,0],g,48);cylX(.42,.02,gold,[s*3.21,0,0],g)}dyn.add(g);return g})();st.roll.position.set(S.roll==='top'?1.5:0,FL+P.rl[1]*K,P.rl[0]*K);st.roll.rotation.x=P.rl[0]/7.5}if(S.pad)st.pad=(()=>{const c=J.aL.clone().add(J.aR).multiplyScalar(.5),k=J.kL.clone().add(J.kR).multiplyScalar(.5),d=c.clone().sub(k).normalize(),f=V(0,-d.z,d.y).multiplyScalar(-1);if(st.pad)for(const o of st.pad){dyn.remove(o);o.geometry.dispose()}const q=c.addScaledVector(d,-.55).addScaledVector(f,.85),h=cylX(.36,4.4,pad,q.toArray()),e=k.clone().add(V(3,0,0)),w=q.clone();w.x=e.x;return [h,stick(e,w,.14,iron),stick(w,q,.12,steel)]})();if(S.rope)rope(time/moveLen(m)*S.rope*2*Math.PI);
 const [l,r,top]=m.box??[-80,80,185],az=((S.az??50)+(S.still||moveLen(m)<2.6?0:5*Math.sin(frac*2*Math.PI)))*R,el=(S.el??7)*R,cx=P.cx??0,cz=(l+r)/2*K+(P.cz??0)*K,hh=top*K+1.6,ww=(r-l)*K*Math.abs(Math.sin(az))+(S.wx??6)*Math.abs(Math.cos(az))+.6,d=Math.max(hh,ww)/2/Math.tan(12*R)*1.07+2.5,ty=FL+top*K/2-.45-(S.gym==='bant'?DECK*K*.6:0);
 cam.position.set(cx+Math.sin(az)*Math.cos(el)*d,ty+Math.sin(el)*d,cz+Math.cos(az)*Math.cos(el)*d);cam.lookAt(cx,ty,cz);
 window.dy0??=disc.position.y;disc.position.y=dy0-(S.gym==='bant'?DECK*K:0);disc.position.z=cz;disc.position.x=cx;disc.scale.setScalar(Math.max(.95,(r-l)*K/16));key.position.set(cx+9,14,cz+11);key.target.position.set(cx,0,cz);key.target.updateMatrixWorld();disc.geometry.computeBoundingSphere();extra(m,S,P,cx,cz,disc.geometry.boundingSphere.radius*disc.scale.x);r3()};
const r3=()=>r.render(sc,cam);
window.R_=r;window.seam=()=>BK.seam;window.ready=true;
window.SPEC_=SPEC;window.MOVES_=n=>MOVES[n].frames;
