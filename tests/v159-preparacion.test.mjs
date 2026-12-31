import test from 'node:test';import assert from 'node:assert/strict';
import {createActor,mapData,tickActor,blocked} from '../dist/extraction/world.js?v=164';
import * as B from '../dist/extraction/bulwark.js?v=164';
import {places,placeOf} from '../dist/extraction/territory.js?v=164';
import {configureEnemy,steer,route} from '../dist/extraction/enemies.js?v=164';
import {depthAt} from '../dist/extraction/relief.js?v=164';
const D=1/60,data=mapData({}),dry=(x,z)=>depthAt(x,z)<=.3,soldier=(x,z)=>{const e=configureEnemy(createActor(x,z),0,()=>.5);return Object.assign(e,{enemy:true,health:80,maxHP:80,level:1,grounded:true})};
test('un soldado rodea una pared fina que cae entre dos casillas',()=>{
 const wall={x:0,y:.6,z:.5,w:8,h:1.2,d:.1,solid:true,m:'wood'},solids=[wall],r=route(solids,0,-3,0,4);assert.ok(r.some(([x])=>Math.abs(x)>4),'pasa por el costado');
 const q=placeOf('arrocera'),e=soldier(q.x-16,q.z-5);let far=99;for(let i=0;i<60*25&&far>4;i++){const [a,b]=steer(e,[q.x,q.z],data.solids,D);tickActor(e,D,data.solids,{x:a*.7,z:b*.7});far=Math.hypot(e.x-q.x,e.z-q.z)}assert.ok(far<=4,'llega a la arrocera: '+far);
});
test('en cada pueblo hay algo que preparar y nada cierra el paso',()=>{
 for(const v of places){const l=B.plan(data.solids,v,{dry});assert.ok(l.some(w=>w.kind==='muro'),v.id);assert.ok(l.some(w=>w.kind==='cajon'),v.id);
  const n=route(data.solids,v.x,v.z,v.x+l[0].out[0]*0+l[0].x-v.x,l[0].z).length;for(const w of l)B.build(data.solids,w,99);for(const w of l){const [x,z]=B.behind(w,1.3);if(w.kind==='muro')assert.ok(route(data.solids,v.x,v.z,x,z).length||Math.hypot(x-v.x,z-v.z)<3,v.id+' detrás')}
  B.clear(data.solids,l);assert.ok(!data.solids.some(b=>b.works));assert.ok(n>0)}
});
test('la barricada se levanta trabajando y no encierra a nadie',()=>{
 const solids=[],w={kind:'muro',x:0,y:0,z:0,out:[0,-1],k:0,built:false},p=createActor(0,.3);let t=0;while(!B.build(solids,w,D,1,[p])&&t<20)t+=D;assert.ok(t>3&&t<5.5);assert.ok(!blocked(solids,p.x,p.z,.1,.3));assert.equal(B.nearWork([w],p),null);
});
test('los vecinos construyen solos y después esperan a cubierto',()=>{
 const solids=[],list=[{kind:'muro',x:6,y:0,z:0,out:[1,0],k:0,built:false},{kind:'alambre',x:12,y:0,z:0,out:[1,0],k:0,built:false}],mates=[0,1].map(i=>Object.assign(createActor(0,i*2-1),{grounded:true,health:50,villager:'x',ai:{path:[],nextPath:0,index:i}}));let t=0;
 while(t<30&&!list.every(w=>w.built)){for(const e of mates)B.help(e,list,mates,solids,D,mates);t+=D}assert.ok(list.every(w=>w.built),'todo listo');assert.ok(t<30);for(let i=0;i<600;i++)for(const e of mates)B.help(e,list,mates,solids,D,mates);assert.ok(mates.every(e=>e.crouched&&e.x<6));
});
test('el alambre voltea a uno y queda gastado',()=>{
 const w={kind:'alambre',x:0,y:0,z:0,out:[0,-1],k:1,built:true},e=soldier(0,0);assert.equal(B.trip([w],[e],1).length,1);assert.ok(e.down);assert.ok(w.sprung);assert.equal(B.trip([w],[soldier(0,0)],1).length,0);
 const v={...w,sprung:false,skip:null},vet=soldier(0,0);vet.level=4;assert.equal(B.trip([v],[vet],1,()=>.1).length,0,'un veterano lo ve de día');assert.equal(B.trip([v],[vet],1,()=>.9).length,0,'y no se lo pregunta dos veces');
});
test('ninguna tanda espera para siempre a uno trabado',()=>{
 const p=createActor(0,0),e=soldier(30,0),s={};p.health=100;e.ai.seen=true;let t=0,out='';while(!out&&t<200){out=B.chase(s,[e],p,{x:0,z:0},[],D,()=>null);t+=D}assert.equal(out,'leave');assert.ok(t<60,'t '+t);assert.ok(e.tagged>0,'los últimos quedan marcados');
 const q={};e.health=80;t=0;for(let i=0;i<60*70;i++){if(i%300===0)e.health-=1;assert.equal(B.chase(q,[e],p,{x:0,z:0},[],D,()=>null),'','mientras hay pelea no se va nadie')}
});
