import test from 'node:test';import assert from 'node:assert/strict';
import {mapData,blocked} from '../dist/extraction/world.js?v=165';
import {mountedSign,wording} from '../dist/extraction/signage.js?v=165';
import {isWall,wayOut,tidy} from '../dist/extraction/tidy.js?v=165';
import {zones} from '../dist/extraction/expanse.js?v=165';
import {sheds,huts} from '../dist/extraction/sheds.js?v=165';
import {district} from '../dist/extraction/district.js?v=165';
const d=mapData({}),walls=d.items.filter(isWall);
test('ningún tambor, cajón, bulto ni auto queda metido en una pared',()=>{const bad=[];
 for(const f of d.fittings)if(f.load&&wayOut(walls,f.x,f.z,1.5,1.3,f.y,1))bad.push([f.kind,f.x,f.z]);
 for(const o of d.decor)if(/^(Fuel_Drum|SimReady_Crate|Camp_Barrel)$/.test(o[0])&&Math.abs(o[2])<.4&&wayOut(walls,o[1],o[3],.5,.5,o[2],.8))bad.push([o[0],o[1],o[3]]);assert.deepEqual(bad,[])});
test('volver a ordenar no mueve nada: todo está en su sitio',()=>assert.deepEqual(tidy({items:d.items,solids:d.solids,decor:d.decor,fittings:d.fittings}),[]));
test('ningún mueble encimado con otro',()=>{const props=d.solids.filter(b=>b.hidden==='prop'),drawn=d.solids.filter(b=>!b.hidden&&!b.leaf&&!b.ry),bad=[];
 for(const a of props)for(const b of drawn){const o=['x','y','z'].map((k,i)=>(a['whd'[i]]+b['whd'[i]])/2-Math.abs(a[k]-b[k]));if(Math.min(...o)>.2)bad.push([a.x,a.y,a.z,b.m])}assert.ok(bad.filter(b=>b[1]<2).length===0,JSON.stringify(bad.slice(0,5)))});
test('cada cartel cuelga de algo y dice para qué es el lugar',()=>{for(const s of d.signs){if(/RUINAS/.test(s[0]))continue;assert.ok(mountedSign(s,d.items),s[0]+' '+s.slice(1,4));assert.ok(wording(s[0])[2],s[0]+' sin texto');assert.ok(!/\//.test(wording(s[0])[0]))}});
test('cada pueblo se anuncia en la entrada, con postes, y no sobre una puerta',()=>{for(const id of ['pueblo','cuartel','puerto','estancia','barrio','fuerte','arrocera','astillero']){const z=zones.find(z=>z.id===id)||{name:id};assert.ok(d.signs.some(s=>s[0]===z.name),id)}
 for(const b of d.items.filter(b=>b.placard&&b.solid))assert.ok(district.foes.every(([x,z])=>Math.hypot(x-b.x,z-b.z)>.5))});
test('los galpones del camino y los cuartos de trabajo tienen con qué',()=>{for(const [x,z,w,q] of sheds)assert.ok(d.fittings.filter(f=>Math.abs(f.x-x)<w/2&&Math.abs(f.z-z)<q/2).length>=2,[x,z].join());for(const [k,x,z] of huts)assert.ok(d.fittings.some(f=>f.kind===k&&f.x===x&&f.z===z),k);
 for(const [x,z] of [[-53,-54.5],[-55.6,-55],[61,-6],[58.6,-7]])assert.ok(!blocked(d.solids,x,z,.1,.4),[x,z].join())});
