import test from 'node:test';
import assert from 'node:assert/strict';
import {createActor,tickActor,canAct,phase} from '../dist/extraction/world.js?v=150';
import {strike} from '../dist/extraction/combat.js?v=150';
import * as combo from '../dist/extraction/combo.js?v=150';
import {earnXP} from '../dist/extraction/progression.js';
const dt=1/60;
const cut=p=>Object.assign(p,{weapon:'katana',attack:'slash',attackAge:0,slashHits:new Set(),lastSlashAge:.13,slashSide:-(p.slashSide||-1)});
function until(p,foes,test,input={},limit=90){for(let i=0;i<limit;i++){tickActor(p,dt,[],input);strike(p,foes,[]);if(test())return i+1}assert.fail('timeout')}

test('only a connected cut can be cancelled in its active frames',()=>{
 for(const [foes,expected] of [[[createActor(0,-1.5,true)],true],[[],false]]){
  const p=cut(createActor(0,0));foes.forEach(e=>e.health=e.maxHP=999);
  until(p,foes,()=>p.attackAge>=.2);assert.equal(phase(p),'active');
  for(const next of ['dash','jump','guard'])assert.equal(canAct(p,next),expected,next);
  assert.equal(canAct(p,'slash'),false);
 }
 const e=cut(createActor(0,0,true));e.attackAge=.18;e.slashHits.add({});assert.equal(canAct(e,'dash'),false,'enemies stay committed');
 const w=cut(createActor(0,0));assert.equal(canAct(w,'dash'),false,'windup stays committed');
});
test('cut, step, cut is faster than waiting, spends stamina and is bounded',()=>{
 const foe=createActor(0,-1.5,true);foe.health=foe.maxHP=99999;
 const p=cut(createActor(0,0));let t=until(p,[foe],()=>canAct(p,'dash'));
 const energy=p.energy;tickActor(p,dt,[],{dash:true,x:1});t++;
 assert.ok(p.dashCancel&&p.dash>0&&p.evasion==='slide'&&p.energy<energy);assert.equal(p.attack,'');
 t+=until(p,[],()=>canAct(p,'slash'));
 assert.ok(t*dt<.40&&t*dt>.20,'second cut after '+t*dt);
 cut(p);until(p,[Object.assign(createActor(p.x,p.z-1.4,true),{health:999})],()=>canAct(p,'jump'));
 assert.ok(p.dashCooldown>0,'steps cannot be chained without pause');
 const r=createActor(0,0);tickActor(r,dt,[],{dash:true});assert.equal(r.evasion,'roll');assert.ok(!r.dashCancel&&!canAct(r,'slash'));
});
test('varied movement ranks up; repetition does not reach the top',()=>{
 const p=createActor(0,0);p.grounded=false;const varied=combo.freshCombo(),same=combo.freshCombo();let t=0;
 const routes=[['wall','kick'],['dive'],['cancel','jump'],['wall','dive'],['kick','cancel'],['jump','dive']];
 for(const moves of routes){t+=1;for(const m of moves)combo.addMove(varied,m,t);combo.landHit(varied,p,{melee:true,time:t})}
 const q=createActor(0,0);for(let i=0;i<6;i++)combo.landHit(same,q,{melee:true,time:i});
 assert.ok(varied.rank>=3,'rank '+varied.rank);assert.ok(same.rank<=1,'rank '+same.rank);
 assert.equal(combo.styleBonus(varied),.04*varied.rank);assert.ok(combo.energyRefund({rank:4})<12,'a refund never pays for the whole step');
 const before=varied.rank;combo.takeHit(varied);assert.equal(varied.rank,before-1);assert.equal(varied.best,before);
 for(let i=0;i<60*4;i++)combo.tickCombo(varied,dt);assert.equal(varied.hits,0);assert.equal(varied.rank,0);
});
test('movement is read from the real simulation and stale moves expire',()=>{
 const wall={x:1.05,y:4,z:0,w:.6,h:8,d:14},c=combo.freshCombo(),p=createActor(0,0);let time=0;
 const step=(input,n=1)=>{for(let i=0;i<n;i++){const old={dash:p.dash,kick:p.kick,wall:p.wall,jumps:p.jumps};tickActor(p,dt,[wall],input);time+=dt;combo.observe(c,p,old,time)}};
 step({jump:true,x:1});step({x:1},8);step({jump:true,x:.7,z:-.7});step({x:.7,z:-.7},12);step({jump:true,x:-1});step({dash:true,x:-1});
 const names=c.moves.map(m=>m.name);for(const n of ['wall','kick','dive'])assert.ok(names.includes(n),n+' '+names);
 combo.landHit(c,p,{melee:true,time});assert.match(c.label,/IMPULSO AÉREO \+ CORTE/);
 const s=combo.freshCombo();combo.addMove(s,'wall',0);combo.landHit(s,p,{time:5});assert.equal(s.label,'DISPARO');
});
test('style pays XP only when the raid is extracted',()=>{
 const report={success:true,kills:1,used:0,completed:false,style:3};
 assert.equal(earnXP({xp:0},report).gain,110);assert.equal(earnXP({xp:0},{...report,success:false}).gain,8);
});
