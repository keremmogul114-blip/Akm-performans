# v/<i> karelerini bitir: başa sarma atlıyorsa yumuşak geçiş, kısaysa tekrar, sonra mp4+jpg
import sys,os,glob,subprocess
from PIL import Image
for i in sys.argv[1:]:
    d=f'v/{i}';F=sorted(glob.glob(d+'/[0-9]*.png'));N=len(F)
    if os.path.exists(d+'/seam'):
        a,b=[Image.open(F[k]).convert('RGB') for k in(-1,0)]
        for k in range(12):
            u=(k+1)/13;u=u*u*(3-2*u);Image.blend(a,b,u).save(f'{d}/{N+k:03d}.png')
        N+=12
    r=0 if N>=78 else -(-90//N)-1
    subprocess.run(f'ffmpeg -y -loglevel error -threads 1 -framerate 30 -stream_loop {r} -i {d}/%03d.png -c:v libx264 -preset slow -pix_fmt yuv420p -crf 25 -movflags +faststart -an out/{i}.mp4; ffmpeg -y -loglevel error -i {d}/000.png -q:v 5 out/{i}.jpg',shell=True,check=True)
