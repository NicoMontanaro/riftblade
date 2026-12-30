import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,blocked,createActor} from '../dist/extraction/world.js?v=156';
import {normalizeWorld,places} from '../dist/extraction/territory.js?v=156';
import {normalizeSkills} from '../dist/extraction/skills.js?v=156';
import {sheltered,zoneAt} from '../dist/extraction/expanse.js?v=156';
import {depthAt} from '../dist/extraction/relief.js?v=156';
import {route} from '../dist/extraction/enemies.js?v=156';
import {groundUnder} from '../dist/extraction/ground.js?v=156';
import * as way from '../dist/extraction/wayside.js?v=156';
import * as asks from '../dist/extraction/asks.js?v=156';
let seed=11;const r=()=>(seed=seed*16807%2147483647)/2147483647;
const fresh=o=>{const s={stock:{metal:20,circuits:5,supplies:20},world:{},xp:0,...o};normalizeWorld(s);normalizeSkills(s);way.normalizeWayside(s);asks.normalizeAsks(s);return s};
const ctx={meds:2,afford:()=>true,fish:9,dato:true},home={x:0,z:0,label:'tu campamento',far:100},kinds=l=>l.map(o=>o[0]);
const {solids,items}=mapData({});
test('aparecen en suelo firme, cerca del camino, lejos de tropas y pueblos, y se llega a pie',()=>{
 let found=0,near=0,n=0;for(const [x,z] of [[-43,14],[47,-9],[-145,-80],[60,250],[-62,-212],[112,20],[-150,60],[30,-97]]){for(let k=0;k<3;k++){n++;const p={x,z,y:0,yaw:r()*6,vx:0,vz:0},foe={x:x+60,z,health:1},at=way.spot(solids,p,[foe],(u,v)=>route(solids,x,z,u,v,30000).length>0,r,items);if(!at)continue;found++;
  assert.ok(!sheltered(...at)&&!zoneAt(...at)&&depthAt(...at)<.05&&!blocked(solids,...at,.1,.6)&&['grass','mud'].includes(groundUnder(items,{x:at[0],y:0,z:at[1]})));assert.ok(Math.hypot(at[0]-foe.x,at[1]-foe.z)>35);const d=Math.hypot(at[0]-x,at[1]-z);assert.ok(d>50&&d<100);if(way.roadGap(...at)<14)near++}}
 assert.ok(found>=n*.6,'lugares '+found+' de '+n);assert.ok(near>=found*.3,'junto al camino '+near+' de '+found)});
test('salen los seis, por turno, y cada decisión hace lo que dice',()=>{const s=fresh(),seen=[];for(let i=0;i<6;i++){const k=way.next(s,home);seen.push(k);const q=way.open(s,k,[0,0],0,home),v=way.view(s,q,ctx);assert.ok(v.say&&v.title&&v.rows.length>=2);for(const o of v.rows)assert.ok(o.name&&o.label)}assert.deepEqual([...seen].sort(),[...way.order].sort());assert.notEqual(way.next(s,null),'pasajero')});
test('el carro: dar hierro o cuidarlo trae una familia después; seguir de largo también se recuerda',()=>{
 let s=fresh(),q=way.open(s,'carro',[0,0]);assert.ok(kinds(way.choose(s,q,'dar')).includes('pay'));assert.ok(q.fixed);assert.equal(way.due(s),null);s.world.clock+=701;assert.equal(way.due(s).kind,'familia');assert.equal(way.due(s),null);
 s=fresh();q=way.open(s,'carro',[0,0]);way.choose(s,q,'cuidar');const ev=[];for(let i=0;i<60*20;i++){const e=way.tick(s,q,1/60,{near:4,foes:0});if(e)ev.push(e)}assert.deepEqual(ev,['patrol']);for(let i=0;i<60*30;i++){const e=way.tick(s,q,1/60,{near:4,foes:1});if(e)ev.push(e)}assert.deepEqual(ev,['patrol'],'no sale con enemigos encima');for(let i=0;i<60;i++){const e=way.tick(s,q,1/60,{near:4,foes:0});if(e)ev.push(e)}assert.deepEqual(ev,['patrol','fixed']);
 s=fresh();q=way.open(s,'carro',[0,0]);way.choose(s,q,'cuidar');let left='';for(let i=0;i<60*9&&!left;i++)left=way.tick(s,q,1/60,{near:60,foes:0})||'';assert.equal(left,'abandoned');assert.equal(s.wayside.debts[0].kind,'carro-no')});
test('el pedido de ayuda: el primero es honesto, después puede ser trampa y la venda lo delata',()=>{
 const s=fresh(),a=way.open(s,'auxilio',[0,0]),b=way.open(s,'auxilio',[0,0]);assert.ok(!a.trap&&b.trap);assert.match(way.view(s,a,ctx).hint,/empapada/);assert.match(way.view(s,b,ctx).hint,/limpia/);
 assert.deepEqual(way.choose(s,b,'dudar').find(o=>o[0]==='spring'),['spring',true]);assert.ok(kinds(way.choose(s,a,'dudar')).includes('stay'));assert.equal(way.view(s,a,ctx).rows.some(o=>o.id==='dudar'),false);const got=kinds(way.choose(s,a,'ayudar'));assert.ok(got.includes('meds')&&!got.includes('join'),'si dudaste, no se viene');
 const s2=fresh(),c=way.open(s2,'auxilio',[0,0]);assert.ok(kinds(way.choose(s2,c,'ayudar')).includes('join'));assert.equal(way.view(s2,c,{...ctx,meds:0}).rows[0].ok,false)});
test('la despedida pide quedarse quieto; el soldado vendado avisa una vez',()=>{const s=fresh(),q=way.open(s,'despedida',[0,0]);way.choose(s,q,'quedar');const ev=[];for(let i=0;i<60*20;i++){const e=way.tick(s,q,1/60,{near:2,still:i%600>60});if(e)ev.push(e)}assert.deepEqual(ev,['half','stayed']);const t=way.open(s,'rendido',[0,0]);way.choose(s,t,'curar');assert.equal(s.wayside.tip,true)});
test('la partida guardada rara se limpia y nada queda eterno',()=>{const s=fresh({wayside:{next:1e12,turn:'x',seen:{carro:-3},debts:[{kind:'nada',at:1},{kind:'familia',at:1e12,who:7},null]},asks:{estancia:{n:'z',next:1e12,job:{kind:'letter',to:'marte'}},campamento:{job:{kind:'fish',n:99}}}});assert.ok(s.wayside.next<=way.GAP);assert.equal(s.wayside.debts.length,1);assert.ok(s.wayside.debts[0].at<=2400);assert.equal(s.asks.estancia.job,null);assert.ok(s.asks.estancia.next<=asks.REST);assert.equal(s.asks.campamento.job.n,9)});
const afford=s=>c=>Object.entries(c).every(([k,n])=>s.stock[k]>=n),spend=s=>c=>{if(!afford(s)(c))return false;for(const [k,n] of Object.entries(c))s.stock[k]-=n;return true};
test('traer pescado: se pide, se cuenta, se entrega y descansa',()=>{const s=fresh();assert.equal(asks.status(s,'campamento'),'offer');assert.equal(asks.next(s,'campamento').kind,'fish');const j=asks.accept(s,'campamento');assert.equal(j.n,3);assert.equal(asks.status(s,'campamento'),'active');assert.equal(asks.finish(s,'campamento',spend(s)),null);
 let g=asks.points(s,{x:0,z:0},{rods:[{x:5,z:5},{x:90,z:0}]})[0];assert.deepEqual([g.x,g.z],[5,5]);assert.match(g.label,/0 de 3/);s.larder.raw.mojarra=2;s.larder.raw.dorado=2;assert.equal(asks.status(s,'campamento'),'ready');g=asks.points(s,{x:0,z:0},{rods:[{x:5,z:5}]})[0];assert.notEqual(g.x,5);
 const m=s.stock.metal,got=asks.finish(s,'campamento',spend(s));assert.ok(got.xp>0&&s.stock.metal>m);assert.deepEqual([s.larder.raw.mojarra,s.larder.raw.dorado],[0,1],'usa primero el más humilde');assert.equal(asks.status(s,'campamento'),'rest');s.world.clock+=asks.REST;assert.equal(asks.status(s,'campamento'),'offer')});
test('todos los pedidos se pueden cumplir en todos los lugares, y al tercero el lugar se defiende mejor',()=>{const s=fresh();for(const p of places)s.world.places[p.id].free=true;const seen=new Set();for(const k of Object.keys(s.larder.raw)){s.larder.raw[k]=99;s.larder.cooked[k]=99}s.stock.metal=999;
 for(let round=0;round<7;round++)for(const id of asks.all){s.world.clock+=asks.REST;const j=asks.accept(s,id);assert.ok(j,id);seen.add(j.kind);assert.ok(!asks.words(s,id,j).includes('%s'));assert.ok(asks.askerOf(id).name);if(j.to){assert.notEqual(j.to,id);assert.ok(asks.incoming(s,j.to).includes(id))}assert.ok(asks.points(s,{x:0,z:0},{rods:[{x:1,z:1}],fauna:[{x:2,z:2,health:9}],afford:afford(s)})[0].label);assert.ok(asks.finish(s,id,spend(s)),j.kind)}
 assert.equal(seen.size,6);assert.ok(places.some(p=>s.world.places[p.id].guard>0))});
test('hay un tope de pedidos juntos, y si cae el pueblo se cae el pedido',()=>{const s=fresh();for(const p of places)s.world.places[p.id].free=true;let n=0;for(const id of asks.all)if(asks.accept(s,id))n++;assert.equal(n,asks.MOST);const t=asks.active(s).find(id=>id!==asks.CAMPO);s.world.places[t].free=false;assert.ok(asks.drop(s).includes(t));assert.equal(s.asks[t].job,null)});
