"""Ten coats out of the dapple grey: python3 art/horse/coats.py
Mane, tail, lower legs and the star are marked on the full mesh, painted into
its texture layout, and each coat is coloured from the light of the original."""
import json,pathlib,numpy as np,cv2
here=pathlib.Path(__file__).resolve().parent;src=here/'fuente';out=here.parent.parent/'dist/extraction';N=1024
h=json.loads((src/'horse.json').read_text());P=np.array(h['pos']).reshape(-1,3);U=np.array(h['uv']).reshape(-1,2);I=np.array(h['index']).reshape(-1,3);tail=np.array(h['tail'])
base=cv2.cvtColor(cv2.imread(str(src/'horse-1.jpg')),cv2.COLOR_BGR2RGB);base=cv2.resize(base,(N,N),interpolation=cv2.INTER_AREA).astype(float)/255;L=base.mean(2)
k=.99/.96;y,z,x=P[:,1]/k,P[:,2]/k,P[:,0]/k
s=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
soft=cv2.GaussianBlur(L,(0,0),3);uv=np.clip((U*N).astype(int),0,N-1);lum=soft[uv[:,1],uv[:,0]]
# Side view outline of the mane and forelock, in metres (z, y).
def inside(poly):
    r=np.zeros(len(P),bool);q=np.array(poly);j=len(q)-1
    for i in range(len(q)):
        c=((q[i,1]>y)!=(q[j,1]>y))&(z<(q[j,0]-q[i,0])*(y-q[i,1])/(q[j,1]-q[i,1]+1e-12)+q[i,0]);r^=c;j=i
    return r
mane=inside([(-.80,1.95),(-.68,1.96),(-.40,1.86),(-.18,1.62),(-.08,1.41),(-.13,1.22),(-.25,1.24),(-.46,1.30),(-.56,1.50),(-.62,1.70),(-.70,1.80)])*np.where(x>.01,s(.46,.58,lum),s(.60,.72,lum))
fore=((y>1.78)&(z<-.80)&(abs(x)<.055)&(z<-.86+(y-1.78)*.3))*.85
hair=np.maximum(np.maximum(mane,fore),s(.25,.5,tail)*(z>.66))
# A few passes over the mesh clean up stray specks.
for _ in range(4):
    a=np.zeros(len(P));n=np.zeros(len(P))
    for c in range(3):
        for d in range(3):np.add.at(a,I[:,c],hair[I[:,d]]);np.add.at(n,I[:,c],1)
    hair=a/np.maximum(n,1)
hair=s(.35,.65,hair);legs=1-s(.40,.66,y);star=(1-s(.020,.036,np.hypot(x*1.2,(y-1.775)*.8)))*(z<-.88)
mask=np.zeros((N,N,3),np.uint8);v=np.stack([hair,legs,star],1);tri=(v[I].mean(1)*255).astype(int).tolist();pts=np.round(U[I]*N*16-8).astype(np.int32)
for p,c in zip(pts,tri):cv2.fillConvexPoly(mask,p,c,cv2.LINE_8,4)
drawn=np.zeros((N,N),np.uint8)
for p in pts:cv2.fillConvexPoly(drawn,p,255,cv2.LINE_8,4)
for _ in range(6):
    g=cv2.dilate(mask,np.ones((3,3)));mask=np.where(drawn[...,None]>0,mask,g);drawn=cv2.dilate(drawn,np.ones((3,3)))
m=cv2.GaussianBlur(mask,(0,0),1.1).astype(float)/255;H,G,B=[m[...,i:i+1] for i in range(3)]
dark=(1-s(.16,.34,L))[...,None];t=(.4+.6*np.clip((L-.35)/.6,0,1))[...,None];fine=(L-cv2.GaussianBlur(L,(0,0),5))[...,None]
rgb=lambda c:np.array([c>>16&255,c>>8&255,c&255])/255
def coat(name,body,shade,points,mane,white=0,legs=1):
    c=rgb(shade)*(1-t)+rgb(body)*t;c=c*(1+1.3*fine);c=c*(1-G*legs)+rgb(points)*(.75+.5*t)*G*legs;hh=rgb(mane)*(.45+.85*t+1.8*fine);c=c*(1-H)+hh*H
    w=B*white*(1-H*.8);c=c*(1-w)+rgb(0xd9d0c3)*w;c=c*(1-dark)+base*.8*dark;save(name,c)
def save(name,c):cv2.imwrite(str(out/('horse-'+name+'.jpg')),cv2.cvtColor((np.clip(c,0,1)*255).astype(np.uint8),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_JPEG_QUALITY,88])
coat('bay',0x85502b,0x5a3219,0x1d1612,0x1b1512,1)
coat('chestnut',0x9d5a2e,0x74401f,0x7d4524,0xa06a3c,1,.5)
coat('dun',0xb8945f,0x8d6b40,0x2e231a,0x2a2019)
coat('black',0x322b29,0x1f1a19,0x171312,0x1a1615)
save('grey',base*.94)
# ---- Coats that depend on where on the horse a point is.
where=np.full((N,N,3),np.nan,np.float32);C=np.stack([x,y,z],1)[I].mean(1).astype(np.float32)
for p,c in zip(pts,C):cv2.fillConvexPoly(where,p,tuple(float(v) for v in c),cv2.LINE_8,4)
for _ in range(7):
    e=np.isnan(where[...,0]);q=np.nan_to_num(where,nan=-1e6).astype(np.float32);g=cv2.dilate(q,np.ones((3,3)));near=e&(g[...,0]>-1e5)
    where[near]=g[near]
X,Y,Z=[np.nan_to_num(where[...,i]) for i in range(3)]
wave=lambda sx,sy,sz,q:np.sin(X*sx+q)+np.sin(Y*sy+1.7*q+X*2.1)+np.sin(Z*sz+2.3*q+Y*1.3)
rough=.10*np.sin(X*47+Z*39)+.09*np.sin(Y*61-Z*33)
one=lambda v:np.clip(v,0,1)[...,None]
def patched(name,body,shade,mane,white,where_white,pmane=None,points=None):
    """White laid over a plain coat; hair over white turns white too."""
    w=one(where_white);c=rgb(shade)*(1-t)+rgb(body)*t;c=c*(1+1.3*fine)
    if points is not None:c=c*(1-G)+rgb(points)*(.75+.5*t)*G
    pale=rgb(white)*(.72+.30*t)*(1+.9*fine);c=c*(1-w)+pale*w
    hh=(rgb(mane)*(1-w)+rgb(pmane or white)*w)*(.55+.70*t+1.6*fine);c=c*(1-H)+hh*H
    b=B*(1-H*.8);c=c*(1-b)+rgb(0xe2dad0)*b;c=c*(1-dark)+base*.8*dark;save(name,c)
low=lambda a,b:1-s(a,b,Y+.03*np.sin(X*40+Z*31))
# Tobiano: big rounded patches crossing the back, four white legs.
patch=s(.02,.12,wave(3.1,3.4,5.6,.9)-.25+rough)
patched('tobiano',0x7c4527,0x532c18,0x2a1b13,0xe4dccf,np.maximum(patch*(Z>-.80),low(.62,.72)))
# Palomino: gold with a cream mane.
coat('palomino',0xc6a878,0x9a7c52,0xc2a67c,0xeadfc4,1,.6)
# Leopard: white, with dark spots thicker over the rump.
rng=np.random.default_rng(7);V=np.stack([x,y,z],1);pick=V[rng.choice(len(V),900,replace=False)];keep=[]
for v in pick:
    if v[1]>.45 and all(np.linalg.norm(v-o)>.085 for o in keep):keep.append(v)
sp=np.zeros((N,N))
for i,v in enumerate(keep):
    r=(.016+.022*rng.random())*(1.25 if v[2]>.15 else .85);d=np.sqrt((X-v[0])**2+((Y-v[1])*.85)**2+(Z-v[2])**2)*(1+.12*np.sin(X*70+Y*60+i));sp=np.maximum(sp,1-s(r*.75,r*1.1,d))
patched('moteado',0x3a2a22,0x261b16,0x4a3a30,0xe3dbcf,1-sp*.93,0xb9ab98,0x6d5a4b)
# Roan: white hairs mixed into red, head and legs left dark.
rs=np.random.default_rng(3).random((N,N));grain=cv2.GaussianBlur(rs,(0,0),.7);grain=(grain-grain.min())/(grain.max()-grain.min())
mix=.46*s(.38,.62,grain)+.16;keepd=np.maximum(1-s(-.80,-.62,Z),low(.50,.68))
patched('rosillo',0x7a4634,0x57301f,0x2a1c18,0xc9b6ae,mix*(1-keepd),0x3a2822,0x2b1d18)
# Dark bay with white stockings and a blaze.
sock=low(.30,.36);blaze=(1-s(.022,.036,np.abs(X)+.004*np.sin(Y*50)))*(Z<-.90)*(Y>1.30)
patched('calzado',0x4e2d1c,0x2c1810,0x15100e,0xe6ded2,np.maximum(sock,blaze),0x15100e,0x17110f)
n=cv2.resize(cv2.imread(str(src/'horse-0.jpg')),(N,N),interpolation=cv2.INTER_AREA);cv2.imwrite(str(out/'horse-normal.jpg'),n,[cv2.IMWRITE_JPEG_QUALITY,88])
