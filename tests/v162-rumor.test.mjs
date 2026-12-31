import test from 'node:test';import assert from 'node:assert/strict';
import {mapData,createActor,freshSave,blocked} from '../dist/extraction/world.js?v=165';
import {configureEnemy} from '../dist/extraction/enemies.js?v=165';
import {normalizeWorld} from '../dist/extraction/territory.js?v=165';
import {way,along} from '../dist/extraction/convoy.js?v=165';
import * as R from '../dist/extraction/rumor.js?v=165';
const {solids}=mapData({}),spot={x:-61,z:-24.6};
const setup=()=>{const s=freshSave();normalizeWorld(s);const w=s.world;w.clock=600;w.rumor.active={kind:'jefe',id:'arrocera',...spot,until:1500,label:'El Patrón',who:'x'};return w};
const chief=(x,z)=>Object.assign(configureEnemy(createActor(x,z,true),0,()=>.5),{chief:'arrocera',health:100});
const o={way:(a,b)=>way(solids,[a.x,a.z],[b.x,b.z]),free:(x,z)=>!blocked(solids,x,z,.1,.5)};
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
test('el jefe que ya estaba en su cuartel se muda al lugar del rumor',()=>{const w=setup(),e=chief(160,97);assert.equal(R.bring(w,[e],{x:60,z:60},o),'there');assert.ok(d(e,spot)<.1);assert.deepEqual(e.ai.home,[spot.x,spot.z]);assert.equal(R.bring(w,[e],{x:60,z:60},o),'')});
test('con el jugador parado en la marca llega a pie, sin aparecerle encima, y la marca lo sigue',()=>{
 for(const e of [chief(160,97),Object.assign(chief(spot.x,spot.z),{fresh:true})]){const w=setup(),p={x:spot.x+1,z:spot.z},a=w.rumor.active;assert.equal(R.bring(w,[e],p,o),'comes');assert.ok(d(e,p)>40);assert.ok(d(a,e)<.1);
  let t=0;while(e.arrive&&t<200){R.walkIn([e],1/60,along);if(e.trail){const g=d({x:e.trail[0],z:e.trail[1]},e),v=2/60;if(g>.05){e.x+=(e.trail[0]-e.x)/g*v;e.z+=(e.trail[1]-e.z)/g*v}}t+=1/60}assert.ok(d(e,spot)<6,'no llegó '+d(e,spot));R.bring(w,[e],p,o);assert.ok(d(a,e)<15)}});
test('si no está cargado se lo crea; si lo ves en su casa, la marca va con él',()=>{const w=setup(),foes=[];assert.equal(R.bring(w,foes,{x:spot.x,z:spot.z},{...o,make:()=>{const e=chief(160,97);foes.push(e);return e}}),'comes');assert.equal(foes.length,1);
 const v=setup(),e=chief(160,97);assert.equal(R.bring(v,[e],{x:150,z:97},o),'home');assert.deepEqual([v.rumor.active.x,v.rumor.active.z],[160,97]);assert.ok(d(e,{x:160,z:97})<.1)});
test('un lugar ya liberado o un jefe caído cierran el rumor',()=>{const w=setup();w.places.arrocera.free=true;assert.equal(R.bring(w,[],{x:0,z:0},o),'free');const v=setup();v.dead['j:arrocera']=900;assert.equal(R.bring(v,[],{x:0,z:0},o),'dead')});
test('si te ve mientras llega, deja de caminar y pelea',()=>{const w=setup(),e=chief(160,97);R.bring(w,[e],spot,o);e.ai.seen=true;R.walkIn([e],1/60,along);assert.ok(!e.arrive&&!e.trail)});
