import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor,tickActor,floorAt,blocked,canAct} from '../dist/extraction/world.js?v=151';
import {ladders,hold,RUNG} from '../dist/extraction/ladders.js?v=151';
import {climb} from '../dist/extraction/squad.js?v=151';
import {crafts} from '../dist/extraction/specialists.js?v=151';
const {solids,items}=mapData({}),run=(p,n,input)=>{for(let i=0;i<n;i++)tickActor(p,1/60,solids,input)};
test('cada atalaya tiene una escalera fina y vertical, no una escalinata',()=>{
 assert.equal(ladders.size,9);for(const l of ladders.values()){const near=items.filter(b=>Math.abs(b.x-l.x)<.6&&Math.abs(b.z-l.z)<.1&&b.y<l.y1+1.2);assert.ok(near.filter(b=>b.w>.4&&b.w<.55&&b.h<.06).length>=13,'peldaños');
  assert.ok(!solids.some(b=>Math.abs(b.x-l.x)<.8&&(b.z-l.z)*l.dir>.2&&(b.z-l.z)*l.dir<5&&b.h>.28&&b.w<1.2&&b.d<.6&&b.m==='wood'),'quedan escalones en '+[l.x,l.z])}
});
test('en todas se sube, se baja, se desliza y se puede soltar',()=>{
 for(const l of ladders.values()){const at=[l.x,l.z].join(),p=createActor(l.x+.2,l.z+l.dir*1.6);assert.ok(!blocked(solids,p.x,p.z,.05,.34),at+' tapada');
  for(let i=0;i<500&&!(p.y>l.y1-.05&&!p.ladder);i++){tickActor(p,1/60,solids,{x:0,z:-l.dir});if(p.ladder)assert.ok(!canAct(p,'shot'))}assert.ok(Math.abs(p.y-l.y1)<.05,at+' no llega');assert.ok(Math.abs(floorAt(solids,p.x,p.z,p.y)-l.y1)<.05);
  run(p,30,{x:0,z:0});let slid=false;for(let i=0;i<500&&!(p.y<.1&&!p.ladder);i++){tickActor(p,1/60,solids,{x:0,z:l.dir,slide:i>90});slid||=p.ladder?.v<-3}assert.ok(p.y<.1&&slid,at+' no baja');
  run(p,40,{x:0,z:0});p.x=l.x;p.z=l.z+l.dir*.6;run(p,110,{x:0,z:-l.dir});assert.ok(p.ladder&&p.y>1);const y=p.y;run(p,1,{jump:true,x:0,z:0});assert.ok(!p.ladder&&!p.grounded);run(p,90,{x:0,z:0});assert.ok(p.y<y&&p.grounded)}
});
test('pasar de largo no agarra la escalera',()=>{const l=[...ladders.values()][0],p=createActor(l.x-1.5,l.z+l.dir*.6);for(let i=0;i<60;i++){tickActor(p,1/60,solids,{x:1,z:0});assert.ok(!p.ladder)}});
test('los enemigos a pie suben a buscarlo; perros y escuderos no',()=>{
 const l=[...ladders.values()].find(v=>v.dir===1),e=createActor(l.x,l.z+5.4,true);e.ai={};for(let i=0;i<900&&!(e.y>4&&!e.ladder);i++){if(e.ladder){tickActor(e,1/60,solids,{x:0,z:-1});continue}const c=climb(e,l.x,l.y1,l.z-2);assert.ok(c);const dx=c.to[0]-e.x,dz=c.to[1]-e.z,n=Math.hypot(dx,dz)||1;tickActor(e,1/60,solids,{x:dx/n,z:dz/n})}assert.ok(e.y>4);
 const d=createActor(l.x,l.z+3,true);d.ai={};d.craft='dog';assert.equal(climb(d,l.x,l.y1,l.z-2),null);
});
test('cada mano y cada pie apoya en un peldaño y nunca lejos del cuerpo',()=>{for(let y=0;y<4.2;y+=.03)for(const [off,base] of [[0,1.8],[.5,1.8],[0,.3],[.5,.3]]){const h=hold(y,off,base),r=h.h-y;assert.ok(r>base-.62&&r<base+.02,[y,off,r].join());if(!h.lift)assert.ok(Math.abs(h.h/RUNG-Math.round(h.h/RUNG))<1e-6)}});
test('una especialidad sin presentación no corta el juego',()=>{assert.ok(!crafts.mortar)});
