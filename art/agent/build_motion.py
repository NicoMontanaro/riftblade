"""Real performances for our skeleton. Reads Quaternius libraries (GLB, CC0) and
Carnegie Mellon takes (BVH) and writes agent/motion.bin: per frame, the position of
the pelvis and one quaternion per joint, relative to the bind pose.
usage: python3 -I build_motion.py UAL1.glb UAL2.glb BVH_DIR AGENT_DIR"""
import sys,json,struct
import numpy as np
UAL1,UAL2,BVH,OUT=sys.argv[1:5];FPS=30
def qmul(a,b):
    x,y,z,w=np.moveaxis(a,-1,0);X,Y,Z,W=np.moveaxis(b,-1,0)
    return np.stack([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z],-1)
conj=lambda q:q*np.array([-1,-1,-1,1.])
def rot(q,v):
    v=np.broadcast_to(v,q.shape[:-1]+(3,));u=q[...,:3];t=2*np.cross(u,v);return v+q[...,3:]*t+np.cross(u,t)
def between(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);q=np.array([*np.cross(a,b),1+a@b]);return q/np.linalg.norm(q)
def axis(i,deg):
    r=np.radians(deg)/2;q=np.zeros(r.shape+(4,));q[...,i]=np.sin(r);q[...,3]=np.cos(r);return q
def slerp(a,b,t):
    d=(a*b).sum(-1,keepdims=True);b=np.where(d<0,-b,b);d=np.abs(d);q=a+(b-a)*t;return q/np.linalg.norm(q,axis=-1,keepdims=True)
def load(path):
    f=open(path,'rb').read();n=struct.unpack('<I',f[12:16])[0];return json.loads(f[20:20+n]),f[28+n:]
def acc(g,b,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
    r=np.frombuffer(b,'<f4',a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0));return r.reshape(-1,k).astype(float)
# ---- our skeleton
g,b=load(OUT+'/agent.glb');sk=g['skins'][0];ib=acc(g,b,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
AT={g['nodes'][j]['name']:np.linalg.inv(m)[:3,3] for j,m in zip(sk['joints'],ib)}
J=['chest','pelvis','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR']
UP=dict(chest=None,pelvis='chest',head='chest',armL='chest',foreL='armL',handL='foreL',armR='chest',foreR='armR',handR='foreR',thighL='pelvis',shinL='thighL',footL='shinL',thighR='pelvis',shinR='thighR',footR='shinR')
knuckle=lambda s:AT.get('f21'+s,AT['hand'+s]+[0,-.1,0])
END=dict(armL='foreL',foreL='handL',thighL='shinL',shinL='footL',armR='foreR',foreR='handR',thighR='shinR',shinR='footR')
def aim(k):
    if k in END:return AT[END[k]]-AT[k]
    if k[:4]=='hand':return knuckle(k[-1])-AT[k]
    if k[:4]=='foot':return AT['toe'+k[-1]]-AT[k]
LEG=AT['pelvis'][1]
def convert(world,rest,pos,ends,names,scale):
    """world: name->(n,4) orientations; rest: name->4; ends: joint -> source rest direction."""
    W={}
    for k in J:
        d=qmul(world[names[k]],conj(rest[names[k]]));t=aim(k)
        W[k]=qmul(d,between(t,ends[k])) if t is not None else d
    n=len(W['chest']);out=np.zeros((n,len(J),4))
    for i,k in enumerate(J):out[:,i]=W[k] if UP[k] is None else qmul(conj(W[UP[k]]),W[k])
    for i in range(1,n):out[i]=np.where((out[i]*out[i-1]).sum(-1,keepdims=True)<0,-out[i],out[i])
    return pos*scale,out/np.linalg.norm(out,axis=-1,keepdims=True)
# ---- Quaternius
SRC=dict(chest='spine_03',pelvis='pelvis',head='Head',**{a+s:b+t for s,t in(('L','_r'),('R','_l')) for a,b in dict(arm='upperarm',fore='lowerarm',hand='hand',thigh='thigh',shin='calf',foot='foot').items()})
NEXT=dict(arm='lowerarm',fore='hand',hand='middle_01',thigh='calf',shin='foot',foot='ball')
# Library 1 names the same bones in another way.
OLD={'spine_03':'DEF-spine.003','pelvis':'DEF-hips','Head':'DEF-head',**{a+'_'+t.lower():'DEF-'+b+'.'+t for t in 'LR' for a,b in dict(upperarm='upper_arm',lowerarm='forearm',hand='hand',middle_01='f_middle.01',thigh='thigh',calf='shin',foot='foot',ball='toe').items()}}
class Lib:
    def __init__(s,path):
        s.g,s.b=load(path);N=s.g['nodes'];new={v:k for k,v in OLD.items()}
        for x in N:x['name']=new.get(x.get('name'),x.get('name'))
        s.up={c:i for i,n in enumerate(N) for c in n.get('children',[])};s.id={n.get('name'):i for i,n in enumerate(N)}
        S=s.g['skins'][0];m=np.linalg.inv(acc(s.g,s.b,S['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1));s.at={N[j]['name']:x[:3,3] for j,x in zip(S['joints'],m)}
        s.anim={a['name']:a for a in s.g['animations']};s.joints=[N[j]['name'] for j in S['joints']];s.rest={}
        for j,x in zip(S['joints'],m):
            R=x[:3,:3]/np.linalg.norm(x[:3,:3],axis=0);t=np.trace(R);w=np.sqrt(max(0,1+t))/2
            v=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]])/(4*w) if w>1e-3 else None
            if v is None:
                e,V=np.linalg.eigh((R+R.T)/2);v=V[:,-1];w=0
            s.rest[N[j]['name']]=np.array([*v,w])/np.linalg.norm([*v,w])
    def clip(s,name,a=0,z=None):
        A=s.anim[name];tr={}
        for c in A['channels']:
            q=A['samplers'][c['sampler']];tr[c['target']['node'],c['target']['path']]=(acc(s.g,s.b,q['input'])[:,0],acc(s.g,s.b,q['output']))
        end=max(t[-1] for t,_ in tr.values());z=min(z or end,end);T=np.linspace(a,z,int(round((z-a)*FPS))+1);N=s.g['nodes'];cache={}
        def track(i,p,d):
            if (i,p) not in tr:return np.tile(np.array(N[i].get(p,d),float),(len(T),1))
            t,v=tr[i,p];k=np.clip(np.searchsorted(t,T,'right')-1,0,max(0,len(t)-2));u=np.clip((T-t[k])/np.maximum(1e-6,t[np.minimum(k+1,len(t)-1)]-t[k]),0,1)[:,None];x,y=v[k],v[np.minimum(k+1,len(t)-1)]
            return slerp(x,y,u) if p=='rotation' else x+(y-x)*u
        def world(i):
            if i in cache:return cache[i]
            q=track(i,'rotation',[0,0,0,1]);p=track(i,'translation',[0,0,0])
            if i in s.up:Q,P=world(s.up[i]);p=P+rot(Q,p);q=qmul(Q,q)
            cache[i]=(q,p);return cache[i]
        W={n:world(s.id[n])[0] for n in SRC.values()};pos=world(s.id['pelvis'])[1]
        ends={k:s.at[NEXT[k[:-1]]+SRC[k][-2:]]-s.at[SRC[k]] for k in J[3:]}
        return convert(W,s.rest,pos,ends,SRC,LEG/s.at['pelvis'][1])
# ---- Carnegie Mellon
CMU=dict(chest='Spine1',pelvis='Hips',head='Head',**{a+s:t+b for s,t in(('L','Right'),('R','Left')) for a,b in dict(arm='Arm',fore='ForeArm',hand='Hand',thigh='UpLeg',shin='Leg',foot='Foot').items()})
def bvh(name,a,z):
    L=open(f'{BVH}/{name}.bvh').read().split('\n');stack=[];off={};up={};ch=[];cur=None;i=0
    while not L[i].startswith('MOTION'):
        w=L[i].split();i+=1
        if not w:continue
        if w[0] in('ROOT','JOINT'):cur=w[1];up[cur]=stack[-1] if stack else None
        elif w[0]=='End':cur=stack[-1]+'_end';up[cur]=stack[-1]
        elif w[0]=='{':stack.append(cur)
        elif w[0]=='}':stack.pop()
        elif w[0]=='OFFSET':off[cur]=np.array(w[1:4],float)
        elif w[0]=='CHANNELS':ch+=[(cur,c) for c in w[2:]]
    dt=float(L[i+2].split()[-1]);M=np.array([l.split() for l in L[i+3:] if l.strip()],float);k=np.round(np.arange(a,z,1/FPS)/dt).astype(int);k=k[k<len(M)];M=M[k];W={}
    for n in up:
        q=np.tile([0,0,0,1.],(len(M),1))
        for c,(m,t) in enumerate(ch):
            if m==n and t.endswith('rotation'):q=qmul(q,axis('XYZ'.index(t[0]),M[:,c]))
        W[n]=q if up[n] is None else qmul(W[up[n]],q)
    pos=M[:,:3];rest={n:np.array([0,0,0,1.]) for n in up};ends={}
    for k in J[3:]:
        n=CMU[k];side=n[:-len(n.replace('Left','').replace('Right',''))];nxt={'arm':'ForeArm','fore':'Hand','hand':'FingerBase','thigh':'Leg','shin':'Foot','foot':'ToeBase'}[k[:-1]]
        v=off[side+nxt];ends[k]=v if np.linalg.norm(v)>1e-3 else off[n]
    # Height of a standing hip in this file: the leg chain of the subject.
    leg=np.linalg.norm(off['LeftLeg'])+np.linalg.norm(off['LeftFoot']);mine=np.linalg.norm(AT['shinL']-AT['thighL'])+np.linalg.norm(AT['footL']-AT['shinL'])
    return convert(W,rest,pos,ends,CMU,mine/leg)
def heading(q):return 2*np.arctan2(q[...,1],q[...,3])
def level(p,q,ref):
    """Start at the origin, looking forward at frame `ref`."""
    c=q[ref,0];pel=qmul(c,q[ref,1]);f=rot(pel,np.array([0,0,1.]));y=np.arctan2(f[0],f[2]);t=np.array([0,np.sin(-y/2),0,np.cos(y/2)])
    q=q.copy();q[:,0]=qmul(np.tile(t,(len(q),1)),q[:,0]);o=p[ref]*[1,0,1];return rot(np.tile(t,(len(p),1)),p-o),q
def loop(p,q,n):
    """Fold the last n frames over the first ones so that the seam disappears."""
    w=(np.arange(n)/n)[:,None];w=w*w*(3-2*w);P,Q=p[:-n].copy(),q[:-n].copy();P[:n]=p[-n:]*(1-w)+p[:n]*w;Q[:n]=slerp(q[-n:],q[:n],w[:,:,None]);return np.vstack([P,P[:1]]),np.concatenate([Q,Q[:1]])
A,B=Lib(UAL1),Lib(UAL2);clips={}
def put(name,c,loops=0,ref=0,face=False):
    p,q=level(*c,ref) if face else c
    if loops:p,q=loop(p,q,loops)
    clips[name]=(p,q,bool(loops) or name.endswith('_loop'))
for name,lib,src,a,z in [('knock',B,'Hit_Knockback',0,None),('rise',B,'LayToIdle',0,None),('die',A,'Death01',0,2),
 ('talk_loop',A,'Idle_Talking_Loop',0,None),('arms_loop',B,'Idle_FoldArms_Loop',0,None),('no',B,'Idle_No_Loop',0,None),('yes',B,'Yes',0,None),
 ('harvest',B,'Farm_Harvest',0,None),('plant',B,'Farm_PlantSeed',0,None),('fix',A,'Fixing_Kneeling',0,None)]:put(name,lib.clip(src,a,z))
p,q=bvh('113_21',1,11);k=J.index('head');q[:,k]=slerp(np.tile([0,0,0,1.],(len(q),1)),q[:,k],.32) # that person let the head hang
put('wait_loop',(p,q),20,face=True)
# The rug pulled from under somebody: a fall backwards nobody has to act.
p,q=bvh('90_18',.72,1.9);p[:,1]-=.13;put('fall_back',(p,q),face=True) # the rug's own height
# Getting up from the ground, played backwards: the knees give, then the body.
p,q=bvh('140_01',.8,4.7);p,q=p[::-1],q[::-1];n=len(p);k=np.linspace(0,1,39);k=np.clip((k**1.25)*(n-1),0,n-1);i=np.minimum(k.astype(int),n-2);u=(k-i)[:,None]
put('fold',(p[i]*(1-u)+p[i+1]*u,slerp(q[i],q[i+1],u[:,:,None])),face=True)
head={'fps':FPS,'joints':J,'clips':{}};body=b''
for k,(p,q,l) in clips.items():
    head['clips'][k]=[len(body),len(p),int(l)];body+=np.round(np.concatenate([np.clip(p,-7.9,7.9)*4096,q.reshape(len(q),-1)*32767],1)).astype('<i2').tobytes();print(k,len(p),'pelvis y',p[:,1].min().round(2),p[:,1].max().round(2),'fin',p[-1].round(2))
h=json.dumps(head,separators=(',',':')).encode();h+=b' '*((-len(h))%4);open(OUT+'/motion.bin','wb').write(struct.pack('<I',len(h))+h+body);print(len(body)//1024,'KB')
