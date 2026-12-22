import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';const {chromium}=createRequire('/')('playwright');
const srv=http.createServer((q,s)=>{const p='.'+q.url.split('?')[0];if(!fs.existsSync(p)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':{'.js':'text/javascript','.html':'text/html','.json':'application/json'}[path.extname(p)]||'text/plain'});fs.createReadStream(p).pipe(s)}).listen(8095);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),pg=await b.newPage({viewport:{width:1600,height:800}});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>m.type()==='error'&&console.log(m.text()));
await pg.goto('http://localhost:8095/page.html?w=700');await pg.waitForFunction('window.ready',{timeout:40000});
const S={h:[0,89.8],t:0,n:[13,0,0],f:[13,0,0],an:[4,10],af:[4,10]},D={h:[-20,46],t:36,hd:12,n:[13,0,0],f:[13,0,0],an:[88,4],af:[88,4]};
const sh=async(n,P,v,h)=>{const t=Date.now();await pg.evaluate(([P,v,h])=>{pose(P);heat(...h);view(...v);draw()},[P,v,h]);await pg.locator('canvas').screenshot({path:n});console.log(n,Date.now()-t)};
await sh('a.png',S,[38,6,50,.3],[0,0]);await sh('b.png',D,[52,6,46,-2.6],[1,.6]);await sh('c.png',S,[20,3,12,7.6],[0,0]);await sh('d.png',D,[90,3,44,-1.6],[1,.6]);
await b.close();srv.close();
