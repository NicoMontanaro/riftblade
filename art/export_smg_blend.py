import bpy,sys
from mathutils import Matrix,Vector
src,out=sys.argv[1:3]
bpy.ops.wm.open_mainfile(filepath=src,load_ui=False,use_scripts=False)
objs=[o for o in bpy.data.objects if o.type=='MESH' and not o.hide_render]
for o in objs:
    for m in o.modifiers:
        if m.type=='BEVEL':m.segments=1
        if m.type=='SUBSURF':m.levels=m.render_levels=0
        if m.type=='NODES':m.show_viewport=False
    # screws and rail clamps seen from a third-person camera
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();new=[]
look={'Material.001':((.105,.108,.092),.1,.55),'Material.002':((.022,.023,.024),.0,.78),'Material.003':((.016,.017,.018),.1,.5),'Material.004':((.055,.058,.062),.85,.38),'Material.005':((.42,.13,.02),.0,.5),'Material.006':((.1,.7,.25),0,.5)}
mats={}
for k,(c,me,ro) in look.items():
    m=bpy.data.materials.new('SMG_'+k[-1]);m.use_nodes=True;b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Metallic'].default_value=me;b.inputs['Roughness'].default_value=ro;mats[k]=m
S=.0905
sc=bpy.context.scene;tot=0
for o in objs:
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg);me.transform(o.matrix_world)
    names=[m.name if m else 'Material.003' for m in me.materials] or ['Material.003'];me.materials.clear()
    for k in names:me.materials.append(mats.get(k,mats['Material.003']))
    n=bpy.data.objects.new('S_'+o.name,me);sc.collection.objects.link(n);me.calc_loop_triangles();n['t']=len(me.loop_triangles);tot+=n['t'];new.append(n)
print('antes',tot)
for o in list(bpy.data.objects):
    if o not in new:bpy.data.objects.remove(o)
for n in new:
    t=n['t'];target=max(40,int(t*.24)) if t>160 else t
    size=max(n.dimensions)
    if t>160 and size<.7:target=min(target,60)
    if target<t:
        d=n.modifiers.new('d','DECIMATE');d.ratio=target/t
bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=new[0];bpy.ops.object.convert(target='MESH');bpy.ops.object.join()
o=bpy.context.view_layer.objects.active;o.name='SMG'
o.data.transform(Matrix.Scale(S,4)@Matrix.Translation((-.22,0,2.05)));o.matrix_world=Matrix()
bpy.ops.object.shade_smooth_by_angle(angle=.6)
o.data.calc_loop_triangles();print('despues',len(o.data.loop_triangles),[round(v,3) for v in o.dimensions])
while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_yup=True,export_texcoords=False,export_apply=True)
