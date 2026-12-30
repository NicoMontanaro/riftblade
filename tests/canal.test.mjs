import assert from 'node:assert/strict';
import {mapData,createActor,tickActor,freshSave} from '../dist/extraction/world.js';
import {district} from '../dist/extraction/district.js';
import {strike} from '../dist/extraction/combat.js';
import * as inv from '../dist/extraction/inventory.js';
import {cameraPose} from '../dist/extraction/camera.js';
const {solids}=mapData();
// Inside stairs of the station and the inn: up to the first floor and back down.
for(const [x,z] of [[-6.24,12.7],[9.56,-27.6]]){
 const p=createActor(x,z);for(let i=0;i<170;i++)tickActor(p,1/60,solids,{z:-.65});
 assert.ok(Math.abs(p.y-3)<.05&&p.grounded,'first floor '+p.y);p.yaw=Math.PI;
 for(let i=0;i<200;i++)tickActor(p,1/60,solids,{z:.65});assert.ok(p.y<.2&&p.grounded,'back down '+p.y);
}
const a={...createActor(0,0),weapon:'katana',attack:'slash',attackAge:.19,grounded:false,y:1.5,plunge:true};
const foe=createActor(0,-1,true),far=createActor(0,-1.9,true);
assert.equal(strike(a,[foe,far],[]).length,1);assert.equal(foe.health,46);
a.slashHits.clear();a.lastSlashAge=.13;
assert.equal(strike(a,[foe],[{x:0,z:-.5,y:1.7,w:2,h:3.4,d:.4}]).length,0);
const p=createActor(0,0);let v=cameraPose(p,[]);p.aiming=true;
for(let i=0;i<30;i++){let next=cameraPose(p,[],v);assert.ok(next.dist<v.dist&&v.dist-next.dist<.21);v=next}
assert.ok(v.dist<1.57);
