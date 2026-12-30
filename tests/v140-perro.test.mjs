import test from 'node:test';import assert from 'node:assert/strict';
import * as pup from '../dist/extraction/mutt.js?v=150';import {createActor} from '../dist/extraction/world.js?v=150';import {ration,hasRation} from '../dist/extraction/bond.js?v=150';
const game=(o={})=>pup.normalizeDog({world:{clock:100},dog:{coat:'bayo',...o}}),dt=1/60;
const born=(d,x=0,z=0)=>pup.freshMutt(createActor(x,z),d,[x,z]);
const run=(e,d,o,t)=>{const said=[];for(let i=0;i<t*60;i++){const w=pup.tickMutt(e,d,{solids:[],dt,r:()=>.5,...o});if(w)said.push(w)}return said};
test('nadie lo regala: hacen falta varias comidas y caricias, con tiempo entre medio',()=>{
 const s=game(),d=s.dog;let clock=100,meals=0,hands=0;assert.equal(pup.pet(d,clock),null);
 assert.ok(pup.feed(d,clock));assert.equal(pup.feed(d,clock+1),null);meals++;
 while(!pup.own(d)&&clock<5000){clock+=30;if(pup.feed(d,clock))meals++;if(pup.rankOf(d)>=1&&d.pat<=clock&&pup.pet(d,clock))hands++}
 assert.ok(meals>=4&&hands>=2);assert.ok(clock-100>=pup.HUNGER*3);
});
test('huye si lo corren, aguanta más si uno se agacha, y no huye del dueño',()=>{
 const d=game().dog,e=born(d),p=createActor(8,0);p.speed=5;run(e,d,{p},2);assert.ok(Math.hypot(e.x-8,e.z)>10);
 const c=born(d),q=createActor(5,0);q.duck=1;run(c,d,{p:q},1);assert.ok(Math.hypot(c.x,c.z)<1);
 d.trust=10;const o=born(d),r=createActor(3,0);r.speed=6;run(o,d,{p:r},.5);assert.ok(Math.hypot(o.x,o.z)<1);
});
test('come sólo cuando le dejan lugar',()=>{
 const d=game().dog,e=born(d,8,0),food={x:0,z:0},p=createActor(1,0);assert.ok(!run(e,d,{p,food},10).includes('ate'));
 p.x=-9;assert.deepEqual(run(e,d,{p,food},25),['ate']);assert.equal(food.k,1);
});
test('te acompaña sólo si se lo pedís; se sienta y después se echa',()=>{
 const d=game({trust:20}).dog,e=born(d),p=createActor(20,0);run(e,d,{p,home:[0,0]},6);assert.ok(Math.hypot(e.x,e.z)<8);
 d.with=true;run(e,d,{p,home:[0,0]},9);assert.ok(Math.hypot(e.x-20,e.z)<3.2);assert.equal(e.pose,'sit');run(e,d,{p},16);assert.equal(e.pose,'lie');
});
test('huele a los enemigos una vez por grupo',()=>{
 const d=game({trust:20,with:true}).dog,e=born(d),p=createActor(1,1),foes=[0,1,2].map(i=>createActor(18+i,0,true));
 assert.equal(run(e,d,{p,foes},20).filter(w=>w==='smells').length,1);assert.equal(e.mutt.smells.length,3);
});
test('mandado, agarra y suelta; recién con confianza',()=>{
 const p=createActor(0,0),foe=createActor(12,0,true);let bites=0;const lo=game({trust:8,with:true}).dog;assert.ok(!pup.canSic(born(lo),lo,foe));
 const d=game({trust:20,with:true}).dog,e=born(d);assert.ok(pup.canSic(e,d,foe));pup.sic(e,foe);const said=run(e,d,{p,foes:[foe],hot:true,bite(){bites++}},8);
 assert.deepEqual(said,['grabbed','loose']);assert.ok(bites>=3&&bites<=5);assert.ok(foe.stun>0);assert.ok(!pup.canSic(e,d,foe));
});
test('herido no muere: se lo cura o se vuelve a casa',()=>{
 const d=game({trust:20,with:true}).dog,e=born(d),p=createActor(1,0);e.health=0;assert.deepEqual(run(e,d,{p},5),['fell']);assert.ok(pup.mend(e));assert.ok(e.health>50);
 e.health=0;assert.deepEqual(run(e,d,{p},pup.LIMP+2).slice(0,2),['fell','home']);
});
test('la partida guardada lo conserva y descarta lo roto',()=>{
 const s=game({trust:20,with:true,name:'Mancha',far:30});assert.deepEqual(pup.normalizeDog(JSON.parse(JSON.stringify(s))).dog,s.dog);
 for(const bad of [undefined,5,{trust:'x',name:'<b>',with:true}]){const b=pup.normalizeDog({world:{clock:0},dog:bad}).dog;assert.equal(b.trust,0);assert.equal(b.with,false);assert.equal(b.name,'')}
});
test('la comida sale de lo que se lleva suelto',()=>{const l=[{id:'materiales',size:1,loot:{metal:0,circuits:0,supplies:1}}];assert.ok(hasRation(l));assert.ok(ration(l));assert.equal(l.length,0);assert.ok(!ration(l))});
