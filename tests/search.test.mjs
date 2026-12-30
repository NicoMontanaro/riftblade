import assert from 'node:assert/strict';
import {createActor,blocked} from '../dist/extraction/world.js';
import {configureEnemy,updateEnemy} from '../dist/extraction/enemies.js';
const rng=()=>.53,dt=1/60;
function guard(x=0,i=0){
 const e=configureEnemy(createActor(x,3,true),i,rng);
 e.yaw=0;e.ai.scan=0;return e;
}
function run(team,p,solids,n,actions={}){
 for(let i=0;i<n;i++)for(const e of team){
  updateEnemy(e,p,solids,team,dt,actions,rng);
  assert.ok(!blocked(solids,e.x,e.z,e.y+.31));
 }
}
const barrier=[{x:0,z:-3,y:.51,h:1.02,w:2,d:.55}];
const p=createActor(0,-4),e=guard();
run([e],p,barrier,60);assert.ok(e.ai.seen);
e.ai.windup=.319;e.cd=0;e.ai.scan=.27;
p.duck=1;p.crouched=true;
run([e],p,barrier,1,{shoot(){assert.fail('shot after losing sight')}});
assert.ok(!e.ai.seen&&e.ai.windup===0);
run([e],p,barrier,50);
assert.equal(e.ai.mode,'flank');assert.ok(e.ai.flank);
run([e],p,barrier,260);assert.ok(e.ai.seen,'can reacquire on the open side');
// Two different trajectories behind the wall must produce identical enemy motion.
function escape(side){
 const s=guard(),player=createActor(0,-4),wall=[{x:0,z:-3,y:1.1,h:2.2,w:30,d:.12}];
 run([s],player,[],60);
 const history=[];
 for(let i=0;i<340;i++){
  player.x=side*Math.min(6,i/40);player.z=-4-i/80;
  run([s],player,wall,1,{shoot(){assert.fail('shot through thin wall')}});
  history.push([s.x,s.z,s.yaw,s.pitch,s.ai.mode]);
 }
 assert.equal(s.ai.mode,'patrol');assert.equal(s.ai.last,null);
 return history;
}
assert.deepEqual(escape(-1),escape(1));
const team=[guard(-.8),guard(.8,1)];
p.duck=0;run(team,p,barrier,60);p.duck=1;run(team,p,barrier,44);
// Partners still fan out: each one heads for a different side.
const sides=team.map(e=>(e.ai.flank||e.ai.tac?.goal)?.[0]);
assert.ok(sides[0]*sides[1]<0,'both went the same way: '+sides);
const rear=guard(),behind=createActor(0,5);
rear.ai.memory=3;rear.ai.last=[0,-5];
run([rear],behind,[],15);assert.ok(!rear.ai.seen);
const hiding=guard();
hiding.ai.coverGoal=[0,3];hiding.ai.coverTimer=.8;
run([hiding],p,[],25);assert.equal(hiding.duck,1);
run([hiding],p,[],50);assert.equal(hiding.duck,0);
