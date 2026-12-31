import test from 'node:test';import assert from 'node:assert/strict';
import {createActor,damage} from '../dist/extraction/world.js?v=165';
import {configureEnemy,updateEnemy} from '../dist/extraction/enemies.js?v=165';
import {chiefs,crown} from '../dist/extraction/chiefs.js?v=165';
import {strike,launch} from '../dist/extraction/combat.js?v=165';
import {knockdown} from '../dist/extraction/knockdown.js?v=165';
import * as P from '../dist/extraction/phases.js?v=165';
const chief=id=>{const c=chiefs.find(c=>c.id===id),e=crown(configureEnemy(createActor(0,0,true),0,()=>.5),c);Object.assign(e,{x:0,z:0,yaw:Math.PI});e.ai.home=[0,0];e.ai.seen=true;e.ai.memory=5;return e};
const go=(e,p,t,o)=>{const out=[];for(let i=0;i<t*60;i++){const v=P.tickChief(e,p,1/60,[],o);if(v)out.push(v)}return out};
test('todos los jefes tienen tres fases con algo propio',()=>{
 for(const c of chiefs){const f=P.fights[c.id];assert.ok(f,c.id);assert.ok(f[2].length&&f[3].length&&f.says.length===2);for(const id of [...f[2],...f[3]])assert.ok(P.moves[id]);assert.equal(!!f.mortar,[...(f[1]||[]),...f[2],...f[3]].includes('rain'))}
});
test('un golpe enorme no saltea fases y al cambiar no recibe daño',()=>{
 const e=chief('estancia'),p=createActor(0,3);e.armor=0;e.health=1;assert.equal(P.tickChief(e,p,1/60,[]).act,2);assert.ok(e.health>e.maxHP*.33);
 const h=e.health;damage(e,50,p);assert.equal(e.health,h);go(e,p,1.3);e.exposed=0;e.guard=false;e.armor=0;damage(e,20,{x:0,z:-3});assert.ok(e.health<h);
 e.health=5;const ev=P.tickChief(e,p,1/60,[]);assert.equal(ev.act,3);e.turning=0;e.armor=0;e.health=1;damage(e,20,{x:0,z:-3});assert.equal(e.health,0);
});
test('golpe al suelo: avisa, saltarlo lo evita y después queda abierto',()=>{
 const e=chief('fluvial'),p=createActor(0,3);e.health=e.maxHP*.6;const ev=go(e,p,4.2),mark=ev.find(v=>v.move==='slam');assert.ok(mark);const z=mark.zones[0];
 assert.ok(z.max>=.8);assert.ok(P.zoneDamage(z,p)>0);assert.equal(P.zoneDamage(z,{x:0,y:1,z:3}),0);assert.equal(P.zoneDamage(z,{x:0,y:0,z:9}),0);assert.ok(ev.some(v=>v.open));
 const a=chief('fluvial'),b=chief('fluvial');a.armor=b.armor=0;b.exposed=1;damage(a,20,p);damage(b,20,p);assert.ok(b.health<a.health);
});
test('mortero: marca el suelo con tiempo y sin mortero no cae nada',()=>{
 const e=chief('fuerte'),p=createActor(0,14),v=go(e,p,4).find(v=>v.move==='rain');assert.ok(v.zones.length>=3);for(const z of v.zones)assert.ok(z.t>=1.6);assert.ok(Math.hypot(v.zones[0].x-p.x,v.zones[0].z-p.z)<1);
 assert.ok(!go(chief('fuerte'),p,12,{mortar:false}).some(v=>v.move==='rain'));
 const roof=[{x:0,y:3.2,z:14,w:12,h:.3,d:12}];assert.equal(P.rain(p,3,roof,chief('fuerte'),()=>.5).length,0);
});
test('ráfaga: tira muchas balas y termina sin balas y abierto',()=>{
 const e=chief('barrio'),p=createActor(0,12);e.health=e.maxHP*.6;const ev=go(e,p,6.5);assert.ok(ev.filter(v=>v.shot).length>12);assert.ok(ev.some(v=>v.empty));
});
test('el mortero se rompe a tiros, no se mueve ni se voltea',()=>{
 const m=P.makeMortar(configureEnemy(createActor(5,5,true)),chief('fuerte')),x=m.x;updateEnemy(m,createActor(5,8),[],[m],1/60);assert.equal(m.x,x);assert.ok(!launch(m,createActor(5,8)));assert.ok(!knockdown(m,0));
 for(let i=0;i<20&&m.health>0;i++)damage(m,25,{x:5,z:9});assert.equal(m.health,0);
});
test('las marcas estallan una sola vez',()=>{const l=[{t:.05},{t:1}];assert.equal(P.tickZones(l,.1).length,1);assert.equal(l.length,1);assert.equal(P.tickZones(l,.1).length,0)});
