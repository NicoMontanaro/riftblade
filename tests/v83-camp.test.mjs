import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {mapData,blocked,createActor,tickActor,freshSave} from '../dist/extraction/world.js?v=150';
import {CAMP,CHAPEL,insideRefuge,refugeGate,refugeSpawn,refugeStations,normalizeBase} from '../dist/extraction/safehouse.js?v=150';
import {trail,toTrail,clearing} from '../dist/extraction/monte.js?v=150';
import {route} from '../dist/extraction/enemies.js?v=150';
import {district,districtSector} from '../dist/extraction/district.js?v=150';
import * as land from '../dist/extraction/territory.js?v=150';
const {solids,decor}=mapData({});
test('el campamento queda lejos y se llega a pie por el sendero, ida y vuelta',()=>{
 const p=createActor(...refugeSpawn),go=(x,z)=>{for(let i=0;i<600;i++){const a=x-p.x,b=z-p.z,d=Math.hypot(a,b);if(d<.4)return;tickActor(p,1/60,solids,{x:a/Math.max(1,d),z:b/Math.max(1,d)})}assert.fail('trabado en '+[p.x,p.z])};
 go(refugeSpawn[0]+3,refugeSpawn[1]-1.5);go(CAMP.x+3.4,CAMP.z-4);const way=[...trail].reverse();for(const q of way)go(...q);assert.ok(!insideRefuge(p.x,p.z));for(const q of trail)go(...q);go(CAMP.x+3,CAMP.z-5);assert.ok(insideRefuge(p.x,p.z));
 assert.ok(refugeGate.z-24>50,'lejos de la estación');assert.ok(route(solids,...refugeSpawn,...district.spawn).length>30);
});
test('la capilla se camina por dentro y desde afuera no se atraviesa',()=>{
 const x=CAMP.x+CHAPEL.x,z=CAMP.z+CHAPEL.z,p=createActor(x,z-5.4);for(let i=0;i<230;i++)tickActor(p,1/60,solids,{x:0,z:.6});assert.ok(p.z>z&&Math.abs(p.x-x)<.5,'entra '+p.z);
 for(let i=0;i<200;i++)tickActor(p,1/60,solids,{x:0,z:-.8});assert.ok(p.z<z-4.2,'sale '+p.z);
 const q=createActor(x-4.4,z);for(let i=0;i<120;i++)tickActor(q,1/60,solids,{x:1,z:0});assert.ok(q.x<x-2.7);assert.ok(decor.some(d=>d[0]==='Refuge_Capilla'));
});
test('el monte rodea el campamento y no tapa el claro ni la huella',()=>{
 const trees=decor.filter(d=>/^(Frontier_Tree|Palma)$/.test(d[0])&&d[3]>26);assert.ok(trees.length>220,'árboles '+trees.length);
 for(const [,x,,z] of trees){assert.ok(toTrail(x,z)>2.5);assert.ok(!clearing(x,z))}
 for(const [a,b] of [[-1,0],[1,0],[0,1]])assert.ok(trees.some(t=>Math.hypot(t[1]-CAMP.x-a*18,t[3]-CAMP.z-b*18)<8),'sin árboles al '+[a,b]);
 assert.equal(districtSector(CAMP.x,CAMP.z),'CAMPAMENTO');assert.equal(districtSector(20,50),'MONTE CERRADO');
});
test('hay container, carpa, toldo, antena y alambre; nada de lo viejo',()=>{
 for(const k of ['Container','Carpa','Toldo','Antena','Alambre','Tranquera','Radio'])assert.ok(decor.some(d=>d[0]==='Refuge_'+k),k);
 for(const s of refugeStations)assert.ok(!blocked(solids,s.x,s.z,0),s.id);
 for(const s of mapData({}).signs)assert.ok(!/PARCELA|EXTRACCI/.test(s[0]),s[0]);
});
test('no hay enemigos, puestos ni botín dentro del monte propio',()=>{
 for(const [x,z] of [...district.foes,...district.loot,...land.places.map(p=>[p.x,p.z])])assert.ok(!insideRefuge(x,z,-12),[x,z].join());
});
test('una partida con parcelas conserva sus mejoras',()=>{
 const s=freshSave();s.levels={workshop:2,comms:3};s.baseLayout=['comms',null,'workshop'];normalizeBase(s);assert.equal(s.levels.workshop,2);assert.equal(s.levels.comms,3);assert.ok(s.built.workshop&&!s.baseLayout);
});
test('lo que se sacó no dejó cabos sueltos',()=>{
 const dir=new URL('../dist/extraction/',import.meta.url),html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
 const all=readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>[f,readFileSync(new URL(f,dir),'utf8')]);
 for(const [f,s] of all){assert.ok(!/freeRoam|state\.practice|baseLayout\[|inv\.(status|contracts|visitRegion)|callExtraction|state\.extract\b/.test(s),f);for(const m of s.matchAll(/from ['"]\.\/([\w-]+\.js)/g))assert.ok(existsSync(new URL(m[1],dir)),f+' → '+m[1])}
 const game=all.find(a=>a[0]==='game.js')[1];for(const m of game.matchAll(/\$\('([\w]+)'\)/g))assert.ok(html.includes('id="'+m[1]+'"'),'#'+m[1]);
});
test('salir del círculo no baja la bandera: solo pausa el izado',()=>{
 const game=readFileSync(new URL('../dist/extraction/game.js',import.meta.url),'utf8');assert.ok(!/r\.time-dt/.test(game));assert.ok(/state\.raised\[here\.id\]=r\.time\+=dt/.test(game));assert.ok(land.MAST>land.REACH);
});
test('la bandera nunca pasa la punta del mástil y termina arriba',()=>{
 for(let t=0;t<=land.RAISE*2;t+=.05){const {height}=land.mastAt(t);assert.ok(height>=1.39&&height+.61<8.06,t+' s: '+height)}
 assert.ok(!land.mastAt(0).ours&&land.mastAt(land.RAISE).ours);assert.equal(land.mastAt(land.RAISE).height,land.mastAt(0).height);assert.ok(land.mastAt(land.RAISE/2).height<1.5);
});
