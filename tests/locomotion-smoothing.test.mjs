import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {createActor,tickActor} from '../dist/extraction/world.js';
import {rememberPose,visualPose,resetPose,stableShadowCenter} from '../dist/extraction/presentation.js';
import {animationPlan,strideCycleLength} from '../dist/extraction/animation.js';
import {cameraPose} from '../dist/extraction/camera.js';
registerHooks({resolve(specifier,ctx,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,ctx)}});
const T=await import('three');
const dt=1/60;
let p=createActor(0,0);p.vz=-6.5;
for(let i=0;i<30;i++)tickActor(p,dt,[],{z:-1});
let v0=visualPose(p,1),lastZ=v0.z,stepDeltas=[];
for(let n=0;n<60;n++){
 rememberPose(p);tickActor(p,dt,[],{z:-1});
 for(let alpha of [.5,1]){
  let v=visualPose(p,alpha);assert.equal(v,v0);assert.ok(v.actor===p);
  stepDeltas.push(lastZ-v.z);lastZ=v.z;
  let camera=cameraPose(v,[]);assert.equal(camera.actor,p);
  assert.ok(Math.abs(camera.eye[2]-v.z-2.62)<.01);
 }
}
const avg=stepDeltas.reduce((a,b)=>a+b,0)/stepDeltas.length;
assert.ok(Math.max(...stepDeltas.map(n=>Math.abs(n-avg)))<.00005,'120 Hz samples should not alternate between zero and doubled displacement');
let before=p.z;rememberPose(p);p.z=200;assert.equal(visualPose(p,0).z,200);p.z=before;resetPose(p);
assert.equal(visualPose(p,0).z,before);
const sampleQ=(s,k)=>new T.Quaternion().fromArray(s.a,k*4).normalize().slerp(new T.Quaternion().fromArray(s.b,k*4).normalize(),s.alpha);
function gaitQ(g,k){let q=new T.Quaternion(),total=0;for(let s of g.samples){let target=sampleQ(s,k);if(!total)q.copy(target);else q.slerp(target,s.weight/(total+s.weight));total+=s.weight}return q}
let state={},prev=null,maxDelta=0,maxBob=0;
p=createActor(0,0);p.yaw=0;
for(let i=0;i<960;i++){
 p.speed=i<300?6.5*i/300:i<600?6.5*(600-i)/300:2.0+.18*Math.sin(i*.2);
 p.vz=-p.speed;
 p.attack=i%40<10?'shot':'';p.attackAge=.08;
 let a=animationPlan(p,state,1/120);
 assert.equal(a.groundMotion,true,'shooting does not reset walking');
 let sum=a.gait.samples.reduce((n,s)=>n+s.weight,0);assert.ok(Math.abs(sum-1)<.0001);
 assert.ok(Math.abs(a.gait.bob)<=.0451);maxBob=Math.max(maxBob,Math.abs(a.gait.bob));
 let qs=[0,1,2,3].map(k=>gaitQ(a.gait,k));
 if(prev)for(let j=0;j<4;j++)maxDelta=Math.max(maxDelta,qs[j].angleTo(prev[j]));
 prev=qs;
}
assert.ok(maxDelta<.28,'no abrupt jumps in the raw target pose through walk/jog/sprint and shooting: '+maxDelta);
let pos=stableShadowCenter(19.173,-32.78,1024),moved=stableShadowCenter(...pos,1024);
assert.ok(Math.hypot(pos[0]-moved[0],pos[1]-moved[1])<1e-8);
assert.ok(Math.hypot(pos[0]-19.173,pos[1]+32.78)<.06);
assert.ok(strideCycleLength(6.5)>strideCycleLength(2));
console.log('Locomotion: 120Hz continuous displacement, stable camera, no teleported interpolation, smooth gait transitions, continuous firing gait, shadow texel snap. Max leg step '+(maxDelta*180/Math.PI).toFixed(1)+'°, max torso bob '+(maxBob*100).toFixed(1)+'cm.');
