import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {freshSave} from '../dist/extraction/world.js?v=161';
import {normalizeWorld} from '../dist/extraction/territory.js?v=161';
import {claim,stables,lose} from '../dist/extraction/stables.js?v=161';
import * as H from '../dist/extraction/horse.js?v=161';
import * as B from '../dist/extraction/bond.js?v=161';
import {normalizeStash,holes,HOLES} from '../dist/extraction/trail.js?v=161';
import * as S from '../dist/extraction/hulls.js?v=161';
import {HULL} from '../dist/extraction/canoe.js?v=161';
import {works} from '../dist/extraction/gunsound.js?v=161';
const world=()=>{const s=freshSave();normalizeWorld(s);return s.world},thing=(id,size=1)=>({id,name:id,size,rarity:'rare',ammo:0,gear:null,mod:'x',loot:B&&{metal:0,circuits:0,supplies:0}}),mats=n=>({id:'materiales',name:'Materiales',size:1,rarity:'common',ammo:0,loot:{metal:0,circuits:0,supplies:n}});
test('un caballo recién robado es arisco y con el trato aguanta y carga más',()=>{
 const w=world(),o=claim(w,'estancia',{x:0,z:0,yaw:0}),h=H.steed(o),life=h.life;assert.equal(B.rankName(o),'ARISCO');assert.equal(B.bagSize(o),4);
 let ups=0;for(let i=0;i<500;i++)if(B.ride(o,45))ups++;assert.equal(ups,3);assert.equal(B.rankName(o),'LEAL');assert.equal(B.toNext(o),0);assert.equal(o.bond,B.TOP);H.raise(h,o);assert.ok(h.life>life&&h.hp===h.life&&h.nerve>0&&h.lungs>0);assert.equal(B.bagSize(o),10);
 lose(w);w.clock+=5000;assert.equal(claim(w,'estancia',{x:0,z:0,yaw:0}).bond,0,'con otro se empieza de nuevo');
});
test('comer gasta un suministro y no se repite hasta que pase un rato',()=>{
 const o=claim(world(),'barrio',{x:0,z:0,yaw:0}),run={cargo:[mats(1)]};assert.equal(B.needs(o,0,{cargo:[]}),'brush');assert.equal(B.needs(o,0,run),'feed');const g=B.care(o,'feed',0,run);assert.ok(g.heal>0);assert.equal(run.cargo.length,0);
 assert.equal(B.needs(o,1,{cargo:[mats(3)]}),'brush');B.care(o,'brush',1,run);assert.equal(B.needs(o,2,{cargo:[mats(3)]}),'pat');const was=o.bond;B.care(o,'pat',2,run);assert.equal(o.bond,was);assert.equal(B.needs(o,B.REST+2,{cargo:[mats(3)]}),'feed');
});
test('las alforjas tienen límite, se guardan y quedan en el lugar si lo matan',()=>{
 const w=world(),o=claim(w,'estancia',{x:3,z:4,yaw:0}),run={cargo:[],got:[]};for(let i=0;i<6;i++)B.bagIt(o,run,thing('m'+i));assert.equal(o.items.length,4);assert.ok(!B.bagRoom(o,thing('z')));
 const s={world:JSON.parse(JSON.stringify(w))};normalizeWorld(s);assert.equal(s.world.horse.items.length,4);
 const left=B.spill(w,{x:3,y:0,z:4});assert.equal(left.items.length,4);assert.equal(o.items.length,0);assert.equal(w.stash.length,1);assert.equal(holes(w),0,'no ocupa un escondite');assert.equal(B.spill(w,o),null);
 const many=[...Array(HOLES+2)].map((_,i)=>({id:'zulo-'+i,x:0,y:0,z:0,items:[thing('q'+i)]})),all=normalizeStash([...many,...w.stash]);assert.equal(all.length,HOLES+1);
});
test('partidas anteriores conservan su caballo, sin alforjas ni vínculo',()=>{const s=freshSave();normalizeWorld(s);s.world.horse={x:1,z:2,yaw:0,from:'casco',n:0,hp:50};normalizeWorld(s);assert.equal(s.world.horse.hp,50);assert.equal(s.world.horse.bond,0);assert.deepEqual(s.world.horse.items,[]);assert.ok(stables.length)});
test('el agua se corta siempre por dentro de la madera y el casco es cerrado',()=>{
 for(const [k,s] of Object.entries(S.shapes)){const y=k==='Bote'?.04:.10;for(let i=0;i<=40;i++){const t=-1+i/20,k0=S.keel(s,t),r=S.rail(s,t);assert.ok(r>k0+.1);let was=0;for(let j=0;j<=20;j++){const x=S.widthAt(s,t,k0+(r-k0)*j/20);assert.ok(Number.isFinite(x)&&x>=was-1e-9,k+' se angosta en '+t);was=x}}
  const w=S.waterline(s,y);assert.equal(w.length,S.N);w.forEach((v,i)=>assert.ok(Math.abs(v-S.widthAt(s,-1+2*i/(S.N-1),y))<1e-9));assert.ok(S.skin(s,1,1)[0]<1e-6,'proa abierta');assert.equal(S.skin(s,0,0)[0],0,'quilla abierta')}
 assert.ok(S.shapes.Bote.L/2>HULL.half);
});
test('cada remada tiene su grabación',()=>{for(let i=0;i<8;i++){assert.ok(works.includes('paddle'+i));assert.ok(fs.statSync(new URL('../dist/extraction/audio/work-paddle'+i+'.wav',import.meta.url)).size>6e4)}});
