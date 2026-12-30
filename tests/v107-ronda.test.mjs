import test from 'node:test';import assert from 'node:assert/strict';
import {mapData,createActor,freshSave,blocked} from '../dist/extraction/world.js?v=156';
import {configureEnemy} from '../dist/extraction/enemies.js?v=156';
import {normalizeWorld,placeOf} from '../dist/extraction/territory.js?v=156';
import {openCamps,campSites as sites} from '../dist/extraction/camps.js?v=156';
import * as C from '../dist/extraction/convoy.js?v=156';
import * as M from '../dist/extraction/mate.js?v=156';
import * as R from '../dist/extraction/rumor.js?v=156';
import {invite,tickGuest} from '../dist/extraction/neighbors.js?v=156';
import {freeSpots} from '../dist/extraction/missions.js?v=156';
const seq=()=>{let n=0;return ()=>(n=(n*7+3)%11)/11};
const data=mapData({}),list=M.seats(data.solids,data.decor),dt=1/60,world=()=>{const s=freshSave();normalizeWorld(s);return s.world};
const ctx=(o={})=>({from:{x:3,z:77},shores:[{x:150,z:-90},{x:-160,z:-60}],camps:openCamps(0),route:(a,b)=>({x:10,z:-90}),r:seq(),spot:(x,z)=>freeSpots(data.solids,x,z,1,[3.4,4.6,2.8,5.6])[0]||null,...o});
const host=()=>{const p=createActor(4.4+.53,94.1);M.sit(p,M.seatAt(list,p));for(let i=0;i<60;i++)M.tickSeat(p,dt);return p};
const folk=(x,z)=>{const e=configureEnemy(createActor(x,z,true),0,()=>.5);return Object.assign(e,{folk:'silvio',x,z,y:0,grounded:true})};
test('a cada lado del que ceba hay un lugar a distancia de la mano',()=>{const p=host(),b=M.beside(list,p.seat);assert.equal(b.length,2);assert.notEqual(b[0].side,b[1].side);for(const s of b)assert.ok(s.d>.8&&s.d<1.4,s.d)});
test('el vecino llega caminando, se sienta, comparte y vuelve a su lugar',()=>{
 const p=host(),e=folk(1.1,94.6),spot=M.beside(list,p.seat).at(-1);let t=0;invite(e,spot);p.seat.with=[{e,side:spot.side}];
 while(!(e.seat?.k>=1)&&t<16){tickGuest(e,p,data.solids,dt);t+=dt}assert.ok(t<15,'no llegó: '+[e.x,e.z]);
 p.seat.mate=.001;const seen=[];let own=0;for(let i=0;i<60*(M.MATE.round+M.PASS.round+.3);i++){const r=M.tickSeat(p,dt);tickGuest(e,p,data.solids,dt);own=Math.max(own,e.seat?.share?.own||0);if(r)seen.push(r)}
 assert.deepEqual(seen,['pour','sip','round','pour','sip','shared']);assert.equal(own,1);assert.equal(p.seat.guest,null);assert.equal(p.seat.last,e);
 M.rise(p);e.guest.done=true;t=0;while(e.guest&&t<20){tickGuest(e,p,data.solids,dt);t+=dt}assert.ok(!e.guest&&!e.seat&&Math.hypot(e.x-1.1,e.z-94.6)<.6);
});
test('si el que ceba se levanta con el mate afuera, nadie queda trabado',()=>{const p=host(),e=folk(3,94);e.seat={k:1,share:null};p.seat.mate=.001;p.seat.with=[{e,side:1}];p.seat.guest=e;for(let i=0;i<300;i++)M.tickSeat(p,dt);assert.ok(e.seat.share.own>.9);M.rise(p);assert.equal(e.seat.share,null);assert.equal(p.seat.guest,null)});
test('los rumores rotan, son de a uno y se vencen',()=>{
 const w=world(),kinds=[];for(let i=0;i<3;i++){const a=R.tell(w,'Silvio',ctx());assert.ok(a&&a.say.length>40);kinds.push(a.kind);assert.equal(R.tell(w,'Silvio',ctx()),null);w.clock+=2000;assert.ok(R.expire(w));assert.equal(R.tell(w,'Silvio',ctx()),null);w.clock+=R.PAUSE+1;w.road.plan=null}
 assert.deepEqual(kinds.sort(),['convoy','entierro','jefe']);
});
test('el jefe del rumor existe, está vivo y está en un campamento ocupado',()=>{const w=world();w.rumor.turn=1;const a=R.tell(w,'x',ctx());assert.equal(a.kind,'jefe');assert.ok(R.chiefAway(w,a.id));assert.equal(R.chiefAway(w,'nadie'),null);assert.ok(!blocked(data.solids,a.x,a.z,.1,.4));
 const v=world();v.rumor.turn=1;for(const k of ['estancia','barrio','pueblo','puerto','cuartel','fuerte','colonia','casco','fluvial','obraje','arrocera','astillero'])v.dead['j:'+k]=v.clock+900;assert.notEqual(R.tell(v,'x',ctx()).kind,'jefe')});
test('ningún campamento deja al jefe adentro de algo',()=>{for(const c of openCamps(0,true).filter(c=>!sites.find(s=>s.id===c.id).water)){const w=world();w.rumor.turn=1;const a=R.tell(w,'x',ctx({camps:[c]}));assert.equal(a.kind,'jefe');assert.ok(!blocked(data.solids,a.x,a.z,.1,.4),c.id)}});
test('el convoy del rumor sale con ese destino',()=>{const w=world();w.rumor.turn=2;const at=id=>{const p=placeOf(id);return [p.x,p.z]},a=R.tell(w,'x',ctx({route:(a,b)=>{const v=C.way(data.solids,at(a),at(b));return v&&{x:C.along(v,v.len/2)[0],z:C.along(v,v.len/2)[1]}}}));assert.equal(a.kind,'convoy');const [from,to]=a.id.split('>');assert.equal(C.tickRoad(w,data.solids,dt),null);w.clock+=R.LEAD+1;const ev=C.tickRoad(w,data.solids,dt);if(ev){assert.equal(ev.from,from);assert.equal(ev.to,to)}else assert.fail('no salió '+a.id)});
test('se guarda, y un guardado roto no molesta',()=>{const s=freshSave();normalizeWorld(s);R.tell(s.world,'Silvio',ctx());const c=JSON.parse(JSON.stringify(s));normalizeWorld(c);assert.equal(c.world.rumor.active.kind,s.world.rumor.active.kind);for(const bad of [7,{active:{kind:'x'}},{active:{kind:'jefe',id:'nadie',x:1,z:1,until:99,label:'a'}},{turn:-4}]){c.world.rumor=bad;normalizeWorld(c);assert.equal(c.world.rumor.active,null)}});
