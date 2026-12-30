import assert from 'node:assert/strict';
import {framePacer,graphicsController} from '../dist/extraction/graphics.js';
import {mapData} from '../dist/extraction/world.js';
import {rayBox,worldHit} from '../dist/extraction/camera.js';
const paced=(hz,target,jitter=false)=>{
 let p=framePacer(target),now=0,draws=0,intervals=[];
 for(let i=0;i<hz*8;i++){now+=1000/hz*(jitter?(i%2?.86:1.14):1);let dt=p.frame(now);if(dt&&i>hz){draws++;intervals.push(dt)}}
 return {draws,intervals};
};
let a=paced(60,60,true);assert.equal(a.draws,60*7-1);assert.ok(a.intervals.every(n=>n<20));
a=paced(120,60);assert.ok(Math.abs(a.draws-420)<=1);assert.ok(a.intervals.every(n=>Math.abs(n-1000/60)<.001));
a=paced(60,30,true);assert.ok(Math.abs(a.draws-210)<=1);assert.ok(a.intervals.every(n=>Math.abs(n-1000/30)<.01));
let g=graphicsController('auto');for(let i=0;i<100;i++)g.sample(35);let low=g.scale;for(let i=0;i<400;i++)g.sample(12,false);assert.ok(g.scale<=low,'no resolution increases while moving');
let {solids}=mapData(),seed=124;const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
for(let i=0;i<350;i++){
 const origin=[rnd()*170-85,rnd()*4,rnd()*170-85],angle=rnd()*Math.PI*2,d=[Math.sin(angle),0,Math.cos(angle)],limit=i%2?4:45,pad=.15;
 let expected=limit;for(let b of solids){let hit=rayBox(origin,d,[b.x-b.w/2-pad,b.y-b.h/2-pad,b.z-b.d/2-pad],[b.x+b.w/2+pad,b.y+b.h/2+pad,b.z+b.d/2+pad],expected);if(hit!==null)expected=hit}
 assert.ok(Math.abs(worldHit(origin,d,solids,limit,pad)-expected)<1e-8);
}
console.log('Native 60 Hz frame scheduling, even 120 Hz decimation, battery cadence and 350 spatial ray comparisons passed.');
