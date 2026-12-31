import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor,tickActor,floorAt,blocked,freshSave} from '../dist/extraction/world.js?v=165';
import {zones,outerExits} from '../dist/extraction/expanse.js?v=165';
import {campSites,openCamps} from '../dist/extraction/camps.js?v=165';
import {spot} from '../dist/extraction/layout.js?v=165';
import {folk,normalizeFolk,accept} from '../dist/extraction/folk.js?v=165';
import {normalizeWorld,places} from '../dist/extraction/territory.js?v=165';
import {assignments,arrow} from '../dist/extraction/objectives.js?v=165';
import * as inv from '../dist/extraction/inventory.js?v=165';
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){return s==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:n(s,c)}});
const {lootKind,lootWords}=await import('../dist/extraction/loot-props.js?v=165'),{gunLooks,gunKey}=await import('../dist/extraction/field-design.js?v=165');
const {solids:S,items,decor}=mapData(),top=b=>b.y+b.h/2;
// Every run of steps in the world, found by its shape rather than by who built it.
const steps=S.filter(b=>Math.min(b.w,b.d)<=.62&&Math.max(b.w,b.d)<=6&&Math.max(b.w,b.d)>=.8&&top(b)>.1);
const next=b=>steps.find(c=>{const u=top(c)-top(b),dx=c.x-b.x,dz=c.z-b.z,d=Math.hypot(dx,dz);return u>.12&&u<.36&&d>.15&&d<.75&&(Math.abs(dx)<.05||Math.abs(dz)<.05)&&Math.abs(c.w-b.w)<.1});
const flights=(()=>{const has=new Set(steps.map(next).filter(Boolean)),out=[];for(const b of steps){if(has.has(b))continue;const run=[b];for(let c;(c=next(run.at(-1)))&&run.length<60;)run.push(c);if(run.length>=5)out.push(run)}return out})();
test('todas las escaleras se suben a pie y arriba hay piso, no vacío',()=>{
 assert.ok(flights.length>=30,'tramos '+flights.length);
 const bad=[];for(const run of flights){
  const a=run[0],b=run.at(-1),dx=Math.sign(+(b.x-a.x).toFixed(2)),dz=Math.sign(+(b.z-a.z).toFixed(2)),name=[a.x,a.z].map(v=>v.toFixed(1)).join(),p=createActor(a.x-dx*.5,a.z-dz*.5);p.y=floorAt(S,p.x,p.z,top(a)+.05);
  for(let i=0;i<900&&(b.x-p.x)*dx+(b.z-p.z)*dz>-.55;i++)tickActor(p,1/60,S,{x:dx*.7,z:dz*.7});
  if(Math.abs(p.y-top(b))>=.35){bad.push(`${name}: queda a ${p.y.toFixed(2)} de ${top(b).toFixed(2)}`);continue}
  // Going on without looking must not drop anybody.
  for(let i=0;i<60;i++)tickActor(p,1/60,S,{x:dx,z:dz});if(p.y<=top(b)-.4)bad.push(`${name}: cae al vacío`);
 }
 assert.deepEqual(bad,[]);
});
test('ninguna carpa ni red queda dentro de un edificio',()=>{
 const size={Camp_Tent:1.3,Camp_Tarp:1.4,Camp_Command:2.4,War_Red:2.2,Camp_Bedroll:.6},roofs=items.filter(b=>(b.roof||b.shape)&&b.y>2&&Math.max(b.w,b.d)>2.5);
 for(const [k,x,y,z] of decor){const r=size[k];if(!r||y<-1)continue;const over=roofs.find(b=>Math.abs(b.x-x)<b.w/2+r&&Math.abs(b.z-z)<b.d/2+r);assert.ok(!over,k+' en '+x.toFixed(1)+','+z.toFixed(1))}
});
const reach=(a,b)=>Math.hypot(Math.max(0,a.minX-b.maxX,b.minX-a.maxX),Math.max(0,a.minZ-b.maxZ,b.minZ-a.maxZ));
test('las bases y los campamentos están lejos unos de otros',()=>{
 for(const a of zones)for(const b of zones)if(a!==b)assert.ok(reach(a,b)>=40,a.id+' '+b.id+' '+reach(a,b).toFixed(0));
 for(const c of campSites){const box={minX:c.x,maxX:c.x,minZ:c.z,maxZ:c.z};for(const z of zones)assert.ok(reach(box,z)>=24,c.id+' '+z.id+' '+reach(box,z).toFixed(0));for(const d of campSites)if(c!==d)assert.ok(Math.hypot(c.x-d.x,c.z-d.z)>=45,c.id+' '+d.id)}
 for(const [x,z] of outerExits)assert.ok(!blocked(S,x,z,.1,.36));
});
const fresh=()=>{const s=freshSave();inv.upgradeSave(s);normalizeWorld(s);return normalizeFolk(s)};
test('cada pedido con lugar se marca en el mapa y se sigue el último aceptado',()=>{
 for(const f of folk)f.quests.forEach((q,i)=>{const s=fresh();s.folk[f.id].done=i;assert.ok(accept(s,f.id));s.follow=f.id;const state={camps:openCamps(1),foes:[{chief:'x',health:9,x:5,z:5,title:'Jefe'}],opGoals:[]},t=assignments(s,state,{x:3,z:60,yaw:0},()=>[3,91])[0];
  if(q.kind==='give'||q.kind==='mission')return;assert.equal(t?.id,f.id,q.title);assert.ok(Number.isFinite(t.x)&&Number.isFinite(t.z)&&!/undefined/.test(t.label),q.title+' '+t.label)});
 const s=fresh();accept(s,'silvio');const radio=assignments(s,{camps:openCamps(1),foes:[],missions:{active:{title:'CAZA',x:9,z:9}}},{x:0,z:0,yaw:0},()=>null);assert.equal(radio[0].id,'radio');assert.equal(radio[1].id,'silvio');
 assert.equal(arrow({x:0,z:-9},{x:0,z:0,yaw:0}),'↑');assert.equal(arrow({x:9,z:0},{x:0,z:0,yaw:0}),'→');assert.equal(arrow({x:9,z:0},{x:0,z:0,yaw:Math.PI/2}),'↑');
});
test('una partida guardada antes del mapa nuevo conserva su lugar relativo una sola vez',()=>{
 const s=fresh();s.world.map=undefined;s.world.pack={x:-99,y:0,z:-148,items:[{id:'a'}]};normalizeWorld(s);const [x,z]=spot(-99,-148);assert.deepEqual([s.world.pack.x,s.world.pack.z],[x,z]);normalizeWorld(s);assert.equal(s.world.pack.x,x);assert.equal(places.length,12);
});
test('cada hallazgo dice qué es y cada arma se distingue',()=>{
 const l=(metal=0,circuits=0,supplies=0)=>({metal,circuits,supplies});
 assert.equal(new Set([{gear:'sentinel'},{gear:'ashblade'},{gear:'fieldvest'},{gear:'ranger'},{mod:'scope'},{loot:l()},{loot:l(3)},{loot:l(0,3)},{loot:l(0,0,3)}].map(lootKind)).size,9);
 assert.deepEqual(lootWords({name:'x',loot:l(2,1),ammo:8}),['CHATARRA','2 metal · 1 circuitos · 8 balas']);assert.equal(lootWords({name:'Centinela S-12',gear:'sentinel'})[1],'Centinela S-12');
 const guns=Object.entries(inv.gear).filter(([,g])=>g.slot==='rifle');assert.equal(new Set(guns.map(([id,g])=>gunKey({gun:g.gun||'carbine',rifleId:id}))).size,guns.length);
 const looks=guns.map(([id,g])=>JSON.stringify([g.gun||'carbine',gunLooks[id]||0]));assert.equal(new Set(looks).size,guns.length);
});
