"""Garment textures: neutral cloth that the game tints, plus one camouflage.
usage: python3 -P textures.py SOURCES OUT_DIR"""
import sys,os
import numpy as np
from PIL import Image,ImageFilter,PngImagePlugin
Image.MAX_IMAGE_PIXELS=None;np.seterr(all="ignore");PngImagePlugin.MAX_TEXT_CHUNK=1<<28
X=sys.argv[1]+'/x/';O=sys.argv[2];C='clothes/'
def rgb(p,s):
    im=Image.open(X+p).convert('RGB');return np.asarray(im.resize((s,s),Image.LANCZOS),float)/255
def ground(a,bg):                                       # fill the unused atlas with nearby cloth
    m=np.abs(a-np.array(bg)).max(2)>.13;m=np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.MinFilter(3)))>0
    f=np.where(m[...,None],a,0);w=m.astype(float);out=a.copy()
    for r in (2,6,18,60):
        k=lambda z:np.asarray(Image.fromarray((np.clip(z,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r)),float)/255
        n=np.dstack([k(f[...,i]) for i in range(3)]);d=k(w)[...,None];hole=~m&(d[...,0]>.02);out[hole]=(n/np.maximum(d,1e-3))[hole];m=m|hole;f=np.where(m[...,None],out,0);w=m.astype(float)
    out[~m]=a[w>0].mean(0) if m.any() else .5;return out
def neutral(a,gain=.80,con=1):
    l=a@np.array([.3,.59,.11]);v=np.median(l);l=np.clip((l/v-1)*con+1,.12,1.6)*gain;return np.repeat(np.clip(l,0,1)[...,None],3,2)
def save(n,a,q=84):Image.fromarray((np.clip(a,0,1)*255).round().astype('u1')).save(f'{O}/{n}.webp',quality=q,method=6)
def noise(s,cell,seed):
    r=np.random.default_rng(seed).random((s//cell+3,)*2);return np.asarray(Image.fromarray((r*255).astype('u1')).resize(((s//cell+3)*cell,)*2,Image.BICUBIC),float)[:s,:s]/255
def camo(s):
    out=np.ones((s,s,3))*[.60,.53,.38]
    for i,(c,cell,t) in enumerate((([.36,.38,.22],46,.56),([.45,.36,.23],34,.62),([.24,.26,.16],26,.67),([.72,.66,.50],16,.74),([.17,.15,.11],14,.79))):
        n=.68*noise(s,cell,i*3+5)+.32*noise(s,max(6,cell//3),i*3+6);n=np.asarray(Image.fromarray((n*255).astype('u1')).resize((s,s*2),Image.BICUBIC),float)[:s]/255;out[n>t]=c
    return np.asarray(Image.fromarray((out*255).astype('u1')).filter(ImageFilter.GaussianBlur(.7)),float)/255
OR=(.94,.41,0);K=(0,0,0)
skin=rgb('skins/young_caucasian_male/young_lightskinned_male_diffuse.png',1024);save('piel',skin*[.90,.84,.80],88)
Image.open(X+'eyes/materials/brown_eye.png').convert('RGB').resize((256,256)).save(O+'/ojos.webp',quality=86)
for n,p in (('cejas','eyebrows/eyebrow001/eyebrow001.png'),('pelo','hair/short02/short02_diffuse.png')):Image.open(X+p).convert('RGBA').resize((256 if n=='cejas' else 512,)*2,Image.LANCZOS).save(f'{O}/{n}.webp',quality=86,method=6)
M=C+'mindfront_'
v=ground(rgb(M+'tactical_vest_male/Tactical_Vest.png',1024),OR);l=v@np.array([.3,.59,.11]);cl=l>.16;shade=np.where(cl,np.clip(l/np.median(l[cl]),.5,1.5),1)
save('chaleco',np.where(cl[...,None],(shade*.78)[...,None],v*1.1));cm=camo(1024);save('chaleco-camo',np.where(cl[...,None],cm*shade[...,None]*1.0,np.array([.34,.30,.22])*(.75+l*2)[...,None]),82)
j=ground(rgb(M+'male_trousers_1/M_Trousers_01.png',1024),OR);save('jean',neutral(j,.74,1.35),86)
save('cargo',neutral(ground(rgb(M+'male_trousers_2/M_Trousers_02.png',1024),OR),.80)*(.90+.2*noise(1024,40,2)[...,None]));
g=ground(rgb(M+'patrol_cap/Patrol_Cap.png',512),OR);save('gorra',np.repeat((.72+.22*(noise(512,5,4)-.5))[...,None],3,2)*np.clip((g.mean(2)/g.mean())[...,None],.9,1.1))
save('remera',neutral(rgb(C+'toigo_basic_tucked_t-shirt/T-shirt_basic.png',1024)));save('chomba',neutral(rgb(C+'namuhekam_male_polo_shirt/Polo_Base_Color.png',1024)))
save('camisa',neutral(rgb(C+'elvs_male_shirt_untucked_bd1/shirttietex1.png',1024))*(.90+.12*noise(1024,30,8)+.08*noise(1024,3,9))[...,None])
save('buzo',neutral(ground(rgb(C+'toigo_fisherman_sweater/shirt-knit.png',1024),K),.8,.8))
save('gorro',neutral(rgb(C+'elvs_slouchy_beanie1/herrinbonemens1.jpg',512),.7,.7));save('panuelo',np.repeat((.74+.20*(noise(512,4,11)-.5)+.10*(noise(512,60,12)-.5))[...,None],3,2))
for n,p in (('running','punkduck_running_shoes_01/runningshoes.png'),('tenis','punkduck_tennis_shoes/tennisshoes.png')):
    a=rgb(C+p,1024);hsat=a.max(2)-a.min(2);mark=np.asarray(Image.fromarray(((hsat>.16)*255).astype('u1')).filter(ImageFilter.MaxFilter(7)),float)>0;b=a.copy();y=np.arange(1024)[:,None]
    base=np.array([.17,.17,.19]) if n=='running' else np.array([.88,.88,.86]);b[mark&(y>560)]=base;b[mark&(y<=560)]=b[mark&(y<=560)].mean(1,keepdims=True)*.6       # plain, unbranded
    b[mark]=np.where(mark[...,None],b,0)[mark];save(n,ground(b,K) if n=='running' else b,84)
save('trekking',rgb(C+'shoes02/shoes02_diffuse.png',512))
for n,p in (('chaleco',M+'tactical_vest_male/Tactical_Vest_NRM.png'),('jean',M+'male_trousers_1/M_Trousers_01_NRM.png'),('cargo',M+'male_trousers_2/M_Trousers_02_NRM.png'),('chomba',C+'namuhekam_male_polo_shirt/Polo_Normal_OpenGL.png'),('buzo',C+'toigo_fisherman_sweater/shirt-knit-NORM.png'),('gorro',C+'elvs_slouchy_beanie1/herringnormals.jpg'),('pelo','hair/short02/short02_normal.png'),('tenis',C+'punkduck_tennis_shoes/tennisshoes_normals.png')):
    s=512 if n in('gorro','pelo','tenis') else 1024;Image.open(X+p).convert('RGB').resize((s,s),Image.LANCZOS).save(f'{O}/{n}-n.webp',quality=84,method=6)
print({f:os.path.getsize(O+'/'+f)//1024 for f in sorted(os.listdir(O))})
