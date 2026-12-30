"""Eight CC0 MakeHuman skins, each as a head crop at full detail plus a small body sheet.
usage: python3 -P skins.py SYSTEM_ASSETS OUT_DIR"""
import sys,os,glob
import numpy as np
from PIL import Image
S,O=sys.argv[1:3]
SK={'curtido':('middleage_caucasian_male',(198,154,125),.55),'joven':('young_caucasian_male2',(206,164,137),.50),'moreno':('middleage_asian_male',(178,131,99),.50),'mayor':('old_caucasian_male',(198,157,131),.6),
 'ella-joven':('young_caucasian_female2',(212,172,147),.22),'ella-madura':('middleage_asian_female',(203,160,133),.3),'ella-mayor':('old_caucasian_female',(205,167,145),.4),'ella-morena':('young_asian_female',(184,136,105),.25)}
from scipy.ndimage import gaussian_filter
def blur(a,r):return gaussian_filter(a,(r,r,0))
for n,(d,tone,lip) in SK.items():
    a=np.asarray(Image.open(glob.glob(f'{S}/skins/{d}/*.png')[0]).convert('RGB').resize((2048,2048),Image.LANCZOS),float)
    face=a[900:1240,1560:1900];m=np.median(face.reshape(-1,3),0);a=a*(np.array(tone)/m)
    h=a[350:1754,1290:2048].copy()                       # head island: u .63-1, v .171-.856
    lo=blur(h,14);h=lo+(h-lo)*1.28                       # pores, lids and wrinkles survive the distance
    red=np.clip(((h[...,0]-h[...,1])-(np.median(h[...,0]-h[...,1])+16))/26,0,1);y,x=np.mgrid[0:h.shape[0],0:h.shape[1]];box=np.clip(1-np.maximum(np.abs(x-(1864-1290))/60,np.abs(y-(1058-350))/90)**8,0,1);k=(blur((red*box)[...,None],2)[...,0]*lip)[...,None]
    h=h*(1-k)+(np.array(tone)*[.86,.72,.70])*k
    sheet=np.asarray(Image.fromarray(np.clip(a,0,255).astype('u1')).resize((512,512),Image.LANCZOS),float);out=np.full((1404,1270,3),tone,float);out[:,:758]=h;out[:512,758:]=sheet      # neck and mouth come from the small sheet
    Image.fromarray(np.clip(out,0,255).astype('u1')).save(f'{O}/cara-{n}.webp',quality=84,method=6)
    b=a.copy();b[900:1650,300:1000]=tone;Image.fromarray(np.clip(b,0,255).astype('u1')).resize((512,512),Image.LANCZOS).save(f'{O}/piel-{n}.webp',quality=82,method=6)
print({f:os.path.getsize(O+'/'+f)//1024 for f in sorted(os.listdir(O)) if f.startswith(('cara-','piel-'))})
