import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor,blocked,bodyTop} from '../dist/extraction/world.js';
import {campSites,openCamps,campCrew,ACTIVE} from '../dist/extraction/camps.js';
import {configureEnemy,updateEnemy,hearAt,route} from '../dist/extraction/enemies.js';
import * as mod from '../dist/extraction/mods.js';
import * as nade from '../dist/extraction/grenades.js';
import * as quest from '../dist/extraction/missions.js';
import {strike,AMBUSH} from '../dist/extraction/combat.js';
import {unaware,updateNoise} from '../dist/extraction/stealth.js';
import {gear} from '../dist/extraction/inventory.js';
const data=mapData(),S=data.solids,rng=(s=7)=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
const guard=(c,i=0)=>{const e=createActor(c.x,c.z,true);Object.assign(e,{role:c.role,weapon:c.weapon});configureEnemy(e,i,rng(i+3));e.ai.post={...c.post};e.yaw=c.post.yaw;e.rest=['sit','sleep'].includes(c.post.act)?c.post.act:'';e.ai.settled=true;return e};

test('camp posts and chests stand on free, reachable ground',()=>{
 for(const c of campSites){
  for(const m of campCrew(c)){assert.ok(!blocked(S,m.x,m.z,.1,.34),c.id+' '+m.x+','+m.z);assert.ok(c.water||route(S,-32,17,m.x,m.z).length>0,c.id)}
  const [x,z]=[c.x+c.chest[0],c.z+c.chest[1]];assert.ok(!blocked(S,x,z,.1,.4),c.id+' caja');assert.ok(c.water||route(S,-32,17,x,z).length>0);
 }
});
test('the occupied camps rotate between raids',()=>{
 const seen=new Set();for(let run=0;run<18;run++){const on=openCamps(run).filter(c=>c.occupied);assert.equal(on.length,ACTIVE);on.forEach(c=>seen.add(c.id))}
 assert.equal(seen.size,campSites.length);assert.ok(openCamps(3,true).every(c=>c.occupied));
});
test('a sleeper ignores sight and soft steps, but wakes to a gunshot',()=>{
 const site=campSites.find(c=>c.id==='descanso'),e=guard(campCrew(site)[0]),p=createActor(e.x+2,e.z);p.weapon='rifle';
 const step=(n,noise)=>{for(let i=0;i<n;i++){p.noise=noise;updateEnemy(e,p,S,[e],1/60,{},rng(5))}};
 step(240,3);assert.equal(e.rest,'sleep');assert.ok(unaware(e));assert.ok(bodyTop(e)<.6);
 step(1,22);assert.equal(e.rest,'');assert.ok(!unaware(e));assert.ok(e.ai.react>1);
});
test('seated troops return to the fire after a false alarm',()=>{
 const e=guard(campCrew(campSites[0])[0]),p=createActor(0,40),home=[e.x,e.z];hearAt([e],e.x+5,e.z+4,20);assert.equal(e.rest,'');
 for(let i=0;i<60*25;i++){p.noise=0;updateEnemy(e,p,S,[e],1/60,{},rng(i))}
 assert.equal(e.rest,'sit');assert.ok(Math.hypot(e.x-home[0],e.z-home[1])<1);
});
test('a silencer cuts the noise of a shot and attachments never stack',()=>{
 const p=createActor(0,0),r=gear.standard;p.reserve=50;mod.fitWeapon(p,r,new Set(mod.modIds));const once={...p};mod.fitWeapon(p,r,new Set(mod.modIds));
 for(const k of ['mag','rifleDamage','gunSpread','gunKick'])assert.equal(p[k],once[k]);
 assert.equal(p.mag,25);p.attack='shot';p.attackAge=.01;updateNoise(p,1/60);assert.ok(p.noise<10);
 p.ammo=25;mod.fitWeapon(p,r,new Set());assert.equal(p.ammo,18);assert.equal(p.reserve,57);
 const s={stock:{metal:9,circuits:9,supplies:9},levels:{},mods:{}};assert.ok(mod.buildMod(s,'extmag'));assert.ok(!mod.buildMod(s,'extmag'));assert.ok(!mod.buildMod(s,'silencer'));
 assert.deepEqual(mod.keepMods(s,{cargo:[{mod:'silencer'},{mod:'extmag'},{}]}),['silencer']);
});
test('surprise cuts hit harder than open combat',()=>{
 const hit=ambush=>{const p=createActor(0,0),e=createActor(0,-1.2,true);e.health=e.maxHP=500;p.attack='slash';p.weapon='katana';p.ambush=ambush?new Set([e]):null;let n=0;for(let t=0;t<.5;t+=1/60){p.attackAge=t;for(const h of strike(p,[e],[]))n+=h.amount}return n};
 assert.ok(hit(false)>0);assert.ok(Math.abs(hit(true)/hit(false)-AMBUSH)<.05);
});
test('grenades bounce, stay above ground and respect cover',()=>{
 const p=createActor(0,0);p.pitch=0;const wall={x:0,y:1,z:-6,w:8,h:2,d:.5},g=nade.throwFrom(p);
 while(g.fuse>0){nade.tickGrenade(g,1/60,[wall]);assert.ok(g.y>=.069);assert.ok(g.z>-5.75||g.y>2)}
 const boom={x:0,y:.07,z:-5},near=createActor(0,-3.5,true),hidden=createActor(0,-7,true);
 assert.ok(nade.blastDamage(boom,near,[wall])>70);assert.equal(nade.blastDamage(boom,hidden,[wall]),0);assert.ok(nade.blastDamage(boom,hidden,[])>50);
});
test('every kind of mission appears, can be won and can expire',()=>{
 for(const kind of ['hunt','supply','signal','camp'])for(const win of [true,false]){
  const r=rng(kind.length*7+win),p=createActor(0,0),camps=openCamps(1),m=quest.freshMissions();m.offset=0;m.turn=['hunt','supply','signal','camp'].indexOf(kind);m.wait=0;let got=false;
  const world={squad:s=>s.map(([x,z])=>createActor(x,z,true)),crate:([x,z])=>({x,z}),holds:()=>got};
  let ev=null;for(let i=0;i<400&&!ev;i++)ev=quest.tickMissions(m,p,S,camps,world,1/60,r);
  assert.equal(ev,'new',kind);const a=m.active;assert.equal(a.kind,kind);assert.ok(quest.missionLabel(m,p).length>5);
  if(win){got=true;if(a.target)a.target.health=0;if(kind==='camp')camps.find(c=>c.id===a.id).cleared=true;p.x=a.x;p.z=a.z}else if(kind==='signal'){p.x=0;p.z=40}
  ev=null;for(let i=0;i<60*(quest.LIMIT+30)&&ev!=='done'&&ev!=='expired';i++)ev=quest.tickMissions(m,p,S,camps,world,1/60,r);
  assert.equal(ev,win?'done':'expired',kind);assert.equal(m.done,+win);
 }
});
test('fresh squads arrive only when few troops remain, away from the player',()=>{
 const p=createActor(0,0),m=quest.freshMissions(),r=rng(3);let entry=null;
 for(let i=0;i<60*90&&!entry;i++)entry=quest.squadEntry(m,p,[],S,1/60,r);
 assert.ok(entry);for(const [x,z] of entry.spots)assert.ok(Math.hypot(x,z)>28&&!blocked(S,x,z,.1,.34));
 const crowd=Array.from({length:quest.MIN_FOES},()=>({health:1,x:4,z:4}));for(let i=0;i<60*60;i++)assert.equal(quest.squadEntry(m,p,crowd,S,1/60,r),null);
});
