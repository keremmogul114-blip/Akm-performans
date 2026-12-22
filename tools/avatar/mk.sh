python3 - <<'P'
b=open('page2.base.html').read();r=lambda f:open(f).read()
b=b.replace('/*POZ*/',r('pose.js')).replace('//EK','const {MOVES,poseAt,moveLen}=(()=>{'+r('moves.js').replace('export ','').replace('\nconst UPPER','\nconst UPPER')+';return {MOVES,poseAt,moveLen}})();'+r('spec.js')+r('props.js'))
open('page2.html','w').write(b)
P
