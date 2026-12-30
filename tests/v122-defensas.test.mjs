import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,blocked,freshSave} from '../dist/extraction/world.js?v=153';
import {modules,normalizeBase,CAMP,refugeStations} from '../dist/extraction/safehouse.js?v=153';
import {route} from '../dist/extraction/enemies.js?v=153';
import {lineClear} from '../dist/extraction/world.js?v=153';
import * as r from '../dist/extraction/raids.js?v=153';
import * as f from '../dist/extraction/defences.js?v=153';
const full=n=>Object.fromEntries(Object.keys(modules).map(k=>[k,n]));
const camp=(n,l=full(n))=>{const {solids,barriers}=mapData(l),s={levels:l};f.ready(barriers,s);return {solids,list:barriers,gate:f.gateOf(barriers),s}};
const inside=[CAMP.x+1,CAMP.z-4],way=(c,from=r.approach(1))=>route(c.solids,from[0],from[1],...inside);
const reaches=(c,from)=>{const w=way(c,from),e=w.at(-1);return !!e&&Math.hypot(e[0]-inside[0],e[1]-inside[1])<2};
test('cerrada corta el paso, abierta lo deja y golpearla lo reabre',()=>{
 const c=camp(2);assert.ok(c.gate&&!c.gate.closed);assert.ok(reaches(c));
 assert.ok(f.shutGate(c.gate,c.solids,true));assert.ok(blocked(c.solids,c.gate.x,c.gate.z,0));assert.ok(f.sealed(c.list));
 assert.ok(f.shutGate(c.gate,c.solids,false));assert.ok(!blocked(c.solids,c.gate.x,c.gate.z,0));f.shutGate(c.gate,c.solids,true);
 let t=0;assert.equal(f.hurt(c.gate,.1,c.solids),'first');while(f.hurt(c.gate,.1,c.solids)!=='down')t+=.1;assert.ok(Math.abs(t-f.HP[2]/f.BLOW)<.5,'aguantó '+t);
 assert.ok(!blocked(c.solids,c.gate.x,c.gate.z,0));assert.ok(reaches(c));assert.ok(!f.shutGate(c.gate,c.solids,true),'rota no cierra');assert.ok(!f.sealed(c.list));
 f.mend(c.list,c.solids);assert.ok(!c.gate.broken&&!c.gate.closed&&c.gate.hp===f.HP[2]);assert.ok(f.shutGate(c.gate,c.solids,true));
});
test('más nivel aguanta más y sin construirla no hay hoja que cerrar',()=>{
 const hp=[1,2,3].map(n=>camp(n).gate.max);assert.ok(hp[0]<hp[1]&&hp[1]<hp[2]);const c=camp(0,{});assert.equal(c.gate?.level||0,0);assert.ok(!f.nearGate({x:c.gate.x,y:0,z:c.gate.z},c.gate));
 const cut=[0,1,3].map(n=>camp(0,{latas:n}).list.find(b=>b.id==='este').max);assert.deepEqual(cut,[5,10,20]);
});
test('cada tramo cortado abre un hueco real y al arreglarlo se cierra',()=>{
 for(const id of ['este','oeste','sur']){const c=camp(3),b=c.list.find(b=>b.id===id),[x,z]=f.front(b);f.shutGate(c.gate,c.solids,true);
  assert.ok(blocked(c.solids,b.x,b.z,0),id+' entero');assert.ok(!blocked(c.solids,x,z,0),id+' afuera despejado');while(f.hurt(b,.2,c.solids)!=='down');
  assert.ok(!blocked(c.solids,b.x,b.z,0),id+' cortado');assert.ok(reaches(c,[x,z]),id+' por el hueco');f.mend(c.list,c.solids);assert.ok(blocked(c.solids,b.x,b.z,0),id+' arreglado')}
});
test('se reparten: uno corta, dos golpean; con un hueco abierto ya no hace falta',()=>{
 const c=camp(1),crew=Array.from({length:6},(_,i)=>({health:50,weapon:i%2?'rifle':'katana',craft:i===5?'dog':'',ai:{index:i}}));f.assign(crew,c.list,1);assert.ok(crew.every(e=>!e.job),'abierta: entran');
 f.shutGate(c.gate,c.solids,true);f.assign(crew,c.list,1);assert.equal(crew.filter(e=>e.job===c.gate).length,2);assert.equal(crew.filter(e=>e.job&&e.job!==c.gate).length,1);assert.ok(!crew[5].job);
 f.assign(crew,c.list,1);assert.equal(crew.filter(e=>e.job).length,3);const again=crew.map(e=>({...e,job:null}));f.assign(again,c.list,2);assert.ok(again.some(e=>e.job?.id==='sur'));
 while(f.hurt(c.gate,1,c.solids)!=='down');f.assign(crew,c.list,1);assert.ok(crew.every(e=>!e.job));
});
test('las defensas no tapan servicios ni salidas y las bolsas cubren agachado, no parado',()=>{
 const {solids}=mapData(full(3));for(const s of refugeStations)assert.ok(!blocked(solids,s.x,s.z,0),s.id);
 const bags=n=>mapData({...full(0),parapetos:n}).solids.length;assert.ok(bags(1)>bags(0)&&bags(2)>bags(1)&&bags(3)>bags(2));
 const base=mapData(full(0)).solids,own=mapData({...full(0),parapetos:1}).solids.filter(b=>!base.some(q=>q.x===b.x&&q.z===b.z&&q.w===b.w)),b=own[0];
 assert.ok(!lineClear(own,b.x,.7,b.z-2,b.x,.7,b.z+2));assert.ok(lineClear(own,b.x,1.5,b.z-2,b.x,1.5,b.z+2));
});
test('cerrado el campamento, los que no tienen tarea se acercan a cubrir desde lugares libres',()=>{
 const c=camp(3);f.shutGate(c.gate,c.solids,true);const from=r.arrivals(c.solids,1,1,{x:CAMP.x,z:CAMP.z})[0];for(const [x,z] of r.cover){assert.ok(!blocked(c.solids,x,z,0),[x,z].join());assert.ok(route(c.solids,...from,x,z).length>3,'sin camino a '+[x,z])}
 const e={x:from[0],z:from[1],health:50,ai:{}};let t=0;while(!r.press(e,0,.1,true)&&t<99)t++;assert.ok(r.cover.some(q=>q[0]===e.ai.last[0]&&q[1]===e.ai.last[1]));
});
test('una partida anterior abre sin defensas y las puede construir',()=>{const s=freshSave();normalizeBase(s);for(const k of ['parapetos','tranquera','latas'])delete s.levels[k];normalizeBase(s);for(const k of ['parapetos','tranquera','latas'])assert.equal(s.levels[k],0)});
