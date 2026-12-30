"""Package optimized CC0 retargeted mesh, with embedded source PBR textures."""
import io,json,struct,pathlib,os,numpy as np
from PIL import Image
root=pathlib.Path(__file__).resolve().parent.parent
source=pathlib.Path(os.environ.get('RIFT_SOURCE','/tmp/rift35/soldier.glb')).read_bytes()
size=struct.unpack_from('<I',source,12)[0];orig=json.loads(source[20:20+size]);binary=source[28+size:]
data=json.loads(pathlib.Path(os.environ.get('RIFT_INTERMEDIATE','/tmp/rift35/soldier-mesh.json')).read_text())
pos,nor,uv,j,w=map(np.asarray,zip(*data['vertices']))
b=bytearray();views=[];accessors=[]
def append(raw,target=None):
 b.extend(b'\0'*((-len(b))%4));off=len(b);b.extend(raw);v={'buffer':0,'byteOffset':off,'byteLength':len(raw)}
 if target:v['target']=target
 views.append(v);return len(views)-1
def acc(a,kind,ctype,target=None,norm=False,bounds=False):
 a=np.ascontiguousarray(a);d={'bufferView':append(a.tobytes(),target),'componentType':ctype,'count':len(a),'type':kind}
 if norm:d['normalized']=True
 if bounds:d.update(min=a.min(0).tolist(),max=a.max(0).tolist())
 accessors.append(d);return len(accessors)-1
attributes={'POSITION':acc(pos.astype('<f4'),'VEC3',5126,34962,bounds=True),'NORMAL':acc(nor.astype('<f4'),'VEC3',5126,34962),'TEXCOORD_0':acc(uv.astype('<f4'),'VEC2',5126,34962),'JOINTS_0':acc(j.astype('u1'),'VEC4',5121,34962)}
weights=np.rint(w*255).astype('u1');weights[:,0]=(255-weights[:,1:].astype('int32').sum(axis=1)).astype('u1')
attributes['WEIGHTS_0']=acc(weights,'VEC4',5121,34962,norm=True)
indices=np.asarray(data['indices']);assert len(pos)<65535
ind=acc(indices.astype('<u2'),'SCALAR',5123,34963)
images=[]
for texture_index in [0,1,2]:
 src=orig['images'][orig['textures'][texture_index]['source']];v=orig['bufferViews'][src['bufferView']];off=v.get('byteOffset',0)
 im=Image.open(io.BytesIO(binary[off:off+v['byteLength']])).convert('RGB')
 dim=1024 if texture_index==0 else 768 if texture_index==1 else 512
 im.thumbnail((dim,dim),Image.Resampling.LANCZOS)
 st=io.BytesIO();im.save(st,'JPEG',quality=87 if texture_index==0 else 83,optimize=True)
 images.append({'bufferView':append(st.getvalue()),'mimeType':'image/jpeg'})
old=(root/'dist/extraction/operative.glb').read_bytes();sz=struct.unpack_from('<I',old,12)[0];g0=json.loads(old[20:20+sz]);oldbin=old[28+sz:]
skin=g0['skins'][0].copy();a=g0['accessors'][skin['inverseBindMatrices']];v=g0['bufferViews'][a['bufferView']];off=v['byteOffset']+a.get('byteOffset',0)
inv=np.frombuffer(oldbin[off:off+13*64],dtype='<f4').reshape(13,16)
skin['inverseBindMatrices']=acc(inv,'MAT4',5126)
nodes=g0['nodes'][:14]
nodes[13]={'name':'FieldOperator','mesh':0,'skin':0}
g={'asset':{'version':'2.0','generator':'Riftblade V36 mobile retarget','copyright':'Grab3D CC0 1.0, retargeted for Riftblade'},'scene':0,'scenes':[{'nodes':[0,13]}],'nodes':nodes,'skins':[skin],'meshes':[{'name':'FieldOperator','primitives':[{'attributes':attributes,'indices':ind,'material':0}]}],'materials':[{'name':'Field uniform PBR','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicRoughnessTexture':{'index':2},'metallicFactor':.55,'roughnessFactor':1},'normalTexture':{'index':1,'scale':.78}}],'textures':[{'source':i,'sampler':0} for i in range(3)],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}],'images':images,'accessors':accessors,'bufferViews':views,'buffers':[{'byteLength':len(b)}]}
b.extend(b'\0'*((-len(b))%4));g['buffers'][0]['byteLength']=len(b)
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*((-len(js))%4)
out=struct.pack('<4sII',b'glTF',2,28+len(js)+len(b))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(b),b'BIN\0')+b
(root/'dist/extraction/field-operator.glb').write_bytes(out)
print('Field operative:',len(out),'bytes',len(pos),'vertices',len(indices)//3,'tris, bounds',pos.min(0),pos.max(0))
