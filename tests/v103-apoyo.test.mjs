import test from 'node:test';import assert from 'node:assert/strict';
import {createActor,tickActor,blocked} from '../dist/extraction/world.js?v=161';
import * as L from '../dist/extraction/lean.js?v=161';
const box=(h=3)=>[{x:0,y:h/2,z:-2,w:4,h,d:.4,solid:true}];
const play=(p,s,n,wish,want=false)=>{for(let i=0;i<n;i++)tickActor(p,1/60,s,{...L.lean(p,wish,want,s,1/60)})};
const me=(x=1.4)=>Object.assign(createActor(x,-1.1),{yaw:0,grounded:true});
test('empujar de frente apoya; de costado o alejándose, no',()=>{
 const s=box(),p=me();play(p,s,60,{x:0,z:-1});assert.ok(p.cover&&!p.cover.low);const q=me();play(q,s,30,{x:-1,z:-.3});assert.ok(!q.cover);
 play(p,s,20,{x:0,z:0});assert.ok(p.cover);play(p,s,4,{x:0,z:1});assert.ok(!p.cover);
});
test('apuntar asoma por la esquina más cercana y soltar vuelve a cubrir',()=>{
 for(const side of [1,-1]){const s=box(),p=me(1.4*side);play(p,s,60,{x:0,z:-1});const x=p.x;play(p,s,60,{x:0,z:0},true);assert.equal(p.cover.out,side);assert.equal(p.side,side);assert.ok(p.x*side>2&&p.x*side<2.75,'x '+p.x);assert.equal(L.hidden(p),false);assert.ok(!blocked(s,p.x,p.z,.3,.1));
  play(p,s,80,{x:0,z:0});assert.equal(p.cover.out,0);assert.ok(Math.abs(p.x-x)<.15);assert.equal(L.hidden(p),true)}
});
test('sin esquina a mano se apunta normal; muro bajo: agacha y levanta',()=>{
 const s=box(),p=me(0);play(p,s,60,{x:0,z:-1});play(p,s,30,{x:0,z:0},true);assert.equal(p.cover.out,0);assert.equal(L.hidden(p),false);
 const w=box(1.1),q=me(0);play(q,w,70,{x:0,z:-1});assert.ok(q.cover.low&&q.duck>.9);assert.ok(L.hidden(q));play(q,w,50,{x:0,z:0},true);assert.ok(q.duck<.1&&!L.hidden(q));play(q,w,80,{x:0,z:0});assert.ok(q.duck>.9);play(q,w,60,{x:0,z:1});assert.ok(!q.cover&&q.duck<.1);
});
test('seguir caminando a lo largo de la pared no deja pegado',()=>{const s=box(),p=me(-1.6);play(p,s,40,{x:0,z:-1});assert.ok(p.cover);play(p,s,40,{x:1,z:0});assert.ok(!p.cover);play(p,s,30,{x:1,z:0});assert.ok(p.speed>3)});
