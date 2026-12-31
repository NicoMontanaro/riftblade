import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor,blocked} from '../dist/extraction/world.js?v=157';
import * as wild from '../dist/extraction/fauna.js?v=157';
import * as craft from '../dist/extraction/skills.js?v=157';
import * as hide from '../dist/extraction/leather.js?v=157';
import * as ember from '../dist/extraction/hearth.js?v=157';
import * as pup from '../dist/extraction/mutt.js?v=157';
import * as bond from '../dist/extraction/bond.js?v=157';
import {campSites} from '../dist/extraction/camps.js?v=157';
import {carAt} from '../dist/extraction/cars.js?v=157';
const map=mapData(),{solids}=map,dt=1/60,open=[];
const beast=(kind,x,z,o={})=>({id:'t',kind,herd:0,x,z,y:0,home:[x,z],yaw:0,speed:0,gait:0,health:wild.kinds[kind].hp,maxHP:wild.kinds[kind].hp,state:'graze',t:50,goal:0,seed:1,size:1,water:null,cd:0,snap:0,fall:0,...o});
const run=(l,p,n,o={},s=open)=>{for(let i=0;i<n;i++)wild.tickFauna(l,p,s,dt,o)};
test('hay ciervos y chanchos, en tierra firme y sin mover a los de antes',()=>{
 const l=wild.populateFauna(solids),of=k=>l.filter(a=>a.kind===k);assert.ok(of('ciervo').length>=16&&of('chancho').length>=24);
 for(const a of [...of('ciervo'),...of('chancho')])assert.ok(!blocked(solids,a.x,a.z,a.y+.12,.3),a.id);
 const herds=new Set(of('ciervo').map(a=>a.herd));for(const h of herds)assert.equal(of('ciervo').filter(a=>a.herd===h&&a.male).length,1,'un macho por grupo');
 for(const k of Object.values(wild.kinds)){assert.ok(craft.fishOf(k.meat),k.name);assert.ok(k.hide>0)}
});
test('el chancho herido embiste una vez y se va; de lejos dispara a correr',()=>{
 const p=createActor(0,0),a=beast('chancho',0,-7);wild.hurt(a,10,0,0);assert.equal(a.state,'charge');let n=0;run([a],p,240,{bite:()=>n++});assert.equal(n,1);assert.equal(a.state==='charge',false);
 const b=beast('chancho',0,-30);wild.hurt(b,10,0,0);assert.equal(b.state,'flee');
});
test('la presa que el perro agarra no se mueve hasta que la suelta',()=>{
 const p=createActor(0,0),a=beast('carpincho',4,-4,{state:'flee',t:5,pinned:1});run([a],p,30);assert.ok(Math.hypot(a.x-4,a.z+4)<.01);run([a],p,90);assert.ok(Math.hypot(a.x-4,a.z+4)>1);
});
test('los cueros se juntan y se trabajan; las partidas viejas entran',()=>{
 const s={gear:{},leather:{hides:'x',bags:9}};hide.normalizeLeather(s);assert.deepEqual(s.leather,{hides:0,bags:2,boots:0});
 s.leather.bags=0;assert.ok(!hide.work(s,'bags'));for(let i=0;i<20;i++)hide.flay(s,3);assert.equal(s.leather.hides,hide.TOP);
 assert.ok(hide.work(s,'bags')&&hide.work(s,'bags')&&!hide.work(s,'bags'));assert.equal(s.leather.hides,22);assert.ok(hide.work(s,'boots')&&!hide.work(s,'boots'));assert.ok(hide.hush(s)<1);assert.ok(hide.work(s,'coleto'));assert.equal(s.gear.coleto,1);assert.equal(s.leather.hides,13);
 const horse={from:'',bond:0},was=bond.bagSize(horse);bond.setTack(hide.bagsMore(s));assert.equal(bond.bagSize(horse),was+6);bond.setTack(0);
});
test('el fuego se prende, se apaga solo, se apaga a mano y no se le quita al enemigo',()=>{
 const w={clock:100},c={id:'loma',occupied:false,cleared:false};assert.ok(!ember.burning(c,w));ember.light(w,'loma');assert.ok(ember.burning(c,w));w.clock+=ember.BURN+1;assert.ok(!ember.burning(c,w));
 c.occupied=true;assert.ok(ember.hostile(c)&&ember.burning(c,w));ember.quench(w,'loma');assert.ok(ember.burning(c,w));c.cleared=true;assert.ok(!ember.burning(c,w));
 const save={world:{clock:5,hearth:{a:3,b:400,c:'x',d:1e9}}};assert.deepEqual(ember.normalizeHearth(save).world.hearth,{b:400});assert.ok(ember.lightTime(1)>ember.lightTime(0));
 const list=ember.fireSpots(campSites);assert.ok(list.length>=campSites.length);const f=list[0];assert.equal(ember.fireAt(list,{x:f.x+1,z:f.z,y:0,yaw:-Math.PI/2}),f);assert.equal(ember.fireAt(list,{x:f.x+1,z:f.z,y:0,yaw:Math.PI/2}),null);
});
test('a cada fogón se llega caminando lo bastante cerca para usarlo',()=>{
 for(const f of ember.fireSpots(campSites)){let ok=false;for(let i=0;i<24&&!ok;i++){const a=i/24*6.283;for(const r of [.9,1.1,1.35])if(!blocked(solids,f.x+Math.cos(a)*r,f.z+Math.sin(a)*r,.12,.3))ok=true}assert.ok(ok,f.id)}
});
const dog=trust=>{const save={world:{clock:0},dog:{trust,name:'Moro',coat:'bayo',with:true}};pup.normalizeDog(save);const e=pup.freshMutt(createActor(1,0),save.dog,[0,0]);e.mutt.nose=0;return [e,save.dog]};
const steps=(e,d,p,n,o)=>{const said=[];for(let i=0;i<n;i++){const r=pup.tickMutt(e,d,{p,solids:open,dt,...o});if(r)said.push(r);o.each?.()}return said};
test('el perro tuyo sigue el rastro, espera y marca sin espantar',()=>{
 const [e,d]=dog(8),p=createActor(0,0),a=beast('ciervo',0,-36),said=steps(e,d,p,60*30,{prey:[a],each(){const g=Math.hypot(e.x-p.x,e.z-p.z);p.speed=g>8?1.6:0;if(g>8){p.x+=(e.x-p.x)/g*1.6*dt;p.z+=(e.z-p.z)/g*1.6*dt}}});
 assert.deepEqual(said.slice(0,2),['tracks','marks']);const m=Math.hypot(e.x-a.x,e.z-a.z);assert.ok(m>9&&m<13,'a '+m);assert.equal(a.state,'graze');
 const [e2,d2]=dog(4);assert.deepEqual(steps(e2,d2,createActor(0,0),600,{prey:[beast('ciervo',0,-30)]}),[]);
 const [e3,d3]=dog(20);assert.ok(!steps(e3,d3,createActor(0,0),600,{prey:[beast('yacare',0,-30)]}).includes('tracks'));
});
test('mandado, da la vuelta y la presa sale hacia el cazador',()=>{
 const [e,d]=dog(20),p=createActor(0,0),a=beast('ciervo',0,-24);p.crouched=true;p.duck=1;e.x=2;e.z=-6;assert.ok(pup.canFlush(e,d,a));assert.ok(!pup.canFlush(e,d,beast('yacare',0,-9)));pup.flush(e,a,p);let near=99;
 const said=steps(e,d,p,60*9,{prey:[a],scare:(b,x,z)=>wild.scare(b,x,z),each(){wild.tickFauna([a],p,open,dt,{});near=Math.min(near,Math.hypot(a.x-p.x,a.z-p.z))}});
 assert.ok(said.includes('flushes'));assert.ok(near<17,'pasó a '+near);
});
test('hay cinco modelos de vehículo y todos aparecen en el mapa',()=>{
 const seen=new Set(map.decor.filter(d=>/^Urban_(Car|Pickup)/.test(d[0])).map(d=>d[0]));assert.equal(seen.size,5);assert.equal(carAt(3,4),carAt(3,4));
});
