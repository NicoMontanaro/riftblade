"""Builds the player character: one body and separate garments on the game rig.
usage: python3 -P build_agent.py SOURCES TOOLS OUT_DIR   (sources: art/AGENTE.md)
BODY=mujer builds mujer.glb instead: the female shape on the same joints, civil clothes only."""
import sys,json,os,glob,struct,subprocess,tempfile
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None;np.seterr(all="ignore")
SRC,TOOLS,OUT=map(os.path.abspath,sys.argv[1:4]);HERE=os.path.dirname(os.path.abspath(__file__));MH=SRC+'/mh/';X=SRC+'/x/'
V=np.array([list(map(float,l.split()[1:4])) for l in open(MH+'base.obj') if l.startswith('v ')])
def target(n,w):
    for l in open(MH+n+'.target'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();V[int(a[0])]+=w*np.array(list(map(float,a[1:4])))
# BODY=chico builds chico.glb: a child of about nine, always dressed. It is modelled KID
# times larger, on the adult joints, and the game draws it at that scale.
KID=.74 if os.environ.get('BODY')=='chico' else 0
WOMAN=os.environ.get('BODY') in('mujer','chico')
SHAPE=(('caucasian-female-young',1),('universal-female-young-averagemuscle-averageweight',1),('female-young-averagemuscle-averageweight-idealproportions',.5),('female-mincup',.6)) if WOMAN else (('caucasian-male-young',1),('universal-male-young-averagemuscle-averageweight',.55),('universal-male-young-maxmuscle-averageweight',.45),('male-young-averagemuscle-averageweight-idealproportions',.5))
if KID:SHAPE=(('caucasian-female-child',.5),('caucasian-male-child',.5),('universal-male-child-averagemuscle-averageweight',1),('female-child-averagemuscle-averageweight-idealproportions',.3),('male-child-averagemuscle-averageweight-idealproportions',.3))
for n,w in SHAPE:target(n,w)
skel=json.load(open(MH+'default.mhskel'));wj=json.load(open(MH+'default_weights.mhw'))['weights']
J=lambda n,e='head':V[skel['joints'][skel['bones'][n][e]]].mean(0)
JOINTS=['body','head','armL','foreL','armR','foreR','thighL','shinL','thighR','shinR','footL','footR','pelvis','handL','handR','toeL','toeR']
# Fingers: finger 1 is the thumb; every phalanx is a bone, bound with the hand open.
FINGERS=[f'f{i}{q}{k}' for k in 'LR' for i in range(1,6) for q in (1,2,3)];JOINTS+=FINGERS;JI={n:i for i,n in enumerate(JOINTS)}
S=.1025/(KID or 1)
# Game joints in the bind pose. The game's L is the character's right (-x).
G={'body':(0,0,0),'pelvis':(0,1.02,0),'head':(0,1.56,0)}
for s,k in ((-1,'L'),(1,'R')):
    G['arm'+k]=(s*.205,1.45,0);G['fore'+k]=(s*.283,1.192,-.004);G['hand'+k]=(s*.299,.932,.021)
    G['thigh'+k]=(s*.112,1.02,0);G['shin'+k]=(s*.131,.550,.004);G['foot'+k]=(s*.140,.130,-.018);G['toe'+k]=(s*.146,.034,.112)
G={k:np.array(v,float) for k,v in G.items()}
print('hombro natural',(S*abs(J('upperarm01.L')[0])).round(4));SH=.178 if KID else .162
if WOMAN:                                    # narrower shoulders, same limbs
    for k in G:
        if k.startswith(('arm','fore','hand')):G[k][0]-=np.sign(G[k][0])*(.205-SH)
def align(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def frame(f,t):
    f=f/np.linalg.norm(f);t=t-f*(t@f);t/=np.linalg.norm(t);return np.column_stack([f,t,np.cross(f,t)])
def axis(ax,a):
    ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
A={}                                         # MakeHuman bone -> (matrix, offset, game joint)
def seg(h,t,H,T,side=S):                     # limb: aligned, stretched along the bone only
    d=(t-h)/np.linalg.norm(t-h);l=np.linalg.norm(T-H)/np.linalg.norm(t-h);R=align(t-h,T-H);M=R@(side*np.eye(3)+(l-side)*np.outer(d,d));return M,H-M@h
hipY,shY=J('upperleg01.L')[1],J('upperarm01.L')[1];ky=.43/(shY-hipY)
MB=np.diag([S,ky,S]);OB=np.array([0,1.45-ky*shY,-.02]);MT=np.diag([S*.985]*3);OT=np.array([0,1.45-S*.985*shY-.004,-.022])
for b in skel['bones']:
    r=b
    if b in('root','spine05','spine04') or b.startswith('pelvis'):A[b]=(MB,OB,'pelvis' if b!='spine04' else 'body')
    elif b.startswith(('spine','clavicle','shoulder','breast')):A[b]=(MB,OB,'body')
    elif b=='neck01':A[b]=(MT,OT,'body')
for s,k,m in ((-1,'L','R'),(1,'R','L')):
    for names,h,t,a,b,j in ((('upperarm01','upperarm02'),'upperarm01','lowerarm01','arm','fore','arm'),(('lowerarm01','lowerarm02'),'lowerarm01','wrist','fore','hand','fore'),(('upperleg01','upperleg02'),'upperleg01','lowerleg01','thigh','shin','thigh'),(('lowerleg01','lowerleg02'),'lowerleg01','foot','shin','foot','shin')):
        M,o=seg(J(h+'.'+m),J(t+'.'+m),G[a+k],G[b+k])
        for n in names:A[n+'.'+m]=(M,o,j+k)
    a,t=J('foot.'+m),J('toe2-1.'+m);d=t-a;d[1]=0;yaw=align(d/np.linalg.norm(d),np.array([s*.10,0,1.])/np.hypot(1,.1))
    M=yaw*S;o=G['foot'+k]-M@a
    for n in A.keys()|set(skel['bones']):
        if n=='foot.'+m:A[n]=(M,o,'foot'+k)
        elif n.startswith('toe') and n.endswith('.'+m):A[n]=(M,o,'toe'+k)
    # Hand: fingers down, thumb forward, palm inward. The game closes the fingers.
    w=J('wrist.'+m);f=J('finger3-1.'+m)-w;th=J('finger2-1.'+m)-J('finger5-1.'+m);R=frame(np.array([0,-1.,0]),np.array([0,0,1.]))@frame(f,th).T
    M=R*S;o=G['hand'+k]-M@w
    A['wrist.'+m]=(M,o,'hand'+k)
    for i in range(1,5):A[f'metacarpal{i}.{m}']=(M,o,'hand'+k)
    for i in range(1,6):
        for q in (1,2,3):G[f'f{i}{q}{k}']=M@J(f'finger{i}-{q}.{m}')+o;A[f'finger{i}-{q}.{m}']=(M,o,f'f{i}{q}{k}')
for b in skel['bones']:
    if b not in A:A[b]=(MT,OT,'head')
W=np.zeros((len(V),len(A)));BN=list(A)
for i,b in enumerate(BN):
    for v,w in wj.get(b,[]):W[v,i]+=w
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
Ms=np.stack([A[b][0] for b in BN]);Os=np.stack([A[b][1] for b in BN]);Q=np.zeros((len(BN),len(JOINTS)))
for i,b in enumerate(BN):Q[i,JI[A[b][2]]]=1
# The neck turns gradually with the head.
def pose(P,w):return np.einsum('ni,ij->nj',np.ones((len(P),1)),np.zeros((1,3)))+np.einsum('nb,bnj->nj',w,np.einsum('bij,nj->bni',Ms,P)+Os[:,None])
def load_obj(p):
    v,t,F=[],[],[];g=''
    for l in open(p,errors='ignore'):
        a=l.split()
        if not a:continue
        if a[0]=='v':v.append(list(map(float,a[1:4])))
        elif a[0]=='vt':t.append(list(map(float,a[1:3])))
        elif a[0]=='g':g=a[1]
        elif a[0]=='f':
            c=[tuple(int(x) if x else 0 for x in (q.split('/')+[''])[:2]) for q in a[1:]];F.append((g,c))
    return np.array(v),np.array(t) if t else np.zeros((1,2)),F
def clothes(folder):
    c=glob.glob(X+folder+'/*.mhclo')[0];sc={};R=[];on=False;obj=None;dele=[]
    for l in open(c,errors='ignore'):
        a=l.split()
        if not a or a[0][0]=='#':continue
        if a[0]=='obj_file':obj=a[1]
        elif a[0].endswith('_scale'):sc[a[0][0]]=(int(a[1]),int(a[2]),float(a[3]))
        elif a[0]=='verts':on=True;continue
        elif a[0]=='delete_verts':on=False
        elif on and a[0].lstrip('-').isdigit():
            if len(a)==1:R.append([int(a[0])]*3+[1,0,0,0,0,0])
            elif len(a)>=9:R.append([int(x) for x in a[:3]]+[float(x) for x in a[3:9]])

    R=np.array(R,float);I=R[:,:3].astype(int);w=R[:,3:6];off=R[:,6:9].copy()
    for i,k in enumerate('xyz'):
        if k in sc:off[:,i]*=abs(V[sc[k][0],i]-V[sc[k][1],i])/sc[k][2]
    P=np.einsum('nk,nkj->nj',w,V[I])+off;ww=np.clip(w,0,None);ww/=ww.sum(1,keepdims=True)
    _,vt,F=load_obj(X+folder+'/'+obj);return P,np.einsum('nk,nkb->nb',ww,W[I]),vt,F
def smooth(vals,F,n,k=.5):
    a=np.array([[c[i][0]-1,c[(i+1)%len(c)][0]-1] for _,c in F for i in range(len(c))]);a=np.concatenate([a,a[:,::-1]]);d=np.bincount(a[:,0],minlength=len(vals))[:,None]
    for _ in range(n):
        s=np.zeros_like(vals);np.add.at(s,a[:,0],vals[a[:,1]]);vals=vals+(np.where(d>0,s/np.maximum(d,1),vals)-vals)*k
    return vals
def normals(P,F):
    N=np.zeros_like(P)
    for _,c in F:
        i=[q[0]-1 for q in c]
        for t in range(1,len(i)-1):
            n=np.cross(P[i[t]]-P[i[0]],P[i[t+1]]-P[i[0]]);N[i[0]]+=n;N[i[t]]+=n;N[i[t+1]]+=n
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
PIECES=[]
CIVIL=('body.head','body.arms','body.hands','body.legs','eyes','brows','top.','bottom.','shoes.','head.gorra','head.gorro','kit.cinto','hair.')
if KID:CIVIL=('body.head','body.arms','body.hands','body.legs','eyes','brows','top.remera','top.chomba','top.buzo','bottom.jean','bottom.bermuda','shoes.running','shoes.tenis','head.gorra','hair.')
def piece(name,P,jw,vt,F,tris=None,err=.02,inflate=0,N=None):
    if WOMAN and not name.startswith(CIVIL):return
    if N is None:N=normals(P,F)
    P=P+N*inflate;key={};pos=[];src=[];uv=[];idx=[]
    for _,c in F:
        q=[]
        for v,t in c:
            k=(v-1,t-1)
            if k not in key:key[k]=len(src);src.append(v-1);uv.append((vt[t-1][0],1-vt[t-1][1]) if t else (0,0))
            q.append(key[k])
        for t in range(1,len(q)-1):idx+=[q[0],q[t],q[t+1]]
    src=np.array(src);PIECES.append(dict(name=name,pos=P[src].astype('f4'),nor=N[src].astype('f4'),uv=np.array(uv,'f4'),jw=jw[src],idx=np.array(idx,'u4'),tris=tris or len(idx)//3,err=err))
def garment(name,folder,tris=None,err=.02,inflate=0,edit=None,keep=None,shoe=False):
    P,w,vt,F=clothes(folder);P=pose(P,w);jw=w@Q
    if edit:P,jw=edit(P,jw,F)
    if WOMAN and not KID and name.startswith('top.'):    # cloth hangs over the chest instead of clinging to it
        k=np.clip((P[:,2]-.01)/.03,0,1)*np.clip((P[:,1]-1.12)/.06,0,1)*np.clip((1.44-P[:,1])/.05,0,1)*np.clip((.15-np.abs(P[:,0]))/.03,0,1);s=smooth(P.copy(),F,60,.5);s[:,2]+=.012;P=P*(1-k[:,None])+s*k[:,None]
    if shoe:                                 # sole on the ground, ankle fixed
        low=P[:,1].min();y=np.clip((G['footL'][1]-P[:,1])/(G['footL'][1]-low),0,1);P[:,1]-=y*low
    if keep:F=[f for f in F if all(keep(P[q[0]-1]) for q in f[1])]
    piece(name,P,jw,vt,F,tris,err,inflate)
# --- body ---------------------------------------------------------------
bv,bt,BF=load_obj(MH+'base.obj');BP=pose(V,W);BJ=W@Q;BF=[f for f in BF if f[0]=='body'];BNn=normals(BP,BF)
part=lambda ok:[f for f in BF if all(ok(q[0]-1) for q in f[1])]
arm=BJ[:,[JI['armL'],JI['foreL'],JI['armR'],JI['foreR'],JI['handL'],JI['handR']]].sum(1);hand=BJ[:,[JI[n] for n in ['handL','handR']+FINGERS]].sum(1);arm=arm+BJ[:,[JI[n] for n in FINGERS]].sum(1)
# The woman's body has no torso at all: only head and neck exist above the clothes.
piece('body.head',BP,BJ,bt,part(lambda i:BP[i,1]>(1.462 if WOMAN else 1.33) and arm[i]<(.08 if WOMAN else .55) and (not WOMAN or abs(BP[i,0])<.105 or KID and BP[i,1]>1.53)),5200,.008,N=BNn)
piece('body.arms',BP,BJ,bt,part(lambda i:arm[i]>.5 and hand[i]<.98),1500,.01,N=BNn)
piece('body.hands',BP,BJ,bt,part(lambda i:hand[i]>.02 and BP[i,1]<1.0),4200,.006,N=BNn)
piece('body.legs',BP,BJ,bt,part(lambda i:BP[i,1]<.75 and BP[i,1]>.085 and arm[i]<.1),1200,.01,N=BNn)
P,w,vt,F=clothes('eyes/low-poly');piece('eyes',pose(P,w),w@Q,vt,F)
P,w,vt,F=clothes('eyebrows/eyebrow001');piece('brows',pose(P,w),w@Q,vt,F,inflate=.0006)
# --- balaclava: the skull itself, smoothed so that ears and nose read as cloth
def hood(name,ok,grow,n):
    F=part(ok);P=BP.copy();P=smooth(P,F,n,.45);N=smooth(BNn.copy(),F,6);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    ear=np.clip((np.abs(BP[:,0])-.064)/.010,0,1)*np.clip((.075-BP[:,2])/.02,0,1)*np.clip((BP[:,1]-1.60)/.03,0,1)
    sm=smooth(P.copy(),F,90,.5);P=P*(1-ear[:,None])+sm*ear[:,None];N=smooth(N,F,10);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    d=np.einsum('ij,ij->i',BP-P,N)*(1-ear);P=P+N*(np.maximum(d,0)[:,None]*.75+grow+.006*ear[:,None])
    k=rim(P);edge=(k<1.02)&(P[:,2]>.03);c=np.array([0,1.692]);t=(1.02/np.maximum(k,.2))[:,None];P[edge,:2]=(c+(P[:,:2]-c)*t)[edge];a=np.arctan2(P[:,0],P[:,2])/6.2832+.5
    vt=np.column_stack([a*4,P[:,1]*6]);G2=[]
    ext=[];
    for g,c in F:
        i=[q[0]-1 for q in c];u=vt[i].copy()
        if u[:,0].max()-u[:,0].min()>2:u[u[:,0]<2,0]+=4
        b=len(ext);ext+=list(u);G2.append((g,[(q+1,b+k+1) for k,q in enumerate(i)]))
    # weld equal uv corners again so normals and simplification stay smooth
    m={};uv=[];H=[]
    for g,c in G2:
        r=[]
        for v,t in c:
            k=(v,round(float(ext[t-1][0]),4))
            if k not in m:m[k]=len(uv)+1;uv.append(ext[t-1])
            r.append((v,m[k]))
        H.append((g,r))
    piece(name,P,BJ,np.array(uv),H,2600,.008)
def rim(P):                                # signed distance to the eye opening
    return np.hypot(P[:,0]/.071,(P[:,1]-1.692)/.026)
q=np.where(BP[:,2]>.03,rim(BP),9)
hood('mask.balaclava',lambda i:BP[i,1]>1.475 and arm[i]<.2 and q[i]>.80,.0045,14)
piece('body.face',BP,BJ,bt,part(lambda i:BP[i,2]>.035 and abs(BP[i,0])<.074 and 1.65<BP[i,1]<1.735),1400,.004,N=BNn)
# --- garments -------------------------------------------------------------
def torso_only(P,jw,F):
    a=[JI[k] for k in('armL','armR','foreL','foreR','head')];jw=jw.copy();jw[:,JI['body']]+=jw[:,a].sum(1);jw[:,a]=0
    t=jw[:,[JI['thighL'],JI['thighR']]].sum(1);jw[:,JI['pelvis']]+=t;jw[:,[JI['thighL'],JI['thighR']]]=0;return P,smooth(jw,F,3)
# Widest trouser radius around an axis, by height and angle.
TR=[]
for n in ('1','2'):
    P,w,vt,F=clothes('clothes/mindfront_male_trousers_'+n);TR.append(pose(P,w))
TR=np.vstack(TR)
def girth(c,y,h=.016,bins=24):
    q=TR[np.abs(TR[:,1]-y)<h]-[c[0],0,c[1]]
    if abs(c[0])>.01:q=q[np.abs(q[:,0])<.115]
    a=np.arctan2(q[:,0],q[:,2]);d=np.hypot(q[:,0],q[:,2]);o=np.array([d[np.abs((a-t+np.pi)%(2*np.pi)-np.pi)<.34].max(initial=0) for t in np.linspace(-np.pi,np.pi,bins,endpoint=False)]);o[o==0]=np.median(o[o>0]);return lambda t:np.interp((np.asarray(t)+np.pi)%(2*np.pi)*bins/(2*np.pi),range(bins+1),np.append(o,o[0]))
WG={y:girth((0,0),y/100) for y in range(88,118,2)}
def loose(P,jw,F):                          # untucked hems hang outside the waistband
    P=P.copy()
    for i,p in enumerate(P):
        if p[1]<1.15 and abs(p[0])<.232:
            a=np.arctan2(p[0],p[2]);d=np.hypot(p[0],p[2]);y=int(min(116,max(88,round(p[1]*50)*2)));need=WG[y](a)+.009;t=min(1,(1.15-p[1])/.03)
            if d<need:P[i,[0,2]]*=1+(need/d-1)*t
    return P,jw
garment('vest.chaleco','clothes/mindfront_tactical_vest_male',9500,.012,.014,torso_only)
garment('top.remera','clothes/toigo_basic_tucked_t-shirt',2600)
garment('top.chomba','clothes/namuhekam_male_polo_shirt',3600,edit=loose)
garment('top.camisa','clothes/elvs_male_shirt_untucked_bd1',5200,.01,edit=loose)
garment('top.buzo','clothes/toigo_fisherman_sweater',3600,edit=loose)
garment('bottom.jean','clothes/mindfront_male_trousers_1',3200,inflate=.002)
garment('bottom.cargo','clothes/mindfront_male_trousers_2',5200,.01,.002)
garment('bottom.bermuda','clothes/mindfront_male_trousers_2',3600,.01,.004,keep=lambda p:p[1]>.505)
garment('shoes.running','clothes/punkduck_running_shoes_01',2600,shoe=True)
garment('shoes.tenis','clothes/punkduck_tennis_shoes',3000,keep=lambda p:p[1]<.150,shoe=True)
garment('shoes.trekking','clothes/shoes02',2800,keep=lambda p:p[1]<.150,shoe=True)
garment('head.gorra','clothes/mindfront_patrol_cap',inflate=.004)
garment('head.gorro','clothes/elvs_slouchy_beanie1',inflate=.003)
garment('head.pelo','hair/short02',3000)
garment('mask.panuelo','clothes/culturalibre_bandana_mask',inflate=.003)
# --- belt, knee pads and helmet: closed surfaces built around the cloth
def grid(f,nu,nv,wrap):
    P=[];U=[];F=[]
    for a in range(nu+1):
        for b in range(nv+1):p,u=f(a/nu,b/nv);P.append(p);U.append(u)
    W2=nv+1
    for a in range(nu):
        for b in range(nv):F.append(('',[(q+1,q+1) for q in (a*W2+b,(a+1)*W2+b,(a+1)*W2+b+1,a*W2+b+1)]))
    return [np.array(P),np.array(U),F]
def merge(L):
    P=np.vstack([l[0] for l in L]);U=np.vstack([l[1] for l in L]);F=[];o=0
    for l in L:F+=[(g,[(v+o,t+o) for v,t in c]) for g,c in l[2]];o+=len(l[0])
    return P,U,F
def solid(name,L,weight):
    P,U,F=merge(L);N=normals(P,F);k={}
    for i,p in enumerate(P):k.setdefault(tuple(p.round(5)),[]).append(i)
    for g in k.values():N[g]=N[g].sum(0)/max(np.linalg.norm(N[g].sum(0)),1e-9)
    jw=np.zeros((len(P),len(JOINTS)))
    for i,p in enumerate(P):
        for j,w in weight(p).items():jw[i,JI[j]]=w
    piece(name,P,jw,U,F,N=N)
def band(c,y0,y1,out,thick,reps,vs=1,arc=None):   # webbing with rounded edges
    prof=[(y0,-.004),(y0,thick*.75),(y0+(y1-y0)*.12,thick),(y1-(y1-y0)*.12,thick),(y1,thick*.75),(y1,-.004)];gs=[girth(c,y) for y in (y0,y1)]
    def f(u,v):
        t=(arc[0]+(arc[1]-arc[0])*u) if arc else -np.pi+2*np.pi*u;q=v*(len(prof)-1);i=min(len(prof)-2,int(q));y,h=(np.array(prof[i])*(1-q+i)+np.array(prof[i+1])*(q-i));R=max(gs[0](t),gs[1](t))+out+h;return (c[0]+np.sin(t)*R,y,c[1]+np.cos(t)*R),(u*reps,v*vs)
    return grid(f,40 if not arc else 14,5,True)
def bump(c,t0,w,y0,y1,base,depth):              # soft pouch on the belt
    def f(u,v):
        x,y=2*u-1,2*v-1;e=(abs(x)**5+abs(y)**5)**.2;k=max(0,1-min(1,e)**6)**.45;t=t0+x*w;g=girth(c,(y0+y1)/2);R=float(g(t))+base+depth*k*(1.05 if y>.45 else 1);return (c[0]+np.sin(t)*R,y0+(y1-y0)*v,c[1]+np.cos(t)*R),(u*.9,v*.9)
    return grid(f,14,14,False)
C0=(0,0);hip=lambda p:{'pelvis':1}
solid('kit.cinto',[band(C0,1.002,1.050,.004,.007,12),band(C0,.998,1.054,.006,.009,1,1,(-.12,.12)),bump(C0,-1.35,.26,.945,1.058,.008,.046),bump(C0,1.30,.30,.930,1.056,.008,.052),bump(C0,2.45,.30,.960,1.058,.008,.040)],hip)
L=[]
for sd in (-1,1):
    c=(sd*.131,-.004);K0=.560;gk={y:girth(c,K0+y*.02,.02) for y in range(-5,6)}
    def shell(u,v,c=c,gk=gk):
        x,y=2*u-1,2*v-1;e=min(1,(abs(x)**4+abs(y)**4)**.25);rim2=min(1,(1-e)/.10);dome=(1-e**5)**.5;t=x*1.02;yy=K0+y*.092;R=float(gk[int(round(y*4.4))](t));R=float(np.mean([gk[max(-5,min(5,int(np.floor(y*4.6))+q))](t) for q in (0,1)]));groove=.0025*(np.cos(x*9.42)>.86)*(e<.72)+.0025*(np.cos(y*9.42)>.86)*(e<.72)
        return (c[0]+np.sin(t)*(R+.002+.006*rim2+.020*dome-groove),yy,c[1]+np.cos(t)*(R+.002+.006*rim2+.020*dome-groove)),(u*.9,v*.9)
    L+=[grid(shell,24,28,False),band(c,K0+.040,K0+.064,-.004,.004,5),band(c,K0-.064,K0-.040,-.004,.004,5)]
def kw(p):
    k='L' if p[0]<0 else 'R';t=np.clip((p[1]-.53)/.06,0,1);return {'thigh'+k:.5*t+.12,'shin'+k:.88-.5*t}
solid('kit.rodilleras',L,kw)
HC=np.array([0,1.715,.028]);HR=np.array([.109,.112,.136])
def edge(t):                                     # brow, raised ears, low nape
    a=abs(t);return np.interp(a,[0,.55,1.0,1.35,1.9,2.3,3.15],[1.728,1.724,1.700,1.690,1.690,1.650,1.640])
def dome(off,lip):
    def f(u,v):
        t=-np.pi+2*np.pi*u;y0=edge(t);w=np.pi/2*(1-v);b=(y0-HC[1])/HR[1];lo=np.arcsin(np.clip(b,-.75,.75));ph=lo+(np.pi/2-lo)*v;r=np.cos(ph)*(1+.05*lip*max(0,1-v*9));flat=1+.03*np.cos(2*t)*np.cos(ph);return (HC[0]+np.sin(t)*r*(HR[0]+off)*flat,HC[1]+np.sin(ph)*(HR[1]+off),HC[2]+np.cos(t)*r*(HR[2]+off)),(u*3,v*1.3)
    return f
def rimf(u,v):
    a=np.array(dome(.0,1)(u,0)[0]);b=np.array(dome(-.010,0)(u,0)[0]);m=(a+b)/2-[0,.004,0];p=(a*(1-v)**2+2*m*v*(1-v)+b*v*v);return tuple(p),(u*3,v*.05)
def lump(t0,y0,w,h,d):                           # shroud, side rails, rear dial
    def f(u,v):
        x,y=2*u-1,2*v-1;e=min(1,(abs(x)**6+abs(y)**6)**(1/6));k=(1-e**8)**.5;t=t0+x*w;yy=y0+y*h;ph=np.arcsin(np.clip((yy-HC[1])/HR[1],-.9,.95));r=np.cos(ph)*(1+.03*np.cos(2*t)*np.cos(ph));o=-.004+d*k;return (np.sin(t)*r*(HR[0]+o),yy,HC[2]+np.cos(t)*r*(HR[2]+o)),(u*.3,v*.3)
    return grid(f,10,10,False)
def strap(sd):
    pts=np.array([[sd*.107,1.70,.045],[sd*.088,1.640,.052],[sd*.062,1.595,.092],[0,1.572,.112]]);dv=np.array([0,.012,.006])
    def f(u,v):
        q=u*3;i=min(2,int(q));a=q-i;p=lambda k:pts[max(0,min(3,k))];c=.5*(2*p(i)+(p(i+1)-p(i-1))*a+(2*p(i-1)-5*p(i)+4*p(i+1)-p(i+2))*a*a+(3*p(i)-p(i-1)-3*p(i+1)+p(i+2))*a**3);return tuple(c+dv*(v-.5)*(-1 if sd<0 else 1)),(u*2,v*.1)
    return grid(f,16,1,False)
solid('head.casco',[grid(dome(0,1),48,16,True),grid(rimf,48,3,True),lump(0,1.768,.17,.026,.011),lump(1.42,1.722,.42,.013,.012),lump(-1.42,1.722,.42,.013,.012),lump(np.pi,1.672,.20,.016,.012)],lambda p:{'head':1})
solid('head.correa',[strap(-1),strap(1)],lambda p:{'head':1})
# --- reduce and pack --------------------------------------------------------
tmp=tempfile.mkdtemp();job=[]
for i,p in enumerate(PIECES):
    b=f'{tmp}/{i}';p['idx'].tofile(b+'.idx');p['pos'].tofile(b+'.pos');np.hstack([p['nor'],p['uv']]).astype('f4').tofile(b+'.att');job.append(dict(base=b,name=p['name'],tris=int(p['tris']),err=p['err']))
json.dump(job,open(tmp+'/job.json','w'));subprocess.run(['node',HERE+'/simplify.mjs',TOOLS,tmp+'/job.json'],check=True)
buf=bytearray();views=[];acc=[];meshes=[];nodes=[]
def view(a,comp,typ,norm=False,mm=False,target=34962):
    while len(buf)%4:buf.append(0)
    views.append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes,target=target));buf.extend(a.tobytes());d=dict(bufferView=len(views)-1,componentType=comp,count=len(a) if typ!='SCALAR' else a.size,type=typ)
    if norm:d['normalized']=True
    if mm:d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
    acc.append(d);return len(acc)-1
parent={'pelvis':'body','head':'body'};
for k in 'LR':parent|={'arm'+k:'body','fore'+k:'arm'+k,'hand'+k:'fore'+k,'thigh'+k:'pelvis','shin'+k:'thigh'+k,'foot'+k:'shin'+k,'toe'+k:'foot'+k}
for n in FINGERS:parent[n]='hand'+n[3] if n[2]=='1' else n[:2]+str(int(n[2])-1)+n[3]
for n in JOINTS:nodes.append(dict(name=n,translation=(G[n]-(G[parent[n]] if n in parent else 0)).round(5).tolist()))
for n,p in parent.items():nodes[JI[p]].setdefault('children',[]).append(JI[n])
ibm=np.stack([np.block([[np.eye(3),-G[n][:,None]],[np.zeros((1,3)),np.ones((1,1))]]).T for n in JOINTS]).astype('f4')
total=0
for i,p in enumerate(PIECES):
    ix=np.fromfile(f'{tmp}/{i}.out','u4');use,inv=np.unique(ix,return_inverse=True);jw=p['jw'][use];o=np.argsort(-jw,axis=1)[:,:4];w=np.take_along_axis(jw,o,1);w/=w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1);total+=len(ix)//3
    n=np.hstack([np.round(np.clip(p['nor'][use],-1,1)*127),np.zeros((len(use),1))]).astype('i1')
    attr=dict(POSITION=view(p['pos'][use],5126,'VEC3',mm=True),NORMAL=None,TEXCOORD_0=view(p['uv'][use],5126,'VEC2'),JOINTS_0=view(o.astype('u1'),5121,'VEC4'),WEIGHTS_0=view(q.astype('u1'),5121,'VEC4',True))
    attr['NORMAL']=view(n,5120,'VEC3',True);views[-1]['byteStride']=4;acc[-1]['count']=len(use)
    meshes.append(dict(name=p['name'].replace('.','_'),primitives=[dict(attributes=attr,indices=view(inv.astype('u2'),5123,'SCALAR',target=34963),material=0)]));nodes.append(dict(name=p['name'].replace('.','_'),mesh=len(meshes)-1,skin=0))
im=view(ibm.reshape(-1,16),5126,'MAT4');views[-1].pop('target')
js=dict(asset=dict(version='2.0',generator='Riftblade build_agent.py'),scene=0,scenes=[dict(nodes=[0]+list(range(len(JOINTS),len(nodes))))],nodes=nodes,meshes=meshes,materials=[dict(name='agente')],skins=[dict(joints=list(range(len(JOINTS))),inverseBindMatrices=im)],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(buf))])
while len(buf)%4:buf.append(0)
j=json.dumps(js,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
os.makedirs(OUT,exist_ok=True)
open(OUT+('/chico.glb' if KID else '/mujer.glb' if WOMAN else '/agent.glb'),'wb').write(struct.pack('<III',0x46546c67,2,28+len(j)+len(buf))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(buf),0x4e4942)+buf)
print('tri',total,'KB',(len(j)+len(buf))//1024)
for p in PIECES:print(p['name'],p['pos'].min(0).round(3),p['pos'].max(0).round(3))
