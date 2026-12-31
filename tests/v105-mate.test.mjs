import test from 'node:test';import assert from 'node:assert/strict';
import {mapData,createActor} from '../dist/extraction/world.js?v=164';
import {chooseAction} from '../dist/extraction/action.js?v=164';
import * as M from '../dist/extraction/mate.js?v=164';
const {solids,decor}=mapData({}),list=M.seats(solids,decor),dt=1/60;
const log=list.find(s=>s.fire&&Math.hypot(s.x-4.4,s.z-94.7)<.1);
const run=(p,t,o)=>{const seen=[];for(let i=0;i<t*60;i++){const r=M.tickSeat(p,dt,o);if(r)seen.push(r)}return seen};
test('hay asientos en el campamento, en los fogones, en la plaza y en la capilla; los pupitres no cuentan',()=>{
 assert.equal(list.filter(s=>s.fire).length,24);const pews=list.filter(s=>s.len===3&&Math.abs(s.x)<5&&s.z<-168&&s.z>-181).length,pub=list.filter(s=>Math.abs(s.x+58)<5&&Math.abs(s.z-16)<4).length,rest=list.length-pews-pub;assert.equal(pews,12);assert.equal(pub,5,'los bancos de la pulpería');assert.ok(rest>=29&&rest<43,rest);assert.ok(log);
});
test('junto al fogón se sienta mirando el fuego; pegado al fuego manda la cocina',()=>{
 for(const s of list.filter(s=>s.fire)){const p=createActor(s.x+s.n[0]*s.face*.5,s.z+s.n[1]*s.face*.5),q=M.seatAt(list,p);assert.ok(q,JSON.stringify(s));const a=Math.atan2(s.fire.x-q.x,q.z-s.fire.z);assert.ok(Math.abs(Math.atan2(Math.sin(a-q.yaw),Math.cos(a-q.yaw)))<.6)}
 assert.equal(M.seatAt(list,createActor(4.4,93.3)),null);assert.equal(M.seatAt(list,createActor(4.4,98)),null);
});
test('un lugar ocupado no se ofrece; el otro lado del tronco sí',()=>{
 const p=createActor(4.9,94.2),a=M.seatAt(list,p),b=M.seatAt(list,p,[{x:a.x,z:a.z,health:9}]);assert.ok(b&&Math.hypot(a.x-b.x,a.z-b.z)>.6);
 const busy=[a,b].map(o=>({x:o.x,z:o.z,health:9})),c=M.seatAt(list,p,busy);assert.ok(!c||busy.every(o=>Math.hypot(o.x-c.x,o.z-c.z)>.62));
});
test('sentarse, cebar, tomar y levantarse donde estaba',()=>{
 const p=createActor(4.4,94.2),at=[p.x,p.z];p.health=80;M.sit(p,M.seatAt(list,p));assert.deepEqual(run(p,1,{move:true}),[],'la palanca apretada no lo levanta');assert.equal(p.rest,'sit');
 run(p,.2);p.seat.mate=.001;assert.deepEqual(run(p,M.MATE.round+.1),['pour','sip','round']);assert.equal(M.warm(p,false),6);
 assert.deepEqual(run(p,1,{move:true}),['left']);assert.ok(!p.seat&&!p.rest);assert.ok(Math.hypot(p.x-at[0],p.z-at[1])<.05);
});
test('un golpe lo levanta; en el campo el mate no reemplaza al botiquín',()=>{
 const p=createActor(4.4,94.2);M.sit(p,M.seatAt(list,p));run(p,1);p.health-=5;assert.deepEqual(run(p,1),['left']);p.health=57;assert.equal(M.warm(p,true),3);assert.equal(M.warm(p,true),0);p.health=90;assert.equal(M.warm(p,true),0);assert.equal(p.health,90);
});
test('con el cargador incompleto primero recarga; ya sentado, la acción es el mate',()=>{const p=createActor(0,0);p.weapon='rifle';p.ammo=3;p.reserve=30;assert.equal(chooseAction(p,{type:'seat'}),'reload');assert.equal(chooseAction(p,{type:'seat'},{busy:true}),'use')});
