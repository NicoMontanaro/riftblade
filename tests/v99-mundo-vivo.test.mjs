import test from 'node:test';import assert from 'node:assert/strict';
import {mapData,blocked,lineClear,placeSolid,liftSolid} from '../dist/extraction/world.js?v=157';
import {places,normalizeWorld,tickWorld,settleAttack} from '../dist/extraction/territory.js?v=157';
import {nav} from '../dist/extraction/enemies.js?v=157';
import * as C from '../dist/extraction/convoy.js?v=157';
import * as R from '../dist/extraction/radio.js?v=157';
const S=mapData().solids,fresh=(o={})=>{const s={world:o};normalizeWorld(s);return s.world},at=id=>{const p=places.find(p=>p.id===id);return [p.x,p.z]};
test('hay camino para un camión entre los nueve lugares y no atraviesa nada',()=>{
 for(const a of places)for(const b of places){if(a===b)continue;const w=C.way(S,[a.x,a.z],[b.x,b.z]);assert.ok(w,a.id+'>'+b.id);for(let s=0;s<w.len;s+=.5){const [x,z]=C.along(w,s);assert.ok(!blocked(S,x,z,.3,.95),`${a.id}>${b.id} ${x},${z}`)}}
});
test('el convoy sale, avanza, llega y refuerza; tomado, debilita',()=>{
 const w=fresh();let ev=null;w.clock=w.road.next;for(let i=0;i<20&&!ev;i++){ev=C.tickRoad(w,S,.1,{r:Math.random});w.clock=w.road.convoy?w.clock:w.road.next}
 assert.equal(ev.type,'depart');assert.notEqual(ev.from,ev.to);const g=w.places[ev.to].grip;let end=null;for(let i=0;i<4000&&!end;i++)end=C.tickRoad(w,S,.1);
 assert.equal(end.type,'arrive');assert.equal(w.places[ev.to].grip,g+1);
 w.road.convoy={from:'pueblo',to:'puerto',s:9};C.seize(w);assert.equal(w.road.convoy,null);assert.equal(w.places.puerto.grip,0);
 w.places.puerto.grip=5;w.road.convoy={from:'pueblo',to:'puerto',s:9};C.arrive(w);assert.equal(w.places.puerto.grip,5);
});
test('mientras tiene cuerpo no lo mueve el reloj y no sale delante del jugador',()=>{
 const w=fresh();w.road.convoy={from:'pueblo',to:'puerto',s:20};C.tickRoad(w,S,1,{held:true});assert.equal(w.road.convoy.s,20);
 w.road.convoy=null;const [x,z]=at('pueblo');for(let i=0;i<40;i++){w.road.next=0;w.road.convoy=null;const ev=C.tickRoad(w,S,.1,{p:{x,z}});if(ev)assert.notEqual(ev.from,'pueblo')}
});
test('con un lugar en manos de ellos no hay convoyes, y si se libera el destino pega la vuelta',()=>{
 const own=Object.fromEntries(places.slice(1).map(p=>[p.id,{free:true}])),w=fresh({places:own});w.road.next=0;assert.equal(C.tickRoad(w,S,.1),null);
 const v=fresh();v.road.convoy={from:'pueblo',to:'puerto',s:5};v.places.puerto.free=true;assert.equal(C.tickRoad(v,S,.1).type,'turned');
});
test('la columna sale de un lugar ocupado, llega justo a tiempo y se puede cortar',()=>{
 const w=fresh({places:{puerto:{free:true}}});w.clock=w.next;const ev=tickWorld(w,.1);assert.equal(ev.type,'attack');C.muster(w,S);assert.ok(w.attack.from&&w.attack.base);
 const v=C.columnWay(w,S);assert.ok(C.columnAt(w,v)<0);const c=w.clock;w.clock=w.attack.until;assert.ok(Math.abs(C.columnAt(w,v)-v.len)<.01);w.clock=c;
 const s={world:JSON.parse(JSON.stringify(w))};normalizeWorld(s);assert.deepEqual(s.world.attack,w.attack);
 w.attack.great=true;assert.equal(C.cutColumn(w),'thinned');assert.equal(C.columnWay(w,S),null);assert.equal(C.cutColumn(w),'over');assert.equal(settleAttack(w,true).type,'held');
});
test('con todo liberado la gran ofensiva entra desde afuera',()=>{
 const w=fresh({places:Object.fromEntries(places.map(p=>[p.id,{free:true}]))});w.attack={id:'pueblo',until:w.clock+240,great:true};C.muster(w,S);assert.equal(w.attack.base,'');assert.ok(C.columnWay(w,S).len>100);
});
test('el camión parado es cobertura y al irse no deja nada',()=>{
 const w=C.way(S,at('pueblo'),at('puerto')),n=S.length;let t,side;const see=()=>lineClear(S,t.x-side[0],1,t.z-side[1],t.x+side[0],1,t.z+side[1]);for(let s=30;s<140;s+=3){t=C.pose(w,s);side=[Math.cos(t.yaw)*2.2,Math.sin(t.yaw)*2.2];if(see())break}const b=C.truckBoxes(t);
 nav.route(S,0,0,3,3);assert.ok(see());b.forEach(q=>placeSolid(S,q));nav.retouch(S,b);assert.ok(!see());b.forEach(q=>liftSolid(S,q));nav.retouch(S,b);assert.ok(see());assert.equal(S.length,n);
});
test('partidas viejas o rotas cargan bien',()=>{for(const road of [undefined,null,{convoy:{from:'x',to:'y',s:1}},{convoy:{from:'pueblo',to:'pueblo',s:1}},{next:'z'}]){const w=fresh({road});assert.equal(w.road.convoy,null);assert.ok(Number.isFinite(w.road.next))}});
test('la radio no repite, no se amontona y lo urgente pasa primero',()=>{
 const q=R.freshRadio();assert.ok(R.say(q,'Ana','uno'));assert.ok(!R.say(q,'Ana','uno'));R.say(q,'Ana','dos');R.say(q,'Ana','ya',{urgent:true});assert.equal(R.tickRadio(q,.1).text,'ya');
 let n=0;for(let i=0;i<120;i++)if(R.tickRadio(q,.1))n++;assert.equal(n,1);for(let i=0;i<300;i++)R.tickRadio(q,.1,true);assert.equal(q.queue.length,0);assert.equal(R.nice('CASCO DEL ESTERO'),'Casco del Estero');
});
