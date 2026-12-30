"""Original field operator and weapons. Run blender -b -t 2 -P art/build_continuous.py.
Writes an indexed mesh intermediate in /tmp, consumed by export_continuous.py.
Coordinates in this script are game coordinates (Y up, +Z forward).
"""
import bpy, math, json, os
from mathutils import Vector
from math import sin,cos,pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def B(v):return (v[0],-v[2],v[1])
def G(v):return [v[0],v[2],-v[1]]
def obj(name,verts,faces):
 m=bpy.data.meshes.new(name);m.from_pydata([B(v) for v in verts],[],faces);m.update()
 o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
 for f in m.polygons:f.use_smooth=True
 return o
def active(o):
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def loft(name,rings,n=24,axis='y',fold=0):
 # ring coordinate, two center coords, elliptical radii; close both ends.
 v=[];f=[]
 for k,(t,a,b,ra,rb) in enumerate(rings):
  for i in range(n):
   q=2*pi*i/n; delta=1+fold*(sin(q*3+t*72)+.48*sin(q*5-t*91))
   x=a+ra*cos(q)*delta; z=b+rb*sin(q)*delta
   v.append((x,t,z) if axis=='y' else (x,z,t))
 for k in range(len(rings)-1):
  for i in range(n):
   j=(i+1)%n;f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
 f.append(tuple(range(n-1,-1,-1)));f.append(tuple((len(rings)-1)*n+i for i in range(n)))
 o=obj(name,v,f);active(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');return o
def rounded(name,center,dim,r=.015):
 bpy.ops.mesh.primitive_cube_add(size=1,location=B(center));o=bpy.context.object;o.name=name;o.dimensions=B((dim[0],dim[1],-dim[2]));bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 mod=o.modifiers.new('soft edges','BEVEL');mod.width=r;mod.segments=3;active(o);bpy.ops.object.modifier_apply(modifier=mod.name)
 for p in o.data.polygons:p.use_smooth=True
 mod=o.modifiers.new('surface normals','WEIGHTED_NORMAL');mod.keep_sharp=True;bpy.ops.object.modifier_apply(modifier=mod.name);return o
def ellipsoid(name,center,scale,seg=32):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=16,location=B(center));o=bpy.context.object;o.name=name;o.scale=(scale[0],scale[2],scale[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 for p in o.data.polygons:p.use_smooth=True
 return o
def rod(name,a,b,r1,r2=None,n=16):
 a=Vector(B(a));b=Vector(B(b));d=b-a
 bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r1,radius2=r2 if r2!=None else r1,depth=d.length,location=(a+b)/2)
 o=bpy.context.object;o.name=name;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 return o
def combine(items,name,voxel=None,ratio=None):
 bpy.ops.object.select_all(action='DESELECT')
 for item in items:item.select_set(True)
 bpy.context.view_layer.objects.active=items[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
 if voxel:
  o.data.remesh_voxel_size=voxel;active(o);bpy.ops.object.voxel_remesh()
  m=o.modifiers.new('soften cloth union','SMOOTH');m.factor=.65;m.iterations=3;bpy.ops.object.modifier_apply(modifier=m.name)
 if ratio:
  m=o.modifiers.new('mobile topology','DECIMATE');m.ratio=ratio;bpy.ops.object.modifier_apply(modifier=m.name)
 for p in o.data.polygons:p.use_smooth=True
 return o
# One contiguous clothed figure: torso, collar, hood, tapered sleeves, trousers
# and boots share a welded surface. Dimensions retain the 13-joint game rig.
body=[loft('field jacket',[(.88,0,0,.14,.095),(.94,0,0,.223,.135),(1.04,0,.006,.24,.14),(1.13,0,.006,.213,.143),(1.23,0,.003,.218,.152),(1.34,0,.002,.252,.153),(1.43,0,0,.285,.143),(1.50,0,0,.232,.134),(1.55,0,0,.121,.091),(1.61,0,0,.074,.070)],32,fold=.013)]
body.append(loft('hood and neck',[(1.49,0,0,.078,.072),(1.57,0,.004,.091,.082),(1.62,0,.012,.110,.105),(1.70,0,.007,.121,.118),(1.78,0,-.006,.115,.108),(1.84,0,-.01,.080,.080),(1.875,0,-.012,.023,.025)],32,fold=.008))
for s in [-1,1]:
 body.append(loft('sleeve',[(.93,s*.407,.012,.050,.054),(1.00,s*.408,.007,.062,.064),(1.055,s*.402,0,.071,.073),(1.12,s*.391,0,.069,.075),(1.17,s*.39,0,.073,.077),(1.23,s*.375,0,.078,.082),(1.30,s*.345,0,.087,.092),(1.39,s*.31,0,.101,.109),(1.46,s*.285,0,.104,.106),(1.52,s*.263,0,.077,.074)],24,fold=.025))
 body.append(loft('glove',[(.852,s*.404,.019,.034,.036),(.879,s*.407,.025,.052,.057),(.914,s*.408,.019,.057,.059),(.958,s*.406,.009,.049,.05)],22))
 body.append(ellipsoid('thumb',(s*.361,.905,.057),(.027,.044,.027)))
 body.append(loft('trouser',[(.12,s*.15,0,.057,.063),(.20,s*.15,0,.068,.072),(.27,s*.149,-.006,.08,.072),(.34,s*.147,-.006,.082,.081),(.42,s*.146,-.004,.079,.08),(.52,s*.145,-.002,.084,.083),(.61,s*.139,0,.094,.09),(.71,s*.135,0,.104,.106),(.81,s*.129,0,.119,.113),(.90,s*.126,0,.127,.121),(.99,s*.117,0,.122,.13)],26,fold=.028))
 body.append(loft('boot',[(.025,s*.15,.047,.080,.14),(.050,s*.15,.052,.086,.15),(.085,s*.15,.045,.085,.139),(.115,s*.15,.018,.077,.104),(.16,s*.15,-.002,.070,.073),(.22,s*.15,-.006,.071,.074),(.245,s*.15,-.006,.068,.069)],26))
core=combine(body,'woven continuous body',.012,.23)
# Continuous softly rounded shoulder straps and a single coherent rucksack.
bag=loft('expedition pack',[(1.04,0,-.255,.145,.095),(1.10,0,-.29,.188,.132),(1.19,0,-.304,.207,.147),(1.31,0,-.307,.211,.149),(1.43,0,-.292,.204,.143),(1.52,0,-.272,.187,.126),(1.59,0,-.25,.131,.084),(1.62,0,-.24,.065,.044)],32,fold=.012)
# Utility vest: a single molded fabric carrier rather than floating chest plates.
vest=loft('carrier',[(1.16,0,.093,.172,.073),(1.20,0,.095,.205,.087),(1.31,0,.104,.220,.100),(1.41,0,.110,.223,.097),(1.48,0,.09,.182,.065),(1.50,0,.077,.12,.043)],32)
mask=loft('face mask',[(1.626,0,.067,.055,.042),(1.66,0,.080,.091,.048),(1.705,0,.069,.101,.046),(1.735,0,.065,.098,.034)],28)
# Compact dark goggles fit the hood and have one material lens, not glowing blocks.
lens=loft('goggle lens',[(1.712,0,.097,.071,.028),(1.725,0,.099,.101,.034),(1.756,0,.095,.103,.031),(1.769,0,.089,.074,.023)],28)
gear=[vest,mask]
for s in [-1,1]:
 gear.append(loft('shoulder strap',[(1.20,s*.147,.153,.029,.018),(1.29,s*.153,.19,.033,.018),(1.40,s*.153,.183,.031,.02),(1.48,s*.155,.141,.035,.026),(1.53,s*.15,.065,.035,.034),(1.56,s*.14,-.055,.034,.028)],12))
 gear.append(rounded('strap adjuster',(s*.148,1.32,.217),(.054,.065,.018),.006))
# Simple textile seam / belt / zipper. Asymmetry authored through color.
gear.append(rounded('belt clasp',(0,1.045,.149),(.10,.048,.03),.009))
gear.append(rod('pack zipper',(0,1.16,-.445),(0,1.48,-.435),.008,.008,8))
# Defined anatomical gun profile. A single longitudinal receiver shell with
# machined contours, coherent stock, one magazine, closed barrel and sights.
rifle=[]
def R(o,material):rifle.append((o,material));return o
R(loft('receiver',[(-.30,0,.0,.052,.053),(-.25,0,.0,.062,.061),(-.16,0,.015,.064,.070),(-.06,0,.016,.065,.074),(.09,0,.016,.064,.074),(.20,0,.012,.061,.064),(.34,0,.008,.057,.054),(.42,0,.008,.043,.041)],16,'z'),2)
R(loft('stock',[(-.37,0,-.012,.047,.084),(-.34,0,-.012,.053,.084),(-.21,0,-.010,.051,.062),(-.15,0,.004,.049,.045)],12,'z'),5)
R(rod('barrel',(0,.009,.37),(0,.009,.64),.023,.018,20),2);R(rod('muzzle',(0,.009,.61),(0,.009,.68),.032,.029,20),3)
R(loft('magazine',[(-.247,0,.088,.042,.060),(-.222,0,.076,.048,.073),(-.17,0,.047,.050,.071),(-.09,0,.025,.049,.068),(-.052,0,.028,.045,.058)],16),2)
R(loft('pistol grip',[(-.24,0,-.09,.038,.044),(-.218,0,-.09,.042,.050),(-.15,0,-.066,.042,.052),(-.07,0,-.04,.045,.048)],16),5)
# Open trigger loop, integrated against the receiver.
pts=[(0,-.071,-.12),(0,-.149,-.095),(0,-.15,-.004),(0,-.075,.03)]
for a,b in zip(pts,pts[1:]):R(rod('trigger guard',a,b,.012,.012,10),2)
R(rounded('upper rail',(0,.098,.10),(.087,.026,.49),.008),2)
R(rounded('optic seat',(0,.127,-.01),(.085,.041,.115),.012),2)
R(rod('optic',(0,.162,-.061),(0,.162,.045),.034,.034,18),2)
R(rod('optic glass',(0,.162,.043),(0,.162,.048),.025,.025,18),3)
R(rounded('ejection port',(.064,.029,-.01),(.013,.047,.115),.004),5)
for z in [.18,.235,.29,.345]:
 for s in [-1,1]:R(rounded('handguard slot',(s*.057,.02,z),(.012,.024,.037),.005),5)
# Single closed forged blade with a real cutting edge and curved tip. Blade
# local +Z is the sword-motion axis. No gold strip or disconnected quads.
sword=[]
def S(o,m):sword.append((o,m))
verts=[];faces=[]
for i in range(26):
 t=i/25; z=.155+.84*t;cx=.054*t*t;w=.033*(1-.42*t)*(1-.94*max(0,(t-.87)/.13));th=.009*(1-.55*t)
 verts.extend([(cx-w,.000,z),(cx-w*.28,.016+th,z),(cx+w,.016,z),(cx-w*.28,.016-th,z)])
for i in range(25):
 for j in range(4):faces.append((4*i+j,4*i+(j+1)%4,4*(i+1)+(j+1)%4,4*(i+1)+j))
faces.extend([(3,2,1,0),(100,101,102,103)])
blade=obj('continuous forged blade',verts,faces);active(blade);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
for p in blade.data.polygons:p.use_smooth=False
S(blade,3)
S(rod('wrapped handle',(0,.012,-.09),(0,.012,.14),.028,.027,20),5)
S(rod('ferrule',(0,.012,.12),(0,.012,.155),.030,.030,20),2)
S(rod('pommel',(0,.012,-.095),(0,.012,-.073),.030,.028,20),2)
S(rounded('guard',(0,.012,.15),(.105,.064,.019),.013),2)
# Record actual triangulated topology, with vertex normals.
def record(o):
 bpy.context.view_layer.update();me=o.data;me.calc_loop_triangles()
 nm=o.matrix_world.to_3x3().inverted().transposed()
 return {'pos':[G(o.matrix_world@v.co) for v in me.vertices],'nor':[G((nm@v.normal).normalized()) for v in me.vertices],'ind':[i for t in me.loop_triangles for i in t.vertices]}
out={'core':record(core),'bag':record(bag),'gear':[record(o) for o in gear],'lens':record(lens),'rifle':[(record(o),m) for o,m in rifle],'katana':[(record(o),m) for o,m in sword]}
with open('/tmp/rift-continuous.json','w') as f:json.dump(out,f,separators=(',',':'))
print('Core vertices',len(out['core']['pos']),'triangles',len(out['core']['ind'])//3)
