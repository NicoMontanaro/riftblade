import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor,blocked} from '../dist/extraction/world.js?v=157';
import {route,configureEnemy,updateEnemy} from '../dist/extraction/enemies.js?v=157';
import {makeCaptive,tickCaptive,free,delivered} from '../dist/extraction/captive.js?v=157';
import {crown,chiefs,LUNGE} from '../dist/extraction/chiefs.js?v=157';
import {updateStride,bodyOf,playerBody,leg} from '../dist/extraction/stride.js?v=157';
import * as quest from '../dist/extraction/missions.js?v=157';
import {district} from '../dist/extraction/district.js?v=157';
const {solids}=mapData();
test('el vecino espera sentado, sigue al operador por el mapa real y llega a la extracción',()=>{
 const pads=district.exits;for(const id of ['plaza','corral','playa-puerto']){
  const at=quest.places.find(p=>p.id===id),[spot]=quest.freeSpots(solids,at.x,at.z,1),c=makeCaptive(createActor(...spot)),p=createActor(spot[0]+1,spot[1]);
  tickCaptive(c,p,solids,1/60);assert.equal(c.rest,'sit');assert.ok(!delivered(c,pads));assert.ok(free(c)&&!free(c));
  const pad=pads.map(q=>[Math.hypot(q[0]-c.x,q[1]-c.z),q]).sort((a,b)=>a[0]-b[0])[0][1],path=route(solids,c.x,c.z,...pad);assert.ok(path.length,id);
  let i=0,t=0,worst=0;for(;t<120&&!delivered(c,pads);t+=1/60){const g=path[Math.min(i,path.length-1)],d=Math.hypot(g[0]-p.x,g[1]-p.z);if(d<.3&&i<path.length-1)i++;else if(d>.05){p.x+=(g[0]-p.x)/d*Math.min(d,4.6/60);p.z+=(g[1]-p.z)/d*Math.min(d,4.6/60)}
   tickCaptive(c,p,solids,1/60);worst=Math.max(worst,Math.hypot(c.x-p.x,c.z-p.z));assert.ok(!blocked(solids,c.x,c.z,c.y+.31,.30),id)}
  assert.ok(delivered(c,pads),id+' no llegó');assert.ok(worst<12,id+' quedó a '+worst.toFixed(1))}
});
test('la misión de rescate aparece, cambia a escolta y se cumple al entregarlo',()=>{
 const p=createActor(0,-120),m=quest.freshMissions();m.offset=0;m.turn=4;m.wait=0;let c,guards=0;const pads=district.exits;
 const world={captive:([x,z])=>c=makeCaptive(createActor(x,z)),pads:()=>pads,squad:s=>(guards+=s.length,s.map(()=>({health:1}))),crate:()=>({}),holds:()=>false};
 let ev=null;for(let i=0;i<400&&!ev;i++)ev=quest.tickMissions(m,p,solids,[],world,1/60,()=>.4);
 assert.equal(ev,'new');assert.equal(m.active.kind,'rescue');assert.equal(guards,3);assert.match(quest.missionLabel(m,p),/RESCATE/);
 free(c);assert.equal(quest.tickMissions(m,p,solids,[],world,1/60),'freed');assert.match(quest.missionLabel(m,p),/ESCOLTA/);assert.ok(pads.some(q=>q[0]===m.active.x&&q[1]===m.active.z));
 [c.x,c.z]=[m.active.x+1,m.active.z];assert.equal(quest.tickMissions(m,p,solids,[],world,1/60),'done');
});
test('El Capataz avisa antes de embestir, corre en línea recta y se esquiva de costado',()=>{
 const run=side=>{const e=createActor(0,0,true),p=createActor(0,-7);configureEnemy(e,0,()=>.5);crown(e,chiefs.find(c=>c.weapon==='katana'));e.yaw=0;let warn=0,cuts=0,near=99,fast=0;
  for(let i=0;i<60*3&&!cuts;i++){if(e.lunge?.warn>0)warn+=1/60;if(e.lunge?.time>0){fast=Math.max(fast,e.speed);if(side)p.x+=6/60}updateEnemy(e,p,[],[e],1/60,{slash:()=>cuts++},()=>.5);if(e.lunge?.time>0)near=Math.min(near,Math.hypot(e.x-p.x,e.z-p.z))}return {warn,cuts,near,fast}};
 const still=run(false);assert.ok(still.warn>=LUNGE.warn-.05);assert.ok(still.cuts&&still.fast>8,JSON.stringify(still));
 const dodge=run(true);assert.ok(dodge.near>1.5,JSON.stringify(dodge));
});
const joint=(...v)=>({position:{x:v[0],y:v[1],z:v[2],length:()=>Math.hypot(...v)}}),shortBody=bodyOf({shinL:joint(-.019,-.44,0),footL:joint(-.005,-.39,0),thighL:joint(-.126,0,0)},.96);
test('la zancada respeta las piernas de cada cuerpo',()=>{
 for(const B of [shortBody,playerBody])for(const v of [1.2,2.6,3.5]){const p=createActor(0,0),s={};p.vz=-v;p.speed=v;let far=0,sink=1;
  for(let i=0;i<600;i++){p.z-=v/120;const f=updateStride(p,s,1/120,()=>0,false,B);if(i<120)continue;for(const q of f.points){const side=q===f.points[0]?1:-1;far=Math.max(far,Math.hypot(q.x-p.x-side*B.aside,q.y-(B.hip+f.pelvis),q.z-p.z));sink=Math.min(sink,q.y)}}
  assert.ok(far<B.thigh+B.shin+.06,'alcance '+far);assert.ok(sink>.05,'tobillo '+sink+' a '+v)}
});
// The deployed enemy mesh, not a stand-in: stops, turns and reversals.
const {readFileSync}=await import('node:fs'),{registerHooks}=await import('node:module'),T=await import('../dist/vendor/three.module.js');
registerHooks({resolve(n,c,next){return n==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(n,c)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js'),{buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js?v=157'),{animateOperator}=await import('../dist/extraction/operator-motion.js?v=157'),{tickActor}=await import('../dist/extraction/world.js?v=157');
const load=async f=>{const b=readFileSync(new URL('../dist/extraction/'+f+'.glb',import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene};
const base=await load('operative'),field=await load('field-operator'),gun=await load('field-carbine');
function walk(input,seconds,setup){
 const p=createActor(0,0,true),o=buildOperator(base,skinPartsFrom(field),p,m=>m,[],gun),out=[];p.ai={seen:false};setup?.(p);
 const at=(s,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(o.joints['foot'+s].matrixWorld);
 for(let i=0;i<120*seconds;i++){const q=input(i/120);if(Math.hypot(p.vx,p.vz)>.2)p.yaw+=Math.max(-.03,Math.min(.03,Math.atan2(Math.sin(Math.atan2(p.vx,-p.vz)-p.yaw),Math.cos(Math.atan2(p.vx,-p.vz)-p.yaw))));tickActor(p,1/120,[],q);animateOperator(o,p,i/120,[],1/120);o.root.position.set(p.x,p.y,p.z);o.root.updateMatrixWorld(true);if(i<90)continue;
  const row={};for(const [j,s] of ['L','R'].entries()){const f=o.motion.feet?.feet[j],k=o.joints['shin'+s].quaternion,local=o.root.worldToLocal(at(s,0,0,0));row[s]={planted:f?.planted,pitch:f?.display.pitch,ball:at(s,0,-.096,.128),heel:at(s,0,-.12,-.05),knee:2*Math.acos(Math.min(1,Math.abs(k.w))),side:local.x*(j?1:-1),z:local.z}}out.push(row)}
 return out;
}
const slips=R=>{const s=[];for(let i=1;i<R.length;i++)for(const k of ['L','R'])if(R[i][k].planted&&R[i-1][k].planted)s.push(120*Math.min(Math.hypot(R[i][k].ball.x-R[i-1][k].ball.x,R[i][k].ball.z-R[i-1][k].ball.z),Math.hypot(R[i][k].heel.x-R[i-1][k].heel.x,R[i][k].heel.z-R[i-1][k].heel.z)));return s.sort((a,b)=>a-b)};
for(const [n,v] of [['patrulla',1.2],['trote',2.6],['carrera',3.5]])test('el enemigo no patina ni hunde el pie: '+n,()=>{
 const R=walk(()=>({x:0,z:-v/3.5}),5),s=slips(R),q=f=>s[Math.floor(s.length*f)],low=Math.min(...R.flatMap(r=>[r.L.ball.y,r.R.ball.y,r.L.heel.y,r.R.heel.y])),knee=Math.max(...R.map(r=>r.L.knee))*180/Math.PI;
 console.log('ENEMIGO',n,'patinaje p50',q(.5).toFixed(3),'p95',q(.95).toFixed(3),'suela',low.toFixed(3),'rodilla máx',knee.toFixed(0));
 assert.ok(q(.5)<.06&&q(.95)<.45,'patina');assert.ok(low>-.03);assert.ok(knee>50);
});
test('al arrancar, girar e invertir la marcha las piernas del enemigo no saltan ni se cruzan',()=>{
 let seed=9,next=0,q={x:0,z:0};const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const R=walk(t=>{if(t>=next){next=t+.5+r();const a=r()*6.283,m=[0,.35,.75,1][Math.floor(r()*4)];q={x:Math.cos(a)*m,z:Math.sin(a)*m}}return q},30);
 let jump=0,cross=0,big=0,n=0;for(let i=1;i<R.length;i++)for(const k of ['L','R']){const d=Math.abs(R[i][k].knee-R[i-1][k].knee);jump=Math.max(jump,d);if(d>.22)big++;n++;if(R[i][k].side<-.13)cross++}
 const s=slips(R);console.log('ENEMIGO giros: salto máx',(jump*57.3).toFixed(1),'grandes',big,'de',n,'cruces',cross,'patinaje p50',s[s.length>>1].toFixed(3),'p95',s[Math.floor(s.length*.95)].toFixed(3));
 assert.ok(big/n<.004);assert.equal(cross,0,'ningún pie rodea al otro');assert.ok(s[s.length>>1]<.08);
});
