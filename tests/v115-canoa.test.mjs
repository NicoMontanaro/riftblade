import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,blocked,createActor,move,floorAt,freshSave} from '../dist/extraction/world.js?v=153';
import * as C from '../dist/extraction/canoe.js?v=153';
import * as L from '../dist/extraction/launch.js?v=153';
import {FLOAT,isles} from '../dist/extraction/river.js?v=153';
import {basin} from '../dist/extraction/relief.js?v=153';
import {concealed} from '../dist/extraction/stealth.js?v=153';
import {route} from '../dist/extraction/enemies.js?v=153';
import {district} from '../dist/extraction/district.js?v=153';
import {normalizeWorld,places} from '../dist/extraction/territory.js?v=153';
import {used} from '../dist/extraction/inventory.js?v=153';
import {toDock} from '../dist/extraction/monte.js?v=153';
const {solids,decor}=mapData(),dt=1/60,boats=()=>C.moor(solids,C.normalizeBoats());
const row=(p,b,goal,seconds,o={})=>{let n=0;for(;n<seconds*60;n++){const a=goal[0]-b.x,c=goal[1]-b.z,d=Math.hypot(a,c);if(d<4)break;C.tickBoat(p,{x:a/d,z:c/d,...o},dt,solids,[])}return n/60};
test('las cuatro canoas flotan y se puede subir y bajar de cada una',()=>{
 const list=boats();assert.equal(list.length,4);
 for(const b of list){assert.ok(C.afloat(solids,b.x,b.z,b.yaw),b.id);const l=C.landing(solids,b);assert.ok(l&&l.y>-.45,b.id);assert.ok(!blocked(solids,l.x,l.z,l.y+.02,.34));const p=createActor(l.x,l.z);p.y=l.y;assert.equal(C.boatAt(list,p),b)}
});
test('del refugio se llega caminando al muelle, y desde el medio del muelle se alcanza la canoa',()=>{
 const [x,z]=toDock.at(-1),p=route(solids,...district.spawn,x,z);assert.ok(p.length&&Math.hypot(p.at(-1)[0]-x,p.at(-1)[1]-z)<1.9);
 const a=createActor(8,131);assert.equal(C.boatAt(boats(),a)?.id,'refugio');
});
test('se rema por el riacho hasta las dos puntas sin encallar',()=>{
 for(const dir of [-1,1]){const b=boats()[0],p=createActor(8,131);C.board(p,b);let s=0,d=1e9;for(let i=0;i<L.LENGTH;i++){const [x,z]=L.pointAt(i),q=Math.hypot(x-b.x,z-b.z);if(q<d){d=q;s=i}}
  let t=0;for(;s>8&&s<L.LENGTH-8;s+=dir*6)t+=row(p,b,L.pointAt(s),20);assert.ok(t<130,dir+' tardó '+t);assert.ok(Math.abs(b.x)>230,String(b.x))}
});
test('tres ritmos: más rápido hace más ruido, y despacio entre juncos no se ve',()=>{
 const run=o=>{const b=boats()[0],p=createActor(8,131);C.board(p,b);Object.assign(b,{x:30,z:140,yaw:Math.PI/2,k:1,from:null,pace:o.pace||'normal'});for(let i=0;i<240;i++)C.tickBoat(p,{x:1,z:0,hard:o.hard},dt,solids,[]);return {v:b.v,n:b.noise,p,b}};
 const q=run({pace:'quiet'}),n=run({}),h=run({hard:true});assert.ok(q.v<n.v&&n.v<h.v,[q.v,n.v,h.v].join());assert.ok(q.n<n.n&&n.n<h.n);
 q.b.reeds=true;assert.ok(concealed(q.p));h.b.reeds=true;assert.ok(!concealed(h.p));q.b.reeds=false;assert.ok(!concealed(q.p));
});
test('hay juncos donde esconderse a lo largo del riacho',()=>{
 const m=C.reedMap(decor);let n=0,far=0;for(let s=0;s<L.LENGTH;s+=10){const [x,z]=L.pointAt(s);let ok=false;for(let a=0;a<24&&!ok;a++)for(let r=6;r<30&&!ok;r+=2)ok=C.inReeds(m,x+Math.cos(a)*r,z+Math.sin(a)*r)&&basin(x+Math.cos(a)*r,z+Math.sin(a)*r)>C.HULL.draft;if(ok){n++;far=0}else assert.ok((far+=10)<=60,'sin juncos cerca de '+[x,z])}assert.ok(n>30);
});
test('nadie cruza a pie lo hondo, y de lo hondo siempre se sale',()=>{
 for(const [x,z,r] of isles.slice(0,3)){let crossed=0;for(let a=0;a<12;a++){const o=createActor(x+Math.cos(a*.5236)*r*.4,z+Math.sin(a*.5236)*r*.4);for(let i=0;i<60*40;i++)move(solids,o,Math.cos(a*.5236)*4*dt,Math.sin(a*.5236)*4*dt);if(Math.hypot(o.x-x,o.z-z)>r+14)crossed++}assert.equal(crossed,0,'isla '+[x,z])}
 let at=null;for(let x=-240;x<-200&&!at;x++)for(let z=270;z<290;z++)if(basin(x,z)>FLOAT+.1){at=[x,z];break}
 assert.ok(at);assert.ok([0,1,2,3,4,5,6,7].some(k=>{const o=createActor(...at);o.y=floorAt(solids,...at,0);for(let i=0;i<60*20;i++)move(solids,o,Math.cos(k*.785)*3*dt,Math.sin(k*.785)*3*dt);return basin(o.x,o.z)<FLOAT}));
});
test('la lancha recorre su ruta por agua, y sin tripulantes queda a la deriva una sola vez',()=>{
 for(let s=0;s<=L.LENGTH;s+=2){const [x,z]=L.pointAt(s);assert.ok(basin(x,z)>.35&&!blocked(solids,x,z,-.05,.9,1),[x,z].join())}
 const l=L.freshLaunch(L.normalizeLaunch(null)),far={x:0,z:-200};l.crew=L.crewSeats.map(()=>({health:100,yaw:0,ai:{}}));let ends=0,was=l.dir;for(let i=0;i<60*300;i++){L.tickLaunch(l,far,dt);if(l.dir!==was){ends++;was=l.dir}}assert.ok(ends>=2);
 const [x,z]=L.seatAt(l,L.crewSeats[0]);assert.ok(Math.hypot(l.crew[0].x-x,l.crew[0].z-z)<.01);
 l.crew[0].ai.seen=true;for(let i=0;i<60*6;i++)L.tickLaunch(l,{x:l.x+8,z:l.z},dt);assert.ok(l.v<.3,'se planta a pelear');
 for(const e of l.crew)e.health=0;let n=0;for(let i=0;i<300;i++)n+=L.tickLaunch(l,far,dt)==='adrift';assert.equal(n,1);assert.ok(l.v<.1);
});
test('la carga y el lugar de la canoa se guardan; un guardado viejo o roto no molesta',()=>{
 const s=freshSave();normalizeWorld(s);const b=s.world.boats[0];b.items.push({id:'a',size:2,gear:'logger',loot:{}});C.moor(solids,s.world.boats);Object.assign(b,{x:30,z:140,yaw:1});const c=JSON.parse(JSON.stringify(s));normalizeWorld(c);
 assert.equal(C.holdUsed(c.world.boats[0],used),2);assert.equal(c.world.boats[0].x,30);assert.ok(C.holdSize(s)>=8);
 for(const bad of [undefined,7,[null,{id:'refugio',x:'q',items:5}],{}]){c.world.boats=bad;c.world.launch=bad;normalizeWorld(c);assert.equal(c.world.boats.length,4);assert.ok(Number.isFinite(c.world.launch.s))}
 assert.equal(places.length,12);
});
