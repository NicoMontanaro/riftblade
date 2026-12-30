import bpy,json,os,glob
root=os.environ.get('SIMREADY_WORK','/tmp/simready-m6');out=os.environ.get('SIMREADY_OUT',os.path.abspath('dist/extraction/city'))
for path in glob.glob(root+'/SimReady_*.json'):
 d=json.load(open(path));bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 faces=[];a=0
 for n in d['counts']:faces.append(d['idx'][a:a+n]);a+=n
 p=d['points'];lo=[min(v[i] for v in p) for i in range(3)];hi=[max(v[i] for v in p) for i in range(3)];center=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]];p=[(v[0]-center[0],v[1]-center[1],v[2]-center[2]) for v in p]
 mesh=bpy.data.meshes.new(d['key']);mesh.from_pydata(p,[],faces);mesh.update();uv=mesh.uv_layers.new(name='UVMap')
 for i,loop in enumerate(mesh.loops):uv.data[i].uv=d['uv'][d['uvi'][i]]
 obj=bpy.data.objects.new(d['key'],mesh);bpy.context.collection.objects.link(obj);bpy.context.view_layer.objects.active=obj;obj.select_set(True)
 for albedo,normal in d['materials']:
  m=bpy.data.materials.new(d['key']);m.use_nodes=True;nodes=m.node_tree.nodes;links=m.node_tree.links;bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.82
  a=nodes.new('ShaderNodeTexImage');a.image=bpy.data.images.load(albedo);links.new(a.outputs['Color'],bs.inputs['Base Color']);n=nodes.new('ShaderNodeTexImage');n.image=bpy.data.images.load(normal);n.image.colorspace_settings.name='Non-Color';nm=nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.7;links.new(n.outputs['Color'],nm.inputs['Color']);links.new(nm.outputs['Normal'],bs.inputs['Normal']);obj.data.materials.append(m)
 for i,poly in enumerate(mesh.polygons):poly.use_smooth=True;poly.material_index=d['mi'][i]
 mod=obj.modifiers.new('Mobile reduction','DECIMATE');mod.ratio=d['ratio'];bpy.ops.object.modifier_apply(modifier=mod.name)
 dst=os.path.join(out,d['key']+'.glb');bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',export_materials='EXPORT',export_texcoords=True,export_normals=True,export_yup=True);print('FINAL',d['key'],len(obj.data.polygons),os.path.getsize(dst),flush=True)
