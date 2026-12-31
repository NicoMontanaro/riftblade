import test from 'node:test';import assert from 'node:assert/strict';
import {mapData,freshSave} from '../dist/extraction/world.js?v=165';import {normalizeWorld} from '../dist/extraction/territory.js?v=165';
import {stables,stallOf,placeOf,claim,waiting} from '../dist/extraction/stables.js?v=165';import * as H from '../dist/extraction/horse.js?v=165';import {bagSize} from '../dist/extraction/bond.js?v=165';
test('dos caballos distintos por caballeriza, con espacio entre ellos',()=>{
 assert.equal(stables.length,10);assert.equal(new Set(stables.map(s=>s.coat)).size,10);
 for(const s of stables.filter(s=>s.of)){const o=stables.find(v=>v.id===s.of),a=stallOf(s),b=stallOf(o);assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-3)<.01);assert.equal(placeOf(s.id),s.of);assert.equal(placeOf(o.id),o.id);assert.notEqual(s.top,o.top)}
});
test('cada uno sirve para algo: ninguno gana en todo',()=>{for(const a of stables)for(const b of stables)if(a!==b&&a.id!=='cuartel')assert.ok(!['top','lungs','life','nerve'].every(k=>a[k]>=b[k]&&a[k]>b[k])||a.of!==b.id&&b.of!==a.id,a.id+' tapa a '+b.id)});
test('se elige uno y el de al lado sigue ahí; el de tiro carga más; la partida lo guarda',()=>{
 const s=freshSave();normalizeWorld(s);const w=s.world,h=claim(w,'arrocera2',{x:1,z:2,yaw:0});assert.ok(waiting(w).some(v=>v.id==='arrocera'));assert.equal(bagSize(h),8);assert.equal(bagSize({from:'arrocera'}),4);
 const c={world:JSON.parse(JSON.stringify(w))};normalizeWorld(c);assert.deepEqual(c.world.horse,w.horse);assert.equal(H.steed(h).name,'QUEBRACHO');
});
