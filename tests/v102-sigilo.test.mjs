import test from 'node:test';import assert from 'node:assert/strict';
import {createActor,tickActor,canAct} from '../dist/extraction/world.js?v=150';
import {configureEnemy} from '../dist/extraction/enemies.js?v=150';
import {beginFall} from '../dist/extraction/balance.js?v=150';
import {actionMap} from '../dist/extraction/gamepad.js?v=150';
import {shotSpread} from '../dist/extraction/feedback.js?v=150';
import * as S from '../dist/extraction/instinct.js?v=150';
import * as B from '../dist/extraction/bodies.js?v=150';
const run=(s,t)=>{let e=null;for(let i=0;i<t*60&&!e;i++)e=S.tickInstinct(s,1/60);return e};
test('el instinto dura unos segundos, se recarga y sólo frena el mundo si no te vieron',()=>{
 const s=S.freshInstinct();assert.equal(S.press(s),'on');assert.ok(S.worldPace(s,0)<1);assert.equal(S.worldPace(s,3),1);assert.equal(run(s,5),null);assert.equal(run(s,3),'spent');assert.equal(S.press(s),'empty');run(s,10);assert.equal(S.press(s),'on');assert.equal(S.press(s),'off');
});
test('agacharse: tocar baja o sube, mantener va al suelo',()=>{
 const p={};assert.equal(S.stancePress(p).now,'crouch');let s=S.stancePress(p);assert.equal(S.stanceHold(s,.1,true),null);assert.equal(S.stanceHold(s,.3,true),'prone');
 s=S.stancePress({crouched:true});assert.equal(s.now,null);assert.equal(S.stanceHold(s,.1,false),'stand');s=S.stancePress({crouched:true,prone:true});assert.equal(S.stanceHold(s,.1,false),'crouch');s=S.stancePress({crouched:true,prone:true});assert.equal(S.stanceHold(s,.4,true),'stand');
});
test('tendido va lento, tira mejor y no corta; esquivar lo levanta',()=>{
 const p=createActor(0,0);Object.assign(p,{grounded:true,crouched:true});const go=(n,i={x:0,z:-1})=>{for(let k=0;k<n;k++)tickActor(p,1/60,[],{...i})};go(90);const crouch=p.speed,loose=shotSpread({...p,speed:0});p.prone=true;go(90);assert.equal(p.low,1);assert.ok(p.speed<crouch*.7&&p.speed>.5,p.speed);assert.ok(shotSpread({...p,speed:0})<loose);assert.ok(canAct(p,'shot')&&canAct(p,'reload')&&!canAct(p,'slash'));go(2,{x:0,z:-1,dash:true});assert.equal(p.prone,false);assert.ok(p.low<=.4);
});
test('X es acción y ← agarra; una asignación propia no borra las demás',()=>{
 assert.equal(actionMap()[2],'loot');assert.equal(actionMap()[14],'grab');const own=actionMap({loot:[4]});assert.equal(own[4],'loot');assert.equal(own[2],'');assert.ok(own.includes('grab'));
});
test('el cuerpo sigue a la mano, no atraviesa paredes y el pasto lo tapa',()=>{
 const e=configureEnemy(createActor(0,-1,true),0,()=>.5);Object.assign(e,{x:0,z:-1,y:0,yaw:0,grounded:true,health:0,eased:true});beginFall(e);Object.assign(e,{corpseGrounded:true,fallAge:9});
 const p=Object.assign(createActor(0,-1.8),{yaw:0,grounded:true});assert.equal(B.bodyNear(p,[e],[]),e);B.take(p,e);for(let i=0;i<240;i++){p.z-=1.8/60;assert.equal(B.tickDrag(p,1/60,[]),null)}
 const s=B.shouldersOf(e);assert.ok(Math.hypot(s[0]-p.x,s[1]-p.z)<.75,String(s));assert.ok(e.z<-6);p.hit=.2;assert.equal(B.tickDrag(p,1/60,[]),'lost');
 assert.equal(B.leave(p,[]),e);assert.equal(e.hidden,false);assert.equal(B.covered(e,[['Frontier_Shrub',e.x,0,(e.z+s[1])/2]]),true);
 const wall=[{x:0,y:1,z:-9,w:8,h:2,d:.4,solid:true}];B.take(p,e);p.hit=0;let end=null;for(let i=0;i<300&&!end;i++){p.z-=1.8/60;end=B.tickDrag(p,1/60,wall)}assert.equal(end,'stuck');
});
