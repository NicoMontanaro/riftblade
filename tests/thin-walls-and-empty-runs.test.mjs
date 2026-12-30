import test from 'node:test';
import assert from 'node:assert/strict';
import {createActor,lineClear,freshSave} from '../dist/extraction/world.js';
import {meleeTargets} from '../dist/extraction/combat.js';
import * as inv from '../dist/extraction/inventory.js';
import * as rpg from '../dist/extraction/progression.js';

test('thin walls block sight and blades at every offset and direction',()=>{
 const p=createActor(0,0);
 for(const depth of [.05,.2,.24,.3])for(let i=0;i<200;i++){
  const off=.45+i/200,wall=[{x:0,y:1.5,z:-off,w:6,h:3,d:depth}],e=createActor(0,-2,true);
  assert.equal(lineClear(wall,0,1.05,0,0,1.05,-2),false);
  assert.equal(lineClear(wall,0,1.05,-2,0,1.05,0),false);
  assert.equal(meleeTargets(p,[e],wall).length,0);
 }
 const e=createActor(0,-2,true);
 assert.equal(meleeTargets(p,[e],[]).length,1);
 assert.equal(meleeTargets(p,[e],[{x:3,y:1.5,z:-1,w:2,h:3,d:.2}]).length,1,'a wall beside the line does not block');
 assert.equal(lineClear([{x:0,y:.4,z:-1,w:4,h:.8,d:.2}],0,1.3,0,0,1.3,-2),true,'low cover can be seen over');
});
test('an empty round trip returns gear but grants no XP or extraction',()=>{
 const s=freshSave();inv.upgradeSave(s);rpg.normalizeProfile(s);inv.select(s,'rifle','vanguard');
 const run=inv.begin(s);assert.equal(s.gear.vanguard,0);
 const report=inv.settle(s,run,true);
 assert.equal(inv.productive(report),false);assert.equal(rpg.earnXP(s,report).gain,0);
 assert.equal(s.extractions,0);assert.equal(s.gear.vanguard,1);
 const next=inv.begin(s);next.kills=1;const good=inv.settle(s,next,true);
 assert.equal(rpg.earnXP(s,good).gain,80);assert.equal(s.extractions,1);
});
