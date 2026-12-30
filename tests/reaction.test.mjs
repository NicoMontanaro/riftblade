import assert from 'node:assert/strict';
import {createActor,damage,tickActor,blocked} from '../dist/extraction/world.js';
import {reactionPose,tickReaction} from '../dist/extraction/reaction.js';
import {beginFall,tickCorpse,fallPose} from '../dist/extraction/balance.js';
const enemy=()=>createActor(0,0,true),dt=1/60;
let source={x:-1,z:0,slashSide:1},e=enemy();e.attack='shot';e.reload=1;
damage(e,43,source,true);
assert.equal(e.reaction.kind,'blade');assert.equal(e.attack,'');assert.equal(e.reload,0);
let max=0;
for(let i=0;i<30;i++){tickActor(e,dt,[],{});let r=reactionPose(e);assert.ok(Math.abs(r.roll)<=.36);max=Math.max(max,r.roll)}
assert.ok(max>.25);assert.equal(e.reaction,null);assert.ok(e.x>.05&&e.x<.32,'bounded impact step');
let front=enemy(),rear=enemy();
damage(front,22,{x:0,z:1});damage(rear,22,{x:0,z:-1});
for(let i=0;i<4;i++){tickReaction(front,dt);tickReaction(rear,dt)}
assert.ok(reactionPose(front).pitch>0&&reactionPose(rear).pitch<0);
let guard=enemy();guard.guard=true;guard.guardAge=.01;damage(guard,40,{x:0,z:-1},true);assert.equal(guard.health,100);assert.equal(guard.reaction.kind,'block');assert.equal(guard.impactVX,undefined);
let player=createActor(0,0);damage(player,43,source,true);assert.equal(player.impactVX,undefined);assert.equal(player.stun,0);
let wall=[{x:.8,y:1,z:0,w:.18,h:2,d:4}],collision=(x,z,y,r)=>blocked(wall,x,z,y,r);
e=enemy();e.health=0;e.vx=3;e.hitDirection=Math.PI/2;e.hitStrength=1;
beginFall(e,collision);assert.notEqual(e.deathProfile.direction,Math.PI/2);
for(let i=0;i<90;i++){tickCorpse(e,dt,()=>0,collision);assert.ok(e.x<.49)}
assert.ok(fallPose(e).settled);
let open=enemy();open.health=0;open.vz=-3;open.hitDirection=0;beginFall(open);
for(let i=0;i<90;i++)tickCorpse(open,dt,()=>0);
assert.ok(open.z<-.16&&open.z>-.7,'retains bounded momentum');
assert.ok(fallPose(open).settled);
console.log('Directional reaction, guard, player input preserved, bounded stagger and wall-aware corpse fall passed.');
