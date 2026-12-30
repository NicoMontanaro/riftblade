import assert from 'node:assert/strict';
import {controller} from '../dist/extraction/gamepad.js';
const read=controller(),p={index:1,id:'Nimbus',axes:[.1,0,0,.08],buttons:Array.from({length:16},()=>({value:0}))};
const sample=(playing=true)=>read([null,p],playing);
assert.equal(sample(false).connected,true);
assert.equal(sample().x,0);assert.equal(sample().v,0);
p.axes=[1,-1,.5,-1];
let s=sample();assert.ok(Math.hypot(s.x,s.z)<=1&&s.z<0&&s.h>0&&s.v<0);
for(const [i,k] of Object.entries(['jump','crouch','loot','swap','instinct','grenade','aim','fire','map','pause','torch','blade','torch','bag','grab','map'])){
 if(!k)continue;
 p.buttons[i].value=1;
 assert.ok(sample().pressed.has(k));assert.equal(sample().pressed.size,0);
 p.buttons[i].value=0;sample();
}
p.buttons[6].value=p.buttons[7].value=.5;
assert.ok(sample().aim&&sample().fire);
p.buttons[7].value=.21;assert.ok(sample().fire);
sample(false);assert.ok(!sample().aim&&!sample().fire);
p.buttons[6].value=p.buttons[7].value=0;sample();
p.buttons[7].value=1;
assert.ok(sample().fire);
s=read([],true);assert.ok(s.changed&&!s.connected&&!s.fire&&s.x===0);
assert.ok(!sample().fire);
