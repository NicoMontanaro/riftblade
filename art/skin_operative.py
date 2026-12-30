"""Original Riftblade field operator: compact glTF skin from the existing authored
limbs, soft fabric joint weights, color-baked armor, custom expedition backpack.
No third-party character mesh. Regenerate with python art/skin_operative.py.
"""
import json,struct, pathlib, math, io
from PIL import Image
import numpy as np
root=pathlib.Path(__file__).resolve().parent.parent
raw=(root/'art/operative-rigid.glb').read_bytes()
n=struct.unpack_from('<I',raw,12)[0]; old=json.loads(raw[20:20+n]); blob=raw[28+n:]
names=['body','head','armL','foreL','armR','foreR','thighL','shinL','thighR','shinR','footL','footR','pelvis']
pivot=np.array([[0,0,0],[0,1.56,0],[-.30,1.45,0],[-.39,1.17,0],[.30,1.45,0],[.39,1.17,0],[-.126,.96,0],[-.145,.52,-.005],[.126,.96,0],[.145,.52,-.005],[-.15,.13,0],[.15,.13,0],[0,.96,0]],np.float32)
parent=[-1,0,0,2,0,4,12,6,12,8,7,9,0]
def get(i):
 a=old['accessors'][i];v=old['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
 dtype={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']]
 return np.frombuffer(blob,dtype=dtype,count=a['count']*k,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k).copy()
chunks=[[],[],[]]
def add_chunk(pos,nor,ind,bi,color,kind,soft=False):
 pos=np.asarray(pos,np.float32);nor=np.asarray(nor,np.float32);ind=np.asarray(ind).reshape(-1).astype(np.uint32)
 c=np.array(color,np.float32);variation=(.93+.05*np.sin(pos[:,0]*43+pos[:,1]*29+pos[:,2]*47)+.04*np.sin(pos[:,1]*103));col=np.clip(variation[:,None]*c,0,1)
 j=np.zeros((len(pos),4),np.uint8);j[:,0]=bi;w=np.zeros((len(pos),4),np.float32);w[:,0]=1
 # Soft clothes carry the neighboring joint across each seam. Armor remains rigid.
 if soft and bi in [2,3,4,5,6,7,8,9]:
  upper=bi if bi in [2,4,6,8] else parent[bi];lower=upper+1;other=lower if bi==upper else upper
  dist=np.linalg.norm(pos-pivot[lower],axis=1)
  influence=.48*np.maximum(0,1-dist/.15)**1.4
  j[:,1]=other;w[:,0]=1-influence;w[:,1]=influence
  if bi==upper:
   attach=.40*np.maximum(0,1-np.linalg.norm(pos-pivot[upper],axis=1)/.14)**1.3
   j[:,2]=12 if bi in (6,8) else 0;w[:,2]=attach;w[:,0]-=attach
 # Belt and lower jacket follow the pelvis, but the upper torso/backpack
 # remain attached to the steady chest. The stretch is confined to the waist.
 if bi==0:
  blend=np.clip((1.17-pos[:,1])/.20,0,1)
  blend=blend*blend*(3-2*blend)
  blend*=np.clip((pos[:,2]+.28)/.10,0,1)
  j[:,1]=12;w[:,0]=1-blend;w[:,1]=blend
 # Ankle weights across the lower calf keep boots rigid while the fabric bends.
 if bi in (7,9):
  blend=np.clip((.245-pos[:,1])/.115,0,1)
  blend=blend*blend*(3-2*blend)
  j[:,3]=10 if bi==7 else 11
  w[:,:3]*=(1-blend[:,None]);w[:,3]=blend
 chunks[kind].append((pos,nor,ind,col,j,w))
# Updated muted outdoor equipment palette. Retain amber visor only.
colors=[[.20,.23,.18],[.22,.26,.23],[.115,.145,.145],[.30,.34,.33],[.20,.175,.13],[.09,.10,.09],[.26,.13,.085],[.89,.51,.10]]
for node in old['nodes']:
 name=node['name']
 if name not in names:continue
 bi=names.index(name)
 for p in old['meshes'][node['mesh']]['primitives']:
  m=p['material'];pos=get(p['attributes']['POSITION'])+pivot[bi]
  add_chunk(pos,get(p['attributes']['NORMAL']),get(p['indices']),bi,colors[m],2 if m==7 else 1 if m in [1,2,3] else 0,m in [0,4,5,6])
# Rounded cuboids are real curved meshes with bevel normals, not block panels.
def pack(center,dimensions,r,color,bi=0,kind=0,rot=0):
 half=np.array(dimensions)/2;inner=half-r;pts=[];norm=[];idx=[];N=5
 R=np.array([[math.cos(rot),0,math.sin(rot)],[0,1,0],[-math.sin(rot),0,math.cos(rot)]])
 for a in range(3):
  u=(a+1)%3;v=(a+2)%3
  for side in [-1,1]:
   base=len(pts)
   for y in range(N):
    for x in range(N):
     p=np.zeros(3);p[a]=side*half[a];p[u]=(x/(N-1)*2-1)*half[u];p[v]=(y/(N-1)*2-1)*half[v]
     q=np.clip(p,-inner,inner);d=p-q;d/=np.linalg.norm(d)
     pts.append(R@(q+d*r)+center);norm.append(R@d)
   for y in range(N-1):
    for x in range(N-1):
     i=base+y*N+x
     idx.extend([i,i+1,i+N+1,i,i+N+1,i+N] if side==1 else [i,i+N+1,i+1,i,i+N,i+N+1])
 add_chunk(pts,norm,idx,bi,color,kind)
# Layered expedition bag on the character's back (local -Z).
bag=[.16,.185,.13];strap=[.06,.08,.065];panel=[.21,.24,.17];trim=[.25,.22,.15]
pack([0,1.32,-.255],[.42,.53,.26],.055,bag)
pack([0,1.36,-.39],[.35,.35,.09],.032,panel)
pack([0,1.57,-.26],[.43,.12,.29],.044,panel)
pack([0,1.12,-.36],[.37,.17,.15],.035,bag)
for x in [-.155,.155]:
 pack([x,1.33,-.438],[.041,.36,.022],.009,strap)
 pack([x,1.39,-.457],[.062,.060,.031],.008,trim,kind=1)
 pack([x,1.45,.176],[.052,.29,.033],.01,strap)
 pack([x*1.45,1.19,-.25],[.15,.24,.18],.045,panel)
for y in [1.23,1.30,1.37]:
 pack([0,y,-.45],[.24,.018,.018],.004,strap)
pack([0,1.54,-.437],[.14,.052,.012],.004,[.36,.39,.27])
pack([0,1.54,-.449],[.067,.022,.009],.003,[.75,.52,.16])
# Raised zipper tracks and stitch lines, subtle at normal third-person distance.
for x in [-.121,.121]:
 pack([x,1.31,-.442],[.014,.25,.012],.003,trim)
 for y in np.linspace(1.205,1.42,10):pack([x,y,-.45],[.019,.008,.008],.002,strap)
pack([0,1.145,-.44],[.27,.014,.013],.004,trim)
pack([.075,1.145,-.45],[.034,.025,.01],.003,trim,kind=1)
for x in [-.20,.20]:
 pack([x,1.05,.16],[.10,.14,.09],.023,panel)
for bi,s in [(6,-1),(8,1)]:
 pack([s*.22,.79,-.035],[.12,.21,.18],.028,bag,bi)
 pack([s*.22,.86,.035],[.115,.04,.09],.009,panel,bi)
for bi,s in [(2,-1),(4,1)]:pack([s*.36,1.38,.027],[.13,.13,.19],.035,[.23,.28,.23],bi,1)
# Build compact skin; original unskinned weapons retained with their material data.
buf=bytearray();acc=[];views=[];meshes=[];nodes=[]
def put(a,typ,comp,target=None,bounds=False,normalized=False):
 a=np.ascontiguousarray(a);buf.extend(b'\0'*((-len(buf))%4));off=len(buf);buf.extend(a.tobytes());v={'buffer':0,'byteOffset':off,'byteLength':a.nbytes}
 if target:v['target']=target
 views.append(v);d={'bufferView':len(views)-1,'componentType':comp,'count':len(a),'type':typ}
 if normalized:d['normalized']=True
 if bounds:d.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
 acc.append(d);return len(acc)-1
mats=[{'name':n,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':m,'roughnessFactor':r},'doubleSided':False} for n,m,r in [('Woven equipment',.03,.88),('Ceramic plates',.28,.54),('Optic',.08,.35)]]
mats[2]['emissiveFactor']=[.35,.16,.02]
# Tileable fabric color and normal textures (deterministic, authored noise/weave).
def image_view(im):
 stream=io.BytesIO();im.save(stream,format='JPEG',quality=85);a=stream.getvalue()
 buf.extend(b'\0'*((-len(buf))%4));off=len(buf);buf.extend(a);views.append({'buffer':0,'byteOffset':off,'byteLength':len(a)})
 return {'bufferView':len(views)-1,'mimeType':'image/jpeg'}
N=256;Y,X=np.mgrid[0:N,0:N];rng=np.random.default_rng(9916)
weave=np.sin(X*math.pi/2)*np.cos(Y*math.pi/2)
noise=rng.normal(0,1,(N,N));cloud=np.sin(X*math.pi*4/N+np.sin(Y*math.pi*6/N))*np.cos(Y*math.pi*4/N)
base=np.clip(220+weave*12+noise*6+cloud*12,0,255).astype('u1')
fabric=Image.fromarray(np.stack([base,base,base],axis=-1),'RGB')
normal=np.stack([128+np.cos(X*math.pi/2)*9,128+np.cos(Y*math.pi/2)*9,np.full((N,N),253)],axis=-1).astype('u1')
images=[image_view(fabric),image_view(Image.fromarray(normal,'RGB'))]
mats[0]['pbrMetallicRoughness']['baseColorTexture']={'index':0}
mats[0]['normalTexture']={'index':1,'scale':.12}

pr=[]
for i,group in enumerate(chunks):
 if not group:continue
 pos,nor,inds,col,j,w=map(list,zip(*group));offs=np.cumsum([0]+[len(x) for x in pos[:-1]])
 pp=np.concatenate(pos);ii=np.concatenate([a+o for a,o in zip(inds,offs)])
 attrs={k:put(np.concatenate(a).astype(dt),typ,comp,34962,k=='POSITION') for k,a,dt,typ,comp in [('POSITION',pos,'<f4','VEC3',5126),('NORMAL',nor,'<f4','VEC3',5126),('JOINTS_0',j,'u1','VEC4',5121)]}
 # Cylindrical UV seam is harmless for tileable weave; keep 16-bit UVs in [0,1].
 if i==0:
  uv=np.stack([(np.arctan2(pp[:,0],pp[:,2])/(2*math.pi)+.5)%1,(pp[:,1]/1.9)%1],axis=-1)
  attrs['TEXCOORD_0']=put(np.rint(uv*65535).astype('<u2'),'VEC2',5123,34962,normalized=True)
 attrs['COLOR_0']=put(np.rint(np.concatenate(col)*255).astype('u1'),'VEC3',5121,34962,normalized=True)
 weights=np.rint(np.concatenate(w)*255).astype('u1');weights[:,0]=(255-weights[:,1:].astype('int32').sum(axis=1)).astype('u1')
 attrs['WEIGHTS_0']=put(weights,'VEC4',5121,34962,normalized=True)
 pr.append({'attributes':attrs,'indices':put(ii.astype('<u2'),'SCALAR',5123,34963),'material':i})
meshes.append({'name':'Expedition operator','primitives':pr})
for i,name in enumerate(names):
 p=pivot[i]-(pivot[parent[i]] if parent[i]>=0 else 0);node={'name':name,'translation':p.tolist()}
 children=[j for j,x in enumerate(parent) if x==i]
 if children:node['children']=children
 nodes.append(node)
nodes.append({'name':'OperatorSkin','mesh':0,'skin':0})
inv=np.tile(np.eye(4,dtype=np.float32).reshape(1,16),(len(names),1));inv[:,12:15]=-pivot
ib=put(inv.astype('<f4'),'MAT4',5126)
mats+=old['materials']
for node in old['nodes']:
 if node['name'] not in ('rifle','katana'):continue
 pp=[]
 for p in old['meshes'][node['mesh']]['primitives']:
  attrs={k:put(get(a).astype('<f4'),'VEC3',5126,34962,k=='POSITION') for k,a in p['attributes'].items()}
  pp.append({'attributes':attrs,'indices':put(get(p['indices']).reshape(-1).astype('<u2'),'SCALAR',5123,34963),'material':p['material']+3})
 nodes.append({'name':node['name'],'mesh':len(meshes)});meshes.append({'name':node['name'],'primitives':pp})
buf.extend(b'\0'*((-len(buf))%4))
g={'asset':{'version':'2.0','generator':'Riftblade Expedition Skin'},'scene':0,'scenes':[{'nodes':[0,len(names),len(names)+1,len(names)+2]}],'nodes':nodes,'meshes':meshes,'skins':[{'name':'Field operator','joints':list(range(len(names))),'skeleton':0,'inverseBindMatrices':ib}],'materials':mats,'images':images,'textures':[{'sampler':0,'source':0},{'sampler':0,'source':1}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}],'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]}
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*((-len(js))%4)
out=struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+buf
(root/'dist/extraction/operative.glb').write_bytes(out)
print('Skinned model:',len(out),'bytes, 13 joints, 3 body material batches')
