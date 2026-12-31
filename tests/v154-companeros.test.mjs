import test from 'node:test';import assert from 'node:assert/strict';
import * as crew from '../dist/extraction/crew.js?v=157';
import * as boat from '../dist/extraction/canoe.js?v=157';
import {createActor,mapData,freshSave} from '../dist/extraction/world.js?v=157';
import {updateNoise} from '../dist/extraction/stealth.js?v=157';
import {normalizeWorld} from '../dist/extraction/territory.js?v=157';
const save=()=>crew.normalizeCrew({world:{clock:100,attack:null}}),mate=(s,i=0,x=0,z=0,gun)=>{const m=crew.ask(s,{from:'barrio',i,slim:i%2===1},{});if(gun)m.gun=gun;return Object.assign(crew.join(createActor(x,z),m),{ai:{path:[],nextPath:0,index:0}})};
const foe=(x,z,ai={})=>Object.assign(createActor(x,z,true),{health:900,ai:{seen:false,memory:0,...ai}});
const run=(e,o,t)=>{for(let i=0;i<t*60;i++)crew.tickMate(e,{foes:[],solids:[],dt:1/60,hot:false,fire(){},...o})};
test('la pelea es de todos: si te ven, si los atacan o si tirás sin silenciador',()=>{
 const p=createActor(0,0),k={left:0},go=f=>crew.fighting(k,{p,foes:[f]},1/60),clean=()=>{k.left=0;p.shotAge=99;p.silenced=false};
 clean();assert.equal(go(foe(0,-20)),false);assert.equal(go(foe(0,-20,{seen:true})),true);clean();
 assert.equal(go(Object.assign(foe(0,-20),{quarry:createActor(2,2)})),true);clean();
 p.shotAge=.05;assert.equal(go(foe(0,-20)),true);clean();p.shotAge=.05;p.silenced=true;assert.equal(go(foe(0,-20)),false,'con silenciador no empiezan');
 clean();p.shotAge=.05;assert.equal(go(foe(0,-60)),false,'un tiro lejos de todos no es una pelea');
});
test('no se quedan a medias: siguen mientras los busquen y después aflojan',()=>{
 const p=createActor(0,0),k={left:0},e=foe(0,-20,{seen:true});crew.fighting(k,{p,foes:[e]},1/60);Object.assign(e.ai,{seen:false,memory:4});
 for(let i=0;i<60*20;i++)crew.fighting(k,{p,foes:[e]},1/60);assert.ok(k.left>0);e.health=0;let t=0;while(crew.fighting(k,{p,foes:[e]},1/60))t+=1/60;assert.ok(t>4&&t<7,t);
});
test('con arma corta se acerca hasta que le sirve, y tira',()=>{
 for(const gun of ['shotgun','revolver','bolt']){const e=mate(save(),0,2,2,gun),p=createActor(0,0),f=foe(0,-28,{seen:true});let shots=0;run(e,{p,foes:[f],hot:true,fire(){shots++}},16);const d=Math.hypot(e.x-f.x,e.z-f.z);assert.ok(shots>3,gun+' '+shots);assert.ok(d<=crew.reachOf(e)&&d>4,gun+' '+d)}
});
test('no se va lejos del que lo llevó, ni se mueve si le dijeron que espere',()=>{
 const e=mate(save(),0,2,2,'shotgun'),p=createActor(0,0),f=foe(0,-60,{seen:true});let far=0;for(let i=0;i<20;i++){run(e,{p,foes:[f],hot:true},1);far=Math.max(far,Math.hypot(e.x,e.z))}assert.ok(far<crew.FIGHT.leash+3,far);
 const o=mate(save(),1,2,2,'shotgun');crew.order(o,'esperar');run(o,{p,foes:[foe(0,-28,{seen:true})],hot:true},6);assert.ok(Math.hypot(o.x-2,o.z-2)<1);
});
test('recarga detrás de algo si lo tiene cerca',()=>{
 const wall={x:4,y:1,z:-1,w:3,h:2,d:.6},e=mate(save(),0,2,0,'bolt'),p=createActor(0,4),f=foe(3,-16,{seen:true});e.foe=f;e.ammo=0;run(e,{p,foes:[f],hot:true,solids:[wall]},1/60);assert.ok(Array.isArray(e.nook));assert.ok(e.walking);
});
const water=()=>{const s=freshSave();normalizeWorld(s);const data=mapData(),b=boat.moor(data.solids,s.world.boats)[0];return {solids:data.solids,b}};
test('en la canoa entran los tres, cada uno en su lugar, y van con ella',()=>{
 const {solids,b}=water(),s=save(),all=[0,1,2].map(i=>mate(s,i,b.x+1,b.z));for(const e of all){const i=crew.freeSeat(all);assert.ok(i>=0);crew.climbIn(e,b,i)}assert.equal(crew.freeSeat(all),-1);
 b.x+=.5;for(let i=0;i<60;i++)for(const e of all)crew.sail(e,b,1/60,{foes:[],solids,hot:false,fire(){}});
 for(const e of all){assert.ok(crew.inBoat(e,b));assert.ok(boat.gapTo(b,e.x,e.z)<.05);assert.equal(e.boat.row,0,'no rema');for(const o of all)if(o!==e)assert.ok(Math.hypot(o.x-e.x,o.z-e.z)>.55);const me=boat.seatOf(b);assert.ok(Math.hypot(me.x-e.x,me.z-e.z)>.65,'no se encima con el que rema')}
 assert.equal(b.seat,undefined);assert.doesNotThrow(()=>JSON.stringify(b),'la canoa se sigue pudiendo guardar');
 const taken=[];for(const e of all){const at=boat.landing(solids,b,taken);assert.ok(at);assert.ok(taken.every(o=>Math.hypot(o.x-at.x,o.z-at.z)>=.8));taken.push(at);crew.climbOut(e,at);assert.equal(e.boat,null);assert.equal(e.rest,'')}
});
test('desde la canoa tiran a lo que alcanzan sin darse vuelta',()=>{
 const {b}=water(),aim=(yaw)=>{const e=mate(save(),0,b.x,b.z,'bolt');crew.climbIn(e,b,0);let n=0;const f=foe(b.x+Math.sin(b.yaw+yaw)*12,b.z-Math.cos(b.yaw+yaw)*12,{seen:true});for(let i=0;i<60*8;i++)crew.sail(e,b,1/60,{foes:[f],solids:[],hot:true,fire(){n++}});return n};
 assert.ok(aim(.4)>1);assert.equal(aim(Math.PI),0);
});
test('caminan hasta la canoa del muelle y llegan',()=>{
 const {solids,b}=water();b.v=0;let n=0;for(const [x,z] of [[8.3,128],[6,122],[2,113]]){const e=mate(save(),n++,x,z),p=createActor(b.x,b.z);let t=0,ok=false;for(;t<20&&!ok;t+=1/60){const go=crew.toBoat(e,b,solids,1/60);if(go===true)ok=true;else crew.tickMate(e,{p,go,foes:[],solids,dt:1/60,hot:false,fire(){}})}assert.ok(ok,[x,z,e.x,e.z].join())}
});
test('cada tiro queda anotado, y con él empieza la pelea',()=>{const p=createActor(0,0);updateNoise(p,1/60);assert.ok(p.shotAge>.2);p.attack='shot';p.attackAge=0;updateNoise(p,1/60);assert.equal(p.shotAge,0);assert.ok(crew.fighting({left:0},{p,foes:[foe(0,-20)]},1/60))});
test('después del primer tiro salen a buscarlos aunque sólo hayan oído',()=>{const e=mate(save(),0,2,2,'shotgun'),p=createActor(0,0),f=foe(0,-28,{memory:9,heardOnly:true});run(e,{p,foes:[f],hot:true},3);assert.ok(e.z<-3,e.z)});
