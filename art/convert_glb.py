import json, struct, collections, pathlib
root=pathlib.Path(__file__).resolve().parent.parent
data=json.loads((root/'dist/rig.json').read_text())
bin=bytearray(); access=[]; views=[]; meshes=[]; nodes=[]; mats=[]
def add(values,fmt,typ,component,n, target, bounds=False):
    while len(bin)%4:bin.append(0)
    st=len(bin); flat=[v for vec in values for v in vec] if n>1 else values
    bin.extend(struct.pack('<'+fmt*len(flat),*flat))
    views.append({'buffer':0,'byteOffset':st,'byteLength':len(bin)-st,'target':target})
    a={'bufferView':len(views)-1,'componentType':component,'count':len(values),'type':typ}
    if bounds:a.update(min=[min(v[i] for v in values) for i in range(n)],max=[max(v[i] for v in values) for i in range(n)])
    access.append(a);return len(access)-1
def mat(rgb,emit):
    name=str((rgb,emit))
    for i,m in enumerate(mats):
        if m['name']==name:return i
    rough=.7 if sum(rgb)<.7 else .42
    m={'name':name,'pbrMetallicRoughness':{'baseColorFactor':[*rgb,1.0],'metallicFactor':.4 if not emit else .1,'roughnessFactor':rough},'doubleSided':True}
    if emit:m['emissiveFactor']=list(rgb)
    mats.append(m);return len(mats)-1
for name,model in data.items():
    a=model['vertices']; groups=collections.defaultdict(list)
    for i in range(0,len(a),30):
        c=tuple(a[i+6:i+9]);em=a[i+9];groups[(c,em)].extend(tuple(a[j:j+6]) for j in (i,i+10,i+20))
    prim=[]
    for (c,em),verts in groups.items():
        d={};pos=[];norm=[];idx=[]
        for v in verts:
            if v not in d:d[v]=len(pos);pos.append(v[:3]);norm.append(v[3:])
            idx.append(d[v])
        p=add(pos,'f','VEC3',5126,3,34962,True);n=add(norm,'f','VEC3',5126,3,34962);ind=add(idx,'H','SCALAR',5123,1,34963)
        prim.append({'attributes':{'POSITION':p,'NORMAL':n},'indices':ind,'material':mat(c,em)})
    meshes.append({'name':name,'primitives':prim});nodes.append({'name':name,'mesh':len(meshes)-1,'extras':{'pivot':model['pivot']}})
g={'asset':{'version':'2.0','generator':'Riftblade original Blender rig'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':meshes,'materials':mats,'accessors':access,'bufferViews':views,'buffers':[{'byteLength':len(bin)}]}
js=json.dumps(g,separators=(',',':')).encode();js+=b' '*((-len(js))%4);bin.extend(b'\0'*((-len(bin))%4))
out=struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(bin))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bin),b'BIN\0')+bin
(root/'dist/rig.glb').write_bytes(out);print('GLB',len(out),'bytes')
