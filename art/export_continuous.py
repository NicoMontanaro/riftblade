"""Bind the continuous authored mesh to the existing Riftblade rig.
Run after Blender art/build_continuous.py.
"""
import json,struct,pathlib,math,io
import numpy as np
from PIL import Image
root=pathlib.Path(__file__).resolve().parent.parent
data=json.loads(pathlib.Path('/tmp/rift-continuous.json').read_text())
names=['body','head','armL','foreL','armR','foreR','thighL','shinL','thighR','shinR','footL','footR','pelvis']
pivot=np.array([[0,0,0],[0,1.56,0],[-.30,1.45,0],[-.39,1.17,0],[.30,1.45,0],[.39,1.17,0],[-.126,.96,0],[-.145,.52,-.005],[.126,.96,0],[.145,.52,-.005],[-.15,.13,0],[.15,.13,0],[0,.96,0]],np.float32)
parent=[-1,0,0,2,0,4,12,6,12,8,7,9,0]
chunks=[[],[],[]]
def sm(x,a,b):
 t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def add(r,kind,role):
 pos=np.asarray(r['pos'],np.float32);nor=np.asarray(r['nor'],np.float32);ind=np.asarray(r['ind'],np.uint32)
 x,y,z=pos.T;xx=np.abs(x);n=len(x);wfull=np.zeros((n,13),np.float32);wfull[:,0]=1
 if role=='core':
  # Smooth transition across hip, shoulder, elbow, knee and ankle.
  leg=1-sm(y,.86,1.085);arm=sm(xx,.235,.35)*sm(y,.80,.96)*(1-sm(y,1.49,1.58))
  arm=np.minimum(arm,1-leg);head=sm(y,1.51,1.64);pelvis=(1-sm(y,1.01,1.20))*(1-leg)*(1-arm)
  wfull[:,0]=np.maximum(0,1-leg-arm-head-pelvis);wfull[:,12]=pelvis;wfull[:,1]=head
  for side,up,low,th,sh,ft in [(-1,2,3,6,7,10),(1,4,5,8,9,11)]:
   sideW=(x<0) if side<0 else (x>=0)
   wrist=1-sm(y,1.09,1.25);ankle=1-sm(y,.12,.245);shin=1-sm(y,.435,.605)
   wfull[:,up]=arm*sideW*(1-wrist);wfull[:,low]=arm*sideW*wrist
   wfull[:,th]=leg*sideW*(1-shin);wfull[:,sh]=leg*sideW*shin*(1-ankle);wfull[:,ft]=leg*sideW*shin*ankle
  # Base outfit: muted field jacket, charcoal trousers, gloves and boots.
  c=np.tile([.22,.255,.188],(n,1));pants=(y<.99)&(xx<.29);c[pants]=[.14,.165,.14]
  boots=y<.235;c[boots]=[.075,.082,.074];soles=y<.064;c[soles]=[.042,.044,.041]
  gloves=(xx>.32)&(y<.965)&(y>.81);c[gloves]=[.079,.085,.075]
  hood=y>1.56;c[hood]=[.175,.198,.15]
  # softly blended cloth weathering, boot cuff and knee wear
  fac=.92+.055*np.sin(y*47+x*31+z*19)+.026*np.cos(y*113+z*61)
  c*=fac[:,None]
 elif role=='bag':
  c=np.tile([.19,.22,.145],(n,1))
  # A sewn seam on the back, shaded panel, single zipper strip.
  seam=(np.abs(xx-.148)<.012)&(z<-.34)&(y>1.12)&(y<1.51)
  c[seam]=[.095,.12,.08];c[(y>1.53)]=[.155,.183,.12]
  c*= (.95+.035*np.sin(y*91+z*55))[:,None]
 elif role=='lens':
  wfull[:,0]=0;wfull[:,1]=1;c=np.tile([.035,.071,.080],(n,1))
 else:
  c=np.tile([.105,.136,.108],(n,1))
  mask=y>1.60;wfull[mask,0]=0;wfull[mask,1]=1;c[mask]=[.066,.075,.063]
  front=(z>.16)&(y<1.50);c[front]=[.145,.17,.13]
  if y.max()<1.1:c[:]=[.17,.19,.13];wfull[:,0]=0;wfull[:,12]=1
  elif z.mean()<-.25:c[:]=[.088,.091,.070]
 j=np.argsort(-wfull,axis=1)[:,:4].astype('u1');w=np.take_along_axis(wfull,j,axis=1);w/=np.maximum(w.sum(axis=1,keepdims=True),1e-8)
 chunks[kind].append((pos,nor,ind,np.clip(c,0,1),j,w))
add(data['core'],0,'core');add(data['bag'],0,'bag')
for r in data['gear']:add(r,1,'gear')
add(data['lens'],2,'lens')
buf=bytearray();acc=[];views=[];meshes=[];nodes=[]
def put(a,typ,comp,target=None,bounds=False,normalized=False):
 a=np.ascontiguousarray(a);buf.extend(b'\0'*((-len(buf))%4));off=len(buf);buf.extend(a.tobytes());v={'buffer':0,'byteOffset':off,'byteLength':a.nbytes}
 if target:v['target']=target
 views.append(v);d={'bufferView':len(views)-1,'componentType':comp,'count':len(a),'type':typ}
 if normalized:d['normalized']=True
 if bounds:d.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
 acc.append(d);return len(acc)-1
mats=[{'name':n,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':m,'roughnessFactor':r},'doubleSided':False} for n,m,r in [('Woven equipment',.03,.88),('Vest and fasteners',.12,.68),('Goggle lens',.30,.24)]]
mats[2]['emissiveFactor']=[.005,.012,.014]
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
# Export original weapons with a material-grouped indexed mesh, not separate objects.
wa=[('Receiver finish',.48,.45,[.16,.185,.19]),('Brushed steel',.82,.29,[.40,.46,.47]),('Polymer grip',.02,.83,[.065,.073,.067])]
for name,metal,rough,color in wa:mats.append({'name':name,'pbrMetallicRoughness':{'baseColorFactor':color+[1],'metallicFactor':metal,'roughnessFactor':rough}})
for weapon in ['rifle','katana']:
 pp=[]
 for material in [2,3,5]:
  group=[r for r,m in data[weapon] if m==material]
  if not group:continue
  pos=[np.asarray(r['pos'],'<f4') for r in group];norm=[np.asarray(r['nor'],'<f4') for r in group]
  offsets=np.cumsum([0]+[len(p) for p in pos[:-1]])
  ii=np.concatenate([np.asarray(r['ind'],'<u2')+o for r,o in zip(group,offsets)])
  attrs={'POSITION':put(np.concatenate(pos),'VEC3',5126,34962,True),'NORMAL':put(np.concatenate(norm),'VEC3',5126,34962)}
  pp.append({'attributes':attrs,'indices':put(ii.astype('<u2'),'SCALAR',5123,34963),'material':3+[2,3,5].index(material)})
 nodes.append({'name':weapon,'mesh':len(meshes)});meshes.append({'name':weapon,'primitives':pp})
buf.extend(b'\0'*((-len(buf))%4))
g={'asset':{'version':'2.0','generator':'Riftblade Continuous Field Operator'},'scene':0,'scenes':[{'nodes':[0,len(names),len(names)+1,len(names)+2]}],'nodes':nodes,'meshes':meshes,'skins':[{'name':'Field operator','joints':list(range(len(names))),'skeleton':0,'inverseBindMatrices':ib}],'materials':mats,'images':images,'textures':[{'sampler':0,'source':0},{'sampler':0,'source':1}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}],'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]}
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*((-len(js))%4)
out=struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+buf
(root/'dist/extraction/operative.glb').write_bytes(out)
print('Skinned model:',len(out),'bytes, 13 joints, 3 body material batches')
