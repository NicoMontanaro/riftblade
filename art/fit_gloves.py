"""Close the resting hands of the V53 rig around the two weapon sockets.
Usage: python art/fit_gloves.py field-v53.glb field-operator.glb
"""
import numpy as np,json,sys,struct
from pathlib import Path
a=Path(sys.argv[1]).read_bytes()
n=int.from_bytes(a[12:16],'little')
g=json.loads(a[20:20+n])
assert g['asset']['generator']=='Riftblade V53 field refit'
b=bytearray(a[28+n:])
def read(i,d,k):
 acc=g['accessors'][i]
 return np.frombuffer(b,d,offset=g['bufferViews'][acc['bufferView']]['byteOffset'],count=acc['count']*k).reshape(-1,k)
pos=read(0,'<f4',3)
norm=read(1,'<f4',3)
mask=np.isin(read(3,'B',4)[:,0],[3,5])
def smooth(t):
 t=np.clip(t,0,1)
 return t*t*(3-2*t)
def wrap(v):
 x,y,z=v.T
 side=np.sign(x)
 blend=smooth((1.10-y)/.145)
 # Bend the distal digits inward and raise them against the handle.
 u=smooth((.869-y)/.105)
 w=np.interp(y,[.74,.80,.85,.9,.96,1.03],[.356,.352,.34,.352,.38,.37])
 depth=np.interp(y,[.74,.80,.85,.9,.96,1.03],[.067,.055,.046,.068,.066,.048])
 radius=(np.abs(x)-w)*.78
 angle=u*2.0
 X=side*(.36-.057*u+radius*np.cos(angle)-.024*smooth((y-.93)/.08))
 Y=np.interp(y,[.74,.79,.82,.875,.94,1.04],[.888,.859,.852,.895,.952,1.04])-np.sin(angle)*radius
 Z=.025+(z-depth)*1.07
 return v+(np.column_stack([X,Y,Z])-v)*blend[:,None]
src=pos[mask].astype(float)
pos[mask]=wrap(src)
jac=np.stack([(wrap(src+d)-wrap(src-d))/.0002 for d in np.eye(3)*.0001],axis=1)
out=np.linalg.solve(jac,norm[mask,:,None])[...,0]
norm[mask]=out/np.linalg.norm(out,axis=1)[:,None]
g['asset']['generator']='Riftblade V54 weapon grip'
js=json.dumps(g,separators=(',',':')).encode()
js+=b' '*(-len(js)%4)
Path(sys.argv[2]).write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(js)+len(b),len(js),0x4e4f534a)+js+struct.pack('<I4s',len(b),b'BIN\0')+b)
