import test from 'node:test';import assert from 'node:assert/strict';
import {createActor,damage,canAct} from '../dist/extraction/world.js?v=151';
import {configureEnemy} from '../dist/extraction/enemies.js?v=151';
import * as H from '../dist/extraction/hostage.js?v=151';
const foe=(x=0,z=-1.2,yaw=Math.PI)=>{const e=configureEnemy(createActor(x,z,true),0,()=>.5);Object.assign(e,{x,z,y:0,yaw,maxHP:100,health:100,armor:0});e.ai.seen=true;return e};
const me=()=>{const p=createActor(0,0);p.yaw=0;p.grounded=true;p.soak=H.soak;return p};
test('se agarra al aturdido o por la espalda al que no te vio; no al atento, al jefe ni al perro',()=>{
 const p=me(),e=foe();assert.equal(H.canGrab(p,e),false);e.stun=.5;assert.equal(H.canGrab(p,e),true);e.chief='x';e.exposed=1;assert.equal(H.canGrab(p,e),false);e.chief='';e.craft='dog';assert.equal(H.canGrab(p,e),false);
 const b=foe(0,-1.2,0);b.ai.seen=false;b.ai.memory=0;assert.equal(H.canGrab(p,b),true);assert.equal(H.stealthTarget(p,[b],[]),b);b.yaw=Math.PI;assert.equal(H.canGrab(p,b),false);b.yaw=0;b.ai.seen=true;assert.equal(H.stealthTarget(p,[b],[]),null);
});
test('cubre de frente, no por la espalda, y se gasta',()=>{
 const p=me(),e=foe();e.stun=1;H.grab(p,e);H.tickHold(p,1/60,[]);const hp=p.health;
 damage(p,20,{x:0,z:-10});assert.equal(p.health,hp);assert.ok(e.health<100);damage(p,20,{x:0,z:10});assert.ok(p.health<hp);
 e.health=1;damage(p,20,{x:0,z:-10});assert.equal(e.health,0);assert.equal(H.tickHold(p,1/60,[]),'dead');assert.equal(p.holding,null);assert.equal(e.held,false);
 const h=p.health;damage(p,20,{x:0,z:-10});assert.ok(p.health<h);
});
test('se puede disparar, no cortar ni recargar, y al rato se suelta',()=>{
 const p=me(),e=foe();e.stun=1;H.grab(p,e);assert.ok(canAct(p,'shot'));for(const a of ['slash','reload','guard','jump'])assert.equal(canAct(p,a),false);
 let end=null,t=0;while(!end&&t<20){end=H.tickHold(p,1/60,[]);t+=1/60}assert.equal(end,'loose');assert.ok(t>6&&t<9);assert.ok(e.ai.seen&&!e.held);assert.equal(H.canGrab(p,e),false);
});
test('empujarlo lo tira y se lleva puesto al de adelante, no al de atrás',()=>{
 const p=me(),e=foe(),a=foe(.2,-2.3),b=foe(0,2);e.stun=1;H.grab(p,e);H.tickHold(p,1/60,[]);const hit=H.shove(p,[e,a,b]);assert.deepEqual(new Set(hit),new Set([e,a]));assert.ok(e.down&&a.down&&!b.down);assert.equal(p.holding,null);
});
test('la tropa duda; oficiales y jefes tiran igual',()=>{
 const p=me(),e=foe();assert.equal(H.hesitates({},p,()=>0),false);e.stun=1;H.grab(p,e);assert.equal(H.hesitates({role:'patrol'},p,()=>0),true);assert.equal(H.hesitates({role:'elite'},p,()=>0),false);assert.equal(H.hesitates({chief:'x'},p,()=>0),false);
});
