"""Paints the occupiers' field glove over the UVs of the open hand.
Original work: every mark is placed from the anatomy of the mesh.
Usage: python3 -P art/agent/gloves.py hands.json dist/extraction/agent"""
import json,sys
import numpy as np
from PIL import Image
np.seterr(all='ignore') # Accelerate raises spurious matmul flags on finite input
d=json.load(open(sys.argv[1]));out=sys.argv[2];S=1024
P,N,UV=(np.array(d[k],float) for k in ('p','n','uv'));I=np.array(d['index']).reshape(-1,3);J={k:np.array(v) for k,v in d['joints'].items()}
# The open hand only covers 3 % of the skin atlas. Same spread as gloves.js.
def spread(q):
    u,v=q;right=u>.5625 if v>.5 else u>.4
    if v>.5:return (u-(.570 if right else .361))/.193*.48+.01+.5*right,(v-.803)/.186*.78+.20
    return (u-(.729 if right else .009))/.023*.46+.02+.5*right,(v-.144)/.058*.16+.01
UV=np.array([spread(q) for q in UV])
pos=np.full((S,S,3),np.nan);nor=np.zeros((S,S,3));uv=(UV%1.0000001)*(S-1)
for t in I:
    a=uv[t];lo=np.floor(a.min(0)-1).astype(int).clip(0,S-1);hi=np.ceil(a.max(0)+1).astype(int).clip(0,S-1)
    X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));e1,e2=a[1]-a[0],a[2]-a[0];D=e1[0]*e2[1]-e1[1]*e2[0]
    if abs(D)<1e-9:continue
    u=((X-a[0,0])*e2[1]-(Y-a[0,1])*e2[0])/D;v=((Y-a[0,1])*e1[0]-(X-a[0,0])*e1[1])/D;m=(u>-.06)&(v>-.06)&(u+v<1.06)
    w=np.stack([1-u-v,u,v],-1)[m];pos[Y[m],X[m]]=w@P[t];nor[Y[m],X[m]]=w@N[t]
ok=~np.isnan(pos[...,0]);p=np.where(ok[...,None],pos,0);side=np.where(p[...,0]<0,-1,1)
x=np.abs(p[...,0]);y,z=p[...,1],p[...,2];back=nor[...,0]*side   # +1 on the back of the hand, -1 on the palm
rng=np.random.default_rng(7)
def cloud(s):
    a=Image.fromarray((rng.random((S//s,S//s))*255).astype('uint8')).resize((S,S),Image.BICUBIC);return np.asarray(a)/255
weave=.5+.25*np.sin(np.arange(S)*1.9)[None]+.25*np.sin(np.arange(S)*1.9)[:,None]
base=np.array([.300,.292,.215]);pad=np.array([.150,.148,.135]);leather=np.array([.225,.205,.160]);seam=np.array([.12,.115,.09])
def step(a,b,v):t=np.clip((v-a)/(b-a),0,1);return t*t*(3-2*t)
col=base*(.80+.22*weave+.20*cloud(48)+.10*cloud(6))[...,None]
def mix(c,k):
    global col;col=col*(1-k[...,None])+c*k[...,None]
palm=step(.05,.35,-back);mix(leather*(.86+.25*cloud(20)+.10*cloud(3))[...,None],palm)
edge=np.exp(-((back+.18)/.05)**2);mix(seam,edge*.75)
def near(n):q=J[n+'L'];return np.sqrt((y-q[1])**2+(z-q[2])**2)
over=step(.15,.5,back)
for f in '2345':
    # Moulded guard over each knuckle and a smaller one over the middle joint.
    r=near('f'+f+'1');k=over*step(.0125,.0105,r);mix(pad*(1.0+.35*step(.010,.004,r))[...,None],k);mix(seam*.8,over*np.exp(-((r-.0125)/.0010)**2)*.8)
    r=near('f'+f+'2');mix(pad*1.15,over*step(.0085,.0070,r)*.9)
    # Reinforced fingertips with a stitched edge.
    a,b=J['f'+f+'3L'],J['f'+f+'2L'];u=a-b;u=u/np.linalg.norm(u);along=(np.stack([-x,y,z],-1)-a)@u;off=np.linalg.norm(np.stack([-x,y,z],-1)-a-along[...,None]*u,axis=-1)
    mine=step(.016,.012,off);mix(leather*.80,mine*step(.002,.004,along));mix(seam,mine*np.exp(-((along-.002)/.0009)**2)*.9)
# Closing strap around the wrist.
band=step(.943,.946,y)*step(.968,.965,y);mix(pad*1.25*(.85+.3*weave)[...,None],band);mix(seam*.7,(np.exp(-((y-.9445)/.0010)**2)+np.exp(-((y-.9665)/.0010)**2)).clip(0,1))
mix(base*.72,step(.978,.982,y))
col=np.where(ok[...,None],col,np.nan);img=np.nan_to_num(col)
# Bleed colour past the islands so that mipmaps show no edges.
mask=ok.astype(float)
def box(a):return sum(np.roll(a,(i,j),(0,1)) for i in (-1,0,1) for j in (-1,0,1))
for _ in range(14):
    k=box(mask);c=np.stack([box(img[...,i]*mask) for i in range(3)],-1);grow=(mask==0)&(k>0)
    img[grow]=c[grow]/k[grow][:,None];mask[grow]=1
img[mask==0]=base
img=img.clip(0,1)
Image.fromarray((img*255).astype('uint8')).resize((1024,512),Image.LANCZOS).save(out+'/guante.webp',quality=88)
print('cubierto',ok.mean())
