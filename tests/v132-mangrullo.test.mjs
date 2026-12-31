import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor,tickActor,floorAt,blocked} from '../dist/extraction/world.js?v=165';
import {ladders} from '../dist/extraction/ladders.js?v=165';
import {CAMP,LOOK,insideRefuge} from '../dist/extraction/safehouse.js?v=165';
const ours=()=>[...ladders.values()].filter(l=>l.camp);
test('sin mangrullo construido no hay escalera',()=>{mapData({mangrullo:2});assert.equal(ours().length,1);mapData({});assert.equal(ours().length,0);assert.equal(ladders.size,9)});
test('se llega caminando desde el campamento, se sube, se anda arriba y se baja, en cada nivel',()=>{
 for(let n=1;n<=3;n++){const {solids}=mapData({mangrullo:n,parapetos:3,generator:3,clinic:3,bunker:3}),l=ours()[0];assert.ok(insideRefuge(l.x,l.z-1,1.2),'da al alambre');
  for(let d=.5;d<4;d+=.25)assert.ok(!blocked(solids,l.x,l.z-d,.05,.34),'tapada a '+d);
  const p=createActor(l.x+.15,CAMP.z+7.2);for(let i=0;i<900&&!(p.y>l.y1-.05&&!p.ladder);i++)tickActor(p,1/60,solids,{x:0,z:1});
  assert.ok(Math.abs(p.y-l.y1)<.05,'no llega: '+p.y);assert.ok(Math.abs(floorAt(solids,p.x,p.z,p.y)-l.y1)<.05);
  for(const [x,z] of [[1,0],[-1,0],[0,1],[1,1]])for(let i=0;i<60;i++)tickActor(p,1/60,solids,{x,z});assert.ok(Math.abs(p.y-l.y1)<.05,'se cae por la baranda');
  for(let i=0;i<60&&Math.abs(p.x-l.x)>.15;i++)tickActor(p,1/60,solids,{x:Math.sign(l.x-p.x)*.5,z:0});
  for(let i=0;i<900&&!(p.y<.1&&!p.ladder);i++)tickActor(p,1/60,solids,{x:0,z:-1});assert.ok(p.y<.1,'no baja');assert.ok(insideRefuge(p.x,p.z))}
});
import {tickWatch,reach,WATCH} from '../dist/extraction/watch.js?v=165';
const up=n=>{const {solids}=mapData({mangrullo:n}),l=ours()[0],p=createActor(l.x,l.z+.75);p.y=l.y1;return {solids,l,p}},foe=(x,z)=>{const e=createActor(x,z,true);e.ai={};e.siege='campamento';return e};
test('en un ataque marca solo, aun apuntando, y no a quien no se ve',()=>{const {solids,l,p}=up(1),near=foe(l.x,l.z-8),far=foe(l.x,l.z-reach(1)-3),dead=foe(l.x,l.z-7);dead.health=0;p.aiming=true;p.speed=2;
 const wall=[...solids,{x:l.x-6,y:3,z:l.z-3.5,w:3,h:8,d:.3,solid:true}],hid=foe(l.x-12,l.z-8),other=foe(l.x+1,l.z-9),s={at:'',t:0},out=[];other.siege='';for(let i=0;i<90;i++)out.push(...tickWatch(s,[near,far,dead,hid,other],p,1/60,i/60,wall,1));
 assert.deepEqual(out.map(o=>[o[0],o[2]]),[['spots',1]]);assert.ok(near.tagged>WATCH.held-1);for(const e of [far,dead,hid,other])assert.ok(!(e.tagged>0));assert.ok(reach(3)>reach(2)&&reach(2)>reach(1))});
test('la marca sigue un rato al bajar; desde el suelo no se marca',()=>{const {solids,l,p}=up(1),e=foe(l.x,l.z-8),s={at:'',t:0};tickWatch(s,[e],p,1/60,0,solids,1);assert.ok(e.tagged>0);p.y=0;p.z=l.z-2;for(let i=0;i<600;i++)tickWatch(s,[e],p,1/60,i/60,solids,1);assert.ok(e.tagged>25&&e.tagged<WATCH.held-9);const b=foe(l.x,l.z-9);tickWatch(s,[b],p,1,20,solids,1);assert.ok(!(b.tagged>0))});
