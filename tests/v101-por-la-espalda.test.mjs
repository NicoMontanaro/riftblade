import test from 'node:test';import assert from 'node:assert/strict';
import {createActor} from '../dist/extraction/world.js?v=165';
import {configureEnemy} from '../dist/extraction/enemies.js?v=165';
import {swordPose} from '../dist/extraction/sword-motion.js?v=165';
import {beginFall} from '../dist/extraction/balance.js?v=165';
import * as F from '../dist/extraction/deeds.js?v=165';
const foe=yaw=>{const e=configureEnemy(createActor(0,-1.2,true),0,()=>.5);return Object.assign(e,{x:0,z:-1.2,y:0,yaw,armor:0})},me=()=>Object.assign(createActor(0,0),{yaw:0,grounded:true});
const start=(p,e)=>F.begin(p,'finish',{foe:e,throat:true,yaw:0,spot:F.behindOf(p,e)});
test('sólo de espaldas; de frente, caído o jefe va el remate común',()=>{const p=me();assert.ok(F.turned(p,foe(0)));assert.ok(!F.turned(p,foe(Math.PI)));const e=foe(0);e.down={age:.5};assert.ok(!F.turned(p,e));const c=foe(0);c.chief='x';assert.ok(!F.turned(p,c))});
test('lo sujeta, mata una vez, cae de rodillas mirando adelante y suelta todo',()=>{
 const p=me(),e=foe(.4);start(p,e);let n=0,held=false;for(let i=0;i<90;i++){const d=F.tickDeed(p,1/60,[]);held||=e.choked;if(d){n++;assert.ok(Math.hypot(p.x-e.x,p.z-e.z)<.5);e.eased=true;F.finishBlow(p,e);beginFall(e)}}
 assert.equal(n,1);assert.ok(held);assert.equal(e.health,0);assert.equal(e.held,false);assert.equal(e.choked,false);assert.equal(p.deed,null);assert.equal(e.deathProfile.clip,'fold');assert.ok(Math.abs(e.deathProfile.face-e.yaw)<.01);
});
test('si te aturden antes del corte, queda libre y vivo',()=>{const p=me(),e=foe(0);start(p,e);for(let i=0;i<12;i++)F.tickDeed(p,1/60,[]);assert.ok(e.held);p.stun=.3;F.tickDeed(p,1/60,[]);assert.equal(p.deed,null);assert.ok(!e.held&&!e.choked&&e.health>0)});
test('la pose es continua',()=>{let a=null;for(let t=0;t<=1.3;t+=1/60){const s=swordPose({deed:{kind:'finish',throat:true,t}},true),v=[...s.hand,...s.off];assert.ok(v.every(Number.isFinite));if(a)assert.ok(Math.max(...v.map((x,i)=>Math.abs(x-a[i])))<.09);a=v}});
