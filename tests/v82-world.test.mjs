import test from 'node:test';
import assert from 'node:assert/strict';
import * as land from '../dist/extraction/territory.js?v=156';
import {gear,begin,room,settle,upgradeSave,blank} from '../dist/extraction/inventory.js?v=156';
import {normalizePlus} from '../dist/extraction/upgrades.js?v=156';
import {mapData,blocked,floorAt,createActor} from '../dist/extraction/world.js?v=156';
import {route} from '../dist/extraction/enemies.js?v=156';
import {chiefs} from '../dist/extraction/chiefs.js?v=156';
import {basin,depthAt} from '../dist/extraction/relief.js?v=156';
import {makeNeighbors,tickNeighbor} from '../dist/extraction/neighbors.js?v=156';
const {solids}=mapData(),fresh=world=>land.normalizeWorld({stock:{metal:0,circuits:0,supplies:0},world}),rng=n=>()=>(n=n*16807%2147483647)/2147483647;
test('cada lugar tiene jefe y un mástil accesible y despejado',()=>{
 assert.equal(land.places.length,12);
 for(const p of land.places){assert.ok(chiefs.some(c=>c.id===p.id),p.id);assert.ok(!blocked(solids,p.x,p.z,.1,.4)&&!basin(p.x,p.z)&&Math.abs(floorAt(solids,p.x,p.z,.1))<.15,p.id);const e=route(solids,0,-20,p.x,p.z)?.at(-1);assert.ok(e&&Math.hypot(e[0]-p.x,e[1]-p.z)<land.REACH,p.id)}
});
test('para izar la bandera hay que bajar al jefe y a la mayor parte de la guarnición',()=>{
 const w=fresh().world,foe=(chief)=>({health:50,zone:'barrio',chief}),all=[foe('barrio'),...Array.from({length:9},()=>foe())];
 assert.equal(land.siege(w,'barrio',all,10).ready,false);assert.equal(land.siege(w,'barrio',all.slice(1),10).left,6);
 assert.equal(land.siege(w,'barrio',[foe('barrio')],10).ready,false,'jefe vivo');assert.equal(land.siege(w,'barrio',all.slice(1,4),10).ready,true);
 assert.equal(land.liberate(w,'barrio').type,'free');assert.equal(land.liberate(w,'barrio'),null);assert.ok(land.absent(w,'f3','barrio'));assert.ok(!land.absent(w,'f3','pueblo'));
});
test('liberar todo no termina el juego: trae una gran ofensiva más fuerte',()=>{
 const w=fresh().world;let ev;for(const p of land.places)ev=land.liberate(w,p.id);
 assert.equal(ev.type,'all');assert.equal(w.tide,1);const hit=[];for(let t=0;t<900&&hit.length<3;t+=.5){const e=land.tickWorld(w,.5,{warning:60,r:()=>.01});if(e?.type==='attack'){assert.ok(e.great);hit.push(e.id)}}
 assert.equal(hit.length,3);assert.equal(hit[0],'fuerte');assert.equal(new Set(hit).size,3);
});
test('en veinte horas de juego siempre hay algo por recuperar o defender',()=>{
 const w=fresh().world,r=rng(77);let quiet=0,longest=0,lost=0,held=0,rounds=0;
 for(let t=0;t<72000;t+=2){
  // Un jugador constante: libera un lugar cada doce minutos y mejora de a poco.
  if(t%720===0){const p=land.places.find(p=>!w.places[p.id].free);if(p&&land.liberate(w,p.id).type==='all')rounds++}
  if(t%2400===0)for(const p of land.freed(w))w.places[p.id].level=Math.min(5,w.places[p.id].level+1);
  const e=land.tickWorld(w,2,{r});if(e?.type==='lost')lost++;if(e?.type==='held')held++;
  quiet=w.attack||land.freed(w).length<land.places.length?0:quiet+2;longest=Math.max(longest,quiet);
 }
 assert.ok(longest<=680,'calma más larga '+longest);assert.ok(lost>10&&held>lost,'perdidos '+lost+' sostenidos '+held);assert.ok(rounds>=2,'ofensivas '+rounds);assert.ok(w.tide<=20);
});
test('defender rinde y perder refuerza a la guarnición',()=>{
 const w=fresh().world;land.liberate(w,'casco');w.attack={id:'casco',until:w.clock+5};
 for(let i=0;i<400;i++)assert.equal(land.tickWorld(w,.1,{fighting:true}),null,'peleando no decide el reloj');
 assert.equal(land.settleAttack(w,true).type,'held');assert.equal(w.places.casco.held,1);assert.equal(w.attack,null);
 w.attack={id:'casco',until:w.clock+5};assert.equal(land.settleAttack(w,false).type,'lost');assert.equal(w.places.casco.free,false);assert.equal(land.strength(w,'casco'),1);
 const lv=n=>{w.places.casco.level=n;return land.militia(w,'casco')};assert.ok(lv(5)>lv(1));
});
test('los vecinos aportan, reconstruyen y truecan sin crear recursos de la nada',()=>{
 const s=fresh();s.stock={metal:0,circuits:0,supplies:0};const w=s.world;land.liberate(w,'estancia');assert.equal(land.collect(s,'estancia'),null);assert.equal(land.rebuild(s,'estancia'),false);
 w.next=1e8;for(let i=0;i<4000;i++)land.tickWorld(w,1);assert.ok(w.places.estancia.store<=8);const got=land.collect(s,'estancia');assert.ok(got.metal>0);assert.equal(s.stock.metal,got.metal);assert.equal(land.collect(s,'estancia'),null);
 s.stock={metal:50,circuits:50,supplies:90};for(let n=2;n<=land.TOP;n++)assert.ok(land.rebuild(s,'estancia'));assert.equal(land.rebuild(s,'estancia'),false);assert.ok(Object.values(s.stock).every(n=>n>=0));
 const before={metal:12,circuits:12,supplies:12};for(let a=0;a<land.deals.length;a++)for(let b=0;b<land.deals.length;b++)for(let c=0;c<land.deals.length;c++){s.stock={...before};let n=0;for(const i of [a,b,c])n+=land.trade(s,i);const up=Object.keys(before).every(k=>s.stock[k]>=before[k])&&Object.keys(before).some(k=>s.stock[k]>before[k]);assert.ok(!up,[a,b,c]+' '+JSON.stringify(s.stock))}
});
test('al caer, la mochila y el equipo quedan en el lugar y se recuperan',()=>{
 const s=upgradeSave({gear:{vanguard:1,fieldvest:1,ranger:1},stock:blank(),plus:{vanguard:2}});s.loadout={rifle:'vanguard',blade:'blade',armor:'fieldvest',pack:'ranger'};land.normalizeWorld(s);
 const run=begin(s);run.cargo.push({id:'cache-3',name:'x',size:1,rarity:'common',loot:{metal:4,circuits:0,supplies:0}});
 const k=land.leavePack(s.world,{x:5,y:0,z:-9},run,gear);assert.equal(k.items.length,4);settle(s,run,false);assert.equal(s.gear.fieldvest,0);
 normalizePlus(s);assert.equal(s.plus.vanguard,2,'conserva la mejora mientras se pueda recuperar');land.normalizeWorld(s);assert.ok(s.world.pack);
 const next=begin(s);next.capacity=3;assert.ok(land.takePack(s.world,next,room)<3);assert.ok(s.world.pack);next.capacity=20;land.takePack(s.world,next,room);assert.equal(s.world.pack,null);
 settle(s,next,true);assert.equal(s.gear.fieldvest,1);assert.equal(s.gear.ranger,1);assert.equal(s.stock.metal,4);
});
test('la salida se guarda y vuelve igual; un guardado dañado no rompe nada',()=>{
 const s=upgradeSave({gear:{ranger:1},stock:blank()});land.normalizeWorld(s);const run=begin(s);run.cargo.push({id:'a',name:'x',size:1,loot:blank()});
 land.snapshot(s.world,{x:3,y:0,z:-40,yaw:1,health:55,armor:3,ammo:7,reserve:20,weapon:'rifle'},run,{meds:1,grenades:2});
 const back=land.normalizeWorld(JSON.parse(JSON.stringify(s))).world.sortie;assert.equal(back.x,3);assert.equal(back.run.cargo.length,1);assert.equal(back.health,55);
 for(const bad of [null,5,'x',{places:7,attack:{id:'nada'},pack:{items:3},sortie:{x:1},dead:{a:'z'},clock:-4,tide:99,queue:['zz']},{sortie:{x:1,y:0,z:0,health:0,run:{equipped:{},cargo:[]}}}]){const w=fresh(bad).world;assert.equal(Object.keys(w.places).length,12);assert.equal(w.sortie,null);assert.equal(w.pack,null);assert.equal(w.attack,null);land.tickWorld(w,1)}
});
test('los vecinos caminan cerca de la bandera, en tierra, y se agachan si hay tiros',()=>{
 for(const p of land.places){const a=makeNeighbors({...p,level:4},4,solids,createActor);assert.ok(a.length>=3,p.id);let moved=0;for(let i=0;i<60*20;i++)for(const e of a){const x=e.x,z=e.z;tickNeighbor(e,solids,1/60,false);moved+=Math.hypot(e.x-x,e.z-z)}
  assert.ok(moved>3,p.id+' '+moved);for(const e of a){assert.ok(Math.hypot(e.x-p.x,e.z-p.z)<16,p.id);assert.ok(depthAt(e.x,e.z)<.5)}tickNeighbor(a[0],solids,1/60,true);assert.ok(a[0].crouched)}
});
