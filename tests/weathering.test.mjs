import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {mapData,blocked} from '../dist/extraction/world.js';
import {rubbleSites} from '../dist/extraction/weathering.js';
registerHooks({resolve(specifier,context,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,context)}});
const T=await import('three');
const {weatheringAssets}=await import('../dist/extraction/weathering-assets.js');
const mats=Object.fromEntries(['concrete','brick','trail','metal','ochre','dark'].map(k=>[k,new T.MeshStandardMaterial()]));
const assets=weatheringAssets(mats);
for(let o of Object.values(assets)){assert.ok(o.children.length>0);for(let m of o.children){assert.ok(m.geometry.attributes.position.count>0);assert.ok([...m.geometry.attributes.position.array].every(Number.isFinite))}}
const data=mapData();assert.ok(data.decor.filter(a=>a[0]==='Weather_Rubble').length>=rubbleSites.length+2);
assert.equal(blocked(data.solids,0,-29,0),false);
for(let name of ['Asphalt','Soil','Gravel','Plaster']){let b=readFileSync(new URL('../dist/extraction/city/Weather'+name+'_BaseColor.jpg',import.meta.url));assert.equal(b[0],255);assert.equal(b[1],216);assert.ok(b.length<150000)}
console.log('New original texture maps, mesh validity and urban route preserved.');
