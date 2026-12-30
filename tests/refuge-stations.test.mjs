import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {mapData,createActor,tickActor,blocked,freshSave} from '../dist/extraction/world.js';
import {CAMP,corners,stages,refugeStations,refugeStationAt,normalizeBase,build,modules} from '../dist/extraction/safehouse.js';
registerHooks({resolve(specifier,context,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,context)}});
const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]||(()=>{}),set:()=>true});globalThis.document={createElement:()=>({getContext:()=>ctx})};
const {refugeAssets}=await import('../dist/extraction/refuge-assets.js');let assets=refugeAssets(),tris=0,meshes=0,grownTris=0,grownMeshes=0,fortTris=0,fortMeshes=0;const fort=new Set(['Refuge_Tranquera','Refuge_Hoja','Refuge_Bolsas','Refuge_Latas']);const grown=new Set(Object.values(stages).flat().filter(Boolean).map(v=>v[0]));
for(let [name,group] of Object.entries(assets)){assert.ok(group.children.length>0,name);group.traverse(m=>{if(m.isMesh){let p=m.geometry.attributes.position;assert.ok(p.array.every(Number.isFinite));assert.ok(m.geometry.attributes.normal);if(fort.has(name)){fortMeshes++;fortTris+=p.count/3}else if(grown.has(name)){grownMeshes++;grownTris+=p.count/3}else{meshes++;tris+=p.count/3}}})}
assert.ok(tris<20000);assert.ok(meshes<46);
// What the camp grows into (V120) has a budget of its own; the original one stays.
assert.ok(grownTris<12500,'crecido '+grownTris);assert.ok(grownMeshes<16);
// So do the defences (V122).
assert.ok(fortTris<9000,'defensas '+fortTris);assert.ok(fortMeshes<14,'defensas '+fortMeshes);
let s=freshSave();s.stock={metal:999,circuits:999,supplies:999};normalizeBase(s);for(let k of Object.keys(modules))assert.ok(build(s,k));
const {solids,decor}=mapData(s.levels);
for(let key of ['Refuge_Capilla','Refuge_Container','Refuge_Toldo','Refuge_Carpa','Refuge_Antena','Refuge_Alambre',...Object.values(corners).map(c=>c[0])])assert.ok(decor.some(d=>d[0]===key));
const p=createActor(CAMP.x+.8,CAMP.z-.8);function walk(x,z){for(let i=0;i<330;i++){let dx=x-p.x,dz=z-p.z,dist=Math.hypot(dx,dz);if(dist<.18){for(let j=0;j<20;j++)tickActor(p,1/60,solids,{x:0,z:0});return}tickActor(p,1/60,solids,{x:dx/Math.max(1,dist),z:dz/Math.max(1,dist)})}assert.fail('blocked on route to '+[x,z]+' at '+[p.x,p.z])}
for(let station of refugeStations){assert.ok(!blocked(solids,station.x,station.z,0));walk(CAMP.x+.8,CAMP.z-4.2);if(station.id==='equipment')walk(CAMP.x-2,CAMP.z-4.2);if(station.id==='equipment')walk(CAMP.x-2,station.z);walk(station.x,station.z);assert.equal(refugeStationAt(p.x,p.z,p.y)?.id,station.id);if(station.id==='equipment')walk(CAMP.x-2,CAMP.z-4.2)}
assert.equal(refugeStationAt(CAMP.x+1,CAMP.z+5),null);assert.equal(refugeStationAt(refugeStations[0].x,refugeStations[0].z,3),null);
console.log('Three service stations reachable with all six upgrades built; merged meshes:',meshes,'triangles:',tris,'grown:',grownMeshes,grownTris,'defences:',fortMeshes,fortTris);
