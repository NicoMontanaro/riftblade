import bpy,json,os
from mathutils import Vector
root=os.environ.get('SIMREADY_WORK','/tmp/simready-riftblade');d=json.load(open(root+'/mesh.json'))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
faces=[];a=0
for n in d['counts']:faces.append(d['idx'][a:a+n]);a+=n
# Normalize the mesh in meters, center XY and put floor at z=0.
p=d['points'];lo=[min(v[i] for v in p) for i in range(3)];hi=[max(v[i] for v in p) for i in range(3)];print('BOUNDS',lo,hi)
# Crate has a .60m long side; rotate to align long side with X. Enlarge 1.5x for game-scale cargo props.
center=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]]
p=[((v[1]-center[1])*1.5,-(v[0]-center[0])*1.5,(v[2]-center[2])*1.5) for v in p]
mesh=bpy.data.meshes.new('NVIDIA crate');mesh.from_pydata(p,[],faces);mesh.update()
uv=mesh.uv_layers.new(name='UVMap')
for i,loop in enumerate(mesh.loops):uv.data[i].uv=d['uv'][d['uvi'][i]]
obj=bpy.data.objects.new('NVIDIA storage crate',mesh);bpy.context.collection.objects.link(obj);bpy.context.view_layer.objects.active=obj;obj.select_set(True)
for poly in mesh.polygons:poly.use_smooth=True
mod=obj.modifiers.new('Mobile decimation','DECIMATE');mod.ratio=.12;bpy.ops.object.modifier_apply(modifier=mod.name)
mat=bpy.data.materials.new('SimReady plastic');mat.use_nodes=True
nodes=mat.node_tree.nodes;links=mat.node_tree.links;bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.71
a=nodes.new('ShaderNodeTexImage');a.image=bpy.data.images.load(root+'/crate_alb.jpg');links.new(a.outputs['Color'],bs.inputs['Base Color'])
n=nodes.new('ShaderNodeTexImage');n.image=bpy.data.images.load(root+'/crate_nor.jpg');n.image.colorspace_settings.name='Non-Color';nm=nodes.new('ShaderNodeNormalMap');links.new(n.outputs['Color'],nm.inputs['Color']);links.new(nm.outputs['Normal'],bs.inputs['Normal'])
obj.data.materials.append(mat)
out=os.path.abspath('dist/extraction/city/SimReady_Crate.glb')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_materials='EXPORT',export_texcoords=True,export_normals=True,export_yup=True)
print('FINAL',len(obj.data.vertices),len(obj.data.polygons),os.path.getsize(out))
