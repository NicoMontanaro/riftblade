import test from 'node:test';import assert from 'node:assert/strict';
import * as crew from '../dist/extraction/crew.js?v=165';
import {createActor} from '../dist/extraction/world.js?v=165';
const game=()=>crew.normalizeCrew({world:{clock:100,attack:null}}),mate=(s,i=0,x=0,z=0)=>{const m=crew.ask(s,{from:'barrio',i,slim:i%2===1},{top:'remera'});return Object.assign(crew.join(createActor(x,z),m),{ai:{path:[],nextPath:0,index:0}})};
const run=(e,o,t)=>{const said=[];for(let i=0;i<t*60;i++){const w=crew.tickMate(e,{foes:[],solids:[],dt:1/60,hot:false,fire(){},...o});if(w)said.push(w)}return said};
test('nadie viene si no se lo pidieron, y no entran más de tres',()=>{
 const s=game();assert.equal(s.crew.with.length,0);for(let i=0;i<3;i++)assert.ok(crew.ask(s,{from:'barrio',i},{}));
 assert.equal(crew.ask(s,{from:'barrio',i:3},{}),null);assert.match(crew.refusal(s,'barrio',3),/bastante gente/);
 assert.equal(crew.ask(s,{from:'barrio',i:0},{}),null);
});
test('no deja su pueblo si están por atacarlo, ni sale recién golpeado',()=>{
 const s=game();s.world.attack={id:'barrio'};assert.match(crew.refusal(s,'barrio',0),/hago falta/);s.world.attack=null;
 const m=crew.ask(s,{from:'barrio',i:0},{});crew.leave(s,m,true);assert.match(crew.refusal(s,'barrio',0),/molido/);s.world.clock+=crew.REST+1;assert.equal(crew.refusal(s,'barrio',0),'');
});
test('la partida guardada los conserva y descarta lo roto',()=>{
 const s=game();mate(s,1);const back=crew.normalizeCrew(JSON.parse(JSON.stringify(s)));assert.deepEqual(back.crew,s.crew);
 assert.equal(crew.normalizeCrew({crew:{with:[null,{from:3},{from:'x',i:-1},{from:'x',i:1},{from:'x',i:1}],rest:4}}).crew.with.length,1);
});
test('sigue de cerca, espera donde le dicen y vuelve a seguir',()=>{
 const s=game(),e=mate(s),p=createActor(20,0);run(e,{p},8);assert.ok(Math.hypot(e.x-20,e.z)<4.5);assert.ok(Math.hypot(e.x-20,e.z)>1.2);
 crew.order(e,'esperar');const at=[e.x,e.z];p.x=45;run(e,{p},4);assert.ok(Math.hypot(e.x-at[0],e.z-at[1])<.7);
 crew.order(e,'seguir');run(e,{p},8);assert.ok(Math.hypot(e.x-45,e.z)<4.5);
});
test('no tira hasta que empieza la pelea; después gasta balas y recarga',()=>{
 const s=game(),e=mate(s),p=createActor(1,1),foe=Object.assign(createActor(0,-10,true),{health:900});let shots=0;const o={p,foes:[foe],fire(){shots++}};
 run(e,o,5);assert.equal(shots,0);run(e,{...o,hot:true},25);const g=crew.guns[e.gun];assert.ok(shots>g.mag,'recargó y siguió');assert.ok(shots<=25/(g.gap*.9)+1);
});
test('si cae hay que levantarlo; si no, se vuelve a su casa',()=>{
 const s=game(),p=createActor(0,0),a=mate(s,0,3),b=mate(s,1,-3);a.health=b.health=0;
 assert.deepEqual(run(a,{p},1),['fell']);assert.ok(crew.lift(a));assert.ok(!crew.lift(a));assert.deepEqual(run(a,{p},2),['up']);assert.ok(crew.standing(a));
 assert.deepEqual(run(b,{p},crew.DOWN+2),['fell','home']);
});
test('te levanta el que está cerca y de pie, y no siempre',()=>{
 const s=game(),p=createActor(0,0),e=mate(s,0,5);assert.equal(crew.rescuer(s,[e],p),e);e.hurt=9;assert.equal(crew.rescuer(s,[e],p),null);e.hurt=0;
 e.x=60;assert.equal(crew.rescuer(s,[e],p),null);e.x=5;crew.spend(s);assert.equal(crew.rescuer(s,[e],p),null);
});
test('en ancas va pegado al caballo y no toca el asiento del jinete',()=>{
 const s=game(),e=mate(s),h={x:5,y:0,z:5,yaw:0,k:1,speed:3,seat:{k:1}};crew.pillion(e,h);for(let i=0;i<60;i++)crew.carry(e,h,1/60);
 assert.equal(h.seat.k,1);assert.equal(e.horse.k,1);assert.equal(e.horse.speed,3);assert.ok(e.z>5.3&&Math.abs(e.x-5)<.01);crew.getOff(e,{x:1,y:0,z:1});assert.equal(e.horse,null);
});
