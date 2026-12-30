import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {hitZone,traceShot,ZONES} from '../dist/extraction/camera.js?v=150';
import {TWIST,PLANKS} from '../dist/extraction/canoe.js?v=150';
import {assignments,questPoint} from '../dist/extraction/objectives.js?v=150';
import * as inv from '../dist/extraction/inventory.js?v=150';import {normalizeWorld} from '../dist/extraction/territory.js?v=150';import {folk,questOf,normalizeFolk} from '../dist/extraction/folk.js?v=150';
const freshSave=()=>{const s={stock:{metal:0,circuits:0,supplies:0},xp:0,skills:{},levels:{}};inv.upgradeSave(s,{});normalizeWorld(s);normalizeFolk(s);return s};
const at=(h,side,e)=>{const o=[0,1.5,0],d=[side,h-1.5,-10],l=Math.hypot(...d);return hitZone(o,d.map(v=>v/l),{x:0,y:0,z:-10,health:100,...e})};
test('cabeza, tronco, brazos y piernas se distinguen, de pie y agachado',()=>{
 assert.equal(at(1.62,0),'head');assert.equal(at(1.2,0),'body');assert.equal(at(1.2,.32),'arm');assert.equal(at(.4,0),'leg');assert.equal(at(1.62,.3),'arm');
 assert.equal(at(1.12,0,{duck:1}),'head');assert.notEqual(at(1.62,0,{duck:1}),'head')});
test('cuerpo a tierra la cabeza está adelante y cerca del piso',()=>{const e={low:1,prone:true,yaw:Math.PI},o=[0,1.4,0],aim=y=>{const d=[0,y-1.4,-9.32],l=Math.hypot(...d);return hitZone(o,d.map(v=>v/l),{x:0,y:0,z:-10,health:100,...e})};assert.equal(aim(.42),'head');assert.equal(aim(.05),'body')});
test('la cabeza duele más y las piernas menos; perros y mortero no tienen cabeza aparte',()=>{assert.ok(ZONES.head>=2&&ZONES.head<3&&ZONES.arm<1&&ZONES.leg<ZONES.arm);assert.equal(at(1.6,0,{craft:'dog'}),'body');assert.equal(at(1.6,0,{craft:'mortar'}),'body')});
test('el trazo del disparo dice en qué zona pegó',()=>{const foe={x:0,y:0,z:-10,health:100},p={x:0,y:0,z:0,yaw:0},shot=h=>{const eye=[.3,1.7,2],d=[-.3,h-1.7,-12],l=Math.hypot(...d);return traceShot(p,{eye,dir:d.map(v=>v/l)},[],[foe])};assert.equal(shot(1.62).zone,'head');assert.equal(shot(1.62).actor,foe);assert.equal(shot(.4).zone,'leg');assert.equal(traceShot(p,{eye:[0,1.7,2],dir:[1,0,0]},[],[foe]).zone,'')});
test('desde la canoa se tira hacia los costados, no hacia atrás',()=>{assert.ok(TWIST>1.4&&TWIST<2);assert.ok(PLANKS.deck<0)});
test('un encargo de bajas no señala un lugar vacío',()=>{let seen=0;for(const f of folk){const s=freshSave();for(let n=0;n<8;n++){s.folk[f.id].done=n;const q=questOf(s,f.id);if(!q)break;if(q.kind==='kill'||q.kind==='silent'){s.folk[f.id].active=true;const pt=questPoint(s,f.id,{x:0,z:0},{at:()=>null,camps:[],foes:[{x:50,z:60,health:10,ai:{}}]});if(pt){seen++;assert.ok(Math.hypot(pt.x-50,pt.z-60)<45,JSON.stringify(pt))}}}}assert.ok(seen>0)});
test('el rumor del convoy avisa cuánto falta para que salga',()=>{const s=freshSave();s.world.rumor.active={kind:'convoy',label:'Paso del convoy',x:1,z:2,until:999};s.world.clock=10;s.world.road.next=100;const t=assignments(s,{},{x:0,z:0},()=>null).find(o=>o.id==='rumor');assert.match(t.label,/sale en 1:30/);s.world.clock=120;assert.doesNotMatch(assignments(s,{},{x:0,z:0},()=>null).find(o=>o.id==='rumor').label,/sale/)});
test('las piezas del arma se piden en su versión nueva y los disparos no cambian',()=>{assert.match(fs.readFileSync(new URL('../dist/extraction/audio.js',import.meta.url),'utf8'),/startsWith\('work-'\)/)});
