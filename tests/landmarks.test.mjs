import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {landmarkAt,landmarkSites,landmarkClear,landmarkFoes,landmarkLoot,pumpStair} from '../dist/extraction/landmarks.js';
import {mapData,blocked,createActor,tickActor,floorAt} from '../dist/extraction/world.js';
import {route} from '../dist/extraction/enemies.js';
import {district,districtSector} from '../dist/extraction/district.js';
import {regions} from '../dist/extraction/frontier.js';
registerHooks({resolve(specifier,context,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,context)}});
const T=await import('three');
const {landmarkAssets}=await import('../dist/extraction/landmark-assets.js');
const data=mapData(),solids=data.solids;
for(let s of landmarkSites){assert.equal(landmarkAt(s.x,s.z)?.id,s.id);assert.equal(districtSector(s.x,s.z),s.name);assert.ok(regions.some(r=>r.name===s.name))}
for(let [key,x,y,z] of data.decor){if(['Frontier_Tree','Frontier_Rock','Frontier_Shrub','Frontier_Grass'].includes(key))assert.ok(landmarkClear(x,z,0),key+' intersects landmark')}
for(let [x,z] of landmarkFoes){assert.ok(district.foes.some(a=>a[0]===x&&a[1]===z));assert.equal(blocked(solids,x,z,0),false);assert.ok(route(solids,...district.spawn,x,z).length>10)}
for(let [x,z,y] of landmarkLoot){assert.ok(district.loot.some(a=>a[0]===x&&a[1]===z&&a[2]===y));assert.equal(blocked(solids,x,z,y),false);assert.ok(Math.abs(floorAt(solids,x,z,y)-y)<.01);if(y===0)assert.ok(route(solids,...district.spawn,x,z).length>10)}
let p=createActor(pumpStair.x,3.6);
for(let i=0;i<167;i++)tickActor(p,1/60,solids,{z:-.63});
assert.ok(p.y>1.79&&p.z<-1.1&&p.z>-2.9,JSON.stringify([p.x,p.y,p.z]));
// Two genuine, independent doors into both structures.
for(let [x,z] of [[58,-7],[61,-3.7],[-56.5,-55],[-53,-52]])assert.equal(blocked(solids,x,z,0),false);
for(let [x,z] of [[51.5,-10.4],[55.4,-10.4],[63.18,-8.8]])assert.equal(blocked(solids,x,z,0),true);
let meshes=landmarkAssets({}),triangles=0;
for(let [name,group] of Object.entries(meshes)){
 assert.ok(group.children.length>0&&group.children.length<=4);
 const box=new T.Box3().setFromObject(group);assert.ok(box.max.y>box.min.y);
 group.traverse(o=>{if(o.isMesh){let g=o.geometry;triangles+=(g.index?.count??g.attributes.position.count)/3;assert.ok([...g.attributes.position.array].every(Number.isFinite))}});
 assert.ok(data.decor.some(d=>d[0]===name));
}
assert.ok(triangles<12000,'mobile mesh budget: '+triangles);
console.log('Two explorable landmarks: doors, accessible loot, 1.8m stairs, paths, clearance, tower and tank mesh budget',triangles);
