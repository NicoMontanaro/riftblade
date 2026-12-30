import assert from 'node:assert/strict';
import {beginAim,endAim,slideTrigger,peekFire} from '../dist/extraction/cover.js';
import {createActor,tickActor} from '../dist/extraction/world.js';
import {cameraPose,traceShot} from '../dist/extraction/camera.js';
const wall={x:0,y:.5,z:-1,w:2,h:1,d:.45},cover=[wall];
const p=createActor(0,0),enemy=createActor(.61,-8,true);
function advance(n,input={},solids=cover){
 for(let i=0;i<n;i++)tickActor(p,1/60,solids,input);
}
function sight(solids=cover){
 const view=cameraPose(p,solids);
 return traceShot(p,view,solids,[enemy],{assist:.035,preview:true});
}
advance(1,{crouch:true});advance(20);
assert.ok(sight().obstructed&&!sight().actor);
beginAim(p);advance(7);endAim(p);
assert.ok(p.aiming&&p.crouched&&!p.peeking);
beginAim(p);advance(4);endAim(p);
assert.ok(!p.aiming&&p.crouched);
const rect={left:100,right:160,top:40,bottom:100,width:60,height:60};
beginAim(p);advance(12);
slideTrigger(p,130,70,rect);
assert.ok(!peekFire(p)&&!p.peeking);
advance(18);
assert.ok(p.peeking&&p.aiming&&!p.duck&&!peekFire(p));
assert.equal(sight().actor,enemy);
slideTrigger(p,130,70,rect);assert.ok(peekFire(p));
slideTrigger(p,80,70,rect);assert.ok(!peekFire(p));
slideTrigger(p,130,70,rect);endAim(p);advance(20);
assert.ok(!peekFire(p)&&!p.aiming&&p.duck===1&&sight().obstructed);
assert.ok(!sight([{...wall,z:-5,y:1,h:2}]).obstructed);
const roof=[{x:0,y:1.55,z:0,h:.4,d:3,w:3}];
beginAim(p);advance(36,{},roof);assert.ok(!p.peeking&&p.duck===1);endAim(p);
p.aiming=true;beginAim(p);advance(30);endAim(p,true);
assert.ok(p.aiming&&!p.peeking);
beginAim(p);advance(30);advance(1,{jump:true});
assert.ok(!p.peeking&&!p.crouched&&!p.aimPress);
