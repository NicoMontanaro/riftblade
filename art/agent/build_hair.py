"""Haircuts and beards for the player, on the head of build_agent.py.
usage: python3 -P build_hair.py SOURCES TOOLS OUT_DIR   (same sources, plus the
MakeHuman packs "system assets" and "bodyparts05", both CC0)
Writes pelo.glb and one grey texture with transparency per piece; the game tints
them. Shaved hair and short beards are layers of strands grown from the skin."""
import sys,os
import numpy as np
from PIL import Image
code=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_agent.py')).read()
setup,rest=code.split("piece('body.head'");pack=rest.split('# --- reduce and pack')[1]
exec(setup)
# --- cuts and long beards made of hair cards --------------------------------
CUTS=(('hair.corto','hair/short01',2600),('hair.clasico','hair/short02',3000),('hair.costado','hair/short03',3000),('hair.peinado','hair/short04',3000),('hair.colita','hair/ponytail01',4200),('beard.completa','clothes/grinsegold_beard_sigmund_wip',None),('beard.larga','clothes/rehmanpolanski_beard_viking',4200))
if WOMAN:CUTS=(('hair.colita','hair/ponytail01',4200),('hair.trenza','hair/braid01',4200),('hair.largo','hair/long01',4200))
if KID:CUTS=(('hair.corto','hair/short01',2600),('hair.costado','hair/short03',2600))+CUTS
for name,folder,tris in CUTS:
    P,w,vt,F=clothes(folder);P=pose(P,w);jw=np.zeros((len(P),len(JOINTS)));jw[:,JI['head']]=1
    if name=='hair.colita':
        # Below the nape the tail rests on the back instead of crossing the vest.
        k=np.clip((1.56-P[:,1])/.12,0,1);P[:,2]-=.055*k
    piece(name,P,jw,vt,F,tris,.012)
    # Under a cap only what hangs below its edge is left.
    if WOMAN and name in('hair.colita','hair.trenza'):piece(name+'-baja',P,jw,vt,[f for f in F if all(P[q[0]-1,1]<1.700 for q in f[1])],tris,.012)
# --- strands grown from the skin ---------------------------------------------
CZ=.030;Y0,Y1=1.535,1.815;ROWS=5
# On a child the same lines are drawn with the head brought to adult size.
HP=(BP-[0,1.45,0])*(KID/.95 if KID else 1)+[0,1.45,0]
ang=lambda P:np.arctan2(P[:,0],P[:,2]-CZ)
ear=np.clip((np.abs(HP[:,0])-.0745)/.004,0,1)*np.clip((.070-HP[:,2])/.012,0,1)*np.clip((HP[:,1]-1.615)/.012,0,1)*np.clip((1.712-HP[:,1])/.008,0,1)*np.clip((HP[:,2]+.030)/.012,0,1)
def grow(name,ok,heights,drop):
    F=part(ok);A=ang(HP);U0=A/(2*np.pi)+.5;V0=(HP[:,1]-Y0)/(Y1-Y0)
    allP=[];allN=[];allJ=[];uv=[];G2=[];n=len(BP)
    for r,h in heights:
        off=len(uv);seen={}
        for g,c in F:
            i=[q[0]-1 for q in c];u=U0[i].copy()
            if u.max()-u.min()>.5:u[u<.5]+=1
            row=[]
            for v,a in zip(i,u):
                key=(v,round(float(a),5))
                if key not in seen:seen[key]=len(uv)+1;uv.append((a,1-(r+1-np.clip(V0[v],.004,.996))/ROWS))
                row.append((v+1+n*len(allP),seen[key]))
            G2.append((g,row))
        k=np.array([0,-drop*h,0]);allP.append(BP+BNn*h+k);allN.append(BNn);allJ.append(BJ)
    piece(name,np.vstack(allP),np.vstack(allJ),np.array(uv),G2,N=np.vstack(allN))
head_only=arm<.05
skull=lambda i:head_only[i] and HP[i,1]>1.585 and ear[i]<.4 and HP[i,1]>(1.735 if abs(ang(HP[i:i+1])[0])<.70 else 1.700 if abs(ang(HP[i:i+1])[0])<1.05 else 1.585)
jaw=lambda i:head_only[i] and 1.540<BP[i,1]<1.715 and BP[i,2]>.022 and ear[i]<.4 and abs(ang(BP[i:i+1])[0])<1.75
grow('hair.base',skull,[(0,.0005)],0);grow('hair.rapado',skull,[(1,.0012),(2,.0021),(3,.0030),(4,.0039)],.2)
grow('beard.base',jaw,[(0,.0005)],0);grow('beard.corta',jaw,[(1,.0015),(2,.0029),(3,.0043),(4,.0057)],.5)
for p in PIECES:
    k={'beard.base':1700,'beard.corta':6800,'hair.base':924,'hair.rapado':3696}.get(p['name'])
    if k:p['tris']=k;p['err']=.004
# --- card textures: strand detail in grey, transparency kept -------------------
def grey(path,name,s=512,gain=.72,con=1.0):
    a=np.asarray(Image.open(X+path).convert('RGBA').resize((s,s),Image.LANCZOS),float)/255;l=a[...,:3]@np.array([.3,.59,.11]);m=a[...,3]>.4;v=np.median(l[m]);l=np.clip(((l/v-1)*con+1)*gain,.10,1)
    l[~m&(a[...,3]<.05)]=gain*.8;o=np.dstack([l,l,l,a[...,3]]);Image.fromarray((o*255).astype('u1')).save(f'{OUT}/{name}.webp',quality=84,method=6,exact=True)
if KID:PIECES[:]=[p for p in PIECES if p['name']!='hair.rapado' and not p['name'].startswith('beard')]
exec('# '+pack.replace("'/chico.glb'","'/pelo-chico.glb'").replace("'/agent.glb'","'/pelo.glb'").replace("'/mujer.glb'","'/pelo-mujer.glb'"))
if KID:sys.exit()
if WOMAN:
    for n,p in (('trenza','braid01/braid01'),('largo','long01/long01')):grey('hair/'+p+'_diffuse.png','pelo-'+n)
    sys.exit()
# --- strand textures ----------------------------------------------------------
W2,H2=1024,360;rng=np.random.default_rng(4)
u=(np.arange(W2)+.5)/W2;a=(u-.5)*2*np.pi;y=Y0+(1-(np.arange(H2)+.5)/H2)*(Y1-Y0);AA,YY=np.meshgrid(np.abs(a),y)
st=lambda lo,hi,v:(lambda t:t*t*(3-2*t))(np.clip((v-lo)/(hi-lo),0,1))
wob=np.asarray(Image.fromarray((rng.random((24,64))*255).astype('u1')).resize((W2,H2),Image.BICUBIC),float)/255-.5
line=np.interp(AA,[0,.35,.75,.95,1.12,1.30,1.42,1.60],[1.768,1.766,1.760,1.742,1.722,1.690,1.668,1.660])+wob*.006
nape=np.interp(AA,[1.45,1.6,1.9,2.2,2.6,3.15],[1.668,1.690,1.685,1.632,1.612,1.606])+wob*.006
skullM=st(-.003,.006,YY-line)*np.where(AA>1.45,st(-.004,.014,YY-nape),1)*(.55+.45*st(1.660,1.745,YY))
top=np.interp(AA,[0,.10,.24,.33,.50,.80,1.10,1.32,1.45],[1.6465,1.6475,1.643,1.628,1.630,1.640,1.658,1.690,1.700])+wob*.005
low=np.interp(AA,[0,.5,1.0,1.4,1.7],[1.552,1.555,1.582,1.612,1.63])+wob*.008
lips=((AA/.235)**2+((YY-1.6185)/.0105)**2)
beardM=st(-.002,.005,top-YY)*st(-.003,.012,YY-low)*st(.9,1.35,lips)*(1-st(1.38,1.50,AA))
corner=np.interp(YY,[1.55,1.60,1.625,1.65],[.20,.27,.31,.27])+wob*.03
goatM=beardM*(1-st(-.03,.03,AA-corner));stacheM=goatM*st(1.6215,1.6255,YY)
def strands(M,name,length,lean):
    """Row 0 is the shadow of the roots, blended. Rows 1 to 4 are cut through
    the hairs, thinner towards the tips."""
    img=np.zeros((H2*ROWS,W2,4));n=int(W2*H2/9);xs=rng.integers(0,W2,n);ys=rng.integers(0,H2,n);tall=rng.random(n);tone=.62+.38*rng.random(n)
    keep=rng.random(n)<M[ys,xs];xs,ys,tall,tone=xs[keep],ys[keep],tall[keep],tone[keep];L=np.zeros((H2,W2));dots=np.zeros((H2,W2))
    for k in range(length):
        X=(xs+np.round(lean*k*(tall-.5)).astype(int))%W2;Y=np.minimum(ys+k,H2-1);dots[Y,X]=np.maximum(dots[Y,X],1-.5*k/length)
    img[:H2,:,:3]=.60;img[:H2,:,3]=np.clip(M*(.42+.46*dots),0,1)
    for r in range(1,ROWS):
        alpha=np.zeros((H2,W2));col=np.full((H2,W2),.66);sel=tall>(r-1)*.21;x,yy,t=xs[sel],ys[sel],tone[sel]
        for k in range(length+2-r//2):
            X=(x+np.round(lean*(k+r)*(tall[sel]-.5)).astype(int))%W2;Y=np.minimum(yy+k+r,H2-1);alpha[Y,X]=1;col[Y,X]=t*(.72+.09*r)
            if r<3:alpha[Y,(X+1)%W2]=1;col[Y,(X+1)%W2]=t*(.68+.09*r)
        img[H2*r:H2*(r+1),:,:3]=col[...,None];img[H2*r:H2*(r+1),:,3]=alpha
    Image.fromarray((img.clip(0,1)*255).astype('u1')).save(f'{OUT}/{name}.webp',quality=80,method=6,exact=True)
strands(skullM,'rapado',4,.6);strands(beardM,'barba',7,1.1);strands(goatM,'candado',7,1.1);strands(stacheM,'bigote',7,1.4)
for n,p in (('corto','hair/short01/short01_diffuse.png'),('clasico','hair/short02/short02_diffuse.png'),('costado','hair/short03/short03_diffuse.png'),('peinado','hair/short04/short04_diffuse.png'),('colita','hair/ponytail01/ponytail01_diffuse.png'),('completa','clothes/grinsegold_beard_sigmund_wip/Material_Diffuse_Color1_d.png'),('larga','clothes/rehmanpolanski_beard_viking/BeardViking.png')):grey(p,'pelo-'+n if n not in('completa','larga') else 'barba-'+n)
