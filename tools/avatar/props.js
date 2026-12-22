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
let st=null;
const setup=(m,S)=>{sc.remove(dyn);dyn=new T.Group();sc.add(dyn);st={o:[]};
 for(const x of m.props??[]){
  if(x.k==='kutu'){const h=x.h*K,w=x.w*K,b=rbox(x.gw??6.6,h,w,.12,wood,[0,FL,(x.x+x.w/2)*K]);rbox((x.gw??6.6)+.1,.14,w+.1,.12,green,[0,FL+h-.1,(x.x+x.w/2)*K])}
  if(x.k==='sehpa'){const z=(x.x+x.w/2)*K,l=x.w*K,y=FL+x.h*K;rbox(3,.75,l,.3,pad,[0,y-.75,z]);for(const s of [1,-1]){M(new T.BoxGeometry(.35,y-FL-.7,.35),iron,[0,(y+FL-.7)/2,z+s*(l/2-1.3)]);M(new T.BoxGeometry(3.4,.3,.4),iron,[0,FL+.15,z+s*(l/2-1.3)])}M(new T.BoxGeometry(.3,.3,l-2.6),iron,[0,FL+.5,z])}
  if(x.k==='engel'){const y=FL+x.h*K,z=x.x*K;rbox(6.4,.3,.3,.1,gold,[0,y-.3,z]);for(const s of [1,-1]){M(new T.BoxGeometry(.22,y-FL,.22),iron,[s*3,(y+FL)/2,z]);M(new T.BoxGeometry(.3,.18,3),iron,[s*3,FL+.09,z])}}
  if(x.k==='engelz'){const y=FL+x.h*K;rbox(.3,.3,5.6,.1,gold,[x.x,y-.3,.3]);for(const s of [1,-1]){M(new T.BoxGeometry(.22,y-FL,.22),iron,[x.x,(y+FL)/2,.3+s*2.6]);M(new T.BoxGeometry(2.2,.18,.3),iron,[x.x,FL+.09,.3+s*2.6])}}
  if(x.k==='duvarx'){const w=M(new T.BoxGeometry(.7,17,9),new T.MeshStandardMaterial({color:'#cfdad4',roughness:.95}),[x.x+.35,FL+8.5,1]);w.castShadow=false}
  if(x.k==='kule'){const z=x.z*K,H=218*K,sx=Math.abs(x.x)>8;M(new T.BoxGeometry(.8,H,.8),iron,[x.x+(sx?Math.sign(x.x)*.9:0),FL+H/2,z+(sx?0:Math.sign(z)*.9)]);rbox(sx?3:4.6,.3,sx?4.6:3,.2,iron,[x.x+(sx?Math.sign(x.x)*.9:0),FL,z+(sx?0:Math.sign(z)*.9)]);M(new T.BoxGeometry(1.15,1,1.15),green,[x.x+(sx?Math.sign(x.x)*.9:0),FL+x.y*K,z+(sx?0:Math.sign(z)*.9)]);M(new T.SphereGeometry(.3,20,16),gold,[x.x,FL+x.y*K,z]);(st.T??=[]).push(V(x.x,FL+x.y*K,z))}
  if(x.k==='duvar'){const w=M(new T.BoxGeometry(9,17,.7),new T.MeshStandardMaterial({color:'#cfdad4',roughness:.95}),[0,FL+8.5,x.x*K+.35]);w.castShadow=false}
  if(x.k==='barfiks'){const y=FL+x.y*K,z=x.x*K;cylX(.16,10.4,steel,[0,y,z]);for(const s of [1,-1]){M(new T.BoxGeometry(.5,y-FL+.6,.5),iron,[s*5.2,(y+FL+.6)/2,z]);rbox(.9,.2,5,.2,iron,[s*5.2,FL,z])}}
 }
 for(const n of S.prop??[]){const g=MK[n[0]]();dyn.add(g);st.o.push([g,n])}
};
const upd=(S)=>{for(const [g,[k,mode,w]] of st.o){const s=mode==='R'?'R':'L';
  if(mode==='mid'){g.position.copy(J.gL).add(J.gR).multiplyScalar(.5);if(k==='trap')g.position.y=Math.max(g.position.y,FL+2.26);g.quaternion.identity();if(w)g.quaternion.copy(rx(J.t*w))}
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
 if(S.lines){const ax=S.lines==='x',sp=ax?m.sp:m.sp*K,c=ax?cx:czz;for(let i=Math.ceil((c-R0)/sp);i*sp<c+R0;i++){const q=i*sp-c,l=2*Math.sqrt(Math.max(0,R0*R0-q*q));if(l<.4)continue;const o=new T.Mesh(new T.BoxGeometry(ax?.16:l,.02,ax?l:.16),lineM);o.receiveShadow=true;o.position.set(ax?i*sp:cx,FL+.012,ax?czz:i*sp);dyn.add(o);add(o)}}};
const mixv=(a,b,k)=>a==null||b==null?b:typeof a==='number'?a+(b-a)*k:a.map((v,i)=>v+(b[i]-v)*k);
window.names=Object.keys(MOVES);window.len=n=>moveLen(MOVES[n]);
let cur=null;
window.show=(n,time,frac=0)=>{const m=MOVES[n],S=SPEC[n]??{};if(cur!==n){cur=n;setup(m,S)}
 const P=poseAt(m,time);let t=time%moveLen(m),N=m.frames.length,i=0,k=1;for(;i<N;i++){const f=m.frames[i];if(t<f.d){k=(1-Math.cos(t/f.d*Math.PI))/2;break}t-=f.d;k=1;if(t<(f.w??0))break;t-=f.w??0}if(i>=N)i=0;
 const at=a=>mixv(a[(i-1+N)%N],a[i],k);for(const q of ['tw','hx','ab','fin','px','fx','lat'])if(S.f?.[q])P[q]=at(S.f[q]);
 for(const q of ['px','fx','yaw','lean','toe','kn','lat','ry','hx','tw','ab','hy','wx','wz','cx','cz','kw']){const a=m.frames.map(f=>f[q]??m.base[q]);if(a[i]!=null)P[q]=at(a)}
 pose(P,S.o);const ef=S.e?at(S.e):.7;const w=Array(9).fill(0);const W=S.m??{};['quad','glut','ham','calf','chest','back','bic','delt','tri'].forEach((q,j)=>w[j]=(W[q]??0)*(S.sw?1:ef));heat(w);upd(S);if(S.slide){st.slide??=M(new T.CylinderGeometry(1,1.05,.1,48),green);st.slide.position.set(J.aR.x,FL+.05,K*P.f[0])}if(S.rope)rope(time/moveLen(m)*S.rope*2*Math.PI);
 const [l,r,top]=m.box??[-80,80,185],az=((S.az??50)+(S.still||moveLen(m)<2.6&&names.indexOf(n)>120?0:5*Math.sin(frac*2*Math.PI)))*R,el=(S.el??7)*R,cx=P.cx??0,cz=(l+r)/2*K+(P.cz??0)*K,hh=top*K+1.6,ww=(r-l)*K*Math.sin(az)+(S.wx??6)*Math.cos(az)+.6,d=Math.max(hh,ww)/2/Math.tan(12*R)*1.07+2.5,ty=FL+top*K/2-.45;
 cam.position.set(cx+Math.sin(az)*Math.cos(el)*d,ty+Math.sin(el)*d,cz+Math.cos(az)*Math.cos(el)*d);cam.lookAt(cx,ty,cz);
 disc.position.z=cz;disc.position.x=cx;disc.scale.setScalar(Math.max(.95,(r-l)*K/16));key.position.set(cx+9,14,cz+11);key.target.position.set(cx,0,cz);key.target.updateMatrixWorld();disc.geometry.computeBoundingSphere();extra(m,S,P,cx,cz,disc.geometry.boundingSphere.radius*disc.scale.x);r3()};
const r3=()=>r.render(sc,cam);
window.ready=true;
window.MOVES_=n=>MOVES[n].frames;
