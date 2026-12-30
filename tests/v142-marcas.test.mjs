import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mapData,blocked} from '../dist/extraction/world.js?v=151';
import {normalizeWorld} from '../dist/extraction/territory.js?v=151';
import {freeSpots} from '../dist/extraction/missions.js?v=151';
import {points,normalizeAsks} from '../dist/extraction/asks.js?v=151';
import * as job from '../dist/extraction/heist.js?v=151';
const fresh=()=>{const s={stock:{metal:0,circuits:0,supplies:0},gear:{},world:{},xp:0,camp:{raid:{next:0}}};normalizeWorld(s);job.normalizeHeist(s);s.heist.known=true;return s};
const {solids}=mapData({});
test('cada cosa del golpe tiene lugar y la marca cae encima',()=>{const s=fresh(),found={};for(const k of Object.keys(job.tools)){const v=job.placeAt(k);found[k]=freeSpots(solids,v.x,v.z,1,[4,5.5,7,9])[0];assert.ok(found[k],k)}
 for(const k of Object.keys(job.tools)){job.aimAt(s,k);const g=job.goal(s,{found});assert.deepEqual([g.x,g.z],found[k])}});
test('con cada herramienta se marca su entrada, donde se puede pisar',()=>{for(const [k,d] of Object.entries(job.doors)){const s=fresh();job.find(s,k);const g=job.goal(s);assert.deepEqual([g.x,g.z,g.label],[d.x,d.z,d.label]);assert.ok(!blocked(solids,d.x,d.z,.05),k)}
 const s=fresh();for(const k of Object.keys(job.tools))job.find(s,k);assert.equal(job.goal(s,{from:{x:60,z:-258}}).x,job.doors.cizalla.x);assert.equal(job.goal(s,{from:{x:-27,z:-248}}).x,job.doors.carga.x);assert.equal(job.goal(s,{from:{x:-60,z:-258}}).x,job.doors.plano.x)});
test('al salir se marca un lugar nuestro, no el campo vacío; un uniforme perdido se vuelve a buscar',()=>{const s=fresh();job.find(s,'uniforme');job.enter(s,'puerta');job.choose(s,'vecinos');const g=job.goal(s,{home:{x:5,z:90}});assert.deepEqual([g.x,g.z],[5,90]);
 const t=fresh();job.find(t,'uniforme');job.lose(t,'uniforme');assert.equal(t.heist.aim,'uniforme');assert.match(job.goal(t).label,/Uniforme/)});
test('juntar metal marca una caja con metal',()=>{const s=fresh();normalizeAsks(s);s.world.places.estancia.free=true;s.asks.estancia.job={kind:'metal',n:1,to:'',text:0};const [q]=points(s,{x:0,z:0},{caches:[{x:3,z:3,loot:{metal:0}},{x:30,z:9,loot:{metal:4}}]});assert.deepEqual([q.x,q.z],[30,9])});
test('el oficial y la caja de una misión no se borran por estar lejos',()=>{const g=fs.readFileSync(new URL('../dist/extraction/game.js',import.meta.url),'utf8');assert.match(g,/a\?\.kind==='hunt'&&a\.target\.health>0&&!state\.foes\.includes\(a\.target\)/);assert.match(g,/a\?\.kind==='supply'&&!missionWorld\.holds\(a\.item\)/)});
