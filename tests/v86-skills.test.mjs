import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as craft from '../dist/extraction/skills.js?v=150';import * as rod from '../dist/extraction/fishing.js?v=150';
import {mapData,blocked,freshSave} from '../dist/extraction/world.js?v=150';import {depthAt} from '../dist/extraction/relief.js?v=150';
import {chooseAction} from '../dist/extraction/action.js?v=150';import {plusPrice} from '../dist/extraction/upgrades.js?v=150';import {folk} from '../dist/extraction/folk.js?v=150';
import {dress} from '../dist/extraction/outfits.js?v=150';import {shotSpread} from '../dist/extraction/feedback.js?v=150';
const fresh=()=>craft.normalizeSkills({world:{clock:100},help:{meal:0,mealUntil:0}});
test('practice raises levels, one report per level, and stops at the top',()=>{
 const s=fresh();assert.equal(craft.level(s,'pesca'),1);assert.equal(craft.practise(s,'pesca',craft.need(2)-1),0);assert.equal(craft.practise(s,'pesca',1),2);
 craft.practise(s,'pesca',1e9);assert.equal(craft.level(s,'pesca'),craft.TOP);assert.equal(craft.progress(s,'pesca'),1);assert.equal(craft.practise(s,'nada',5),0);
 for(let l=2;l<=craft.TOP;l++)assert.ok(craft.need(l)>craft.need(l-1));
});
test('damaged saves are repaired',()=>{const s=craft.normalizeSkills({skills:{pesca:'x',machete:-4,otra:9},larder:{raw:{boga:1e6,dorado:-2}}});assert.equal(s.skills.pesca,0);assert.equal(s.skills.machete,0);assert.ok(!('otra' in s.skills));assert.equal(s.larder.raw.boga,craft.STOCK);assert.equal(s.larder.raw.dorado,0);assert.equal(craft.portions(s),0)});
test('a beginner plays exactly as before and an expert better, within limits',()=>{
 assert.equal(craft.aim(1),0);assert.equal(craft.edge(1),0);assert.equal(craft.steady(1),1);assert.equal(craft.quiet(1),1);assert.equal(craft.bandage(1),35);
 assert.ok(craft.aim(50)<=.2&&craft.edge(50)<=.25&&craft.quiet(50)>=.6-1e-9);const p={weapon:'rifle',grounded:true};assert.ok(shotSpread({...p,steady:craft.steady(50)})<shotSpread(p));
 const s=fresh();assert.deepEqual(plusPrice(s,'carbine')??null,plusPrice({},'carbine')??null);
});
test('only fish within reach of the hand bite',()=>{for(const l of [1,4,5,12,42])for(let i=0;i<60;i++)assert.ok(craft.bite(l,()=>(i*.137)%1).level<=l);assert.equal(craft.bite(1).id,'mojarra')});
test('raw, roasted, eaten: nothing is duplicated',()=>{
 const s=fresh();assert.equal(craft.cook(s,'boga'),null);craft.store(s,'raw','boga');const r=craft.cook(s,'boga',()=>.99);assert.ok(!r.burnt);assert.equal(craft.portions(s,'raw'),0);assert.equal(craft.portions(s),1);
 assert.equal(craft.eat(s,0),null);assert.equal(craft.eat(s,10).id,'boga');assert.equal(craft.portions(s),0);assert.equal(craft.eat(s,10),null);
 craft.store(s,'raw','boga');assert.ok(craft.cook(s,'boga',()=>0).burnt);assert.equal(craft.portions(s),0);
 craft.store(s,'cooked','dorado');assert.equal(craft.feast(s,'dorado'),30);assert.equal(s.help.meal,30);assert.ok(s.help.mealUntil>s.world.clock);
});
test('rods stand on dry reachable ground with water in front',()=>{
 const {solids}=mapData(freshSave().levels),list=rod.rods(solids);assert.ok(list.length>=14,'hay '+list.length);
 for(const s of list){assert.ok(!blocked(solids,s.x,s.z,.1,.5),s.id);assert.ok(depthAt(s.x,s.z)<.05,s.id);assert.ok(depthAt(s.fx,s.fz)>.1,s.id);assert.ok(Math.hypot(s.x-s.fx,s.z-s.fz)<6,s.id)}
});
test('the pull comes once, the window closes, and leaving loses it',()=>{
 const spot={x:0,z:0},p={x:0,z:0,health:9},run=()=>{const f=rod.cast(spot,1,()=>.5),seen=[];for(let i=0;i<900;i++){const r=rod.tickFishing(f,p,1/60);if(r!=='wait')seen.push(r);if(r==='lost')break}return seen};
 assert.deepEqual(run(),['bite','lost']);assert.equal(rod.tickFishing(rod.cast(spot,1),{...p,x:5},1/60),'left');assert.equal(rod.tickFishing(rod.cast(spot,1),p,1/60,true),'left');
});
test('reloading wins over a rod until the line is out',()=>{const p={weapon:'rifle',reserve:9,ammo:3,mag:18},c={type:'fish'};assert.equal(chooseAction(p,c),'reload');assert.equal(chooseAction(p,c,{busy:true}),'use');assert.equal(chooseAction({...p,ammo:18},c),'use')});
test('every piece the women wear exists in their files',()=>{
 const names=f=>{const b=readFileSync(new URL('../dist/extraction/agent/'+f,import.meta.url));return JSON.parse(b.subarray(20,20+b.readUInt32LE(12))).meshes.map(m=>m.name)},have=new Set([...names('mujer.glb'),...names('pelo-mujer.glb')]),she=folk.filter(f=>f.look.body==='mujer');
 assert.equal(she.length,6);for(const f of she)for(const d of dress(f.look))assert.ok(have.has(d.mesh),f.id+' '+d.mesh);
 for(const hair of ['largo','trenza','colita'])for(const d of dress({...she[0].look,hair}))assert.ok(have.has(d.mesh),d.mesh);
});
