import bpy, math, json, os
from mathutils import Vector
from math import pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
outdir=os.path.abspath('dist')
def mat(name,hex,metal=.2,rough=.55):
    v=tuple(int(hex[i:i+2],16)/255 for i in (0,2,4))
    m=bpy.data.materials.new(name);m.diffuse_color=(*v,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*v,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
    return m
cloth=mat('Ballistic woven fabric','343b41',.08,.83)
armor=mat('Gunmetal ceramic armor','505b62',.60,.37)
plate=mat('Dark forged steel','242d33',.78,.32)
edge=mat('Brushed titanium','929a9a',.75,.31)
rubber=mat('Matte black grip','1b2024',.05,.88)
amber=mat('Amber optic','f8b054',.3,.20)
red=mat('Oxide red fabric','75382f',.03,.79)
leather=mat('Worn leather','38302b',.1,.8)
groups={}
def part(obj,group,material):
    obj.data.materials.clear();obj.data.materials.append(material);groups.setdefault(group,[]).append(obj)
    obj.name=group+'_'+str(len(groups[group]));return obj
def uv(loc,scale,group,m,seg=12,rings=8):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=loc);o=bpy.context.object;o.scale=scale
    for p in o.data.polygons:p.use_smooth=True
    return part(o,group,m)
def bevel(loc,size,group,m,r=.04,rotation=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if rotation:o.rotation_euler=rotation
    mod=o.modifiers.new('machined edges','BEVEL');mod.width=r;mod.segments=2
    o.modifiers.new('weighted normals','WEIGHTED_NORMAL')
    return part(o,group,m)
def tube(a,b,r1,r2,group,m,vertices=12):
    d=Vector(b)-Vector(a);mid=(Vector(a)+Vector(b))/2
    bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=r1,radius2=r2,depth=d.length,location=mid)
    o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return part(o,group,m)
def mesh(name,verts,faces,group,m):
    a=bpy.data.meshes.new(name);a.from_pydata(verts,[],faces);a.update();o=bpy.data.objects.new(name,a);bpy.context.collection.objects.link(o);return part(o,group,m)
# Humanlike proportions, armour surfaces layered over organic silhouette.
# facing -Y, Z up. mesh-group pivots used by the realtime animator.
uv((0,0,1.17),(.27,.155,.27),'body',cloth,16,12)
uv((0,0,1.42),(.31,.17,.25),'body',cloth,16,12)
uv((0,-.103,1.42),(.264,.117,.19),'body',armor,16,10)
uv((0,-.12,1.26),(.19,.10,.10),'body',plate)
for s in [-1,1]:
    uv((s*.155,-.13,1.49),(.126,.086,.096),'body',armor)
    uv((s*.16,-.14,1.34),(.095,.064,.066),'body',plate)
    bevel((s*.14,-.155,1.48),(.10,.035,.025),'body',edge,.008)
    bevel((s*.235,-.12,1.32),(.06,.075,.22),'body',leather,.015,rotation=(0,s*.25,0))
uv((0,0,1.03),(.239,.142,.14),'body',cloth,16,10)
bevel((0,-.125,1.06),(.37,.075,.09),'body',leather,.03)
bevel((0,-.18,1.06),(.095,.03,.07),'body',armor,.012)
for s in [-1,1]:
    bevel((s*.20,-.12,1.04),(.10,.08,.13),'body',plate,.018)
    bevel((s*.185,.07,1.08),(.11,.12,.16),'body',rubber,.02)
# asymmetrical back armor and grappler
uv((0,.12,1.40),(.22,.115,.18),'body',plate)
for s in [-1,1]:tube((s*.11,.18,1.19),(s*.11,.18,1.53),.053,.046,'body',armor)
# helmet, visor and face guard
uv((0,0,1.71),(.133,.133,.173),'head',armor,20,14)
uv((0,-.06,1.69),(.124,.110,.122),'head',plate,20,12)
uv((0,-.119,1.73),(.115,.041,.045),'head',rubber,18,8)
# angular narrow visor inset, side stripes
for s in [-1,1]:
    bevel((s*.054,-.154,1.732),(.082,.018,.014),'head',amber,.005,rotation=(0,s*.14,s*.10))
    uv((s*.119,-.015,1.715),(.023,.064,.064),'head',plate)
    tube((s*.07,-.09,1.61),(s*.11,-.015,1.68),.026,.021,'head',edge,10)
tube((0,0,1.6),(0,0,1.51),.071,.078,'body',rubber)
# scarf around neck, draped slanted side sash
uv((0,.01,1.57),(.19,.15,.055),'body',red,16,8)
for k in range(2):
    vs=[(-.08+k*.06,.10,1.56),(.0+k*.06,.13,1.56),(.11+k*.028,.22,1.35),(.04+k*.03,.235,1.22),(-.035+k*.025,.18,1.35)]
    mesh('scarf',vs,[(0,1,2,4),(2,3,4)],'body',red)
# split coat panels: tapered shaped fabric around hips
for s in [-1,1]:
    verts=[(s*.045,-.12,1.06),(s*.23,-.105,1.07),(s*.25,-.10,.91),(s*.27,-.02,.70),(s*.10,-.15,.71),(s*.07,-.18,.89)]
    mesh('hipcoat',verts,[(0,1,2,5),(5,2,3,4)],'body',cloth)
    mesh('redtrim',[(s*.055,-.132,1.054),(s*.073,-.137,1.055),(s*.09,-.20,.74),(s*.07,-.195,.73)],[(0,1,2,3)],'body',red)
# arms and shoulder caps: pivots at shoulder and elbow
pivots={'body':[0,0,0],'head':[0,0,1.56]}
for s,key in [(-1,'L'),(1,'R')]:
    upper='arm'+key;lower='fore'+key;thigh='thigh'+key;shin='shin'+key
    sx=s*.30;pivots[upper]=[sx,0,1.45];pivots[lower]=[s*.39,0,1.17];pivots[thigh]=[s*.126,0,.96];pivots[shin]=[s*.145,.005,.52]
    uv((sx,0,1.43),(.128,.136,.13),upper,armor,16,10)
    tube((s*.32,0,1.40),(s*.39,0,1.17),.081,.065,upper,cloth)
    uv((s*.365,-.018,1.32),(.083,.089,.13),upper,plate)
    uv((s*.39,0,1.17),(.07,.075,.07),lower,rubber)
    tube((s*.39,0,1.17),(s*.405,-.012,.94),.073,.058,lower,cloth)
    uv((s*.405,-.035,1.055),(.083,.082,.113),lower,armor)
    bevel((s*.405,-.098,1.065),(.105,.045,.13),lower,plate,.016)
    uv((s*.407,-.025,.905),(.062,.052,.080),lower,leather)
    uv((s*.363,-.054,.925),(.025,.027,.046),lower,leather)
    tube((s*.126,0,.96),(s*.145,.005,.52),.111,.076,thigh,cloth)
    uv((s*.13,-.06,.77),(.10,.082,.18),thigh,armor,14,10)
    bevel((s*.13,-.12,.86),(.115,.045,.15),thigh,plate,.026)
    uv((s*.145,-.065,.53),(.087,.09,.090),shin,plate,14,8)
    tube((s*.145,.005,.52),(s*.15,0,.13),.078,.057,shin,cloth)
    uv((s*.15,-.051,.33),(.078,.073,.17),shin,armor,14,10)
    bevel((s*.15,-.10,.32),(.078,.035,.20),shin,plate,.015)
    uv((s*.151,-.061,.09),(.079,.15,.085),shin,rubber,16,10)
    bevel((s*.151,-.07,.034),(.155,.29,.052),shin,plate,.025)
# sculpted carbine model along -Y, in own coordinate system, usable as world/view model
bevel((0,0,0),(.18,.43,.18),'rifle',armor,.025)
bevel((0,-.20,.005),(.158,.35,.13),'rifle',plate,.022)
bevel((0,.22,-.015),(.15,.24,.12),'rifle',rubber,.03)
bevel((0,.32,-.015),(.18,.07,.18),'rifle',plate,.02)
tube((0,-.35,.016),(0,-.56,.016),.039,.030,'rifle',edge,16)
tube((0,-.55,.016),(0,-.61,.016),.048,.046,'rifle',plate,16)
bevel((0,0,-.18),(.114,.18,.23),'rifle',plate,.023,rotation=(.22,0,0))
bevel((0,.15,-.16),(.105,.11,.20),'rifle',rubber,.023,rotation=(-.24,0,0))
for k in range(10):
    bevel((0,-.21+k*.039,.106),(.14,.025,.028),'rifle',plate,.007)
for s in [-1,1]:
    for k in range(6):bevel((s*.081,-.19+k*.044,.011),(.018,.026,.065),'rifle',edge,.008)
    bevel((s*.093,.055,.024),(.019,.16,.043),'rifle',amber,.008)
bevel((0,.02,.155),(.085,.12,.09),'rifle',armor,.014)
bevel((0,.02,.209),(.10,.10,.06),'rifle',plate,.012)
# curved katana geometry (tapered layered blade)
for k in range(20):
    u=k/20;v=(k+1)/20
    def blade(t,side):return (side*.031*(1-t*.8)+t*t*.070,-.16-t*.83,.016)
    verts=[blade(u,-1),blade(u,1),blade(v,1),blade(v,-1)]
    mesh('blade',verts,[(0,1,2,3)],'katana',edge)
    mesh('edge',[(p[0],p[1],p[2]+.001) for p in [verts[0],(verts[0][0]+.007,verts[0][1],.016),(verts[3][0]+.007,verts[3][1],.016),verts[3]]],[(0,1,2,3)],'katana',amber)
tube((0,.06,0),(0,-.14,0),.028,.026,'katana',rubber,12)
for k in range(6):tube((0,.05-k*.03,0),(0,.037-k*.03,0),.030,.030,'katana',leather,12)
bevel((0,-.15,0),(.11,.025,.065),'katana',armor,.009)
pivots['rifle']=[0,0,0];pivots['katana']=[0,0,0]
# Bake smoothed triangle normals / vertex materials to compact render assets.
bpy.context.view_layer.update()
def cv(v):return [round(v.x,5),round(v.z,5),round(-v.y,5)]
data={}
deps=bpy.context.evaluated_depsgraph_get()
for name,objs in groups.items():
    pivot=Vector(pivots.get(name,[0,0,0]));arr=[]
    for o in objs:
        ev=o.evaluated_get(deps);me=ev.to_mesh();me.calc_loop_triangles()
        matrix=o.matrix_world;nm=matrix.to_3x3().inverted().transposed()
        col=list(o.data.materials[0].diffuse_color[:3]);spec=1 if o.data.materials[0] in [amber] else 0
        for t in me.loop_triangles:
            for li in t.loops:
                vert=me.vertices[me.loops[li].vertex_index]
                n=nm@me.corner_normals[li].vector;n.normalize()
                arr+=cv(matrix@vert.co-pivot)+cv(n)+[round(c,3) for c in col]+[spec]
        ev.to_mesh_clear()
    data[name]={'pivot':cv(pivot),'vertices':arr}
with open(outdir+'/rig.json','w') as f:json.dump(data,f,separators=(',',':'))
# export actual authored 3D models as separate GLB for future asset pipeline
# Keep preview assets in source, and save .blend editable separately.
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/riftblade-assets.blend'))
print("ASSET_TRIANGLES",sum(len(x['vertices'])//30 for x in data.values()))
