# kısa döngüleri yeniden çiz, 3 sn'yi geçene dek tekrarla
bash mk.sh
IDS=$(node -e "const s=require('fs').readFileSync('moves.js','utf8').replace(/export /g,'');const M=new Function(s+';return MOVES')();console.log(Object.keys(M).map((n,i)=>[i,M[n].frames.reduce((s,f)=>s+f.d+(f.w??0),0)]).filter(([i,l])=>i>120&&l<2.6).map(x=>x[0]).join(' '))")
echo $IDS
echo $IDS | tr ' ' '\n' | xargs -P 4 -I{} bash -c 'node sheet.mjs $((8700+{})) 600 {} $(({}+1)) v; N=$(ls v/{}/*.png | wc -l); R=$(( (90+N-1)/N - 1 )); ffmpeg -y -loglevel error -threads 2 -framerate 30 -stream_loop $R -i v/{}/%03d.png -c:v libx264 -preset slow -pix_fmt yuv420p -crf 25 -movflags +faststart -an out/{}.mp4; ffmpeg -y -loglevel error -i v/{}/000.png -q:v 5 out/{}.jpg'
