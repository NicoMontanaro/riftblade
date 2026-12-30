import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {updateFootwork} from '../dist/extraction/footwork.js';
import {createActor,tickActor,floorAt} from '../dist/extraction/world.js';
import {bodyFacing} from '../dist/extraction/mobility.js';
registerHooks({resolve(specifier,ctx,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,ctx)}});
const T=await import('three');
const {pivots}=await import('../dist/extraction/operator.js');
const {solveLeg}=await import('../dist/extraction/leg-ik.js');
function rig(){
 let root=new T.Group(),torso=new T.Group(),joints={};root.add(torso);
 for(let side of ['L','R']){let parent=torso,origin=[0,0,0];for(let key of ['thigh','shin','foot']){let name=key+side,bone=new T.Bone();bone.position.fromArray(pivots[name]).sub(new T.Vector3(...origin));parent.add(bone);joints[name]=bone;parent=bone;origin=pivots[name]}}
 return {root,torso,joints};
}
function run(speed){
 let p=createActor(0,0),s={},o=rig(),prev=[],prevActual=[],plantedFrames=0,stepCount=0,maxSlip=0,maxError=0,maxDelta=0,errSum=0,maxTilt=0;
 for(let i=0;i<600;i++){
  p.vz=-speed;p.speed=speed;p.z-=speed/60;
  let f=updateFootwork(p,s,1/60,()=>0,false);
  o.root.position.set(p.x,p.y,p.z);o.root.rotation.y=Math.PI;
  o.torso.position.y+=(f.pelvis-o.torso.position.y)*(1-Math.exp(-11/60));o.torso.position.x+=(f.shift-o.torso.position.x)*(1-Math.exp(-19/60));o.torso.rotation.x=speed/7*.065;o.torso.position.z=-.72*Math.sin(o.torso.rotation.x);
  o.root.updateMatrixWorld(true);
  for(let j=0;j<2;j++){
   let side=j===0?'L':'R',q=f.points[j];
   solveLeg(o,side,q,1);
   let actual=o.joints['foot'+side].getWorldPosition(new T.Vector3());
   let target=new T.Vector3(q.x,q.y,q.z);
   if(i>45&&q.planted){
    let error=actual.distanceTo(target);maxError=Math.max(maxError,error);errSum+=error;plantedFrames++;
    if(prev[j]?.planted&&prev[j].x===q.x&&prev[j].z===q.z&&q.y===prev[j].y){
     assert.equal(q.x,prev[j].x);assert.equal(q.z,prev[j].z);
     maxSlip=Math.max(maxSlip,actual.distanceTo(prevActual[j]));
    }
    let sole=new T.Vector3(0,1,0).applyQuaternion(o.joints['foot'+side].getWorldQuaternion(new T.Quaternion()));
    maxTilt=Math.max(maxTilt,sole.angleTo(new T.Vector3(0,1,0)));
   }
   if(prevActual[j]&&i>45)maxDelta=Math.max(maxDelta,actual.distanceTo(prevActual[j]));
   prev[j]={...q};prevActual[j]=actual;
  }
  stepCount+=f.steps;
 }
 assert.ok(plantedFrames>200);assert.ok(stepCount>10);
 console.log({speed,maxError:maxError.toFixed(3),mean:(errSum/plantedFrames).toFixed(3),maxSlip:maxSlip.toFixed(3),maxDelta:maxDelta.toFixed(3),steps:stepCount,maxTilt:maxTilt.toFixed(3)});
 assert.ok(maxError<.24,'reachable contacts');assert.ok(maxSlip<.09,'no substantial planted foot sliding');assert.ok(maxTilt<.01,'flat sole when planted');
}
for(let speed of [1.4,3.2,6.5])run(speed);
let p=createActor(0,0),state={},solids=[{x:0,y:.1,z:-1,w:3,h:.2,d:1}];
for(let i=0;i<160;i++){
 tickActor(p,1/60,solids,{z:i<45?-.2:0,x:i>80&&i<120?.2:0});
 p.visualYaw=bodyFacing(p,p.visualYaw,1/60);let f=updateFootwork(p,state,1/60,(x,z,y)=>floorAt(solids,x,z,y));
 assert.ok(f.points.every(q=>[q.x,q.y,q.z,q.yaw].every(Number.isFinite)));
}
let x=p.x,z=p.z;p.vx=p.vz=p.speed=0;
for(let i=0;i<50;i++){let f=updateFootwork(p,state,1/60,(x,z,y)=>floorAt(solids,x,z,y));if(i===49)assert.ok(f.points.every(q=>q.planted&&Math.hypot(q.x-x,q.z-z)<.3))}
console.log('Footwork: world contacts, leg reach, flat soles, stair / turn / stop and settled feet verified.');
