"""Offline pack decoded CC0 tevy carbine to a normal glTF (no mobile transcoder)."""
import json,struct,pathlib,io
from PIL import Image
tmp=pathlib.Path('/tmp/rift35');g=json.loads((tmp/'rifle-decoded.json').read_text())
imgs={im['bufferView']:(i,im) for i,im in enumerate(g['images'])}
buf=bytearray()
for i,v in enumerate(g['bufferViews']):
 if i in imgs:
  k,im=imgs[i];pic=Image.frombytes('RGBA',(im.pop('width'),im.pop('height')),(tmp/f'image-{k}.rgba').read_bytes()).convert('RGB')
  dim=768 if k==2 else 512;pic.thumbnail((dim,dim),Image.Resampling.LANCZOS)
  f=io.BytesIO();pic.save(f,'JPEG',quality=86,optimize=True);data=f.getvalue();im['mimeType']='image/jpeg'
 else:data=(tmp/f'view-{i}.bin').read_bytes()
 buf.extend(b'\0'*((-len(buf))%4));v.update(buffer=0,byteOffset=len(buf),byteLength=len(data));buf.extend(data)
for t in g['textures']:t['source']=t.pop('extensions')['KHR_texture_basisu']['source']
for tag in ['extensionsUsed','extensionsRequired']:g[tag]=[x for x in g[tag] if x=='KHR_mesh_quantization']
buf.extend(b'\0'*((-len(buf))%4));g['buffers']=[{'byteLength':len(buf)}]
g['asset']['copyright']='tevy.dev CC0 1.0; offline mobile texture conversion'
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
out=struct.pack('<4sII',b'glTF',2,28+len(j)+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf
pathlib.Path('dist/extraction/field-carbine.glb').write_bytes(out);print(len(out))
