import assert from 'node:assert/strict';
import {createActor} from '../dist/extraction/world.js';
import {strike} from '../dist/extraction/combat.js';
import {animationPlan} from '../dist/extraction/animation.js';
import {clips} from '../dist/extraction/combat-clips.js';
import {findCover} from '../dist/extraction/enemies.js';
let p=createActor(0,0),front=createActor(0,-2,true),far=createActor(0,-5,true),back=createActor(0,1,true),side=createActor(2,0,true);
p.attack='slash';p.attackAge=.05;assert.equal(strike(p,[front],[]).length,0);p.attackAge=.185;
assert.equal(strike(p,[front,far,back,side],[]).length,1);assert.equal(front.health,57);assert.equal(far.health,100);assert.equal(strike(p,[front],[]).length,0);assert.equal(p.ammo,18);
p.hitDone=false;p.slashHits=new Set();p.lastSlashAge=.13;let wall={x:0,y:1,z:-1,w:2,h:2,d:.3};assert.equal(strike(p,[front],[wall]).length,0);
let pose=animationPlan(p,{},1/60);assert.equal(pose.name,'Sword_Attack');assert.equal(pose.a.length,33);
p.attack='';p.speed=5;assert.equal(animationPlan(p,{},1/60).name,'Sprint_Loop');p.grounded=false;p.vy=0;assert.equal(animationPlan(p,{},1/60).name,'Jump_Loop');
for(let clip of Object.values(clips))for(let f of clip.frames){assert.equal(f.length,33);assert.ok(f.every(Number.isFinite));for(let i=0;i<32;i+=4)assert.ok(Math.abs(Math.hypot(...f.slice(i,i+4))-1)<.002)}
const coverWall={x:1,y:1,z:-2,w:1,h:2,d:.4};const e=createActor(0,0,true),target=createActor(0,-6);
assert.ok(findCover(e,target,[coverWall]));
console.log('Combat: melee hit window, no range/through-wall damage, animation clip data, cover passed.');
