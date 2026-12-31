import test from 'node:test';import assert from 'node:assert/strict';
import {mapData,createActor,blocked} from '../dist/extraction/world.js?v=161';
import {makeNeighbors,tickNeighbor} from '../dist/extraction/neighbors.js?v=161';
import * as daily from '../dist/extraction/daily.js?v=161';import * as L from '../dist/extraction/territory.js?v=161';
const d=mapData({}),S=d.solids,crew=(id,level=3)=>{const place=L.placeOf(id);return [place,makeNeighbors({...place,level},3+level,S,createActor)]};
const run=(place,a,secs,env,each)=>{for(let i=0;i<secs*60;i++)for(const e of a){const x=e.x,z=e.z,own=daily.tick(e,place,d,a,1/60,env);if(!own)tickNeighbor(e,S,1/60,!!env.danger);each?.(e,own,Math.hypot(e.x-x,e.z-z))}};
test('en cada pueblo hay trabajo y descanso para todos los que vuelven',()=>{for(const p of L.places){const l=daily.around(d,p);assert.ok(l.length>=7&&l.filter(o=>o.act==='work').length>=5,p.id);assert.ok(l.some(o=>o.act==='sit'),p.id);assert.ok(!l.some(o=>/municion|canon|armero|guard/.test(o.kind+o.act)),p.id)}});
test('los vecinos trabajan con lo que hay, llevan cosas y nadie comparte puesto',()=>{
 const names=new Set(),kinds=new Set(),carried=new Set();let fast=0;for(const id of ['pueblo','colonia','estancia','astillero']){const [p,a]=crew(id);let hands=0;run(p,a,130,{hour:10},(e,own,s)=>{fast=Math.max(fast,s*60);if(e.tend){hands++;kinds.add(e.daily.to.kind);assert.ok(Math.hypot(e.tend.at[0]-e.x,e.tend.at[2]-e.z)<.8)}if(e.load)carried.add(e.load.kind)});
  assert.ok(hands>60*60,id+' '+hands);const to=a.map(e=>e.daily?.to?.i).filter(v=>v!==undefined);assert.equal(new Set(to).size,to.length);for(const e of a){assert.ok(!blocked(S,e.x,e.z,.14,.2),id+' metido en algo');assert.ok(Math.hypot(e.x-p.x,e.z-p.z)<daily.REACH+3)}}
 assert.ok(kinds.size>=6,[...kinds].join());assert.ok(carried.size>=2);assert.ok(fast<2.2,'corren '+fast);
});
test('después de comer descansan, de noche se guardan y al atardecer vuelven al mástil',()=>{
 const [p,a]=crew('colonia');let sat=0;run(p,a,70,{hour:14},e=>{sat+=e.rest==='sit'});assert.ok(sat>60*60);
 const [q,b]=crew('colonia');run(q,b,80,{hour:2});assert.ok(b.filter(e=>daily.around(d,q).some(o=>o.inside&&Math.hypot(o.x-e.x,o.z-e.z)<.6)).length>=3);
 run(q,b,60,{hour:19.5});assert.ok(b.every(e=>!e.tend&&!e.rest&&Math.hypot(e.x-q.x,e.z-q.z)<daily.HOME+4));
});
test('con tiros buscan techo y dejan todo; después siguen',()=>{
 const [p,a]=crew('pueblo');run(p,a,50,{hour:10});run(p,a,22,{hour:10,danger:true},e=>assert.ok(!e.load));assert.ok(a.every(e=>e.crouched&&!e.tend&&!e.rest));const under=a.filter(e=>daily.around(d,p).some(o=>o.inside&&Math.hypot(o.x-e.x,o.z-e.z)<.8)).length;assert.ok(under>=a.length/2,String(under));
 let hands=0;run(p,a,80,{hour:10},e=>{hands+=!!e.tend});assert.ok(hands>600);assert.ok(a.every(e=>!e.crouched));
});
test('se quedan mirando a quien les habla, y al sumarse o armarse sueltan todo',()=>{
 const [p,a]=crew('barrio');run(p,a,60,{hour:10});const e=a.find(e=>e.tend);assert.ok(e);const you={x:e.x+Math.sin(e.yaw+2.4)*1.6,z:e.z-Math.cos(e.yaw+2.4)*1.6,y:e.y,speed:0,health:100};for(let i=0;i<90;i++)daily.tick(e,p,d,a,1/60,{hour:10,p:you});assert.ok(!e.tend);assert.ok(Math.cos(Math.atan2(you.x-e.x,e.z-you.z)-e.yaw)>.9);
 e.crew={};daily.drop(e);assert.ok(!e.daily&&!e.load&&!e.tend&&!e.rest);assert.equal(daily.tick(e,p,d,a,1/60,{}),false);
});
test('cada tanto uno se arrima a charlar con otro',()=>{const [p,a]=crew('estancia');let talk=0;run(p,a,260,{hour:10},e=>{talk+=e.daily?.on&&e.daily.to?.act==='chat'});assert.ok(talk>300,String(talk));assert.ok(daily.words.length>=8&&daily.words.every(w=>w.length<75))});
test('quien se sienta queda justo sobre su banquito',()=>{const [p,a]=crew('estancia');let n=0;run(p,a,90,{hour:14},e=>{if(e.rest==='sit'&&e.daily.at>3){n++;assert.ok(Math.hypot(e.daily.to.x-e.x,e.daily.to.z-e.z)<.05)}});assert.ok(n>300)});
