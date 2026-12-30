"""Faces for the bodies of build_agent.py: several people instead of one.
usage: python3 -P build_faces.py SOURCES TOOLS TARGETS AGENT_DIR   (BODY=mujer for the female set)
Every face is a list of MakeHuman targets (CC0). Only offsets and normals of the
head, eyes and brows already shipped in agent.glb / mujer.glb are written, so
the skull keeps its size and every hat, haircut and beard still fits."""
import sys,json,os,struct,base64
import numpy as np
SRC,TOOLS,TG,AG=map(os.path.abspath,sys.argv[1:5]);HERE=os.path.dirname(os.path.abspath(__file__))
code=open(HERE+'/build_agent.py').read();code=code[:code.index('# --- garments ---')];sys.argv=['build_agent.py',SRC,TOOLS,'/tmp']
ns={'__file__':HERE+'/build_agent.py','__name__':'faces'};exec(compile(code,'build_agent.py','exec'),ns)
V,BP,BF,BJ,clothes,pose,normals,WOMAN=[ns[k] for k in('V','BP','BF','BJ','clothes','pose','normals','WOMAN')];BASE=V.copy();SC=ns['S']*.985;JI=ns['JI']
def both(n,w):return [('l-'+n,w),('r-'+n,w)]
def load(n):
    p=f'{TG}/{n}.target';p=p if os.path.exists(p) else f'{SRC}/mh/{n}.target';I=[];D=[]
    for l in open(p):
        a=l.split()
        if len(a)==4 and a[0][0]!='#':I.append(int(a[0]));D.append(list(map(float,a[1:4])))
    d=np.zeros_like(BASE);d[I]=D;return d
CACHE={}
def tgt(n):
    if n not in CACHE:CACHE[n]=load(n)
    return CACHE[n]
if WOMAN:
    common=both('eye-height2-decr',.18)+[('chin-width-decr',.35),('nose-scale-horiz-decr',.35),('nose-volume-decr',.3),('eyebrows-trans-up',.35),('mouth-upperlip-volume-incr',.45),('mouth-lowerlip-volume-incr',.35),('mouth-angles-up',.25),('head-oval',.35),*both('eye-corner1-up',.2)]
    FACES={
     'ana':[('nose-point-up',.25),*both('cheek-bones-incr',.25)],
     'rosa':[('caucasian-female-young',-.55),('caucasian-female-old',.55),('head-round',.35),*both('cheek-volume-incr',.35),('nose-width3-incr',.3)],
     'elena':[('caucasian-female-young',-.95),('caucasian-female-old',.95),('head-rectangular',.2),*both('eye-bag-incr',.35),('nose-hump-incr',.3),('mouth-upperlip-volume-incr',-.3)],
     'india':[('caucasian-female-young',-.5),('asian-female-young',.5),*both('cheek-bones-incr',.4),('mouth-lowerlip-volume-incr',.3),('nose-width3-incr',.2)],
     'clara':[('head-triangular',.35),('nose-hump-incr',.25),('nose-scale-vert-incr',.2),('mouth-scale-horiz-incr',.35),('eyebrows-angle-up',.3)]}
else:
    common=both('eye-height2-decr',.42)+both('eye-height1-decr',.2)+both('eye-height3-decr',.25)+[('eyebrows-trans-down',.45),('mouth-upperlip-volume-incr',.2),('mouth-scale-horiz-incr',.25)]
    FACES={
     'agente':[('head-square',.35),('chin-width-incr',.3),('chin-prominent-incr',.35),('chin-bones-incr',.3),('nose-hump-incr',.25),*both('cheek-bones-incr',.35),*both('cheek-volume-decr',.25),('mouth-laugh-lines-in',.3)],
     'viejo':[('caucasian-male-young',-.85),('caucasian-male-old',.85),*both('eye-bag-incr',.4),('nose-point-down',.3),('nose-volume-incr',.3)],
     'ancho':[('head-round',.45),('head-fat-incr',.35),('nose-width3-incr',.5),('nose-volume-incr',.25),('chin-width-incr',.35),*both('cheek-volume-incr',.3),('mouth-lowerlip-volume-incr',.3)],
     'flaco':[('head-rectangular',.45),*both('cheek-volume-decr',.7),*both('cheek-inner-decr',.3),('nose-hump-incr',.6),('nose-scale-vert-incr',.3),('nose-width3-decr',.3),('chin-height-incr',.3)],
     'criollo':[('caucasian-male-young',-.45),('asian-male-young',.45),*both('cheek-bones-incr',.45),('nose-width3-incr',.35),('mouth-lowerlip-volume-incr',.3),('chin-width-incr',.25)],
     'pibe':[('head-oval',.35),('nose-point-up',.3),('nose-scale-vert-decr',.25),('chin-height-decr',.3),*both('eye-scale-incr',.2),('mouth-upperlip-volume-incr',.2)],
     'duro':[('caucasian-male-young',-.35),('caucasian-male-old',.35),('head-square',.55),('chin-width-incr',.5),('chin-cleft-incr',.5),('eyebrows-angle-down',.4),('nose-curve-convex',.5),('nose-width1-decr',.2)]}
st=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
eye0=clothes('eyes/low-poly');E0=pose(eye0[0],eye0[1]);brow0=clothes('eyebrows/eyebrow001');R0=pose(brow0[0],brow0[1]);ey=E0[:,1].mean()
# The face changes; neck, nape and the crown under the hats do not.
mask=st((BP[:,1]-(ey-.205))/.075)*(1-st((BP[:,1]-(ey+.045))/.045))*st((BP[:,2]+.040)/.055)
skull=(BP[:,1]>ey-.02)&(mask<.02)&(BJ[:,JI['head']]>.9)
f=open(f'{AG}/'+('mujer' if WOMAN else 'agent')+'.glb','rb').read();n=struct.unpack('<I',f[12:16])[0];g=json.loads(f[20:20+n]);buf=f[28+n:]
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);return np.frombuffer(buf,'<f4',a['count']*3,o).reshape(-1,3).astype(float)
from scipy.spatial import cKDTree
pos={m['name']:acc(m['primitives'][0]['attributes']['POSITION']) for m in g['meshes']}
near=lambda P,Q:cKDTree(P).query(Q)
used={}
for name,P in(('body_head',BP),('body_face',BP),('eyes',E0),('brows',R0)):
    if name in pos:d,i=near(P,pos[name]);assert d.max()<.0015,(name,d.max());used[name]=i
b64=lambda a:base64.b64encode(a.tobytes()).decode()
out={'unit':2e-5,'faces':{}}
VO={}
for face,recipe in FACES.items():
    D=np.zeros_like(BASE)
    for t,w in list(common)+recipe:D+=tgt(t)*w
    A=BASE[skull];B=A+D[skull];ca,cb=A.mean(0),B.mean(0);s=np.sqrt(((A-ca)**2).sum()/((B-cb)**2).sum())    # same skull size and place
    al=lambda P:(P-cb)*s+ca
    d=(al(BASE+D)-BASE)*SC*mask[:,None];P=BP+d;N=normals(P,BF);e={}
    ns['V'][:]=BASE+D;E=clothes('eyes/low-poly')[0];R=clothes('eyebrows/eyebrow001')[0];ns['V'][:]=BASE
    ed=np.zeros_like(E0);Ea=(al(E)-eye0[0])*SC
    for sd in(-1,1):                             # eyeballs move and scale, never bend
        k=np.sign(E0[:,0])==sd;c=E0[k].mean(0);T=E0[k]+Ea[k];c2=T.mean(0);q=np.sqrt(((T-c2)**2).sum()/((E0[k]-c)**2).sum());ed[k]=c2+(E0[k]-c)*q-E0[k]
    rd=(al(R)-brow0[0])*SC
    for name,(dl,nn) in dict(body_head=(d,N),body_face=(d,N),eyes=(ed,None),brows=(rd,None)).items():
        if name not in used:continue
        i=used[name];q=np.round(dl[i]/2e-5);assert np.abs(q).max()<32767;e[name]={'d':b64(q.astype('<i2'))}
        if nn is not None:e[name]['n']=b64(np.round(np.clip(nn[i],-1,1)*127).astype('i1'))
    print(face,'max',np.linalg.norm(d,axis=1).max().round(4));out['faces'][face]=e
if not WOMAN:
    # --- bandana: cloth hung from the nose and tied at the nape. A radial
    # surface around the head that spans hollows and falls straight from the chin.
    H=BP[~((np.abs(BP[:,0])>.066)&(BP[:,1]>1.585)&(BP[:,2]<.055))&(BP[:,1]>1.44)&(BP[:,1]<1.74)&(BJ[:,JI['armL']]+BJ[:,JI['armR']]<.05)];nt,nv=64,16;zc=.012
    ang=np.arctan2(H[:,0],H[:,2]-zc);rad=np.hypot(H[:,0],H[:,2]-zc)
    def R(t,y):
        da=np.abs((ang-t+np.pi)%(2*np.pi)-np.pi);k=(da<.16)&(np.abs(H[:,1]-y)<.009);return rad[k].max() if k.any() else np.nan
    T=np.linspace(-np.pi,np.pi,nt+1);a=np.abs(T)
    top=np.interp(a,[0,.25,.6,1.1,1.7,2.4,3.2],[1.664,1.660,1.648,1.636,1.622,1.612,1.608]);bot=np.interp(a,[0,.35,.8,1.3,1.9,2.4,3.2],[1.500,1.508,1.530,1.553,1.570,1.576,1.578])
    Yy=np.array([[top[i]+(bot[i]-top[i])*(j/nv) for j in range(nv+1)] for i in range(nt+1)]);r=np.array([[R(T[i],Yy[i,j]) for j in range(nv+1)] for i in range(nt+1)])
    for i in range(nt+1):
        q=np.isnan(r[i]);r[i,q]=np.interp(np.flatnonzero(q),np.flatnonzero(~q),r[i,~q])
    r[-1]=r[0]
    for i in range(nt+1):                        # below its widest point the cloth hangs
        for j in range(1,nv+1):r[i,j]=max(r[i,j],r[i,j-1]-(Yy[i,j-1]-Yy[i,j])*(1.15 if a[i]<1.2 else 1.5))
    def blur(r,w=1):
        for _ in range(w):
            s=r[:-1];s=(np.roll(s,1,0)+2*s+np.roll(s,-1,0))/4;p=np.pad(s,((0,0),(1,1)),'edge');s=(p[:,:-2]+2*s+p[:,2:])/4;r=np.vstack([s,s[:1]])
        return r
    rr=r.copy()
    for _ in range(4):rr=np.maximum(blur(rr),r-.0012)
    v=np.linspace(0,1,nv+1)[None];fold=np.sin(T*9+.6)*.0022*v**1.4*(a<1.5)[:,None].T if False else np.sin(T[:,None]*9+v*2.2)*.0024*v**1.3*np.clip((1.7-a)/.5,0,1)[:,None];rr=rr+.0042+fold
    hem=np.where((v<.04)|(v>.96),.0010,0);rr=rr+hem
    P=np.stack([np.sin(T)[:,None]*rr,Yy,np.cos(T)[:,None]*rr+zc],-1);U=np.stack([np.repeat((T/(2*np.pi)*3.2)[:,None],nv+1,1),Yy*7],-1)
    pts=P.reshape(-1,3);uv=U.reshape(-1,2);F=[]
    for i in range(nt):
        for j in range(nv):k=i*(nv+1)+j;F+=[(k,k+1,k+nv+2),(k,k+nv+2,k+nv+1)]
    back=P[0].mean(0)
    def blob(c,rx,ry,rz,n=8,m=6):
        b=len(pts2);[pts2.append([c[0]+rx*np.sin(np.pi*j/m)*np.cos(2*np.pi*i/n),c[1]+ry*np.cos(np.pi*j/m),c[2]+rz*np.sin(np.pi*j/m)*np.sin(2*np.pi*i/n)]) for i in range(n+1) for j in range(m+1)]
        for i in range(n):
            for j in range(m):k=b+i*(m+1)+j;F2.extend([(k,k+m+2,k+1),(k,k+m+1,k+m+2)])
    pts2=[];F2=[];blob(back+[0,0,-.007],.016,.012,.010)
    for sd in(-1,1):                             # two short tails under the knot
        b=len(pts2)
        for j in range(5):
            q=j/4
            for x in(-1,0,1):pts2.append([back[0]+sd*(.006+.026*q)+x*(.007+.006*q),back[1]-.004-.062*q,back[2]-.010-.012*np.sin(q*2.4)-.003*(x==0)])
        for j in range(4):
            for x in range(2):k=b+j*3+x;F2+=[(k,k+1,k+4),(k,k+4,k+3)]
    pts2=np.array(pts2);F=np.array(F+[tuple(np.array(t)+len(pts)) for t in F2]);uv=np.vstack([uv,pts2[:,:2]*8]);pts=np.vstack([pts,pts2])
    N=np.zeros_like(pts);c=np.cross(pts[F[:,1]]-pts[F[:,0]],pts[F[:,2]]-pts[F[:,0]])
    for k in range(3):np.add.at(N,F[:,k],c)
    seam=nt*(nv+1);N[:nv+1]+=N[seam:seam+nv+1];N[seam:seam+nv+1]=N[:nv+1];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
    if (N[:seam]*(pts[:seam]-[0,1.58,zc])).sum()<0:N=-N;F=F[:,::-1]
    h=st((pts[:,1]-1.470)/.09);h=np.where(np.arange(len(pts))<len(P.reshape(-1,3)),h,1);jj=np.zeros((len(pts),4),'u1');jj[:,0]=JI['head'];jj[:,1]=JI['body'];w=np.zeros((len(pts),4),'u1');w[:,0]=np.round(h*255);w[:,1]=255-w[:,0]
    out['meshes']={'mask_panuelo':dict(position=b64(pts.astype('<f4')),normal=b64(N.astype('<f4')),uv=b64(uv.astype('<f4')),skinIndex=b64(jj),skinWeight=b64(w),index=b64(F.astype('<u2')))};print('pañuelo',len(pts),len(F))
p=f'{AG}/caras'+('-mujer' if WOMAN else '')+'.json';json.dump(out,open(p,'w'),separators=(',',':'));print(p,os.path.getsize(p)//1024,'KB')
