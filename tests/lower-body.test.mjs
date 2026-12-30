import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {createActor} from '../dist/extraction/world.js';
import {readFileSync} from 'node:fs';
registerHooks({resolve(specifier,ctx,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,ctx)}});
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:256,height:256,close(){}});
const T=await import('three');
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js');
const {animateOperator}=await import('../dist/extraction/operator-motion.js');
const raw=readFileSync(new URL('../dist/extraction/field-operator.glb',import.meta.url));
const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const skin=skinPartsFrom(gltf.scene);
for(const speed of [1.5,3.2,6.5])for(const hz of [30,60,120]){
 const a=createActor(0,0),o=buildOperator(gltf.scene,skin,a),m=o.torso.children.find(n=>n.isSkinnedMesh),pos=m.geometry.attributes.position;
 const seat=[];
 for(let i=0;i<pos.count;i++){const v=new T.Vector3().fromBufferAttribute(pos,i);if(Math.abs(v.x)<.19&&v.y>.87&&v.y<1.03&&v.z<-.08)seat.push([i,v])}
 assert.ok(seat.length>20);
 const frames=[];
 for(let k=0;k<hz*4;k++){
  a.vz=-speed;a.speed=speed;a.z-=speed/hz;
  animateOperator(o,a,k/hz,[],1/hz);o.root.updateMatrixWorld(true);
  if(k<hz)continue;
  const hip=o.joints.pelvis.position,knee=o.joints.shinL.getWorldPosition(new T.Vector3());
  let center=0;for(const [i,v] of seat)center+=o.root.worldToLocal(m.applyBoneTransform(i,v.clone()).applyMatrix4(m.matrixWorld)).x;
  frames.push([hip.x,hip.y,knee.x,center/seat.length]);
 }
 const ranges=frames[0].map((_,j)=>{let t=frames.map(f=>f[j]);return Math.round(10000*(Math.max(...t)-Math.min(...t)))/10});
 // People carry their weight over the supporting leg: a few centimetres of sway
 // walking and less running (V77). Before, the hips had to stay rigid.
 assert.ok(ranges[0]<1 && ranges[1]<8 && ranges[2]<50 && ranges[3]<60,JSON.stringify(ranges));
 console.log(speed,hz,'mm pelvis X/Y, knee X, rear mesh X',ranges);
}
// Alternating stick turns and reversals with the camera held still.
for(const hz of [30,60,120]){
 const a=createActor(0,0),o=buildOperator(gltf.scene,skin,a);
 const {tickActor}=await import('../dist/extraction/world.js');
 let min=1,max=0,twist=0,k=0,cross=0,total=0;
 for(const [x,z] of [[0,-1],[1,0],[-.6,-.8],[1,.5],[-1,.5],[1,0],[-.5,-.8],[0,1],[0,0]]){
  for(let i=0;i<hz*.5;i++){
   tickActor(a,1/hz,[],{x,z});animateOperator(o,a,k++/hz,[],1/hz);o.root.updateMatrixWorld(true);
   for(let s of ['L','R']){
    const foot=o.joints['foot'+s],local=o.root.worldToLocal(foot.getWorldPosition(new T.Vector3()));
    const width=local.x*(s==='L'?-1:1);
    min=Math.min(min,width);max=Math.max(max,width);total++;if(width<.0)cross++;
    const front=new T.Vector3(0,0,1).applyQuaternion(foot.getWorldQuaternion(new T.Quaternion())).applyQuaternion(o.root.quaternion.clone().invert());
    // Only a sole near the ground has a heading; a recovering heel points down.
    if(Math.abs(front.y)<.5)twist=Math.max(twist,Math.abs(Math.atan2(front.x,front.z)));
   }
  }
 }
 assert.ok(min>-.125 && max<.72,"legs may pass each other but never wrap around "+JSON.stringify({min,max}));
 assert.ok(cross/total<.25,"crossing is brief "+cross/total);
 assert.ok(twist<.75,"toe follows body through pivot");
 console.log(hz,{min,max,twist,cross:cross/total});
}
// Check both grips on the deployed character and carbine during travel.
async function asset(file){
 const buf=readFileSync(new URL('../dist/extraction/'+file,import.meta.url));
 return (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'')).scene;
}
const base=await asset('operative.glb'),gun=await asset('field-carbine.glb');
for(const hz of [24,30,60,120]){
 const a=createActor(0,0),o=buildOperator(base,skin,a,m=>m,[],gun);
 let error=[0,0],reach=[0,0];
 for(let i=0;i<4*hz;i++){
  const t=i/hz;a.aiming=t>=3;a.speed=t<1?0:t<2?1.5:t<3?6.5:2;
  a.vz=-a.speed;a.z+=a.vz/hz;
  animateOperator(o,a,t,[],1/hz);o.root.updateMatrixWorld(true);
  if(t<.5)continue;
  for(const [j,s] of ['L','R'].entries()){
   const hand=o.joints['fore'+s].localToWorld(new T.Vector3(j?.017:-.017,-.265,.025));
   const target=o.rifle.localToWorld(j?o.hold.support.clone():o.hold.trigger.clone());
   error[j]=Math.max(error[j],hand.distanceTo(target));
   reach[j]=Math.max(reach[j],target.distanceTo(o.joints['arm'+s].getWorldPosition(new T.Vector3())));
  }
 }
 assert.ok(error.every(v=>v<.005)&&reach.every(v=>v<.53),"grips reachable without elbow lock");
 console.log(hz,'grip error / reach',error,reach);
}
// Replay a dodge and return to running at display rates including mobile.
for(const hz of [24,30,60,120]){
 const a=createActor(0,0),o=buildOperator(base,skin,a,m=>m,[],gun);
 const {tickActor}=await import('../dist/extraction/world.js');
 a.aiming=true;
 const mesh=o.torso.children.find(n=>n.isSkinnedMesh),vertices=mesh.geometry.attributes.position,helmet=[];
 for(let j=0;j<vertices.count;j++){const v=new T.Vector3().fromBufferAttribute(vertices,j);if(v.y>1.65)helmet.push([j,v])}
 assert.ok(helmet.length>0);let clearance=Infinity;
 let worst=0,lowest=Infinity,previous=null,exit=0;
 for(let i=0;i<hz*2;i++){
  tickActor(a,1/hz,[],{x:0,z:-1,dash:i===hz});
  animateOperator(o,a,i/hz,[],1/hz);o.root.updateMatrixWorld(true);
  const hip=o.root.worldToLocal(o.joints.pelvis.getWorldPosition(new T.Vector3()));
  if(previous&&!a.dash)exit=previous.distanceTo(hip);
  previous=a.dash?hip:null;
  if(a.dash)for(const [j,v] of helmet)clearance=Math.min(clearance,mesh.localToWorld(mesh.applyBoneTransform(j,v.clone())).y-a.y);
  lowest=Math.min(lowest,o.root.worldToLocal(o.joints.head.getWorldPosition(new T.Vector3())).y);
  for(const [j,s] of ['L','R'].entries()){
   const hand=o.joints['fore'+s].localToWorld(new T.Vector3(j?.017:-.017,-.265,.025));
   const target=o.rifle.localToWorld(j?o.hold.support.clone():o.hold.trigger.clone());
   worst=Math.max(worst,hand.distanceTo(target));
  }
 }
 console.log('slide',hz,{worst,lowest,exit,clearance});
 assert.ok(worst<.005&&lowest>1.05&&lowest<1.32&&exit*hz<2.7&&clearance>1.0);
}
// The previously frozen airborne pose must reach down before landing.
for(const hz of [24,30,60,120]){
 const a=createActor(0,0),o=buildOperator(base,skin,a,m=>m,[],gun);
 const {tickActor}=await import('../dist/extraction/world.js');
 let peak=0,descent=1,minWidth=1,maxWidth=0;
 for(let i=0;i<hz*2;i++){
  tickActor(a,1/hz,[],{z:-1,jump:i===hz});
  animateOperator(o,a,i/hz,[],1/hz);o.root.updateMatrixWorld(true);
  if(a.grounded)continue;
  const local=name=>o.root.worldToLocal(o.joints[name].getWorldPosition(new T.Vector3()));
  const width=Math.abs(local('shinL').x-local('shinR').x);
  minWidth=Math.min(minWidth,width);maxWidth=Math.max(maxWidth,width);
  const height=Math.max(local('footL').y,local('footR').y);
  if(Math.abs(a.vy)<1)peak=Math.max(peak,height);
  if(a.vy<-6)descent=Math.min(descent,height);
 }
 console.log(hz,{peak,descent,minWidth,maxWidth});
 assert.ok(minWidth>.15&&maxWidth<.4&&peak>descent+.08);
}

// Full-mesh ground clearance through directional rolls.
const {tickActor}=await import('../dist/extraction/world.js');
for(const hz of [24,30,60,120])for(const [x,z] of [[0,-1],[1,0],[-1,0],[0,1],[.7,-.7]]){
 const a=createActor(0,0),o=buildOperator(base,skin,a,m=>m,[],gun);
 const mesh=o.torso.children.find(n=>n.isSkinnedMesh);
 let lowPoint=1,inverted=false,grip=0;
 for(let i=0;i<hz*1.6;i++){
 tickActor(a,1/hz,[],{x:i>=hz?x:0,z:i>=hz?z:0,dash:i===hz});
 animateOperator(o,a,i/hz,[],1/hz);o.root.updateMatrixWorld(true);
 if(!a.dash)continue;
 const head=o.joints.head.getWorldPosition(new T.Vector3());
 const hip=o.joints.pelvis.getWorldPosition(new T.Vector3());
 if(head.y<hip.y-.5)inverted=true;
 for(const [j,side] of ['L','R'].entries()){
  const hand=o.joints['fore'+side].localToWorld(new T.Vector3(j?.017:-.017,-.265,.025));
  const handle=o.rifle.localToWorld(j?o.hold.support.clone():o.hold.trigger.clone());
  grip=Math.max(grip,hand.distanceTo(handle));
 }
 for(let j=0;j<mesh.geometry.attributes.position.count;j++){
 const v=mesh.getVertexPosition(j,new T.Vector3()).applyMatrix4(mesh.matrixWorld);
 lowPoint=Math.min(lowPoint,v.y);
 }
 }
 console.log(hz,x,z,lowPoint,grip);
 assert.ok(inverted&&lowPoint>=0&&grip<.005,'full rotation, ground clearance and two-hand grip');
 assert.ok(!a.dash&&o.stunt.quaternion.angleTo(new T.Quaternion())<.001);
}
