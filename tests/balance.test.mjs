import assert from 'node:assert/strict';
import {balancePose,fallPose,tickCorpse,CORPSE_TIME} from '../dist/extraction/balance.js';
let p={yaw:0,vx:0,vz:0},s={};balancePose(p,s,1/60);
let b;
for(let i=0;i<10;i++){p.vz-=.4;b=balancePose(p,s,1/60)}
assert.ok(b.forward>.045&&b.forward<=.105);
for(let i=0;i<10;i++){p.vz+=.4;b=balancePose(p,s,1/60)}
assert.ok(b.forward<-.025);
for(let i=0;i<40;i++)b=balancePose(p,s,1/60);
assert.ok(Math.abs(b.forward)<.002);
p={yaw:0,hitDirection:Math.PI/2,deathAge:0};
let start=fallPose(p);assert.equal(start.angle,0);assert.equal(start.hipY,.84);
p.deathAge=.42;let mid=fallPose(p);assert.ok(mid.angle>.5&&mid.angle<1.48);
p.deathAge=1;let end=fallPose(p);assert.ok(end.settled&&end.hipY<.25&&Math.abs(end.axis[2]-1)<.01);
p={x:0,z:0,y:3,vy:1.5,deathAge:0,speed:4};for(let i=0;i<120;i++)tickCorpse(p,1/60,()=>0);
assert.equal(p.y,0);assert.equal(p.vy,0);assert.ok(p.deathAge>1.9&&p.deathAge<CORPSE_TIME);
console.log('Weight transfer, braking, directional collapse and airborne corpse gravity verified.');
