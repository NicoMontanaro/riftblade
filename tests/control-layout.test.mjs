import assert from 'node:assert/strict';
import {normalizeLayout,fitControl,toNormalized,controlDefs} from '../dist/extraction/control-layout.js';
const defaultBounds={left:52,top:8,width:740,height:364},second={left:43,top:8,width:620,height:310};
const data=normalizeLayout({fire:{x:.8,y:.61,size:1.4,opacity:.6},joy:{x:-2,y:4,size:4,opacity:.1},garbage:{x:0,y:0},jump:{x:'0.7',y:.5}});
assert.deepEqual(data.fire,{x:.8,y:.61,size:1.4,opacity:.6});
assert.deepEqual(data.joy,{x:0,y:1,size:1.55,opacity:.35});
assert.equal(data.garbage,undefined);assert.equal(data.jump,undefined);
for(let b of [defaultBounds,second]){let r=fitControl(data.fire,b,{width:60,height:60});assert.ok(Math.abs(r.x-.8)<1e-8&&Math.abs(r.y-.61)<1e-8);assert.equal(r.width,84);let j=fitControl(data.joy,b,{width:95,height:95});assert.ok(j.left>=b.left&&j.top+j.height<=b.top+b.height+.001);assert.deepEqual(toNormalized(b.left+b.width*.25,b.top+b.height*.5,b),{x:.25,y:.5})}
assert.equal(controlDefs.find(d=>d.id==='stance').nodes.length,2);
console.log('Layout: normalized sizing, safe-area clamping, scaling, validation and shared aim/block slot.');
