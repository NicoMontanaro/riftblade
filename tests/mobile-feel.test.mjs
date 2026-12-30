import assert from 'node:assert/strict';
import {createActor,tickActor} from '../dist/extraction/world.js';
import {bodyFacing,angleDelta} from '../dist/extraction/mobility.js';
import {cameraPose,aimFriction,traceShot} from '../dist/extraction/camera.js';
import {animationPlan} from '../dist/extraction/animation.js';
import {updateFootwork} from '../dist/extraction/footwork.js';
const dt=1/60;
let p=createActor(0,0);
for(let i=0;i<8;i++)tickActor(p,dt,[],{z:-1});
assert.ok(p.speed>4.8&&p.speed<6.5,'quick but progressive acceleration');
for(let i=0;i<40;i++)tickActor(p,dt,[],{z:-1});
assert.ok(p.speed>6.45,'maximum mobility preserved');
p.visualYaw=0;let steps={},maxTurn=0;
for(let i=0;i<70;i++){
 let old=p.visualYaw;
 tickActor(p,dt,[],{z:i<20?1:0,x:i>=20&&i<40?1:0});
 p.visualYaw=bodyFacing(p,old,dt);
 maxTurn=Math.max(maxTurn,Math.abs(angleDelta(old,p.visualYaw)));
 const f=updateFootwork(p,steps,dt,()=>0);
 assert.ok(f.points.every(q=>[q.x,q.y,q.z,q.yaw].every(Number.isFinite)));
}
assert.ok(maxTurn<=10.5*dt+1e-6,'no abrupt 180 degree body whip');
assert.ok(p.speed<.05,'quick release and settled stance');
p=createActor(0,0);p.weapon='katana';p.attack='slash';p.attackAge=.16;
assert.ok(animationPlan(p,{},dt).groundMotion,'sword strike preserves ground contacts');
p.attack='';tickActor(p,dt,[],{jump:true});
for(let i=0;i<100&&!p.grounded;i++)tickActor(p,dt,[],{});
assert.ok(p.landingVelocity>4&&p.landing>0);
assert.ok(animationPlan(p,{},dt).groundMotion,'foot contacts return as soon as landing');
p=createActor(0,0);p.aiming=true;
let view=cameraPose(p,[]),center=view.eye.map((x,i)=>x+view.dir[i]*10);
let e=createActor(center[0],center[2],true);e.y=center[1]-1.18;
assert.ok(aimFriction(p,view,[],[e])<.65,'deliberate swipes slow near target');
assert.equal(aimFriction(p,view,[{x:0,y:2,z:-3,w:4,h:4,d:.4}],[e]),1,'no assistance through walls');
assert.equal(aimFriction(p,view,[],[createActor(6,-10,true)]),1,'no long range snap');
p.aiming=false;assert.equal(aimFriction(p,view,[],[e]),1);
let old=cameraPose(p,[]);p.yaw=Math.PI/2;
let updated=cameraPose(p,[],old);assert.ok(updated.dir[0]>.99&&Math.abs(old.dir[0])<.001,'latest input drives shot direction');
console.log('Mobile feel: acceleration, braking, reversal, grounded slash, landing recovery, visible-target-only friction and latest shot direction.');

// Release at different points of the gait, including battery-mode frame rates.
for(const hz of [24,27,30,60,120])for(let offset=0;offset<12;offset++){
 const a=createActor(0,0),track={},dt=1/hz;
 let stance;
 for(let i=0;i<hz+offset;i++){
  tickActor(a,dt,[],{x:1});
  a.visualYaw=bodyFacing(a,a.visualYaw,dt);
  stance=updateFootwork(a,track,dt,()=>0);
 }
 for(let i=0;i<hz;i++){
  tickActor(a,dt,[],{});
  a.visualYaw=bodyFacing(a,a.visualYaw,dt);
  stance=updateFootwork(a,track,dt,()=>0);
  if(!stance.moving)assert.ok(stance.points.some(q=>q.planted&&Math.abs(q.y-.13)<1e-5),'support through stop');
 }
 assert.ok(stance.points.every(q=>q.planted),'both feet settle');
 assert.ok(Math.abs(angleDelta(a.visualYaw,Math.PI/2))<.02,'release holds travel heading');
 a.aiming=true;
 for(let i=0;i<hz/2;i++)a.visualYaw=bodyFacing(a,a.visualYaw,dt);
 assert.ok(Math.abs(angleDelta(a.visualYaw,a.yaw))<.02,'aim re-aligns with camera');
}
const {followThumb,joystick}=await import('../dist/extraction/camera.js');
const thumb={sx:100,sy:250,r:40};
followThumb(thumb,100,90);
assert.deepEqual(joystick(0,90-thumb.sy,40),[0,-1]);
followThumb(thumb,100,130);
assert.deepEqual(joystick(0,130-thumb.sy,40),[0,0]);
followThumb(thumb,100,150);
assert.ok(joystick(0,150-thumb.sy,40)[1]>.3);
for(const hz of [24,30,60,120]){
 const a=createActor(0,0);a.visualYaw=0;
 for(let i=0;i<hz*3;i++){
  const dir=i<hz?-1:i<2*hz?1:-1;
  tickActor(a,1/hz,[],{z:dir});
  a.visualYaw=bodyFacing(a,a.visualYaw,1/hz);
  assert.ok(Math.abs(a.visualYaw)<.01,'rifle direction stays stable on reversal');
  if(i===2*hz-1)assert.ok(a.speed>3&&a.speed<3.3);
 }
}
