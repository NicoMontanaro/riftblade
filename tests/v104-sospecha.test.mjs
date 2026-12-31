import test from 'node:test';import assert from 'node:assert/strict';
import {createActor} from '../dist/extraction/world.js?v=165';
import {configureEnemy,updateEnemy,doubt} from '../dist/extraction/enemies.js?v=165';
import * as H from '../dist/extraction/hostage.js?v=165';
const foe=(x,z,yaw=Math.PI)=>{const e=configureEnemy(createActor(x,z,true),0,()=>.5);return Object.assign(e,{x,z,y:0,yaw,grounded:true})};
const until=(d,extra={})=>{const p=Object.assign(createActor(0,0),{grounded:true,yaw:0,...extra}),e=foe(0,-d);let t=0,peak=0;while(t<6&&!e.ai.seen){e.x=0;e.z=-d;e.yaw=Math.PI;updateEnemy(e,p,[],[e],1/60,{},()=>.5);peak=Math.max(peak,e.ai.notice||0);t+=1/60}return {t,peak}};
test('de cerca te ve al instante; de lejos duda, y menos si corrés que si vas agachado',()=>{
 const near=until(3),far=until(18),run=until(18,{speed:6}),low=until(18,{duck:1});assert.ok(near.t<.5,near.t);assert.ok(far.t>near.t+.3&&far.t<2.2,far.t);assert.ok(far.peak>.2);assert.ok(run.t<=far.t&&low.t>far.t,[run.t,far.t,low.t].join());assert.ok(until(20).t<3,'ahora ven más lejos que antes');assert.ok(until(30).t>=6);assert.equal(doubt({},3),0);
});
test('una vez en combate no vuelve a dudar',()=>{const p=Object.assign(createActor(0,0),{grounded:true}),e=foe(0,-16);e.ai.memory=4;e.ai.last=[0,0];let t=0;while(t<3&&!e.ai.seen){e.x=0;e.z=-16;e.yaw=Math.PI;updateEnemy(e,p,[],[e],1/60,{},()=>.5);t+=1/60}assert.ok(t<.5,t)});
test('desde la pared se agarra al que llega sin haberte visto; sin pared, o a un jefe, no',()=>{
 const p=Object.assign(createActor(0,0),{grounded:true,yaw:0,cover:{n:[0,1],out:0}}),e=foe(1,-.6);assert.equal(H.ambushTarget(p,[e],[]),e);assert.ok(H.canGrab(p,e));e.ai.seen=true;e.ai.react=0;assert.equal(H.ambushTarget(p,[e],[]),null);e.ai.react=.3;assert.equal(H.ambushTarget(p,[e],[]),e);e.chief='x';assert.equal(H.ambushTarget(p,[e],[]),null);e.chief='';p.cover=null;assert.ok(!H.canGrab(p,e));
});
test('el silbido trae sólo al más cercano que no sospecha',()=>{const p=createActor(0,0),a=foe(0,-12),b=foe(0,-7),c=foe(0,-4);c.ai.seen=true;b.rest='sleep';assert.equal(H.lured(p,[a,b,c]),a);assert.equal(H.lured(p,[foe(0,-30)]),null)});
import {wallAhead} from '../dist/extraction/lean.js?v=165';
test('el borde invisible del mapa no sirve para apoyarse',()=>{const p=createActor(0,0),w={x:0,y:3,z:-.75,w:60,h:6,d:.6,solid:true};assert.ok(wallAhead(p,[w],0,-1));assert.equal(wallAhead(p,[{...w,m:'earth',hidden:true}],0,-1),null)});
