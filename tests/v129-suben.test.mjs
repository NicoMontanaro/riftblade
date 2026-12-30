import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor,blocked} from '../dist/extraction/world.js?v=156';
import {configureEnemy,updateEnemy,nav,rouse} from '../dist/extraction/enemies.js?v=156';
import {command,freshSquad} from '../dist/extraction/squad.js?v=156';
import {ladders} from '../dist/extraction/ladders.js?v=156';
const {solids}=mapData(),dt=1/60,seeded=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
function chase(l,x,z,o,seconds=30){
 const r=seeded(3),p=createActor(l.x,l.z-l.dir*1.8),e=configureEnemy(createActor(x,z,true),0,r),q=freshSquad(),foes=[e];p.y=l.y1;p.crouched=true;Object.assign(e,o);let top=0,walked=0;
 for(let t=0;t<seconds&&top<l.y1-.3;t+=dt){const a=[e.x,e.z];command(q,foes,p,dt,{solids,nav,fallen:[],say(){},rouse,r});updateEnemy(e,p,solids,foes,dt,{say(){},shoot(){e.ammo--;return true},slash(){e.attack='slash';e.attackAge=0}},r);
  if(!e.ai.seen){e.ai.last=[p.x,p.z];e.ai.lastY=p.y;e.ai.memory=4;e.ai.engaged=true;if(e.ai.tac)e.ai.tac.lost=Math.min(e.ai.tac.lost,3)}top=Math.max(top,e.y);if(t>seconds-4)walked+=Math.hypot(e.x-a[0],e.z-a[1])}
 return {top,walked}}
test('suben a cada atalaya, también si llegan por detrás',()=>{let n=0;for(const l of ladders.values())for(const [dx,dz] of [[0,6],[3,-7]]){const x=l.x+dx,z=l.z+dz*l.dir,way=!blocked(solids,x,z,.1,.45)&&nav.route(solids,x,z,l.x,l.z+l.dir*.9);if(!way||!way.length||way.length>=30)continue;n++;for(const weapon of ['rifle','katana'])assert.ok(chase(l,x,z,{weapon}).top>l.y1-.3,[l.x,l.z,dx,dz,weapon].join())}assert.ok(n>=12,n)});
test('un perro se queda abajo, sin dar vueltas',()=>{const l=[...ladders.values()].find(v=>v.dir===1),g=chase(l,l.x,l.z+5,{weapon:'katana',craft:'dog'},14);assert.ok(g.top<1);assert.ok(g.walked<14,g.walked)});
