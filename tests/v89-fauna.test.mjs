import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor,blocked} from '../dist/extraction/world.js?v=156';
import * as wild from '../dist/extraction/fauna.js?v=156';
import * as craft from '../dist/extraction/skills.js?v=156';
import {zoneAt} from '../dist/extraction/expanse.js?v=156';
import {depthAt} from '../dist/extraction/relief.js?v=156';
const {solids}=mapData(),dt=1/60,run=(l,p,n,o={},each)=>{for(let i=0;i<n;i++){each?.(i*dt);wild.tickFauna(l,p,solids,dt,o)}};
test('hay manadas de los tres animales, en lugares libres y fuera de los poblados',()=>{
 const l=wild.populateFauna(solids),n=k=>l.filter(a=>a.kind===k).length;console.log(n('carpincho'),n('nandu'),n('yacare'));
 assert.ok(n('carpincho')>=20&&n('nandu')>=14&&n('yacare')>=6);
 for(const a of l){assert.ok(!blocked(solids,a.x,a.z,a.y+.12,.3),a.id);assert.ok(!zoneAt(a.x,a.z),a.id)}
 assert.deepEqual(l.map(a=>[a.x,a.z]),wild.populateFauna(solids).map(a=>[a.x,a.z]));
});
test('huyen en manada si te acercás corriendo y se quedan si vas agachado',()=>{
 for(const kind of ['carpincho','nandu']){
  const at=(duck,off)=>{const l=wild.populateFauna(solids),a=l.find(v=>v.kind===kind),p=createActor(a.x+off,a.z);p.duck=duck;run(l,p,150);return l.filter(v=>v.herd===a.herd)};
  const scared=at(0,5);assert.ok(scared.every(v=>Math.hypot(v.x-v.home[0],v.z-v.home[1])>4||v.state==='flee'),kind);
  assert.ok(at(1,wild.kinds[kind].wary*.7+4).every(v=>v.state!=='flee'),kind+' tranquilo');
 }
});
test('nadie atraviesa paredes ni se va del mapa en diez minutos de sustos',()=>{
 const l=wild.populateFauna(solids),p=createActor(0,0);let k=0;
 run(l,p,60*90,{},t=>{const a=l[Math.floor(t*2)%l.length];if(k++%30===0){p.x=a.x+3;p.z=a.z}});
 for(const a of l){assert.ok(Number.isFinite(a.x+a.z+a.yaw));assert.ok(!blocked(solids,a.x,a.z,a.y+.12,.2),a.id+' '+a.x+','+a.z)}
});
test('el yacaré solo ataca de cerca, con pausa, y no te persigue',()=>{
 const l=wild.populateFauna(solids),a=l.find(v=>v.kind==='yacare'),p=createActor(a.x+6,a.z);let n=0;const o={bite:()=>n++};run(l,p,300,o);assert.equal(n,0);
 p.x=a.x+1.2;run(l,p,60*4,o);assert.ok(n>=1&&n<=3,'mordidas '+n);p.x=a.home[0]+14;run(l,p,60*12,o);assert.ok(Math.hypot(a.x-a.home[0],a.z-a.home[1])<1.5);
});
test('se caza, se faena una vez y la manada vuelve con el tiempo',()=>{
 const l=wild.populateFauna(solids),a=l.find(v=>v.kind==='carpincho'),h=wild.animalOnRay([a],[a.x,1.4,a.z+9],[a.x,a.y+.4,a.z-1]);assert.equal(h?.animal,a);
 assert.equal(wild.animalOnRay([a],[a.x+2,1.4,a.z+9],[a.x+2,.4,a.z-1]),null);
 assert.ok(!wild.hurt(a,24,a.x,a.z+9)&&a.state==='flee');assert.ok(wild.hurt(a,24,a.x,a.z+9));
 const p=createActor(a.x+1,a.z);p.y=a.y;assert.equal(wild.carcass(l,p),a);a.taken=true;assert.equal(wild.carcass(l,p),null);
 run(l,p,1,{clock:10});p.x+=80;run(l,p,1,{clock:20+wild.RETURN});assert.equal(a.state,'graze');assert.equal(a.health,a.maxHP);
});
test('la carne se asa y se come, y las partidas viejas la aceptan',()=>{
 const s={skills:{pesca:200},larder:{raw:{mojarra:2},cooked:{}},world:{clock:0},help:{meal:0,mealUntil:0}};craft.normalizeSkills(s);assert.equal(s.larder.raw.mojarra,2);assert.equal(s.larder.raw.carpincho,0);assert.equal(s.skills.caza,0);
 assert.equal(craft.carve(s,'carpincho',()=>.99),1);assert.equal(craft.carve(s,'carpincho',()=>0),2);assert.equal(s.larder.raw.carpincho,3);
 assert.ok(!craft.cook(s,'carpincho',()=>.99).burnt);assert.equal(craft.eat(s,20).id,'carpincho');for(let i=0;i<40;i++)assert.ok(craft.fish.includes(craft.bite(50)),'no se pesca carne');
});
