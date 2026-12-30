import assert from 'node:assert/strict';import test from 'node:test';
import * as M from '../dist/extraction/militia.js?v=150';
import {createActor,mapData,damage,blocked} from '../dist/extraction/world.js?v=150';
import {configureEnemy,updateEnemy,defend} from '../dist/extraction/enemies.js?v=150';
import {encounterAt} from '../dist/extraction/encounters.js';
const solids=mapData({}).solids,villager=(x,z)=>Object.assign(createActor(x,z),{villager:'pueblo',unarmed:true,weapon:'none',ai:{path:[],nextPath:0,index:0}});
let s=11;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
test('cuánta gente sale depende de cuánto del pueblo está tomado',()=>{
 assert.equal(M.volunteers(0,6),0);assert.equal(M.volunteers(2,6),6);let last=9;for(let f=2;f<30;f++){const n=M.volunteers(f,6);assert.ok(n<=last&&n<=6);last=n}assert.equal(M.volunteers(20,6),0);
});
test('salen con herramientas, se guardan solas y los heridos no cuentan',()=>{
 const place={x:0,z:0},people=Array.from({length:6},(_,i)=>villager(i,0)),foe=createActor(4,4,true);
 let q=M.muster(people,[foe],place,{level:1,guard:0});assert.ok(q.started&&q.out===6);assert.deepEqual(new Set(people.map(e=>e.tool||'machete')),new Set(['pala','rastrillo','machete']));
 M.fall(people[0]);assert.equal(M.fighters(people).length,5);foe.health=0;q=M.muster(people,[foe],place,{});assert.ok(q.hid&&people.every(e=>!e.armed&&e.unarmed));
 for(let i=0;i<60*(M.RECOVER+3);i++)M.tickFighter(people[0],[],[],1/60,()=>{});assert.ok(!people[0].hurt&&!people[0].down&&people[0].health>=60);
});
test('el que tiene fusil le gana al que tiene pala',()=>{
 let guns=0;for(let t=0;t<8;t++){
  const e=configureEnemy(createActor(0,-124,true),t,r),v=villager(1,-112);M.arm(v,'pala');e.rifleDamage=9;e.health=e.maxHP=72;e.ai.seen=true;e.yaw=Math.PI;
  const shoot=()=>{if(e.ammo<=0||e.shotAt>0)return false;e.ammo--;e.shotAt=.12;const d=Math.hypot(v.x-e.x,v.z-e.z),off=Math.abs(e.aimError||0)*d;if(off<.4+d*.025)damage(v,e.rifleDamage*M.BARE,e);return true};
  for(let i=0;i<60*40&&v.health>0&&e.health>0;i++){e.shotAt=(e.shotAt||0)-1/60;updateEnemy(e,v,solids,[e],1/60,{shoot},r);M.tickFighter(v,[e],solids,1/60,()=>damage(e,v.bladeDamage,v,true),r)}
  if(e.health>0)guns++}
 assert.ok(guns>=5,'fusiles '+guns+'/8');
});
test('no se amontonan al pelear',()=>{
 const e=createActor(0,-122,true),list=Array.from({length:5},(_,i)=>villager(.02*i,-116));for(const v of list)M.arm(v,'pala');
 for(let i=0;i<360;i++)for(const v of list)M.tickFighter(v,[e],solids,1/60,()=>{},r,list);
 let near=9;for(const a of list)for(const b of list)if(a!==b)near=Math.min(near,Math.hypot(a.x-b.x,a.z-b.z));assert.ok(near>.55,'separación '+near);
});
test('un pueblo sin defensa ni operador se pierde, con aviso y tiempo para volver',()=>{
 const s={};let t=0;while(!M.overrun(s,{left:3,standing:0,player:60},.1))t+=.1;assert.ok(t>20&&t<30);
 const q={};for(let i=0;i<900;i++)assert.ok(!M.overrun(q,{left:3,standing:2,player:60},.1));for(let i=0;i<900;i++)assert.ok(!M.overrun(q,{left:3,standing:0,player:10},.1));
});
test('elige al vecino que lo encara y vuelve al operador',()=>{
 const e=configureEnemy(createActor(0,0,true),0,r),p=createActor(0,-20),v=villager(1.5,0);assert.equal(M.quarry(e,p,[v],[],1),v);assert.equal(M.quarry(e,p,[],[],1),p);
});
test('resistencia: bloquean o esquivan el corte, sin hacerlo siempre',()=>{
 let guard=0,roll=0,none=0;for(let i=0;i<200;i++){
  const e=configureEnemy(createActor(0,-120,true),0,r),p=createActor(0,-117.8);e.level=3;e.weapon=i%2?'katana':'rifle';e.yaw=Math.PI;p.yaw=0;e.ai.seen=true;e.ai.react=0;p.attack='slash';p.slashSerial=1;
  const x=defend(e,p,solids,2.2,Math.PI,1/60,r);if(e.guard)guard++;else if(x)roll++;else none++}
 assert.ok(guard>20,'bloqueos '+guard);assert.ok(roll>5,'rodadas '+roll);assert.ok(none>60,'expuestos '+none);
});
test('la zona cercana sigue siendo la más accesible',()=>{
 const a=encounterAt(0,-20,0),b=encounterAt(0,-60,0);assert.ok(a.hp<b.hp&&a.rifleDamage<b.rifleDamage);assert.ok(a.hp>=70);
});
