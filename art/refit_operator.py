"""Offline refit of the Grab3D CC0 field mesh exported by export_grab3d.py.
Usage: python art/refit_operator.py <unmodified V52 GLB> <destination GLB>
"""
import sys,json,struct
from pathlib import Path
import numpy as np
src=Path(sys.argv[1]).read_bytes()
n=struct.unpack_from('<I',src,12)[0]
g=json.loads(src[20:20+n])
assert g['asset']['generator'] in ['Riftblade V35 mobile retarget','Riftblade V36 mobile retarget']
b=bytearray(src[n+28:])
def data(i,d,k):
 a=g['accessors'][i]
 return np.frombuffer(b,d,offset=g['bufferViews'][a['bufferView']]['byteOffset'],count=a['count']*k).reshape(-1,k)
pos=data(0,'<f4',3);norm=data(1,'<f4',3)
def smooth(a,b,x):
 u=np.clip((x-a)/(b-a),0,1)
 return u*u*(3-2*u)
def fit(pts):
 x,y,z=pts.T
 side=np.sign(x);w=np.abs(x)
 # Fit the vest, shoulder cap and elbows with one continuous profile.
 upper=smooth(.86,1.43,y)*(1-smooth(1.5,1.66,y))
 sleeve=smooth(.255,.402,w)*smooth(.68,.75,y)
 width=1-.10*smooth(.12,.6,y)-.055*upper+.10*smooth(1.48,1.66,y)
 X=x*(width*(1-sleeve)+.765*sleeve)
 Z=z*(1-.055*smooth(.72,1.2,y)*(1-smooth(1.42,1.61,y)))
 # Raise the waist, leaving the helmet, weapon and ankle heights unchanged.
 Y=np.interp(y,[-1,.13,.52,.96,1.45,1.56,2],[-1,.13,.548,1.02,1.45,1.56,2])
 Y+=(y-Y)*sleeve
 # Rotate each boot around its own ankle, blending into the trouser cuff.
 foot=1-smooth(.12,.32,y)
 angle=np.radians(-18.5)*side*foot
 dx=X-side*.15
 # Recenter the trouser cuffs over the ankles and preserve boot volume.
 dx+=(dx*.07*foot-side*.023*smooth(.075,.22,y)*(1-smooth(.28,.40,y)))
 return np.column_stack([side*.15+dx*np.cos(angle)+Z*np.sin(angle)-side*.012*foot,
    Y+.007*foot,Z*np.cos(angle)-dx*np.sin(angle)])
original=pos.astype(float)
pos[:]=fit(original)
# Inverse-transpose the local deformation gradient for smooth shading.
jac=np.stack([(fit(original+d)-fit(original-d))/.0002 for d in np.eye(3)*.0001],axis=1)
out=np.linalg.solve(jac,norm[...,None])[...,0]
norm[:]=out/np.linalg.norm(out,axis=1)[:,None]
g['accessors'][0].update(min=pos.min(0).tolist(),max=pos.max(0).tolist())
inv=data(g['skins'][0]['inverseBindMatrices'],'<f4',16)
p=-inv[:,12:15].copy()
for i in [2,4]:
 side=np.sign(p[i,0]);p[i,0]=side*.232;p[i+1,0]=side*.316
p[[6,8,12],1]=1.02
p[[7,9],1]=.548
inv[:,12:15]=-p
for i,node in enumerate(g['nodes'][:13]):
 parent=next((k for k,n in enumerate(g['nodes']) if i in n.get('children',[])),None)
 node['translation']=(p[i] if parent is None else p[i]-p[parent]).tolist()
g['asset']['generator']='Riftblade V53 field refit'
g['meshes'][0]['extras']={'fieldFit':53}
js=json.dumps(g,separators=(',',':')).encode()
js+=b' '*(-len(js)%4)
Path(sys.argv[2]).write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(js)+len(b),len(js),0x4e4f534a)+js+struct.pack('<I4s',len(b),b'BIN\0')+b)
