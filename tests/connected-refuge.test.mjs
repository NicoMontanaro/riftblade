import assert from 'node:assert/strict';
import {freshSave,mapData,blocked,createActor,tickActor} from '../dist/extraction/world.js';
import {CAMP,refugeSpawn,normalizeBase,build,insideRefuge,refugeGate,modules} from '../dist/extraction/safehouse.js';
import {bounds} from '../dist/extraction/frontier.js';
let s=freshSave();s.stock={metal:999,circuits:999,supplies:999};normalizeBase(s);
for(let k of Object.keys(modules))assert.ok(build(s,k));
const {solids}=mapData(s.levels);
assert.ok(bounds.maxZ>=CAMP.z+CAMP.d/2+8);
const p=createActor(...refugeSpawn);
function walk(x,z){for(let i=0;i<420;i++){let dx=x-p.x,dz=z-p.z,dist=Math.hypot(dx,dz);if(dist<.18){for(let j=0;j<20;j++)tickActor(p,1/60,solids,{x:0,z:0});return}tickActor(p,1/60,solids,{x:dx/Math.max(1,dist),z:dz/Math.max(1,dist)})}assert.fail('blocked on route to '+[x,z]+' at '+[p.x,p.z])}
walk(refugeGate.x,CAMP.z-3);walk(refugeGate.x,refugeGate.z-2);assert.ok(!insideRefuge(p.x,p.z));walk(refugeGate.x,refugeGate.z-5);walk(refugeGate.x,CAMP.z-3);assert.ok(insideRefuge(p.x,p.z));assert.ok(blocked(solids,refugeGate.x-6,refugeGate.z,0));
console.log('All six modules built; physical gate exit and return tested without teleport.');
