"""Bake plain field uniforms from the licensed operator atlas (body-space masks).
Usage: python3 art/bake_uniforms.py   Reads field-operator.glb, writes uniform-*.jpg."""
import json,struct,sys,io,numpy as np
from pathlib import Path
from PIL import Image
F=Path(sys.argv[1]);OUT=Path(sys.argv[2]);N=1024
b=F.read_bytes();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
C={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};S={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t=C[a['componentType']];k=S[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0) or t().nbytes*k
    raw=np.frombuffer(B,np.uint8)[o:];x=np.stack([raw[j*st:j*st+t().nbytes*k] for j in range(a['count'])]).copy().view(t).reshape(-1,k).astype(float)
    return x/np.iinfo(t).max if a.get('normalized') else x
def img(i):
    v=g['bufferViews'][g['images'][i]['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB').resize((N,N),Image.LANCZOS)
mat=g['materials'][0];tex=lambda t:g['textures'][t['index']]['source']
col=np.asarray(img(tex(mat['pbrMetallicRoughness']['baseColorTexture'])),float)/255;nor=np.asarray(img(tex(mat['normalTexture'])),float)/255*2-1
A=g['meshes'][0]['primitives'][0];at=A['attributes'];P=acc(at['POSITION']);UV=acc(at['TEXCOORD_0']);J=acc(at['JOINTS_0']);W=acc(at['WEIGHTS_0']);I=acc(A['indices']).astype(int).reshape(-1,3);names=[x['name'] for x in g['nodes']]
pos=np.full((N,N,3),np.nan);bone=np.full((N,N),-1);dom=J[np.arange(len(J)),W.argmax(1)].astype(int)
for t in I:
    q=UV[t]*N-.5;x0,y0=np.floor(q.min(0)-1).astype(int).clip(0,N-1);x1,y1=np.ceil(q.max(0)+1).astype(int).clip(0,N-1)
    X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));(ax,ay),(bx,by),(cx,cy)=q;d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
    if abs(d)<1e-9:continue
    u=((by-cy)*(X-cx)+(cx-bx)*(Y-cy))/d;v=((cy-ay)*(X-cx)+(ax-cx)*(Y-cy))/d;w=1-u-v;m=(u>-.35)&(v>-.35)&(w>-.35)
    new=m&np.isnan(pos[y0:y1+1,x0:x1+1,0])|((u>=0)&(v>=0)&(w>=0))
    pos[y0:y1+1,x0:x1+1][new]=(u[...,None]*P[t[0]]+v[...,None]*P[t[1]]+w[...,None]*P[t[2]])[new]
    k=np.stack([u,v,w],-1).argmax(-1);bone[y0:y1+1,x0:x1+1][new]=dom[t][k][new]
known=bone>=0;B_=lambda *ks:np.isin(bone,[names.index(k) for k in ks]);x,y,z=np.nan_to_num(pos).transpose(2,0,1)
def blur(a,r):
    f=np.exp(-2*(np.pi*r)**2*(np.fft.fftfreq(N)[:,None]**2+np.fft.rfftfreq(N)[None]**2))
    return np.fft.irfft2(np.fft.rfft2(a)*f,(N,N))
r_,g_,b_=col.transpose(2,0,1);L=.3*r_+.59*g_+.11*b_;mx=col.max(-1);mn=col.min(-1)
skin=blur(((r_>g_*1.16)&(r_>.30)&(r_-b_>.09)).astype(float),1.2)
# Surface relief: slope of the normal map gives seams and folds free of camouflage.
gx=np.gradient(blur(nor[...,0],.8),axis=1);gy=np.gradient(blur(nor[...,1],.8),axis=0);cav=np.clip((gx-gy)*2.2,-1,1)
w=blur(known.astype(float),10)+1e-3;loc=blur(np.where(known,L,0),10)/w;fine=np.clip(L/np.maximum(loc,.03),.5,1.8)
broad=np.clip(loc/np.median(L[known]),.55,1.35)**.35
relief=np.clip(fine**.30*broad*(1+.42*cav),.45,1.5)
grain=np.random.default_rng(4).normal(0,.018,(N,N));relief=relief*(1+grain)
torso=B_('body','pelvis');arm=B_('armL','armR','foreL','foreR');leg=B_('thighL','thighR','shinL','shinR','pelvis')&(y<1.03);foot=B_('footL','footR')|(B_('shinL','shinR')&(y<.20))
hand=B_('foreL','foreR')&(y<1.02);bare=B_('foreL','foreR')&(y<1.17);head=B_('head');helmet=head&(y>1.70);neck=head&~helmet
vest=torso&(y>1.03)&(y<1.53)&(np.abs(x)<.205);collar=torso&(y>=1.53)
sleeve=arm|(torso&(y>1.03)&~vest)
s=lambda m:blur(m.astype(float),1.3)[...,None]
dark=np.clip((.17-L)/.07,0,1)*(np.abs(mx-mn)<.05)   # rubber, buckles, goggles
def bake(name,shirt,pants,webbing,boots,cap,glove):
    out=col.copy();c=lambda h:np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
    for m,h in ((sleeve,shirt),(neck|collar,shirt),(leg,pants),(vest,webbing),(foot,boots),(bare if name=='irregular' else hand,glove),(helmet,cap)):
        if h is None:continue
        k=s(m);out=out*(1-k)+(c(h)*(relief[...,None]**(.45 if m is bare else 1)))*k
    keep=np.clip(skin*1.4,0,1)[...,None];out=out*(1-keep)+col*keep
    kd=(dark*.75)[...,None]*(1-s(sleeve|leg));out=out*(1-kd)+col*kd
    Image.fromarray((out.clip(0,1)*255).round().astype(np.uint8)).save(OUT/f'uniform-{name}.jpg',quality=87,optimize=True)
#            camisa   pantalón chaleco  botas    cabeza   guantes
bake('regular','5f6043','56563b','3f452f','4a4032',None,'34362c')
bake('irregular','b9b5a9','8f7a57','474d36','75603f','3b3a36','a98472')
print({k:int(v.sum()) for k,v in dict(sleeve=sleeve,leg=leg,vest=vest,foot=foot,helmet=helmet,hand=hand,neck=neck).items()})
