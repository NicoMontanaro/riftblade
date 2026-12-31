import test from 'node:test';
import assert from 'node:assert/strict';
import {freshSave,createActor,mapData,blocked} from '../dist/extraction/world.js?v=165';
import * as inv from '../dist/extraction/inventory.js?v=165';
import * as up from '../dist/extraction/upgrades.js?v=165';
import * as hold from '../dist/extraction/holdout.js?v=165';
import {district} from '../dist/extraction/district.js?v=165';
import {configureEnemy,updateEnemy} from '../dist/extraction/enemies.js?v=165';

function profile(){const s=freshSave();inv.upgradeSave(s);s.levels={workshop:0};s.stock={metal:999,circuits:999,supplies:999};return up.normalizePlus(s)}
test('weapon levels cost materials, need the workshop and stop at +9',()=>{
 const s=profile();
 for(let i=0;i<3;i++)assert.ok(up.enhance(s,'blade'));
 assert.equal(up.enhance(s,'blade'),false,'+4 requires a workshop');s.levels.workshop=1;
 assert.ok(up.enhance(s,'blade'));assert.ok(up.enhance(s,'blade'));assert.equal(up.enhance(s,'blade'),false);s.levels.workshop=2;
 assert.equal(up.enhance(s,'blade',.99),'ok','+6 never fails');assert.equal(up.enhance(s,'blade',0),'ok');assert.equal(up.enhance(s,'blade',0),false,'+8 requires the last workshop');s.levels.workshop=3;
 assert.equal(up.enhance(s,'blade',0),'ok');assert.equal(up.enhance(s,'blade',0),'ok');assert.equal(up.enhance(s,'blade',0),false);
 assert.equal(up.plusOf(s,'blade'),9);assert.ok(s.stock.metal<999);
 const g=up.enhanced(s,'blade');assert.equal(g.damage,Math.round(43*1.54));assert.equal(g.name,'Machete de campo +9');assert.equal(inv.gear.blade.damage,43);
 assert.equal(up.enhance(s,'fieldvest'),false);assert.equal(up.enhance(s,'umbral'),false,'a weapon that is not owned');
 s.stock.metal=0;assert.equal(up.enhance(s,'standard'),false);
});
test('levels survive saves and extraction; losing the last copy loses its level',()=>{
 let s=profile();s.gear.vanguard=1;up.enhance(s,'vanguard');inv.select(s,'rifle','vanguard');
 let run=inv.begin(s);s.fielded=Object.values(run.equipped).filter(Boolean);
 const reloaded=JSON.parse(JSON.stringify(s));inv.upgradeSave(reloaded);up.normalizePlus(reloaded);assert.equal(up.plusOf(reloaded,'vanguard'),1);
 inv.settle(s,run,true);up.dropLost(s,run,true);assert.equal(up.plusOf(s,'vanguard'),1);
 run=inv.begin(s);inv.settle(s,run,false);up.dropLost(s,run,false);assert.equal(up.plusOf(s,'vanguard'),0);
 s.plus={blade:'99',vanguard:-4,nope:3};up.normalizePlus(s);assert.deepEqual(s.plus,{blade:9});
});
test('a wave appears near, reachable and out of reach of the operator',()=>{
 const {solids}=mapData();let seed=5;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(const pad of district.exits){
  const p=createActor(...pad),points=hold.arrivalPoints(solids,pad,p,3,r);
  assert.ok(points.length>=2,'pad '+pad+' '+points.length);
  for(const [x,z] of points){assert.ok(!blocked(solids,x,z,.1,.5));assert.ok(Math.hypot(x-p.x,z-p.z)>=11)}
  const e=configureEnemy(createActor(...points[0],true),0,r);e.weapon='katana';p.inv=99;const start=Math.hypot(e.x-pad[0],e.z-pad[1]);e.ai.last=[...pad];e.ai.memory=20;
  for(let i=0;i<60*8;i++)updateEnemy(e,p,solids,[e],1/60,{},r);
  assert.ok(Math.hypot(e.x-pad[0],e.z-pad[1])<start-4,'squad approaches '+pad);
 }
});
