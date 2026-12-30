import assert from 'node:assert/strict';
import {district} from '../dist/extraction/district.js';
import {mapData,blocked,floorAt,tickActor,createActor} from '../dist/extraction/world.js';
import {route} from '../dist/extraction/enemies.js';
const {solids}=mapData();
for(let [x,z,y=0] of [...district.foes,...district.loot,district.spawn,...district.exits]){
 assert.equal(blocked(solids,x,z,y),false,`blocked location ${x},${z}`);
 assert.ok(Math.abs(floorAt(solids,x,z,y)-y)<.01);
}
for(let point of district.exits)assert.ok(route(solids,...district.spawn,...point).length>20);
let p=createActor(0,9);for(let i=0;i<50;i++)tickActor(p,1/60,solids,{jump:i===0});assert.ok(p.y<1.7);
// Straight through the station, from the camp road to the school street.
p=createActor(0,19);for(let i=0;i<900&&p.z>-22;i++)tickActor(p,1/60,solids,{z:-.8});assert.ok(p.z<=-22,'a clear way north '+p.z);
console.log('District: free spawns, loot surfaces, connected extraction routes, staircase and ceiling checks passed');
