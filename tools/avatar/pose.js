// el çerçevesi: parmak yönü, avuç yönü, kavrama noktası
const HAND={};for(const [s,sg] of [['L',1],['R',-1]]){const w=rest['wrist.'+s].h,f=rest['finger3-1.'+s].h.clone().sub(w),a=rest['finger2-1.'+s].h.clone().sub(rest['finger5-1.'+s].h),n=f.clone().cross(a).multiplyScalar(sg).normalize();HAND[s]={f:f.clone().normalize(),n,a:a.normalize(),fl:f.length(),g:f.clone().multiplyScalar(.86).addScaledVector(n,.36)}}
const dirv=a=>V(0,-Math.cos(a*R),Math.sin(a*R));
window.J={};let REC=null,FIX=null;window.FXLOG=[];
window.pose=(P,o={})=>{
 const st=o.stance??1.12,to=o.toe??14; for(const b of list)b.quaternion.identity(); root.rotation.set(0,0,0);root.position.set(0,0,0); const rz=a=>Q().setFromAxisAngle(V(0,0,1),a*R),YW=P.yaw??0,LN=P.lean??0,TQ=(t,k)=>rz(-LN*k).multiply(rx(t)).multiply(ry(YW*k)),AQ=rz(-LN).multiply(ry(YW)),TO=s=>P.toe?P.toe[s==='L'?0:1]:to,KN=s=>P.kn?P.kn[s==='L'?0:1]:(o.knee??4);
 const pel=B[data.bones[0].n],rp=rest[data.bones[0].n].h,pt=P.t+(o.pel??0),qp=ry(P.hy??0).multiply(rx(pt)),hc=V(P.px??0,FL+K*P.h[1],K*P.h[0]);
 const place=()=>{pel.position.copy(hc).add(rp.clone().sub(hipC).applyQuaternion(qp));pel.quaternion.copy(qp);root.updateMatrixWorld(true)};
 const feet={};for(const [s,sg,f] of [['L',1,P.n],['R',-1,P.f]]){const bz=rest['foot.'+s].h.z+13*K,ball=V(P.fx?P.fx[s==='L'?0:1]:sg*rest['foot.L'].h.x*st,FL+K*f[1],K*f[0]),off=rest['foot.'+s].h.clone().sub(V(sg*rest['foot.L'].h.x,FL,bz)),q=ry(sg*TO(s)).multiply(rx(f[2]));feet[s]={q,bl:ball.clone(),an:ball.add(off.applyQuaternion(q))}}
 place(); if(!o.nofit)for(let i=0;i<12;i++){let ex=0;for(const s of 'LR'){const d=wp('upperleg01.'+s).distanceTo(feet[s].an)-(LT+LS)*.9985;ex=Math.max(ex,d)}if(ex<=0)break;hc.y-=ex*1.02;place()}
 const hd=P.hd??P.t,ar=o.arch??0; setW('spine03',TQ(P.t+ar,.55));setW('spine01',TQ(P.t+ar*1.6,1));
 const g=k=>TQ(P.t+(hd-P.t)*k,1-.35*k);setW('neck01',g(.35));setW('neck02',g(.6));setW('neck03',g(.8));setW('head',g(1));
 J={hip:hc.clone(),t:P.t};
 for(const [s,sg] of [['L',1],['R',-1]]){const f=feet[s],h=wp('upperleg01.'+s),d=f.an.clone().sub(h),ya=sg*(TO(s)+KN(s))*R,pz=-d.y,py=d.z,pole=V(Math.sin(ya)*pz,py,Math.cos(ya)*pz),kw=P.kw?P.kw[s==='L'?0:1]:0;if(kw)pole.normalize().lerp(V(sg*1,.12,.32).normalize(),kw);if(FIX?.['k'+s])pole.copy(FIX['k'+s]);const kn=ik(h,f.an,LT,LS,pole),a=rest['upperleg01.'+s].h,b=rest['lowerleg01.'+s].h,c=rest['foot.'+s].h,F=V(0,0,1),X=V(1,0,0).applyQuaternion(ry(sg*(TO(s)+KN(s)-4+60*kw))),td=kn.clone().sub(h),sd=f.an.clone().sub(kn);
  align('upperleg01.'+s,b.clone().sub(a),F,td,td.clone().cross(X));align('lowerleg01.'+s,c.clone().sub(b),F,sd,sd.clone().cross(X));setW('foot.'+s,f.q);if(REC){const m=f.an.clone().sub(h).normalize(),o=kn.clone().sub(h);o.addScaledVector(m,-o.dot(m));REC['k'+s]={v:o.clone().normalize(),l:o.length()/K}}J['b'+s]=f.bl.clone();J['k'+s]=kn;J['h'+s]=h;J['a'+s]=f.an}
 const shC=()=>wp('upperarm01.L').add(wp('upperarm01.R')).multiplyScalar(.5), sc0=shC(); J.sh=sc0;
 for(const [s,sg,ang,pt2,i] of [['L',1,P.an,P.pn,0],['R',-1,P.af,P.pf,1]]){
  const pick=v=>Array.isArray(v)?v[i]:v, H=HAND[s],A=rest['upperarm01.'+s].h,E=rest['lowerarm01.'+s].h,W=rest['wrist.'+s].h,r1=E.clone().sub(A),r2=W.clone().sub(E),rpv=r2.clone().normalize().sub(r1.clone().normalize()),tw=pick(P.tw??o.tw??-25);const fl=o.flat&&(!o.flatH||o.flatH[i])?o.flat:null;
  let tgt=null; if(o.rack)tgt=V(sg*o.rack[0],0,0).add(sc0).add(V(0,o.rack[1],o.rack[2]).applyQuaternion(rx(P.t))); else if(pt2)tgt=V(P.hx?P.hx[i]:sg*(o.hx??2.2),FL+K*pt2[1],K*pt2[0]);
  const up=tgt?Math.max(0,Math.min(1,(tgt.y-sc0.y)/5)):Math.max(0,ang[0]-60)/120; const cz=o.noclav?0:up*22; setW('clavicle.'+s,TQ(P.t,1).multiply(Q().setFromAxisAngle(V(0,0,1),sg*cz*R)));
  const S=wp('upperarm01.'+s); let ud,fd,b1,b2,hq;
  const hand=(fv,pv)=>basis(fv,pv).multiply(basis(H.f,H.n).invert());
  if(tgt){const pole=V(...(P['p'+s]??o.pole??[.4,-.3,-1]));pole.x*=sg; if(o.poleT)pole.applyQuaternion(rx(P.t)); let wr=tgt.clone(),el;
   for(let n=0;n<6;n++){el=ik(S,wr,LU,LF,pole);fd=wr.clone().sub(el).normalize();
    const fv=fl?V(...fl[0]):(o.fv?fd.clone().lerp(V(sg*o.fv[0],o.fv[1],o.fv[2]).normalize(),o.fv[3]??.6):fd), pl=V(...(fl?fl[1]:o.palm??[-1,0,0])); if(!fl)pl.x*=sg; hq=hand(fv,pl); wr=tgt.clone().sub(H.g.clone().applyQuaternion(hq))}
   el=ik(S,wr,LU,LF,pole);ud=el.clone().sub(S);fd=wr.clone().sub(el);b1=b2=pole.clone().multiplyScalar(-1)}
  else{const [u,b]=ang,ab=pick(P.ab??o.abd??10),v=u+b,fi=pick(P.fin??o.fin??-.02);ud=dirv(u).add(V(sg*Math.tan(ab*R),0,0)).normalize();fd=dirv(v).add(V(sg*fi,0,0)).normalize();b1=dirv(u+90);b2=dirv(v+90);
   const pl=V(-sg*Math.cos(tw*R),0,0).addScaledVector(b2,Math.sin(tw*R));hq=hand(fd,pl);if(P.lat!=null){const l=P.lat*R;ud=V(sg*Math.sin(l),-Math.cos(l),.12).normalize();fd=V(sg*Math.sin(l*.97),-Math.cos(l*.97),.2).normalize();b1=b2=V(0,0,1);hq=hand(fd,V(-sg*Math.cos(l),-Math.sin(l),Math.sin(l)*1.5))}}
  if(!tgt&&(YW||LN)){for(const v of new Set([ud,fd,b1,b2]))v.applyQuaternion(AQ);hq=AQ.clone().multiply(hq)}
  if(REC){const c=wp('upperarm01.'+s),w=c.clone().addScaledVector(ud.clone().normalize(),LU).addScaledVector(fd.clone().normalize(),LF).sub(c).normalize(),o=ud.clone().normalize();o.addScaledVector(w,-o.dot(w));REC['a'+s]={T:!!tgt,ud:ud.clone().normalize(),fd:fd.clone().normalize(),b1:b1.clone().normalize(),b2:b2.clone().normalize(),hq:hq.clone(),p:o.clone().normalize(),l:o.length()}}
  const fx=FIX?.['a'+s];if(fx){hq=fx.hq.clone();if(tgt&&fx.T){const wr=tgt.clone().sub(H.g.clone().applyQuaternion(hq)),el=ik(S,wr,LU,LF,fx.p);ud=el.clone().sub(S);fd=wr.clone().sub(el);b1=b2=fx.b1.clone()}else{ud=fx.ud.clone();fd=fx.fd.clone();b1=fx.b1.clone();b2=fx.b2.clone()}}
  align('upperarm01.'+s,r1,rpv,ud,b1);align('lowerarm01.'+s,r2,rpv,fd,b2);
  if(B['lowerarm02.'+s]){const q0=B['lowerarm01.'+s].getWorldQuaternion(Q()),fw=fd.clone().normalize(),rel=hq.clone().multiply(q0.clone().invert()),tq=new T.Quaternion(fw.x*rel.dot(new T.Quaternion(fw.x,fw.y,fw.z,0)),fw.y*rel.dot(new T.Quaternion(fw.x,fw.y,fw.z,0)),fw.z*rel.dot(new T.Quaternion(fw.x,fw.y,fw.z,0)),rel.w);tq.normalize();if(tq.w<0)tq.set(-tq.x,-tq.y,-tq.z,-tq.w);setW('lowerarm02.'+s,Q().slerp(tq,.55).multiply(q0))}
  setW('wrist.'+s,hq);
  const gr=pick(o.grip??0),ax=H.a.clone().multiplyScalar(-sg);for(let m=2;m<=5;m++)[3,7,5].forEach((r0,j)=>{const n=`finger${m}-${j+1}.${s}`;B[n]?.quaternion.setFromAxisAngle(ax,((fl?2:r0)*(1-gr)+[72,88,55][j]*gr)*R)});
  const ta=H.f.clone().multiplyScalar(-sg);if(gr){B['finger1-1.'+s].quaternion.setFromAxisAngle(ta,-38*gr*R);B['finger1-2.'+s].quaternion.setFromAxisAngle(ta,-20*gr*R);B['finger1-3.'+s].quaternion.setFromAxisAngle(ta,-25*gr*R)}
  B['wrist.'+s].updateMatrixWorld(true);
  J['w'+s]=wp('wrist.'+s);J['e'+s]=wp('lowerarm01.'+s);J['g'+s]=J['w'+s].clone().add(H.g.clone().applyQuaternion(hq));J['f'+s]=fd.clone().normalize();J['x'+s]=H.a.clone().applyQuaternion(hq);J['n'+s]=H.n.clone().applyQuaternion(hq)}
 root.rotation.set(0,(P.ry??0)*R,(P.rz??0)*R);root.position.set(P.wx??0,0,(P.wz??0)*K);if(P.rz!=null){const a=FL+K*(P.ax??0),r=P.rz*R;root.position.x+=a*Math.sin(r);root.position.y=FL+K*(P.ay??P.ax??0)-a*Math.cos(r)}root.updateMatrixWorld(true);if(P.wx||P.wz||P.ry||P.rz!=null)for(const k in J)if(J[k].isVector3){if(/^[fxn][LR]$/.test(k))J[k].applyQuaternion(root.quaternion);else J[k].applyMatrix4(root.matrixWorld)}};
window.heat=w=>{for(const n of ['skin','shirt','shorts']){const x=data.mesh[n].x,c=meshes[n].geometry.attributes.color,b=baseCol[n],k=x.length/c.count,G=HOT.g*(n==='skin'?.55:1);for(let i=0;i<c.count;i++){let h=0;for(let m=0;m<9;m++)h+=x[i*k+m]*w[m];h=Math.min(1,Math.max(0,h-.12)*1.2)*(n==='skin'?.62:.82);let r=b.r+(HOT.r-b.r)*h,g=b.g+(G-b.g)*h,l=b.b+(HOT.b-b.b)*h;if(n==='skin'){const d=x[i*k+9];r+=(.045-r)*d;g+=(.035-g)*d;l+=(.035-l)*d}c.setXYZ(i,r,g,l)}c.needsUpdate=true}};
