"""Arma dist/extraction/armas.glb con modelos de terceros (ver FREE-ASSETS.md, V145).
Uso: Blender -b --factory-startup --disable-autoexec --python art/build_v145_armas.py -- <carpeta de descargas> <temporal> <salida.glb>
Marco del juego: +Z el caño, +Y arriba, +X la izquierda del que tira; el gatillo cae en `at`."""
import bpy,bmesh,sys,os
import numpy as np
from mathutils import Vector,Matrix
SRC,TMP,OUT=sys.argv[sys.argv.index('--')+1:];AX={'x':Vector((1,0,0)),'y':Vector((0,1,0)),'z':Vector((0,0,1))}
os.makedirs(TMP,exist_ok=True)
ax=lambda s:AX[s[-1]]*(-1 if s[0]=='-' else 1)
SIZE=1024
def pix(img,size=SIZE):
    i=img.copy();i.scale(size,size);a=np.empty(size*size*4,np.float32);i.pixels.foreach_get(a);bpy.data.images.remove(i);return a.reshape(size,size,4)[:,:,:3].copy()
def save(name,a,data):
    h,w=a.shape[:2];i=bpy.data.images.new(name,w,h,alpha=False,is_data=data);b=np.ones((h,w,4),np.float32);b[:,:,:3]=np.clip(a,0,1);i.pixels.foreach_set(b.ravel());i.file_format='JPEG';i.filepath_raw=f'{TMP}/{name}.jpg';i.save(quality=86);bpy.data.images.remove(i)
def load(path):return bpy.data.images.load(path)
def grey(a):return a.mean(axis=2)
def orm(rough,metal,ao=None):return np.stack([ao if ao is not None else np.ones_like(rough),rough,metal],2)
def opened(path):
    if path.endswith('.blend'):bpy.ops.wm.open_mainfile(filepath=path,use_scripts=False)
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        if path.endswith('.fbx'):bpy.ops.import_scene.fbx(filepath=path)
        elif path.endswith('.obj'):bpy.ops.wm.obj_import(filepath=path)
        else:bpy.ops.import_scene.gltf(filepath=path)
    return {o.name:o for o in bpy.data.objects if o.type=='MESH'}
def baked(o,mods=()):
    for m in list(o.modifiers):
        if m.type not in mods:o.modifiers.remove(m)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());b=bmesh.new();b.from_mesh(e.to_mesh());b.transform(o.matrix_world);return b
def islands(b,d):
    # Loose pieces, seen through vertices split by the texture.
    key={};root=list(range(len(b.verts)));b.verts.ensure_lookup_table();b.verts.index_update()
    def f(i):
        while root[i]!=i:root[i]=root[root[i]];i=root[i]
        return i
    for v in b.verts:
        k=tuple(round(c/d) for c in v.co)
        if k in key:root[f(v.index)]=f(key[k])
        else:key[k]=v.index
    for e in b.edges:root[f(e.verts[0].index)]=f(e.verts[1].index)
    g={}
    for v in b.verts:g.setdefault(f(v.index),[]).append(v)
    return [(set(l),Vector([min(v.co[i] for v in l) for i in range(3)]),Vector([max(v.co[i] for v in l) for i in range(3)])) for l in g.values()]
READY={}   # weapon -> [(part, material, verts, faces, uvs, smooth)], in the frame of the game
def take(gun,part,mat,b,M,faces=None,ratio=1,uv=None,angle=40):
    b=b.copy()
    if faces is not None:
        b.faces.ensure_lookup_table();b.faces.index_update();bmesh.ops.delete(b,geom=[f for f in b.faces if f.index not in faces],context='FACES')
    b.transform(M);b.normal_update()
    if M.to_3x3().determinant()<0:bmesh.ops.reverse_faces(b,faces=b.faces)
    if uv:
        l=b.loops.layers.uv.active or b.loops.layers.uv.new('UVMap')
        for f in b.faces:
            n=f.normal;a=max(range(3),key=lambda i:abs(n[i]))
            for q in f.loops:
                c=q.vert.co;q[l].uv=(c.z*uv,(c.y if a==0 else c.x)*uv*1.0+(.37 if a==1 else 0)) if a!=2 else (c.x*uv,c.y*uv)
    # Verts stay split only where the texture is; normals come from the angle.
    bmesh.ops.triangulate(b,faces=b.faces);me=bpy.data.meshes.new(f'{gun}_{part}_{mat}');b.to_mesh(me);b.free()
    if ratio<1:
        o=bpy.data.objects.new('t',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=ratio;me2=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);me=me2
    lay=me.uv_layers.active;READY.setdefault(gun,[]).append((part,mat,[tuple(v.co) for v in me.vertices],[tuple(p.vertices) for p in me.polygons],[tuple(d.uv) for d in lay.data] if lay else None,angle))
def frame(fw,up,scale,trigger,at):
    F,U=ax(fw),ax(up);X=U.cross(F);R=Matrix((X,U,F)).to_4x4()
    return Matrix.Translation(Vector(at)-(R@Vector(trigger))*scale)@Matrix.Scale(scale,4)@R
PIVOT={}
def pivot(gun,part,p):PIVOT[gun,part]=tuple(p)
AT=(0,-.030,.050)

# Colt Detective Special
O=opened(f'{SRC}/revolver/detectivespecial46.blend');o=O['Revolver'];g={v.name:v.index for v in o.vertex_groups};I=bpy.data.images
who=[max(v.groups,key=lambda q:q.weight).group if v.groups and max(q.weight for q in v.groups)>.3 else -1 for v in o.data.vertices];mats=[p.material_index for p in o.data.polygons]
drum=[p.index for p in o.data.polygons if who[p.vertices[0]] in (g['Cylinder'],g['Hinge'])]
save('colt_c',pix(I['RevolverBaseColor.png']),False);save('colt_n',pix(I['RevolverNormals.png']),True);save('colt_r',orm(grey(pix(I['Roughness'])),grey(pix(I['Metalness.png'])),grey(pix(I['AO']))),True)
save('bala_c',pix(I['BulletBaseColor'],256),False);save('bala_n',pix(I['BulletNormal'],256),True);r=grey(pix(I['BulletRoughness'],256));save('bala_r',orm(r,np.full_like(r,.9)),True)
b=baked(o);M=frame('y','z',1,(0,.003,-.0075),(0,-.040,.155));D=set(drum);A=set(range(len(mats)))
take('colt','cuerpo','colt',b,M,{i for i in A-D if mats[i]==0});take('colt','drum','colt',b,M,{i for i in D if mats[i]==0});take('colt','shells','bala',b,M,{i for i in A if mats[i]==1})
H=[M@(o.matrix_world@v.co) for v in o.data.vertices if who[v.index]==g['Hinge']];print('bisagra',[(round(min(h[i] for h in H),4),round(max(h[i] for h in H),4)) for i in range(3)]);pivot('colt','drum',(0,min(h.y for h in H)+.004,sum(h.z for h in H)/len(H)))
C=[M@(o.matrix_world@v.co) for v in o.data.vertices if who[v.index]==g['Cylinder']];print('tambor',[(round(min(h[i] for h in C),4),round(max(h[i] for h in C),4)) for i in range(3)])

# Mosin-Nagant
def poly(name,sub,ims):
    for k in ims:
        a=lambda t:load(f'{SRC}/{sub}/textures/{k}_{t}_1k.jpg');save(f'{name}_c' if k==ims[0] else f'{name}2_c',pix(a('diff')),False)
        n=name if k==ims[0] else name+'2';i=a('nor_gl');i.colorspace_settings.name='Non-Color';save(n+'_n',pix(i),True);i=a('arm');i.colorspace_settings.name='Non-Color';save(n+'_r',pix(i),True)
N='bolt_action_rifle_7_62';O=opened(f'{SRC}/cerrojo/{N}.gltf');poly('mosin','cerrojo',[N,N+'_accesories']);M=frame('x','z',.92,(-.288,0,-.010),(0,-.030,.0347))
for part,k,m,q in (('cuerpo','','mosin',1),('cuerpo','_trigger','mosin',1),('bolt','_bolt_a','mosin',1),('bolt','_bolt_b','mosin',1),('cuerpo','_scope','mosin2',.45),('cuerpo','_wrap','mosin2',1)):take('mosin',part,m,baked(O[N+k]),M,ratio=q)
pivot('mosin','bolt',M@Vector((-.20,0,.0525)))
wood=pix(load(f'{SRC}/cerrojo/textures/{N}_diff_1k.jpg'));y=1024-306;t=wood[y:y+48,200:968];t=np.concatenate([t,t[::-1]],0);t=np.concatenate([t,t[:,::-1]],1)  # tile without seams
t=t*np.array([.62,.60,.62]);save('nogal_c',t[:, ::3],False)

# Walther P38
N='service_pistol';O=opened(f'{SRC}/pistola/{N}.gltf');poly('walther','pistola',[N]);M=frame('x','z',1,(.053,0,.026),(0,-.040,.155))
for part,k in (('cuerpo','_pistol_a'),('cuerpo','_hammer_a'),('cuerpo','_trigger_a'),('slide','_slide_a')):take('walther',part,'walther',baked(O[N+k]),M)

# M4A1
O=opened(f'{SRC}/m4/M4A1/M4A1.fbx');T=lambda k,d:(lambda i:(d and setattr(i.colorspace_settings,'name','Non-Color'),pix(i))[1])(load(f'{SRC}/m4/M4A1/M4A1_{k}.png'))
save('m4_c',T('Base_Color',0),False);save('m4_n',T('Normal',1),True);save('m4_r',orm(grey(T('Roughness',1)),grey(T('Metallic',1))),True);M=frame('y','z',1.06,(-.001,-.022,-.044),(0,-.030,.034))
for k,o in O.items():take('m4','magazine' if k=='Magazine' else 'cuerpo','m4',baked(o),M)

# AKM
O=opened(f'{SRC}/akm/akm54.blend');I=bpy.data.images;K=lambda k:pix(I['Material_'+k+'.png']);save('akm_c',K('BaseColor'),False);save('akm_n',K('Normal'),True);save('akm_r',orm(grey(K('Roughness')),grey(K('Metallic')),grey(K('AmbientOcclusion'))),True)
b=baked(O['AKM']);M=frame('y','z',.97,(0,-.133,-.047),(0,-.030,.055));mag=set()
for V,lo,hi in islands(b,1e-5):
    if lo.z<-.2 and hi.y<.12:mag|={f.index for v in V for f in v.link_faces}
b.faces.index_update();take('akm','magazine','akm',b,M,mag);take('akm','cuerpo','akm',b,M,{f.index for f in b.faces}-mag)

# Skorpion vz. 61, with its wire stock unfolded
O=opened(f'{SRC}/smg/smg_tris.obj');T=lambda k,d:(lambda i:(d and setattr(i.colorspace_settings,'name','Non-Color'),pix(i))[1])(load(f'{SRC}/smg/{k}.tga'))
d,s,gl=T('D',0),T('S',0),grey(T('G',1));m=np.clip((grey(s)-.10)/.18,0,1);save('vz61_c',d*(1-m[...,None])+np.maximum(d,s)*m[...,None],False);n=T('N',1);save('vz61_n',n,True);save('vz61_r',orm(1-gl*.92,m),True)
b=baked(next(iter(O.values())));b.faces.index_update();S=.025;stock,mag=set(),set();P=Vector((0,5.20,2.25));turn=Matrix.Translation(P)@Matrix.Rotation(np.pi,4,'X')@Matrix.Translation(-P)
for V,lo,hi in islands(b,2e-4):
    w={f.index for v in V for f in v.link_faces}
    if hi.y-lo.y>9.9 or (3.7<lo.y and hi.y<4.6 and lo.z>3.0 and lo.x*hi.x>0):stock|=w
    if lo.z<-3.4:mag|=w
M=frame('-y','z',S,(0,2.35,.20),(0,-.030,0));back=min((M@turn@v.co).z for f in b.faces if f.index in stock for v in f.verts);M=Matrix.Translation((0,0,-.2845-back))@M;print('vz61 gatillo z',(M@Vector((0,2.35,.2))).z)
take('vz61','cuerpo','vz61',b,M@turn,stock);take('vz61','magazine','vz61',b,M,mag);take('vz61','cuerpo','vz61',b,M,{f.index for f in b.faces}-stock-mag)

# Coach gun: no textures of its own; walnut and blued steel
O=opened(f'{SRC}/larga/Coachgun/IGA-Coach-Gun.blend');b=baked(O['Plane'],('MIRROR',));b.faces.index_update();M=frame('-y','z',.088,(0,.90,.28),(0,-.030,.0638));sets={k:set() for k in ('st','fo','ba','bo')}
for V,lo,hi in islands(b,1e-3):
    w={f.index for v in V for f in v.link_faces};k='st' if hi.y>4 else 'fo' if hi.y<-.2 and hi.z<.95 and hi.y-lo.y>2 else 'ba' if hi.y<.4 and hi.z>.97 and lo.y<-1 else 'bo';sets[k]|=w
take('coach','cuerpo','nogal',b,M,sets['st'],uv=3.2,angle=50);take('coach','cuerpo','pavon',b,M,sets['bo'],uv=4,angle=35);take('coach','barrels','nogal',b,M,sets['fo'],uv=3.2,angle=50);take('coach','barrels','pavon',b,M,sets['ba'],uv=4,angle=35);pivot('coach','barrels',M@Vector((0,-.28,.56)))

# Sawn-off double
O=opened(f'{SRC}/recortada/Shotgun/doubleBarrelLow.blend');M=frame('x','z',.115,(-1.16,.1055,-.30),(0,-.030,.050))
for k,o in O.items():
    names=[m.name.strip() for m in o.data.materials];mi=[names[p.material_index] for p in o.data.polygons]
    for n,m in (('Wood','nogal'),('Metal','pavon')):
        w={i for i,q in enumerate(mi) if q==n}
        if w:take('recortada','barrels' if k=='Cylinder' else 'cuerpo',m,baked(o),M,w,uv=3.2,angle=45)
pivot('recortada','barrels',M@Vector((-.12,.1055,-.12)))

# Scope and machete
O=opened(f'{SRC}/mira/scope.blend');I=bpy.data.images;K=lambda k:pix(I['Material.001_'+k+'.png'],512);save('mira_c',K('BaseColor'),False);save('mira_n',K('Normal'),True);save('mira_r',orm(grey(K('Roughness')),grey(K('Metallic'))),True)
take('mira','cuerpo','mira',baked(O['Scope']),frame('y','z',.86,(0,0,-.026),(0,0,0)))
O=opened(f'{SRC}/machete/machete.gltf');poly('machete','machete',['machete']);b=baked(O['machete']);print('machete',[(round(min(v.co[i] for v in b.verts),3),round(max(v.co[i] for v in b.verts),3)) for i in range(3)])
for z in np.arange(-.2,.55,.05):
    q=[v.co for v in b.verts if abs(v.co.z-z)<.03]
    if q:print('  z %.2f x %.3f..%.3f y %.3f..%.3f'%(z,min(c.x for c in q),max(c.x for c in q),min(c.y for c in q),max(c.y for c in q)))
# A machete de monte is broader than this one: the blade opens after the collar.
bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,0,.09),plane_no=(0,0,1))
bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,0,.125),plane_no=(0,0,1))
for v in b.verts:
    k=min(1,max(0,(v.co.z-.066)/.05));v.co.y*=1+.42*k*k*(3-2*k)
# The handle is as long as a hand and a bit.
for v in b.verts:
    if v.co.z<.066:v.co.z=.066+(v.co.z-.066)*.68
M=Matrix.Translation((0,.014,.268))
for z in (.075,.10,.13,.17,.21,.25,.29,.33,.37,.41,.45,.48,.505,.525,.538):
    y=[a.y+(c.y-a.y)*(z-a.z)/(c.z-a.z) for a,c in ((e.verts[0].co,e.verts[1].co) for e in b.edges) if (a.z-z)*(c.z-z)<0]
    print('perfil [%.3f,%.4f,%.4f]'%(z+.268,max(y)+.014,min(y)+.014))
take('machete','cuerpo','machete',b,M)

# One file: a node per weapon, its moving parts hung from their own pivots
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;MAT={}
def material(n):
    if n in MAT:return MAT[n]
    m=bpy.data.materials.new('arma '+n);m.use_nodes=True;N=m.node_tree;p=N.nodes['Principled BSDF'];MAT[n]=m
    def tex(k,data):
        t=N.nodes.new('ShaderNodeTexImage');t.image=load(f'{TMP}/{k}.jpg');t.image.colorspace_settings.name='Non-Color' if data else 'sRGB';return t
    if n=='pavon':p.inputs['Base Color'].default_value=(.045,.048,.055,1);p.inputs['Metallic'].default_value=.78;p.inputs['Roughness'].default_value=.36;return m
    N.links.new(tex(n+'_c',False).outputs[0],p.inputs['Base Color'])
    if n=='nogal':p.inputs['Metallic'].default_value=0;p.inputs['Roughness'].default_value=.52;return m
    s=N.nodes.new('ShaderNodeSeparateColor');N.links.new(tex(n+'_r',True).outputs[0],s.inputs[0]);N.links.new(s.outputs[1],p.inputs['Roughness']);N.links.new(s.outputs[2],p.inputs['Metallic'])
    q=N.nodes.new('ShaderNodeNormalMap');N.links.new(tex(n+'_n',True).outputs[0],q.inputs['Color']);N.links.new(q.outputs[0],p.inputs['Normal']);return m
swap=lambda c:(c[0],-c[2],c[1])
for gun,L in READY.items():
    root=bpy.data.objects.new(gun,None);sc.collection.objects.link(root);nodes={};groups={}
    for r in L:groups.setdefault((r[0],r[1]),[]).append(r)
    def node(part):
        if part not in nodes:
            e=bpy.data.objects.new(f'{gun}.{part}',None);sc.collection.objects.link(e);up=root;c=PIVOT.get((gun,part),(0,0,0))
            if part=='shells':up=node('drum');u=PIVOT[gun,'drum'];e.location=swap([-x for x in u])
            else:e.location=swap(c)
            e.parent=up;nodes[part]=e
        return nodes[part]
    n=0
    for (part,mat),R in groups.items():
        V,F,U=[],[],[]
        for r in R:k=len(V);V+=r[2];F+=[tuple(i+k for i in f) for f in r[3]];U+=r[4] or [(0,0)]*(3*len(r[3]))
        c=PIVOT.get((gun,part),(0,0,0));me=bpy.data.meshes.new(f'{gun}_{part}_{mat}');me.from_pydata([swap([v[i]-c[i] for i in range(3)]) for v in V],[],F);l=me.uv_layers.new(name='UVMap');l.data.foreach_set('uv',np.array(U,np.float32).ravel())
        b=bmesh.new();b.from_mesh(me);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-6);bmesh.ops.delete(b,geom=[f for f in b.faces if f.calc_area()<1e-12],context='FACES');b.to_mesh(me);b.free();me.materials.append(material(mat))
        for p in me.polygons:p.use_smooth=True
        me.set_sharp_from_angle(angle=np.radians(R[0][5]));e=bpy.data.objects.new(me.name,me);sc.collection.objects.link(e);e.parent=node(part);n+=len(me.polygons)
    A=[c for r in L for c in r[2]];print('=',gun,'tris',n,'x %.3f..%.3f y %.3f..%.3f z %.3f..%.3f'%tuple(q for i in range(3) for q in (min(c[i] for c in A),max(c[i] for c in A))),sorted(nodes),{k[1]:[round(x,3) for x in v] for k,v in PIVOT.items() if k[0]==gun})
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_yup=True,export_image_format='AUTO',export_animations=False,export_skins=False,export_extras=False)
print('salida',os.path.getsize(OUT))
