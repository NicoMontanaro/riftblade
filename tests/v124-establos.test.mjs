import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,blocked,freshSave,createActor,damage} from '../dist/extraction/world.js?v=153';
import {normalizeWorld} from '../dist/extraction/territory.js?v=153';
import {district} from '../dist/extraction/district.js?v=153';
import {stables,claim,lose,waiting,stallOf,nameOf,REST} from '../dist/extraction/stables.js?v=153';
import * as H from '../dist/extraction/horse.js?v=153';
const map=mapData({}),{solids}=map,world=()=>{const s=freshSave();normalizeWorld(s);return s.world};
test('cada caballo entra en su lugar, se le puede llegar al lado y salir montado lejos',()=>{
 for(const s of stables){const h=H.stalled(s,0),at=stallOf(s);assert.ok(H.fits(solids,h.x,h.z,h.yaw),s.id+' no entra');const side=H.beside(solids,h);assert.ok(Math.hypot(side.x-h.x,side.z-h.z)<2&&!blocked(solids,side.x,side.z,.02,.34),s.id);
  const seen=new Set(['0,0']),q=[[0,0]];let far=0;for(let i=0;i<q.length&&far<45;i++){const [a,b]=q[i];far=Math.max(far,Math.hypot(a,b));for(const [u,v,y] of [[1,0,Math.PI/2],[-1,0,-Math.PI/2],[0,1,Math.PI],[0,-1,0]]){const k=(a+u)+','+(b+v);if(seen.has(k))continue;seen.add(k);if(H.fits(solids,at.x+a+u,at.z+b+v,y))q.push([a+u,b+v])}}assert.ok(far>=45,s.id+' queda encerrado a '+far)}
});
test('los establos no tapan enemigos, botín ni salidas, y tienen guardia cerca',()=>{
 for(const [x,z] of district.foes)assert.ok(!stables.some(s=>Math.abs(x-s.x)<5&&Math.abs(z-s.z)<5),'enemigo en '+[x,z]);for(const [x,z] of district.loot)assert.ok(!stables.some(s=>Math.abs(x-s.x)<4.6&&Math.abs(z-s.z)<4.6),'botín en '+[x,z]);
 for(const s of stables)assert.ok(district.foes.some(([x,z])=>Math.hypot(x-s.x,z-s.z)<20),s.id+' sin guardia');
});
test('se empieza sin caballo; robar, perderlo y volver a robar otro',()=>{
 const w=world();assert.equal(w.horse,null);assert.equal(waiting(w).length,stables.length);const a=claim(w,'estancia',{x:1,z:2,yaw:0});assert.equal(H.steed(a).name,'LUCERO');assert.ok(!waiting(w).some(s=>s.id==='estancia'));assert.equal(claim(w,'estancia',{x:0,z:0,yaw:0}),null);
 assert.equal(lose(w),'LUCERO');assert.equal(w.horse,null);assert.ok(!waiting(w).some(s=>s.id==='estancia'),'el lugar queda vacío un rato');w.clock+=REST+1;const b=claim(w,'estancia',{x:1,z:2,yaw:0});assert.equal(H.steed(b).name,nameOf('estancia',1));assert.notEqual(H.steed(b).name,'LUCERO');
 claim(w,'cuartel',{x:0,z:0,yaw:0});assert.equal(w.horse.from,'cuartel');assert.ok(!waiting(w).some(s=>s.id==='estancia'));const s={world:JSON.parse(JSON.stringify(w))};normalizeWorld(s);assert.deepEqual(s.world.horse,w.horse);assert.deepEqual(s.world.studs,w.studs);
});
test('las balas le pueden dar al caballo en vez del jinete, y puede morir',()=>{
 const h=H.stalled(stables[0],0),p=createActor(h.x,h.z);H.mount(p,h);let hit=0;h.soak=n=>{hit+=n;return true};const before=p.health;damage(p,20,{x:p.x+5,z:p.z});assert.equal(p.health,before);assert.equal(hit,20);
 assert.ok(!H.wound(h,100));H.mend(h,5);assert.equal(h.hp,h.life-100);H.mend(h,8);assert.ok(h.hp>h.life-100);assert.ok(H.wound(h,200));H.kill(h);assert.ok(!H.near(h,{x:h.x,z:h.z,y:h.y}));
});
test('los mejores caballos están donde más cuesta',()=>{const top=[...stables].sort((a,b)=>b.top-a.top)[0];assert.equal(top.id,'cuartel');assert.equal(stables[0].top,Math.min(...stables.map(s=>s.top)))});
