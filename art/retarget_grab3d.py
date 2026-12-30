"""Retarget the CC0 Grab3D field operative to Riftblade's 13-joint skeleton.
Download the upstream rigged GLB separately; run Blender with this script.
"""
import bpy,json,os,math
from mathutils import Vector
SRC=os.environ.get('RIFT_SOURCE','/tmp/rift35/soldier.glb')
OUT=os.environ.get('RIFT_INTERMEDIATE','/tmp/rift35/soldier-mesh.json')
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=SRC)
o=bpy.data.objects['char1'];arm=bpy.data.objects['Armature']
# Use bind geometry, not the example animated pose.
for mod in list(o.modifiers):o.modifiers.remove(mod)
o.animation_data_clear()
scale=1.87/1.80
# In Blender, Z up / -Y forward. Game uses Y up / +Z forward.
def to_game(v):return Vector((v.x,v.z,-v.y))
def from_game(v):return Vector((v.x,-v.z,v.y))
source_positions={b.name:to_game(arm.matrix_world@b.head_local)*scale for b in arm.data.bones}
# Raw glTF position range is 1.7m; Blender mesh coordinates may be converted
# to centimeters by import. Normalize directly to that known bind height.
height=max(v.co.z for v in o.data.vertices)-min(v.co.z for v in o.data.vertices)
fac=1.87/height
print('bind height, factor',height,fac,flush=True)
names=['body','head','armL','foreL','armR','foreR','thighL','shinL','thighR','shinR','footL','footR','pelvis']
pivots=[(0,0,0),(0,1.56,0),(-.30,1.45,0),(-.39,1.17,0),(.30,1.45,0),(.39,1.17,0),(-.126,.96,0),(-.145,.52,-.005),(.126,.96,0),(.145,.52,-.005),(-.15,.13,0),(.15,.13,0),(0,.96,0)]
mapping={'Hips':'pelvis','Spine02':'pelvis','Spine01':'body','Spine':'body','neck':'head','Head':'head','head_end':'head','headfront':'head'}
targets={}
for side,dest,sgn in [('Left','R',1),('Right','L',-1)]:
 for src,dst in [('UpLeg','thigh'),('Leg','shin'),('Foot','foot'),('ToeBase','foot'),('Arm','arm'),('ForeArm','fore'),('Hand','fore'),('Shoulder','body')]:
  mapping[side+src]=dst+dest if dst!='body' else 'body'
 for src,dst in [('UpLeg','thigh'),('Leg','shin'),('Foot','foot'),('Arm','arm'),('ForeArm','fore')]:
  name=side+src;targets[name]=Vector(pivots[names.index(dst+dest)])
 targets[side+'Hand']=Vector((sgn*.407,.905,.025))
# Morph original rest geometry to fit current rig. Preserve anatomical shape
# and UV, blend small landmark offsets by source skin weight.
group_names=[g.name for g in o.vertex_groups]
for v in o.data.vertices:
 p=to_game(v.co)*fac
 correction=Vector((0,0,0));total=0
 for g in v.groups:
  name=group_names[g.group]
  if name in targets:
   correction+=(targets[name]-source_positions[name])*g.weight
  total+=g.weight
 if total>0:p+=correction/total
 v.co=from_game(p)
o.parent=None;o.matrix_world.identity()
# Merge weights into existing bones before reducing topology.
weights=[]
for v in o.data.vertices:
 w={}
 for g in v.groups:
  k=mapping.get(group_names[g.group],'body');w[k]=w.get(k,0)+g.weight
 weights.append(w)
o.vertex_groups.clear()
for k in names:o.vertex_groups.new(name=k)
for i,w in enumerate(weights):
 for k,val in w.items():
  if val>0:o.vertex_groups[k].add([i],val,'REPLACE')
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
m=o.modifiers.new('mobile simplification','DECIMATE');m.ratio=.048
bpy.ops.object.modifier_apply(modifier=m.name)
me=o.data;me.calc_loop_triangles();uv=me.uv_layers.active.data
verts=[];indices=[];seen={}
for triangle in me.loop_triangles:
 for li in triangle.loops:
  loop=me.loops[li];v=me.vertices[loop.vertex_index];u=uv[li].uv
  key=(v.index,round(u.x,6),round(u.y,6))
  if key not in seen:
   grp=sorted([(g.group,g.weight) for g in v.groups if g.weight>0],key=lambda x:-x[1])[:4];grp=grp or [(0,1)];grp+= [(0,0)]*(4-len(grp));total=sum(w for _,w in grp)
   seen[key]=len(verts);verts.append([list(to_game(v.co)),list(to_game(v.normal)),[u.x,1-u.y],[g for g,w in grp],[w/total for g,w in grp]])
  indices.append(seen[key])
json.dump({'vertices':verts,'indices':indices},open(OUT,'w'),separators=(',',':'))
print('Retargeted',len(verts),'vertices',len(indices)//3,'triangles',flush=True)
