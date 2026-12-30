import assert from 'node:assert/strict';
import {createActor,mapData,blocked} from '../dist/extraction/world.js';
import {configureEnemy,updateEnemy,route,turnToward} from '../dist/extraction/enemies.js';
const rng=()=>.53, data=mapData(),solids=data.solids,dt=1/60;
let e=configureEnemy(createActor(0,10,true),0,rng),p=createActor(0,-5);e.yaw=0;let max=0,turned=0;
for(let i=0;i<600;i++){let yaw=e.yaw;updateEnemy(e,p,solids,[e],dt,{},rng);max=Math.max(max,e.speed);turned=Math.max(turned,Math.abs(Math.atan2(Math.sin(e.yaw-yaw),Math.cos(e.yaw-yaw))));assert.equal(e.dash,0);assert.ok(e.y<=0&&e.y>-.63)}
assert.ok(max<=3.51,'enemy max speed');assert.ok(max>=1,'enemy moves');assert.ok(turned<=2.8*dt+.001,'bounded turn');
e=configureEnemy(createActor(0,-6,true),0,rng);e.yaw=0;p=createActor(0,-13);let fire=0,first=-1,pace=0;
for(let i=0;i<300;i++)updateEnemy(e,p,solids,[e],dt,{shoot(){pace=Math.max(pace,e.speed);if(first<0)first=i;fire++;return true}},rng);
assert.ok(first>30,'reaction and aim delay');assert.ok(fire>0,'enemy can fire');assert.ok(fire<20,'enemy does not spam: '+fire);assert.ok(pace<1,'stops to aim');
assert.ok(Math.abs(turnToward(3.1,-3.1,.02)-3.12)<.000001,'shortest turn');
let path=route(solids,-9,2,-2,-8);assert.ok(path.length>3);for(let [x,z] of path)assert.equal(blocked(solids,x,z,.12,.44),false);
console.log('Enemy simulation passed: peak speed',max.toFixed(2),'m/s; first shot', (first/60).toFixed(2),'s; path',path.length,'nodes.');
