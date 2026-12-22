i0=$1;i1=$2;node sheet.mjs $3 600 $i0 $i1 v
for ((i=i0;i<i1&&i<400;i++));do ffmpeg -y -loglevel error -threads 2 -framerate 30 -i v/$i/%03d.png -c:v libx264 -preset slow -pix_fmt yuv420p -crf 25 -movflags +faststart -an out/$i.mp4; ffmpeg -y -loglevel error -i v/$i/000.png -q:v 5 out/$i.jpg;done
