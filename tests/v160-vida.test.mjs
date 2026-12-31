import test from 'node:test';import assert from 'node:assert/strict';
import {mapData,blocked,floorAt,createActor,tickActor,lineClear} from '../dist/extraction/world.js?v=165';
import {built,runs,rails,STEP,TREAD} from '../dist/extraction/buildings.js?v=165';
import * as C from '../dist/extraction/chores.js?v=165';import * as R from '../dist/extraction/rooms.js?v=165';
import {configureEnemy,updateEnemy} from '../dist/extraction/enemies.js?v=165';
import {district} from '../dist/extraction/district.js?v=165';
const d=mapData({}),S=d.solids,list=built.map(b=>({...b})),flights=runs.map(r=>({...r})),fences=rails.length;
test('cada escalera se sube caminando y termina en un piso firme',()=>{
 assert.ok(flights.length>=36);for(const r of flights){const hor=r.axis==='x',dx=hor?r.dir:0,dz=hor?0:r.dir,n=r.count-1,p=createActor(r.x-dx*1.1,r.z-dz*1.1);p.y=r.y;p.grounded=true;
  for(let i=0;i<480&&(p.x-r.x)*dx+(p.z-r.z)*dz<n*TREAD+.45;i++)tickActor(p,1/60,S,{x:dx,z:dz});const top=r.y+r.count*STEP;assert.ok(p.y>top-.35,[r.x,r.z,r.y]+' queda en '+p.y);
  const X=r.x+dx*(n*TREAD+.7),Z=r.z+dz*(n*TREAD+.7);assert.ok(Math.abs(floorAt(S,X,Z,top+.1)-top)<.33,'llegada '+[X,Z]);assert.ok(!blocked(S,X,Z,top+.32,.3))}
});
test('toda escalera tiene su modelo, con pasamanos del lado abierto, y las barandas también',()=>{
 const t=d.fittings.filter(o=>o.kind==='tramo');assert.equal(t.length,flights.length);assert.ok(t.every(o=>o.form[3]||o.form[4]),'sin pasamanos');assert.equal(d.fittings.filter(o=>o.kind==='baranda').length,fences);
});
test('los galpones tienen su trabajo en el medio y dejan libre el paso de portón a portón',()=>{
 for(const b of list.filter(b=>b.hall)){const big=d.fittings.filter(o=>o.inside&&R.sizes[o.kind]&&Math.abs(o.x-b.x)<b.w/2-1.6&&Math.abs(o.z-b.z)<b.d/2-1.4&&o.y<1&&!o.under);assert.ok(big.length>=2,[b.x,b.z]+' '+big.length);
  for(const o of big){const s=Math.abs(Math.sin(o.yaw))>.5,w=(s?R.sizes[o.kind][1]:R.sizes[o.kind][0])/2;assert.ok(Math.abs(o.x-b.x)>w+1.7,o.kind+' en el paso '+[b.x,b.z])}assert.equal(d.fittings.filter(o=>o.kind==='lampara'&&Math.abs(o.x-b.x)<b.w/2&&Math.abs(o.z-b.z)<b.d/2).length,2)}
});
test('afuera cada casa muestra lo suyo sin tapar puertas',()=>{
 const l=d.fittings.filter(o=>o.wall);assert.ok(l.length>140);const near=(x,z,k)=>l.some(o=>o.kind===k&&Math.hypot(o.x-x,o.z-z)<14);assert.ok(near(125,-66,'gomas')||near(118,-130,'gomas'));assert.ok(d.smoke.length>15&&d.panes.length>150);
 for(const o of l)if(!/bando|enredadera/.test(o.kind))for(const b of list){const c=b.x+(b.doorAt||0);assert.ok(!(Math.abs(o.x-c)<1.1&&Math.abs(Math.abs(o.z-b.z)-b.d/2)<1.2),o.kind+' en la puerta de '+[b.x,b.z])}
});
test('ninguna planta crece adentro de un edificio',()=>{for(const [k,x,y,z] of d.decor)if(/Tree|Arbol|Palma|Lapacho|Shrub|Pajonal/.test(k)&&Math.abs(y)<1)assert.ok(!list.some(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2),k+' '+[x,z])});
const crew=()=>district.foes.map(([x,z],i)=>Object.assign(configureEnemy(createActor(x,z,true),i,()=>.5),{spawnKey:'f'+i}));
test('la guarnición se reparte las tareas y nadie comparte puesto',()=>{
 const all=C.spots(d);assert.ok(all.length>250);for(const o of all)assert.ok(!blocked(S,o.x,o.z,.14,.28),o.kind);const foes=crew();while(C.employ(foes,d,{x:0,z:80},8));const busy=foes.filter(e=>e.ai.chores);
 assert.ok(busy.length>=40&&busy.length<foes.length*.7,String(busy.length));assert.equal(new Set(busy.map(e=>e.ai.post.i)).size,busy.length);assert.ok(busy.some(e=>e.ai.post.act==='guard')&&busy.some(e=>e.ai.post.act==='sit')&&busy.some(e=>e.ai.post.act==='work'));
});
test('trabaja con las manos ocupadas, cambia de tarea y suelta todo si lo atacan',()=>{
 const foes=crew();while(C.employ(foes,d,{x:0,z:80},8));const e=foes.find(e=>e.ai.chores?.length>1&&e.ai.post.act==='work'),p=createActor(0,290);p.health=100;Object.assign(e,{grounded:true});const one=e.ai.post.i;let hands=0,moved=false;
 for(let i=0;i<60*110&&!moved;i++){C.tickChores([e],1/60);updateEnemy(e,p,S,[e],1/60,{},()=>.5);if(e.busyHands){hands++;assert.ok(e.unarmed&&e.tend)}moved=e.ai.post.i!==one}
 assert.ok(hands>300);assert.ok(moved,'no cambió');for(let i=0;i<60*60&&!e.busyHands&&e.ai.post.act==='work';i++){C.tickChores([e],1/60);updateEnemy(e,p,S,[e],1/60,{},()=>.5)}
 e.ai.memory=5;C.tickChores([e],1/60);assert.ok(!e.busyHands&&!e.tend&&!e.unarmed);
});
test('cada campamento del monte tiene lo de su oficio y sus guardias siguen viendo',async()=>{
 const {campSites}=await import('../dist/extraction/camps.js?v=165');for(const c of campSites){const l=d.fittings.filter(f=>f.camp===c.id);assert.ok(l.length>=1,c.id+' pelado');for(const f of l)assert.ok(Math.hypot(f.x-c.x,f.z-c.z)<c.r+1.6,c.id);
  for(const [dx,dz,[lx,lz],act] of c.posts){const x=c.x+dx,z=c.z+dz,L=Math.hypot(lx-dx,lz-dz);assert.ok(!blocked(S,x,z,.12,.28)||act!=='guard',c.id+' puesto tapado');if(act==='guard')for(const f of l){const k=((f.x-x)*(lx-dx)+(f.z-z)*(lz-dz))/L;assert.ok(!(k>0&&k<8&&Math.abs((f.x-x)*(lz-dz)-(f.z-z)*(lx-dx))/L<.4),c.id+' guardia tapado')}}}
 assert.equal(d.fittings.filter(f=>f.camp==='carboneros'&&f.kind==='horno').length,2);
});
