sed -e 's/^type .*//' /home/user/akm-performans/src/data/moves.ts > /dev/null
[ -f moves.js ] || node -e "
const ts=require('/home/user/akm-performans/node_modules/typescript');const fs=require('fs');
fs.writeFileSync('moves.js',ts.transpileModule(fs.readFileSync('/home/user/akm-performans/src/data/moves.ts','utf8'),{compilerOptions:{target:'ES2022',module:'ESNext'}}).outputText.split('// ---- Çizim')[0]+'\nconst RAD=Math.PI/180,mix=(a,b,k)=>a+(b-a)*k,mixA=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));\n'+(()=>{const o=ts.transpileModule(fs.readFileSync('/home/user/akm-performans/src/data/moves.ts','utf8'),{compilerOptions:{target:'ES2022',module:'ESNext'}}).outputText;const i=o.indexOf('export function poseAt');return o.slice(i,o.indexOf('export function skeleton'))})())"
python3 - <<'P'
b=open('page2.base.html').read();r=lambda f:open(f).read()
b=b.replace('/*POZ*/',r('pose.js')).replace('//EK','const {MOVES,poseAt,moveLen,ezV,ezH}=(()=>{'+r('moves.js').replace('export ','').replace('\nconst UPPER','\nconst UPPER')+';return {MOVES,poseAt,moveLen,ezV,ezH}})();'+r('spec.js')+r('props.js'))
open('page2.html','w').write(b)
P
