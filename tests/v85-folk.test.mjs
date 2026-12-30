import {readFileSync,readdirSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,blocked,lineClear,createActor,tickActor,freshSave} from '../dist/extraction/world.js?v=151';
import {route} from '../dist/extraction/enemies.js?v=151';
import {district} from '../dist/extraction/district.js?v=151';
import {wardrobe} from '../dist/extraction/outfits.js?v=151';
import * as inv from '../dist/extraction/inventory.js?v=151';
import * as land from '../dist/extraction/territory.js?v=151';
import * as base from '../dist/extraction/safehouse.js?v=151';
import * as tale from '../dist/extraction/folk.js?v=151';
import {folkSpot,campSpot,makeFolk,tickFolk} from '../dist/extraction/neighbors.js?v=151';
import {depthAt} from '../dist/extraction/relief.js?v=151';
const {solids}=mapData({workshop:3,clinic:3,bunker:3,generator:3,comms:3,storage:3});
const fresh=()=>{const s=freshSave();inv.upgradeSave(s);base.normalizeBase(s);s.xp=0;land.normalizeWorld(s);return tale.normalizeFolk(s)};
const goes=(x,z)=>{const p=route(solids,...district.spawn,x,z);return p.length&&Math.hypot(p.at(-1)[0]-x,p.at(-1)[1]-z)<1.9};
const art=new URL('../dist/extraction/agent/',import.meta.url);
const faces=woman=>new Set([...Object.keys(JSON.parse(readFileSync(new URL(woman?'caras-mujer.json':'caras.json',art))).faces).map(v=>'cara-'+v),...readdirSync(art).filter(f=>f.startsWith(woman?'cara-ella-':'cara-')).map(f=>f.replace(woman?'cara-ella-':'cara-','piel-').replace('.webp',''))]);
test('hay un vecino con oficio por lugar y uno en el campamento',()=>{
 assert.deepEqual(tale.folk.map(f=>f.home).filter(Boolean).sort(),land.places.map(p=>p.id).sort());assert.equal(tale.folk.filter(f=>!f.home).length,1);assert.equal(new Set(tale.folk.map(f=>f.service)).size,13);
 for(const f of tale.folk){assert.equal(f.quests.length,3);assert.ok(tale.services[f.service]&&f.story&&f.bye);for(const [k,v] of Object.entries(f.look))if(f.look.body==='mujer'&&(k==='body'||k==='hair'))assert.ok(['mujer','largo','trenza','colita'].includes(v),f.id+' '+v);else if(k==='cara'||k==='piel')assert.ok(faces(f.look.body==='mujer').has(k+'-'+v)||Object.hasOwn(wardrobe[k].options,v),f.id+' '+k+' '+v);else assert.ok(Object.hasOwn(wardrobe[k].options,v),f.id+' '+k+' '+v);for(const q of f.quests)if(q.gear)assert.ok(inv.gear[q.gear])}
});
test('cada puesto queda en suelo firme, con lugar para acercarse, y se llega a pie',()=>{
 for(const p of land.places){const s=folkSpot(solids,p);assert.ok(s,p.id);assert.ok(lineClear(solids,s.x,1.5,s.z,p.x+(s.x-p.x)*.13,1.5,p.z+(s.z-p.z)*.13),p.id+' a la vista');assert.ok(depthAt(s.x,s.z)<.3&&goes(s.x,s.z),p.id);assert.ok(Math.hypot(s.x-p.x,s.z-p.z)>land.REACH+1.5)}
 const seen=[];for(const f of tale.folk){const s=campSpot(f.id);assert.ok(!blocked(solids,s.x,s.z,.1,.4),f.id+' '+[s.x,s.z]);assert.ok(base.insideRefuge(s.x,s.z,1));for(const b of seen)assert.ok(Math.hypot(b.x-s.x,b.z-s.z)>1.5,f.id);for(const t of base.refugeStations)assert.ok(Math.hypot(t.x-s.x,t.z-s.z)>1.5,f.id+' tapa '+t.id);seen.push(s)}
});
test('todo lo que piden buscar está donde se puede llegar',()=>{
 for(const f of tale.folk)for(const q of f.quests)if(q.kind==='find'){assert.ok(!blocked(solids,q.x,q.z,.1,.35),q.title);assert.ok(q.water||goes(q.x,q.z),q.title);assert.ok(depthAt(q.x,q.z)<.6,q.title)}
});
test('los favores van en orden, cuentan sólo después de aceptarlos y mejoran el oficio',()=>{
 const s=fresh();assert.equal(tale.status(s,'silvio'),'offer');tale.happen(s,'kill',9);assert.equal(s.folk.silvio.n,0);assert.equal(tale.serve(s,'silvio',{x:0,z:0}),null);
 assert.ok(tale.accept(s,'silvio')&&!tale.accept(s,'silvio'));tale.happen(s,'kill',4);assert.equal(tale.complete(s,'silvio'),null);assert.equal(tale.happen(s,'kill')[0].id,'silvio');const metal=s.stock.metal,done=tale.complete(s,'silvio');assert.equal(s.stock.metal,metal+6);assert.ok(done.xp>0&&s.xp===done.xp);assert.equal(tale.bond(s,'silvio'),1);assert.equal(tale.serve(s,'silvio',{x:-90,z:-30}),'LA ESTANCIA');assert.ok(tale.marked(s,[[-120.6,-29,3,,'rare'],[-118,-30,0]]).length===1);
 tale.accept(s,'silvio');tale.happen(s,'camp');tale.complete(s,'silvio');tale.accept(s,'silvio');assert.equal(tale.status(s,'silvio'),'active');s.world.places.estancia.free=true;assert.equal(tale.status(s,'silvio'),'ready');assert.equal(tale.complete(s,'silvio').gear,'ranger');assert.equal(tale.status(s,'silvio'),'none');
});
test('los materiales pedidos se descuentan una sola vez y nunca de más',()=>{
 const s=fresh();s.world.places.estancia.free=true;s.stock={metal:9,circuits:0,supplies:0};tale.accept(s,'ramon');assert.equal(tale.complete(s,'ramon'),null);assert.equal(s.stock.metal,9);s.stock.metal=12;assert.ok(tale.complete(s,'ramon'));assert.equal(s.stock.metal,2);assert.equal(tale.complete(s,'ramon'),null);
});
test('las trece historias se pueden terminar y cada oficio funciona',()=>{
 const s=fresh();s.stock={metal:999,circuits:999,supplies:999};for(const p of Object.values(s.world.places))p.free=true;s.world.tide=2;
 for(const f of tale.folk){for(let i=0;i<3;i++){assert.ok(tale.accept(s,f.id));const q=tale.questOf(s,f.id);tale.happen(s,q.kind,q.n,q.kind==='find'?q.id:'');assert.equal(tale.status(s,f.id),'ready',q.id);assert.ok(tale.complete(s,f.id))}assert.equal(tale.bond(s,f.id),3)}
 assert.ok(tale.serve(s,'tobias',{x:0,z:0}));assert.equal(tale.serve(s,'tobias',{x:0,z:0}),null,'una vez por día');assert.ok(tale.serve(s,'aurelia',{}));assert.equal(s.world.tide,1);assert.ok(tale.serve(s,'anahi',{}));assert.equal(tale.mealBonus(s),40);
 const m=land.militia(s.world,'puerto');for(let i=0;i<24;i++)tale.serve(s,'eusebio',{});assert.ok(land.militia(s.world,'puerto')>m);assert.equal(tale.serve(s,'eusebio',{}),null);const plus=tale.forgePrice(s,'blade');assert.ok(plus.metal<=2&&tale.forge(s,'blade')&&s.plus.blade===1);
 for(const l of tale.landings)assert.ok(goes(l.x,l.z),l.name);
});
test('si el lugar cae, quien ya conocías se refugia en el campamento',()=>{
 const s=fresh();assert.equal(tale.whereIs(s,'ramon'),'');s.world.places.estancia.free=true;assert.equal(tale.whereIs(s,'ramon'),'estancia');assert.ok(tale.meet(s,'ramon'));s.world.places.estancia.free=false;assert.equal(tale.whereIs(s,'ramon'),'campamento');
});
test('el vecino se queda en su puesto y mira a quien se acerca',()=>{
 const s=folkSpot(solids,land.placeOf('estancia')),e=makeFolk('ramon',s,createActor),p={x:s.x+2,z:s.z};for(let i=0;i<120;i++)tickFolk(e,p,solids,1/60,false);assert.ok(Math.hypot(e.x-s.x,e.z-s.z)<.1);assert.ok(Math.abs(Math.sin(e.yaw)-1)<.05);
});
test('una partida vieja o dañada carga con todos los vecinos',()=>{
 for(const bad of [undefined,null,5,[],{ramon:null,silvio:{done:99,n:'x',active:1}}]){const s=fresh();s.folk=bad;s.help=bad;tale.normalizeFolk(s);assert.equal(Object.keys(s.folk).length,13);assert.ok(s.folk.silvio.done<=3&&s.help.meal===0);tale.goals(s,()=>null)}
});
