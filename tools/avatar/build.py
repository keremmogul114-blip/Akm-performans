import json,numpy as np
D='../mh/src/makehuman/data/'
V=[];F=[];g=''
for l in open(D+'3dobjs/base.obj'):
    if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
    elif l[:2]=='g ':g=l.split()[1]
    elif l[:2]=='f ':F.append((g,[int(x.split('/')[0])-1 for x in l.split()[1:]]))
V=np.array(V)
def tgt(n,w):
    for l in open(D+'targets/macrodetails/'+n+'.target'):
        if l.strip() and l[0]!='#':
            a=l.split();V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
M=.72
tgt('caucasian-male-young',1);tgt('universal-male-young-maxmuscle-averageweight',M);tgt('universal-male-young-averagemuscle-averageweight',1-M)
tgt('proportions/male-young-maxmuscle-averageweight-idealproportions',M);tgt('proportions/male-young-averagemuscle-averageweight-idealproportions',1-M)
S=json.load(open(D+'rigs/default.mhskel'));J={k:V[v].mean(0) for k,v in S['joints'].items() if isinstance(v,list)}
bones=[];names=[]
def add(n):
    if n in names:return
    p=S['bones'][n]['parent']
    if p:add(p)
    names.append(n);bones.append({'n':n,'p':names.index(p) if p else -1,'h':J[S['bones'][n]['head']].tolist(),'t':J[S['bones'][n]['tail']].tolist()})
for n in S['bones']:add(n)
W=np.zeros((len(V),len(names)))
for n,l in json.load(open(D+'rigs/default_weights.mhw'))['weights'].items():
    for i,w in l:W[i,names.index(n)]=w
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
body=[f for g,f in F if g=='body'];T=[]
for f in body:T+= [[f[0],f[1],f[2]],[f[0],f[2],f[3]]] if len(f)==4 else [f]
T=np.array(T)
def norms(P,T):
    n=np.zeros_like(P);c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for k in range(3):np.add.at(n,T[:,k],c)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
N=norms(V,T);_c=V[np.unique(T)].mean(0);_s=np.sign((N*(V-np.array([0,V[:,1].mean(),0]))*[1,0,1])[np.unique(T)].sum());print('normal yönü',_s)
if _s<0:T=T[:,::-1];N=-N
b=lambda n:np.array(bones[names.index(n)]['h'])
ws=lambda *k:sum(W[:,i] for i,n in enumerate(names) if any(n.startswith(x) for x in k))
arm=ws('upperarm','lowerarm','wrist','finger','metacarpal');leg=ws('upperleg','lowerleg','foot','toe')
def proj(a,c,P=V):
    a,c=b(a),b(c);L=np.linalg.norm(c-a);u=(c-a)/L
    q=lambda s:((P*[s,1,1]-a)@u)/L
    return np.where(P[:,0]>0,q(1),q(-1))
sa=proj('upperarm01.L','lowerarm01.L');sl=proj('upperleg01.L','lowerleg01.L')
hip=b('upperleg01.L')[1];neck=b('neck01');head=b('head');print('hip',hip,'neck',neck,'head',head,'boy',V[T].reshape(-1,3).min(0),V[T].reshape(-1,3).max(0))
big=9.
def lap(P,T,mask,it):
    # yumuşat: kumaş kas çukurlarını biraz doldursun
    P=P.copy()
    for _ in range(it):
        s=np.zeros_like(P);c=np.zeros(len(P))
        for a,d in((0,1),(1,2),(2,0)):
            np.add.at(s,T[:,a],P[T[:,d]]);np.add.at(s,T[:,d],P[T[:,a]]);np.add.at(c,T[:,a],1);np.add.at(c,T[:,d],1)
        q=s/np.maximum(c,1)[:,None];k=(mask*.5)[:,None];P=P*(1-k)+q*k
    return P
fshirt=np.minimum.reduce([np.where(arm>.5,(.62-sa)*2.6,big),(V[:,1]-(hip+.22)),big+0*sa,(neck[1]+.12-V[:,1])+(V[:,2]-neck[2])*-.42])
fshort=np.minimum.reduce([(hip+.95)-V[:,1],np.where(leg>.5,(.52-sl)*4,big),np.where(arm>.3,-1,big)])
hc=head+np.array([0,.95,.15]);d=V-hc
# saç çizgisi: alında yüksek, şakakta iner, ensede kulak altına kadar
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
z=d[:,2];ax=np.abs(d[:,0]);front=.36-.5*ss(ax,.45,.72);thr=front*ss(z,.05,.3)+(1-ss(z,.05,.3))*(.02-.85*ss(-z,.4,.75));fhair=d[:,1]-thr
fhair=np.where(ws('head')>.5,fhair,-1);fhair=np.where((np.abs(V[:,0])>.80)&(d[:,1]<.12),-1,fhair)
for _ in range(5):
    q=np.zeros(len(V));c=np.zeros(len(V))
    for a,e in((0,1),(1,2),(2,0)):
        np.add.at(q,T[:,a],fhair[T[:,e]]);np.add.at(c,T[:,a],1)
    fhair=np.where(c>0,q/np.maximum(c,1)*.5+fhair*.5,fhair)
ffoot=np.where(leg>.5,b('foot.L')[1]+.12-V[:,1],-1)
out={}
def clip(P,Nn,T,f,extra):
    # f>0 bölgesini düzgün kenarla keser
    vs=[];idx={};tri=[]
    def put(k,fn):
        if k not in idx:idx[k]=len(vs);vs.append(fn())
        return idx[k]
    A=np.hstack([P,Nn,extra])
    for t in T:
        ins=[f[i]>0 for i in t]
        if not any(ins):continue
        poly=[]
        for a in range(3):
            i,j=t[a],t[(a+1)%3]
            if f[i]>0:poly.append(put(i,lambda i=i:A[i]))
            if (f[i]>0)!=(f[j]>0):
                k=(min(i,j),max(i,j))
                def e(k=k):r=f[k[0]]/(f[k[0]]-f[k[1]]);return A[k[0]]*(1-r)+A[k[1]]*r
                poly.append(put(k,e))
        for a in range(1,len(poly)-1):tri.append([poly[0],poly[a],poly[a+1]])
    return np.array(vs),np.array(tri)
def emit(n,P,f,extra=None,T=T,Nn=None):
    ex=np.hstack([W,extra if extra is not None else np.zeros((len(P),1))])
    A,t=clip(P,Nn if Nn is not None else norms(P,T),T,f,ex);w=A[:,6:6+len(names)];o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True)
    out[n]={'p':A[:,:3].round(4).ravel().tolist(),'n':A[:,3:6].round(3).ravel().tolist(),'i':t.ravel().tolist(),'si':o.ravel().tolist(),'sw':ww.round(4).ravel().tolist(),'x':A[:,6+len(names):].round(3).ravel().tolist()}
    print(n,len(A),len(t))
# uyluk ön (quadriceps) ve kalça maskesi
sm=lambda x,a,c:np.clip((x-a)/(c-a),0,1)**2*(3-2*np.clip((x-a)/(c-a),0,1))
quad=np.where(leg>.5,sm(N[:,2],-.15,.55)*sm(sl,.12,.3)*(1-sm(sl,.86,.97)),0)*(sl<1.05)
glut=sm(-N[:,2],.1,.6)*sm(V[:,1],hip-.75,hip-.3)*(1-sm(V[:,1],hip+.55,hip+.95))*(arm<.2)
lips=np.zeros(len(V))

bak=-N[:,2]
nk=neck[1];ax=np.abs(V[:,0]);trunk=(arm<.45)*(leg<.45)
ham=np.where(leg>.5,ss(bak,.0,.6)*ss(sl,.12,.3)*(1-ss(sl,.82,.95)),0)*(sl<1.02)
sk=proj('lowerleg01.L','foot.L');calf=np.where(leg>.5,ss(bak,-.1,.5)*ss(sk,.05,.2)*(1-ss(sk,.5,.68)),0)*(sl>.98)
chest=ss(N[:,2],.1,.6)*ss(V[:,1],nk-2.7,nk-2.1)*(1-ss(V[:,1],nk-1.0,nk-.55))*(1-ss(ax,1.75,2.15))*(ws('head','neck')<.3)
back=ss(bak,.0,.5)*ss(V[:,1],nk-4.2,nk-3.0)*(1-ss(V[:,1],nk-.7,nk-.2))*(arm<.6)
sf=proj('upperarm01.L','lowerarm01.L');fr=N[:,2]
bic=np.where(arm>.4,ss(fr,-.1,.5)*ss(sf,.25,.42)*(1-ss(sf,.85,1.0)),0)
delt=np.where((ax>1.5)&(V[:,1]>nk-2.2),ss(V[:,1]-(nk-1.75)+(ax-2.0)*.6,0,.6)*(1-ss(sf,.35,.6))*ss(ax,1.55,1.9),0)
tri=np.where(arm>.4,ss(-fr,-.1,.5)*ss(sf,.2,.4)*(1-ss(sf,.85,1.0)),0)
MUS=[quad,glut,ham,calf,chest,back,bic,delt,tri]
ex=np.stack(MUS+[np.where(fhair>-.5,ss(fhair,-.2,-.02),0)],1)
exs=ex.copy();exs[:,0:4]*=0
emit('skin',V,np.minimum.reduce([-(fshirt-.12),-(fshort-.12),-(ffoot-.1),np.full(len(V),big)]),ex)
fsock=np.where(leg>.5,np.minimum(b('foot.L')[1]+.85-V[:,1],V[:,1]-(b('foot.L')[1]+.02)),-1)
emit('sock',V+N*.045,fsock)
P=lap(V,T,np.clip((fshirt-.1)/.6,0,1),5);emit('shirt',P+norms(P,T)*.135,fshirt,exs)
P=lap(V,T,np.clip((fshort-.1)/.5,0,1),4);emit('shorts',P+norms(P,T)*(.02+.055*np.clip((hip+.55-V[:,1])/.4,0,1))[:,None],fshort,ex)
P=lap(V,T,ws('head')>.5,2);emit('hair',V+N*(.03+.13*np.clip(fhair/.45,0,1))[:,None],fhair)
for s in 'lr':
    f=[q for g,q in F if g==f'helper-{s}-eye'];t=np.array([x for q in f for x in ([q[0],q[1],q[2]],[q[0],q[2],q[3]])]);c=V[np.unique(t)].mean(0);d=V-c;r=np.linalg.norm(d,axis=1)
    emit('eye'+s,V,np.full(len(V),1.),(np.stack([d[:,0],d[:,1],d[:,2]],1)/np.maximum(r,1e-6)[:,None]),t,norms(V,t))
ft=V[np.unique(T)][:];m=(ffoot[np.unique(T)]>0)&(ft[:,0]>0);print('ayak',ft[m].min(0),ft[m].max(0),'bilek',b('foot.L'))
# ayak kesitleri: ayakkabı için
json.dump({'bones':bones,'mesh':out,'foot':{'min':ft[m].min(0).tolist(),'max':ft[m].max(0).tolist()}},open('body.json','w'))
