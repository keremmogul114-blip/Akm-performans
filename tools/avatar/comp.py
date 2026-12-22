# yumuşak doku karma videoları: duraklar arası 0.5 sn geçiş
import subprocess,json
# names.json: moves.js içindeki MOVES anahtarları, sırayla
names=json.load(open('names.json'));ix=names.index
B=['_baldir','_onuyluk','Soft Tissue: Posterior Hip','_sirt']
for out,last in (('pecs','_gogus'),('lats','Soft Tissue: Latissimus Dorsi')):
    L=[ix(n) for n in B+[last]];inp='';f='';T=0
    for k,i in enumerate(L):
        d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'out/{i}.mp4']));inp+=f' -i out/{i}.mp4'
        if k:
            f+=f"{'[0]' if k==1 else f'[x{k-1}]'}[{k}]xfade=duration=0.5:offset={T-.5:.3f}[x{k}];";T+=d-.5
        else:T=d
    subprocess.run(f'ffmpeg -y -loglevel error{inp} -filter_complex "{f[:-1]}" -map "[x4]" -r 30 -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -movflags +faststart -an out/{out}.mp4 && ffmpeg -y -loglevel error -i out/{out}.mp4 -frames:v 1 -q:v 5 out/{out}.jpg',shell=True,check=True);print(out,round(T,1))
