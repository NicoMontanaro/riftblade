"""The distant body: every garment with a few triangles and its texture baked into
vertex colours, so that the game can join a whole outfit in a single mesh.
usage: python3 -P build_low.py TOOLS AGENT_DIR"""
import sys,os,json,struct,subprocess,tempfile
import numpy as np
from PIL import Image
TOOLS,A=map(os.path.abspath,sys.argv[1:3]);HERE=os.path.dirname(os.path.abspath(__file__))
MAP=dict(body_head='piel-curtido',body_hands='piel-curtido',body_arms='piel-curtido',body_legs='piel-curtido',vest_chaleco='chaleco',top_remera='remera',top_chomba='chomba',top_camisa='camisa',top_buzo='buzo',bottom_jean='jean',bottom_cargo='cargo',bottom_bermuda='cargo',shoes_running='running',shoes_tenis='tenis',shoes_trekking='trekking',head_gorra='gorra',head_gorro='gorro',head_casco='panuelo',mask_balaclava='panuelo',kit_cinto='panuelo',kit_rodilleras='panuelo')
N=dict(body_head=300,body_hands=200,body_arms=150,body_legs=160,vest_chaleco=560,top_remera=300,top_chomba=380,top_camisa=460,top_buzo=400,bottom_jean=360,bottom_cargo=420,bottom_bermuda=320,shoes_running=220,shoes_tenis=220,shoes_trekking=220,head_gorra=130,head_gorro=130,head_casco=200,mask_balaclava=240,kit_cinto=110,kit_rodilleras=180)
def glb(p):
    f=open(p,'rb').read();n=struct.unpack('<I',f[12:16])[0];g=json.loads(f[20:20+n]);b=f[28+n:];out={}
    def acc(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t={5126:'<f4',5120:'i1',5121:'u1',5123:'<u2',5125:'<u4'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];s=np.dtype(t).itemsize;o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',s*k)
        r=np.lib.stride_tricks.as_strided(np.frombuffer(b,'u1',(a['count']-1)*st+s*k,o),(a['count'],s*k),(st,1)).copy().view(t);return r.reshape(-1,k)
    for m in g['meshes']:
        q=m['primitives'][0];out[m['name']]={**{k:acc(v) for k,v in q['attributes'].items()},'i':acc(q['indices']).ravel().astype('u4')}
    return out
G=glb(A+'/agent.glb');T={**G,**{k:v for k,v in glb(A+'/pelo.glb').items()}}
for k in T:
    if k.startswith('hair_') and k!='hair_base' or k in('beard_completa','beard_larga'):
        MAP[k]={'hair_rapado':'rapado','beard_completa':'barba-completa','beard_larga':'barba-larga'}.get(k,'pelo-'+k[5:].replace('-baja',''));N[k]=220
tmp=tempfile.mkdtemp();job=[];use=[]
for k,tex in MAP.items():
    if k not in T or not os.path.exists(f'{A}/{tex}.webp'):print('sin',k);continue
    m=T[k];im=np.asarray(Image.open(f'{A}/{tex}.webp').convert('RGBA'),float)/255;h,w=im.shape[:2];uv=m['TEXCOORD_0'].astype(float)
    sm=np.asarray(Image.fromarray((im*255).astype('u1')).resize((max(1,w//12),max(1,h//12)),Image.BOX),float)/255;x=((uv[:,0]%1)*sm.shape[1]).astype(int)%sm.shape[1];y=((uv[:,1]%1)*sm.shape[0]).astype(int)%sm.shape[0];c=sm[y,x,:3]
    if k.startswith(('hair_','beard_')):a=im[...,3:]>.5;c=np.repeat(((im[...,:3]*a).sum((0,1))/max(a.sum(),1))[None],len(uv),0)
    m['c']=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    b=f'{tmp}/{len(use)}';m['i'].tofile(b+'.idx');m['POSITION'].astype('f4').tofile(b+'.pos');n=m['NORMAL'][:,:3]/127.;np.hstack([n,np.zeros((len(n),2))]).astype('f4').tofile(b+'.att');job.append(dict(base=b,name=k,tris=N[k],err=.2));use.append(k)
json.dump(job,open(tmp+'/job.json','w'));subprocess.run(['node',HERE+'/simplify.mjs',TOOLS,tmp+'/job.json'],check=True)
buf=bytearray();idx={}
def put(a):
    while len(buf)%4:buf.append(0)
    o=len(buf);buf.extend(a.tobytes());return o
tot=0
for i,k in enumerate(use):
    ix=np.fromfile(f'{tmp}/{i}.out','u4');u,inv=np.unique(ix,return_inverse=True);m=T[k];tot+=len(ix)//3
    idx[k]=dict(v=len(u),t=len(ix),p=put(m['POSITION'][u].astype('<f4')),n=put(np.pad(m['NORMAL'][u][:,:3],((0,0),(0,1))).astype('i1')),j=put(m['JOINTS_0'][u].astype('u1')),w=put(m['WEIGHTS_0'][u].astype('u1')),c=put(np.pad(np.round(m['c'][u]*255).astype('u1'),((0,0),(0,1)))),i=put(inv.astype('<u2').ravel()))
h=json.dumps(idx,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(A+'/bajo.bin','wb').write(struct.pack('<I',len(h))+h+bytes(buf));print(len(use),'piezas',tot,'tri',(len(h)+len(buf))//1024,'KB')
