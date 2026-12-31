import test from 'node:test';
import assert from 'node:assert/strict';
import * as inv from '../dist/extraction/inventory.js?v=164';
import * as job from '../dist/extraction/errands.js?v=164';
import {mapData,freshSave} from '../dist/extraction/world.js?v=164';
import {normalizeFolk} from '../dist/extraction/folk.js?v=164';
import {normalizeWorld,places,placeOf} from '../dist/extraction/territory.js?v=164';
import {riverDepth,fords} from '../dist/extraction/river.js?v=164';
import {assignments} from '../dist/extraction/objectives.js?v=164';
mapData();
function made(free=['obraje','arrocera','astillero','barrio']){const s=inv.upgradeSave(freshSave());normalizeWorld(s);normalizeFolk(s);job.normalizeErrands(s);for(const id of free)s.world.places[id].free=true;for(const id of ['isidro','norma','ceferino'])Object.assign(s.folk[id],{met:true,done:1});return s}
const dt=1/60;
test('se abren con el primer favor y vuelven después de un descanso',()=>{const s=made();s.folk.isidro.done=0;assert.equal(job.status(s,'isidro'),'none');assert.equal(job.accept(s,'isidro'),null);s.folk.isidro.done=1;assert.ok(job.accept(s,'isidro'));assert.equal(job.status(s,'isidro'),'active');
 const was=s.stock.metal,t=s.errands.isidro.job.tower;assert.equal(job.tick(s,{},{x:0,z:0},dt,{survey:'otra'}).length,0);assert.deepEqual(job.tick(s,{},{x:0,z:0},dt,{survey:t}),[['done','isidro']]);job.finish(s,'isidro');assert.ok(s.stock.metal>was);assert.ok(s.help.lookout>s.world.clock);assert.equal(job.status(s,'isidro'),'rest');s.world.clock+=job.REST+1;assert.equal(job.status(s,'isidro'),'offer');assert.notEqual(job.accept(s,'isidro').tower,t)});
test('la bolsa ocupa lugar, no va al depósito y refuerza a quien la recibe',()=>{const s=made(),run={cargo:[],capacity:8,got:[]};inv.link(s,()=>run);const j=job.accept(s,'norma'),b=job.sackOf(j);assert.ok(inv.collect(run,b));assert.equal(inv.used(run),4);assert.equal(inv.stow(s),0);assert.equal(run.cargo.length,1);inv.collect(run,{id:'x',size:1,loot:{metal:3}});assert.ok(inv.stow(s)>0);assert.deepEqual(run.cargo.map(c=>c.errand),[j.sack]);
 const v=placeOf(j.to),p={x:v.x+1,z:v.z};assert.equal(job.tick(s,{},p,dt,{has:()=>'away'}).length,0);assert.deepEqual(job.tick(s,{},p,dt,{has:()=>'here'}),[['done','norma']]);job.finish(s,'norma');assert.equal(s.world.places[j.to].guard,1)});
test('si la bolsa se pierde, la vuelve a dar; sin destino, no la pide',()=>{const s=made();job.accept(s,'norma');assert.deepEqual(job.tick(s,{},{x:0,z:0},dt,{has:()=>''}),[['lost','norma']]);job.lost(s,'norma');assert.equal(job.status(s,'norma'),'offer');assert.equal(job.status(made(['arrocera']),'norma'),'empty')});
test('los espineles están en agua honda y se levantan despacio, en canoa',()=>{for(const [x,z] of job.sets){assert.ok(riverDepth(x,z)>1.45);assert.ok(fords.every(f=>Math.hypot(f[0]-x,f[1]-z)>12))}
 const s=made();job.accept(s,'ceferino');const st={};for(let k=0;k<3;k++){const [x,z]=job.sets[s.errands.ceferino.job.left[0]],on=v=>({x,z,boat:{x,z,v}});let e=[];for(let i=0;i<120;i++)e.push(...job.tick(s,st,{x,z},dt),...job.tick(s,st,on(4),dt));assert.ok(!e.some(v=>v[0]!=='slow'));for(let i=0;i<90&&!e.some(v=>v[0]!=='slow');i++)e.push(...job.tick(s,st,on(.3),dt));assert.equal(e.at(-1)[0],k<2?'line':'done')}assert.ok(job.finish(s,'ceferino').pay.supplies>0)});
test('una partida vieja o rota carga sin trabajos raros',()=>{const s=made();delete s.errands;job.normalizeErrands(s);assert.equal(s.errands.norma.job,null);s.errands={isidro:{n:-4,next:1e9,job:{kind:'watch',tower:'nada'}},ceferino:{job:{kind:'lines',left:[99]}},norma:7};job.normalizeErrands(s);assert.equal(s.errands.isidro.n,0);assert.equal(s.errands.isidro.job,null);assert.equal(s.errands.ceferino.job,null);assert.ok(s.errands.isidro.next<=s.world.clock+job.REST)});
test('el mapa los marca y se los puede seguir',()=>{const s=made();job.accept(s,'isidro');job.accept(s,'ceferino');s.follow='e-ceferino';const l=assignments(s,{camps:[],foes:[]},{x:0,z:0},()=>[0,0]).filter(o=>o.id.startsWith('e-'));assert.deepEqual(l.map(o=>o.id),['e-ceferino','e-isidro']);assert.ok(l[0].label.includes('Espinel 1 de 3'))});
