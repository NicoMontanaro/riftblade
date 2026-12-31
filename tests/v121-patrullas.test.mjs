import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,blocked,freshSave} from '../dist/extraction/world.js?v=165';
import {modules,normalizeBase,insideRefuge,CAMP} from '../dist/extraction/safehouse.js?v=165';
import {normalizeWorld} from '../dist/extraction/territory.js?v=165';
import {normalizeCamp} from '../dist/extraction/community.js?v=165';
import {route} from '../dist/extraction/enemies.js?v=165';
import {depthAt} from '../dist/extraction/relief.js?v=165';
import * as militia from '../dist/extraction/militia.js?v=165';
import * as r from '../dist/extraction/raids.js?v=165';
const save=(n=0,people=0)=>{const s=freshSave();normalizeBase(s);normalizeWorld(s);normalizeCamp(s);for(const k of Object.keys(modules))s.levels[k]=n;s.camp.people=people;s.world.clock=5000;r.normalizeRaids(s);return s};
const spot=s=>{s.world.clock=s.camp.raid.next;return r.tickRaids(s,1)};
test('un refugio chico pasa desapercibido; uno crecido no',()=>{
 assert.equal(spot(save()),null);assert.equal(spot(save(3,0)),null);const s=save(1,2);assert.equal(r.tickRaids(s,1),null);assert.equal(spot(s),'spotted');assert.equal(r.left(s),180);
});
test('el mangrullo da más tiempo y la armería más chances',()=>{
 const a=save(0,3),b=save(0,3);b.levels.mangrullo=3;assert.equal(r.warning(b)-r.warning(a),180);b.levels.bunker=3;assert.ok(r.odds(b)>r.odds(a)+.3);assert.ok(r.odds(save(3,8))<=.9);
});
test('no se pisa con el ataque a un pueblo',()=>{const s=save(2,4);s.world.clock=s.camp.raid.next;assert.equal(r.tickRaids(s,1,{busy:true}),null);assert.ok(s.camp.raid.next>s.world.clock&&!s.camp.raid.until)});
test('esperándola en casa llega antes; adentro no aparece de la nada',()=>{
 const s=save(1,2);s.world.clock=s.camp.raid.next+50;assert.equal(r.tickRaids(s,1,{home:true}),null);assert.equal(r.tickRaids(s,1),'spotted');let t=0,ev=null;while(!ev&&t<400){t++;ev=r.tickRaids(s,1,{home:true})}assert.equal(ev,'arrive');assert.ok(t>60&&t<100,'espera '+t);assert.ok(s.camp.raid.until,'sigue pendiente hasta resolverse');
});
test('lejos se resuelve sin vos',()=>{const s=save(1,2);spot(s);s.world.clock=s.camp.raid.until;assert.equal(r.tickRaids(s,0),'away')});
test('perder cuesta depósito con tope, nunca construcciones ni gente',()=>{
 const s=save(2,5);s.camp.store=9;s.stock={metal:20,circuits:3,supplies:900};const l={...s.levels},o=r.settleRaid(s,false);assert.deepEqual(o.lost,{metal:5,supplies:15});assert.deepEqual(s.levels,l);assert.equal(s.camp.people,5);assert.equal(s.camp.store,0);assert.equal(s.camp.raid.until,0);assert.ok(s.camp.raid.next>=s.world.clock+1500);
});
test('ganar paga y la próxima viene más dura',()=>{const s=save(2,5),n=r.level(s),m=s.stock.metal;for(let i=0;i<3;i++)assert.ok(r.settleRaid(s,true).xp>0);assert.ok(s.stock.metal>m);assert.ok(r.level(s)>n)});
test('una partida guardada en pleno aviso lo conserva; una rota no traba',()=>{
 const s=save(1,2);spot(s);const u=s.camp.raid.until;normalizeCamp(s);r.normalizeRaids(s);assert.equal(s.camp.raid.until,u);s.camp.raid={next:NaN,until:'x',held:-3};r.normalizeRaids(s);assert.deepEqual(s.camp.raid,{next:s.world.clock+r.FIRST,until:0,held:0,lost:0});
});
test('volver con la alarma encima adelanta la patrulla sin que caiga enseguida',()=>{const s=save(1,2);s.camp.raid.next=s.world.clock+700;assert.ok(r.followed(s));assert.equal(s.camp.raid.next,s.world.clock+240)});
test('con todo construido las dos oleadas aparecen afuera, en seco, y encuentran cómo entrar',()=>{
 const full=Object.fromEntries(Object.keys(modules).map(k=>[k,3])),{solids}=mapData(full),s=save(3,8);
 for(const w of [1,2]){const n=r.crew(s,w),spots=r.arrivals(solids,w,n,{x:CAMP.x,z:CAMP.z});assert.equal(spots.length,n);
  for(const [a,b] of spots){assert.ok(depthAt(a,b)<=.5);assert.ok(!insideRefuge(a,b,-7),[a,b].join());assert.ok(route(solids,a,b,CAMP.x+1,CAMP.z-4).length>5,'sin camino desde '+[a,b])}
  const [x,z]=r.approach(w);for(const [a,b] of r.arrivals(solids,w,n,{x,z}))assert.ok(Math.hypot(a-x,b-z)>14)}
 assert.ok(!blocked(solids,r.fallback.x,r.fallback.z,0)&&!insideRefuge(r.fallback.x,r.fallback.z));
});
test('los vecinos del campamento salen a pelear y con armería llevan machete',()=>{
 const people=Array.from({length:6},()=>({villager:r.ID,settler:1,health:100,maxHP:100})),foes=Array.from({length:4},()=>({health:50,x:CAMP.x,z:CAMP.z-8}));
 const q=militia.muster(people,foes,r.place,{level:7});assert.ok(q.out>0&&q.started);assert.ok(people.filter(e=>e.armed).every(e=>!e.tool));
});
test('el que pierde de vista a todos entra a registrar, cada uno por su lado',()=>{
 const {solids}=mapData(Object.fromEntries(Object.keys(modules).map(k=>[k,3])));for(const [x,z] of r.spoils)assert.ok(!blocked(solids,x,z,0,.4)&&insideRefuge(x,z),[x-CAMP.x,z-CAMP.z].join());
 const mk=()=>({health:9,x:CAMP.x,z:CAMP.z-15,ai:{seen:false,flinch:0,tac:{},memory:0}}),all=[mk(),mk(),mk()];
 for(let t=0;t<200;t++)all.forEach((e,i)=>r.press(e,i,1/60));assert.equal(new Set(all.map(e=>e.ai.last.join())).size,3);assert.ok(all.every(e=>!e.ai.tac&&e.ai.memory>0));
 const e=mk();e.ai.seen=true;for(let t=0;t<900;t++)r.press(e,0,1/60);assert.ok(e.ai.tac,'si te ve, pelea como siempre');
});
