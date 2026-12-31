// Real performances (agent/motion.bin, built by art/agent/build_motion.py) on the
// thirteen big joints of any operator. Formulas decide when a clip plays; the
// clip decides how a body falls, gets up, takes a blow or waits.
import * as T from 'three';
let bank=null;
const A=new T.Quaternion(),B=new T.Quaternion();
export function readMotion(buffer){
 const n=new DataView(buffer).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n)));
 return bank={fps:head.fps,joints:head.joints,clips:head.clips,row:3+4*head.joints.length,data:new Int16Array(buffer,4+n)};
}
// The person recorded fidgets more than somebody on duty would.
const share=[.6,.6,.45,.42,.5,1.2,.7,.35];
// How a standing person shifts, breathes and looks about: the deviation of a
// loop from its own average, so that it can be laid over any other posture.
const mean=new Map(),live=makePose(),E=new T.Euler();
export function idleLife(time,out,name='wait_loop'){
 out.yaw=out.pitch=out.roll=out.x=out.z=out.nod=out.turn=out.tilt=0;if(!hasMotion(name))return out;
 let m=mean.get(name);if(!m||m.bank!==bank){
  const n=24,L=clipLength(name);m={bank,v:null};for(let i=0;i<n;i++){const v=traits(name,i*L/n);m.v=m.v?m.v.map((x,k)=>x+v[k]):v}m.v=m.v.map(x=>x/n);mean.set(name,m);
 }
 const v=traits(name,time);[out.yaw,out.pitch,out.roll,out.x,out.z,out.turn,out.nod,out.tilt]=v.map((x,i)=>(x-m.v[i])*share[i]);return out;
}
function traits(name,t){sampleClip(name,t,live);E.setFromQuaternion(live.q[0],'YXZ');const a=[E.y,E.x,E.z,live.hip.x,live.hip.z];E.setFromQuaternion(live.q[2],'YXZ');return [...a,E.y,E.x,E.z]}
export const hasMotion=name=>!!bank&&(!name||!!bank.clips[name]);
export const clipLength=name=>bank?.clips[name]?(bank.clips[name][1]-1)/bank.fps:0;
export function makePose(){return {hip:new T.Vector3(),q:Array.from({length:15},()=>new T.Quaternion())}}
export function sampleClip(name,time,out){
 const c=bank?.clips[name];if(!c)return null;const [at,count,loops]=c,last=count-1;
 let f=time*bank.fps;f=loops?((f%last)+last)%last:Math.max(0,Math.min(last,f));
 const i=Math.min(last,Math.floor(f)),j=Math.min(last,i+1),u=f-i,d=bank.data,a=at/2+i*bank.row,b=at/2+j*bank.row;
 out.hip.set(0,1,2);for(let k=0;k<3;k++)out.hip.setComponent(k,(d[a+k]+(d[b+k]-d[a+k])*u)/4096);
 for(let k=0;k<out.q.length;k++){A.fromArray(d,a+3+k*4).normalize();B.fromArray(d,b+3+k*4).normalize();out.q[k].copy(A).slerp(B,u)}
 return out;
}
// Upper body of one clip over the hips and legs of another.
export function standOn(pose,legs){
 pose.hip.copy(legs.hip);A.copy(pose.q[0]).invert().multiply(legs.q[0]);pose.q[1].copy(A.multiply(legs.q[1]));for(let i=9;i<15;i++)pose.q[i].copy(legs.q[i]);return pose;
}
// Joint order of the bank: chest, then these.
export const limbs=['pelvis','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR'];
const arm=new T.Vector3();
/** Whole body to the pose. `keep(name)` returns how much of the clip each joint takes (1 by default). */
export function wearPose(o,pose,weight=1,keep=null){
 const J=o.joints,w=k=>weight*(keep?keep(k):1);
 J.body?.quaternion.slerp(A.identity(),weight);
 const c=w('chest');o.torso.quaternion.slerp(pose.q[0],c);
 // The clip places the hips; the torso group turns around the feet.
 arm.set(0,o.hipHeight,0).applyQuaternion(o.torso.quaternion);
 o.torso.position.lerp(B0.copy(pose.hip).multiplyScalar(o.hipHeight/HIP).sub(arm),c);
 if(J.pelvis)J.pelvis.position.lerp(arm.set(0,o.hipHeight,0).sub(J.body?.position||zero),weight);
 for(let i=0;i<limbs.length;i++){const j=J[limbs[i]];if(j)j.quaternion.slerp(pose.q[i+1],w(limbs[i]))}
}
const zero=new T.Vector3(),B0=new T.Vector3(),HIP=1.02;
