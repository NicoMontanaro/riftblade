import test from 'node:test';
import assert from 'node:assert/strict';
import {createActor,tickActor,canAct,blocked,mapData,move,freshSave} from '../dist/extraction/world.js?v=161';
import {shotSpread,rangeDamage} from '../dist/extraction/feedback.js?v=161';
import {arms,mayFire,fired,reloadTime} from '../dist/extraction/cadence.js?v=161';
import * as inv from '../dist/extraction/inventory.js?v=161';
import {applyEncounter,bossPoint} from '../dist/extraction/encounters.js?v=161';
import {updateFootwork} from '../dist/extraction/footwork.js?v=161';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){return name==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(name,context)}});
const {holds,gunKind,outfitFor}=await import('../dist/extraction/field-design.js?v=161');
const dt=1/60;
const reach=(p,solids)=>Math.max(...Array.from({length:16},(_,i)=>{const q=structuredClone(p),a=i*Math.PI/8;for(let k=0;k<60;k++)tickActor(q,dt,solids,{x:Math.cos(a),z:Math.sin(a)});return Math.hypot(q.x-p.x,q.z-p.z)}));

test('a body left inside a ledge or trunk can always leave, and is eased out',()=>{
 for(const box of [{x:0,y:.61,z:0,w:1.55,h:1.22,d:1.35},{x:0,y:1.5,z:0,w:.5,h:3,d:.5}])for(const [x,z] of [[box.w/2+.05,0],[-box.w/2-.2,.1],[.1,box.d/2+.1],[box.w/2+.02,box.d/2+.02]]){
  const p=createActor(x,z);assert.ok(blocked([box],x,z,0));assert.ok(reach(p,[box])>2,'trapped at '+[x,z]);
  for(let i=0;i<30;i++)tickActor(p,dt,[box],{});assert.ok(!blocked([box],p.x,p.z,p.y),'eased out at '+[x,z]);
 }
});
test('leaving an overlap never opens a way through walls',()=>{
 const wall={x:0,y:2,z:0,w:.24,h:4,d:12},crate={x:-1.2,y:.6,z:0,w:1.2,h:1.2,d:1.2};
 for(const start of [-.2,-.3,-.45]){const p=createActor(start,2);for(let i=0;i<240;i++)tickActor(p,dt,[wall,crate],{x:1,z:Math.sin(i*.1)*.4,dash:i%50===0});assert.ok(p.x<-.1,'crossed from '+start+' to '+p.x)}
 const o={...createActor(-.4,0)};move([wall],o,.2,0);assert.ok(o.x<=-.4+1e-9);
});
test('walking off every crate in the district does not trap the player',()=>{
 const {solids}=mapData();let tried=0,stuck=0;
 for(const b of solids.filter(b=>b.solid&&b.m==='wood'&&b.h>1&&b.h<1.4).slice(0,40))for(let i=0;i<4;i++){
  const a=i*Math.PI/2+.2,p=createActor(b.x,b.z);p.y=b.y+b.h/2;
  for(let k=0;k<200&&(p.y>b.y-b.h/2+.05||!p.grounded);k++)tickActor(p,dt,solids,{x:Math.cos(a)*.5,z:Math.sin(a)*.5});
  tried++;if(reach(p,solids)<.6)stuck++;
 }
 assert.ok(tried>40,'crates '+tried);assert.equal(stuck,0);
});
test('running keeps the upper body calm without freezing it',()=>{
 for(const speed of [3.7,6.5]){const p=createActor(0,0),s={},h=[];p.speed=speed;p.vz=-speed;for(let i=0;i<240;i++){p.z-=speed*dt;const f=updateFootwork(p,s,dt,()=>0);if(i>120)h.push(f.pelvis)}
 const range=Math.max(...h)-Math.min(...h);assert.ok(range<.020&&range>.006,speed+' '+range)}
});
test('each firearm has its own cadence, reach and handling',()=>{
 const rate=(id,tap=true)=>{const p=Object.assign(createActor(0,0),{rifleId:id,gun:inv.gear[id].gun});let n=0;for(let i=0;i<600;i++){if(canAct(p,'shot')&&mayFire(p,tap)){n++;fired(p);p.attack='shot';p.attackAge=0}tickActor(p,dt,[],{})}return n/10};
 // Every weapon keeps its own rate, exact over ten seconds of fire.
 for(const id of Object.keys(arms))assert.ok(Math.abs(rate(id)*60-arms[id].rpm)<8,id+' '+rate(id)*60);
 assert.ok(rate('twins',false)<rate('twins')*.7,'a held trigger is slower on a pistol');assert.equal(rate('smg',false),rate('smg'));
 assert.deepEqual(Object.keys(arms).sort(),Object.keys(inv.gear).filter(k=>inv.gear[k].slot==='rifle').sort());
 for(const [id,a] of Object.entries(arms))assert.ok(a.load[1]>a.load[0],id);assert.ok(reloadTime({rifleId:'smg',ammo:0})>reloadTime({rifleId:'smg',ammo:3}));
 const carbine=rate('standard'),smg=rate('smg'),twins=rate('twins');
 const dps=[carbine*inv.gear.standard.damage,smg*inv.gear.smg.damage,twins*inv.gear.twins.damage];assert.ok(Math.max(...dps)/Math.min(...dps)<1.25,dps.join(' '));
 assert.equal(rangeDamage({},40),1);assert.equal(rangeDamage({falloff:15},10),1);assert.ok(rangeDamage({falloff:15},25)<.6);assert.equal(rangeDamage({falloff:15},90),.45);
 const air={weapon:'rifle',grounded:false,speed:6,dash:.1};assert.ok(shotSpread({...air,agile:true})<shotSpread(air));
 const s=freshSave();inv.upgradeSave(s);for(const [id,slot] of [['smg','rifle'],['twins','side']]){assert.ok(inv.select(s,slot,id));assert.equal(inv.gear[inv.begin(s).equipped[slot]].gun,id);assert.equal(inv.begin(s,true).equipped[slot],id);assert.ok(holds[gunKind(inv.gear[id])])}
 assert.equal(gunKind({}),'carbine');
});
test('enemies use two plain outfits and mixed firearms; boss and player are unchanged',()=>{
 const seen=new Set(),guns=new Set();for(let i=0;i<16;i++){const e=applyEncounter(createActor(0,0,true),i);seen.add(outfitFor(e));if(e.weapon==='rifle')guns.add(e.gun)}
 assert.deepEqual([...seen].sort(),['irregular','regular']);assert.deepEqual([...guns].sort(),['carbine','smg']);
 assert.equal(outfitFor(applyEncounter(createActor(...bossPoint,true),0)),null);assert.equal(outfitFor(createActor(0,0)),null);
});
