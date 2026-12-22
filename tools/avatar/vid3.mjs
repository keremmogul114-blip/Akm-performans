import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';const {chromium}=createRequire('/')('playwright');
const srv=http.createServer((q,s)=>{const p='.'+q.url.split('?')[0];if(!fs.existsSync(p)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.json':'application/json'}[path.extname(p)]||'text/plain'});fs.createReadStream(p).pipe(s)}).listen(8095);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1600,height:800}});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>m.type()==='error'&&console.log(m.text()));
await pg.goto('http://localhost:8095/page.html?w=720');await pg.waitForFunction('window.ready',{timeout:40000});
const S={h:[0,89.8],t:0,n:[13,0,0],f:[13,0,0],an:[4,10],af:[4,10]},D={h:[-20,46],t:36,hd:12,n:[13,0,0],f:[13,0,0],an:[88,4],af:[88,4]};
const sh=async(n,P,v,h)=>{const t=Date.now();await pg.evaluate(([P,v,h])=>{pose(P);heat(...h);view(...v);draw()},[P,v,h]);await pg.locator('canvas').screenshot({path:n});console.log(n,Date.now()-t)};

const mx=(a,b,k)=>typeof a==='number'?a+(b-a)*k:a.map((v,i)=>v+(b[i]-v)*k), e=x=>(1-Math.cos(Math.PI*x))/2, SEQ=[[1.5,0,1],[.35,1,1],[1.15,1,0],[.5,0,0]], TOT=3.5, FPS=30;
fs.rmSync('vf',{recursive:true,force:true});fs.mkdirSync('vf');const N=Math.round(TOT*FPS);
for(let i=0;i<N;i++){let t=i/FPS,k=0;for(const[d,a,b]of SEQ){if(t<d){k=a+(b-a)*e(t/d);break}t-=d}
 const P={};for(const n in D)P[n]=mx(S[n]??(n==='hd'?0:D[n]),D[n],k); const az=50+7*Math.sin(i/N*2*Math.PI);
 const u=await pg.evaluate(([P,v,h])=>{pose(P);heat(...h);view(...v);draw();return document.querySelector('canvas').toDataURL('image/png')},[P,[az,7,50,.25],[k,k*.6]]);fs.writeFileSync(`vf/${String(i).padStart(3,'0')}.png`,Buffer.from(u.split(',')[1],'base64'))}
await b.close();srv.close();