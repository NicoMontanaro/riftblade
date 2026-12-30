import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,blocked,freshSave,createActor,tickActor} from '../dist/extraction/world.js?v=151';
import {CAMP,CHAPEL,corners,stages,modules,normalizeBase,refugeSpawn,refugeStations,insideRefuge,campFire} from '../dist/extraction/safehouse.js?v=151';
import {folk,campBed,normalizeFolk} from '../dist/extraction/folk.js?v=151';
import {normalizeWorld} from '../dist/extraction/territory.js?v=151';
import {seats} from '../dist/extraction/mate.js?v=151';
import {route} from '../dist/extraction/enemies.js?v=151';
import * as v from '../dist/extraction/community.js?v=151';
const full=Object.fromEntries(Object.keys(modules).map(k=>[k,3])),save=(o={})=>{const s=freshSave();normalizeBase(s);normalizeWorld(s);Object.assign(s.levels,o);v.normalizeCamp(s);return s};
test('el que rescatás se queda si hay techo, y si no, espera',()=>{
 const s=save();s.camp.people=0;assert.equal(v.join(s),'in');assert.equal(v.join(s),'in');assert.equal(v.join(s),'wait');for(let i=0;i<3;i++)v.join(s);assert.equal(v.join(s),'full');
 s.levels.ranchos=1;assert.equal(v.settleIn(s),2);assert.equal(s.camp.people,4);assert.equal(s.camp.waiting,2);
});
test('la huerta necesita manos, tiene tope y se cosecha una sola vez',()=>{
 const s=save({huerta:3});s.camp.people=0;v.grow(s,1e5);assert.equal(v.harvest(s),0);s.camp.people=1;v.grow(s,v.DAY);assert.equal(v.daily(s),4);const had=s.stock.supplies;assert.equal(v.harvest(s),4);assert.equal(s.stock.supplies,had+4);assert.equal(v.harvest(s),0);
 s.camp.people=3;v.grow(s,1e6);assert.equal(v.harvest(s),24);
});
test('una partida vieja o rota entra con gente y sin perder nada',()=>{
 const s=freshSave();normalizeBase(s);normalizeWorld(s);delete s.camp;const ids=Object.keys(s.world.places);for(const id of ids)s.world.places[id].free=true;v.normalizeCamp(s);assert.equal(s.camp.people,2);
 s.camp={people:'x',waiting:-4,store:NaN};v.normalizeCamp(s);assert.deepEqual(s.camp,{people:0,waiting:0,store:0});
});
test('el lugar cambia de nombre a medida que crece',()=>{
 const s=save();s.camp.people=0;assert.equal(v.stage(s),'REFUGIO');Object.assign(s.levels,full);s.camp.people=8;assert.equal(v.stage(s),'COMUNIDAD');assert.match(v.summary(s),/8 de 8 vecinos/);
});
test('cada nivel de taller, huerta, ranchos y mangrullo se ve',()=>{
 for(const id of ['workshop','huerta','ranchos','mangrullo']){let n=-1;for(let l=0;l<=3;l++){const c=mapData({[id]:l}).decor.length;assert.ok(c>n,id+' '+l);n=c}}
});
test('con todo construido no se tapa ningún puesto, vecino, asiento ni camino',()=>{
 const {solids,decor}=mapData(full),clear=(x,z,w)=>assert.ok(!blocked(solids,x,z,0,.3),w+' '+(x-CAMP.x).toFixed(1)+','+(z-CAMP.z).toFixed(1));
 for(const s of refugeStations)clear(s.x,s.z,s.id);for(const f of folk)clear(...campBed(f.id),f.id);for(let i=0;i<v.SEEN;i++){const p=v.post(i,full);clear(p.x,p.z,'puesto '+i);assert.ok(insideRefuge(p.x,p.z,.3));assert.match(p.chore,/^(plant|harvest|fix|talk_loop|arms_loop|wait_loop)$/);
  for(let j=0;j<i;j++){const q=v.post(j,full);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1,i+'/'+j)}for(const f of folk){const b=campBed(f.id);assert.ok(Math.hypot(p.x-b[0],p.z-b[1])>1,i+' '+f.id)}}
 const n=m=>seats(m.solids,m.decor).filter(s=>insideRefuge(s.x,s.z)).length;assert.ok(n({solids,decor})>=n(mapData({})));
 const p=createActor(...refugeSpawn);for(const [x,z] of [[CAMP.x+3.4,CAMP.z-4],[CAMP.x,CAMP.z-12],[CAMP.x,CAMP.z-17]])for(let i=0;i<500;i++){const a=x-p.x,b=z-p.z,d=Math.hypot(a,b);if(d<.4)break;tickActor(p,1/60,solids,{x:a/Math.max(1,d),z:b/Math.max(1,d)})}assert.ok(!insideRefuge(p.x,p.z),'sale por la tranquera');
});
test('nada nuevo se mete dentro de otra cosa',()=>{
 const old=mapData({}).solids.filter(b=>insideRefuge(b.x,b.z,-.2)&&b.y-b.h/2<1.5),boxes=[...Object.values(corners).map(([k,x,z,,w,h,d])=>({k,x,z,w,d})),...Object.values(stages).flat().filter(a=>a?.[4]).map(([k,x,z,,w,h,d])=>({k,x,z,w,d}))];
 const hit=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2-.02&&Math.abs(a.z-b.z)<(a.d+b.d)/2-.02;
 boxes.forEach((a,i)=>{for(const b of boxes.slice(i+1))assert.ok(!hit(a,b),a.k+' / '+b.k);for(const b of old)assert.ok(!hit(a,{x:b.x-CAMP.x,z:b.z-CAMP.z,w:b.w,d:b.d}),a.k+' contra '+[b.x-CAMP.x,b.z-CAMP.z,b.w,b.d].map(n=>n.toFixed(1)))});
});
