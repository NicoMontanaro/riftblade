import assert from 'node:assert/strict';
import {createActor,damage} from '../dist/extraction/world.js';
import {cameraPose,traceShot} from '../dist/extraction/camera.js';
import {hitSnapshot,hitResult,shotSpread,spreadPose,reticleGap,addImpact,addStain,updateFeedback,effectLimit,stainLimit} from '../dist/extraction/feedback.js';
let p=createActor(0,0),e=createActor(.56,-5,true),before=hitSnapshot(e);damage(e,24,p);assert.equal(hitResult(before,e),'flesh');e.armor=60;before=hitSnapshot(e);damage(e,24,p);assert.equal(hitResult(before,e),'armor');e.health=1;e.armor=0;before=hitSnapshot(e);damage(e,24,p);assert.equal(hitResult(before,e),'kill');
let idle=shotSpread(p),gap=reticleGap(p,390);p.speed=6.5;p.recoil=.9;assert.ok(shotSpread(p)>idle&&reticleGap(p,390)>gap);p.aiming=true;p.speed=0;p.recoil=0;assert.ok(shotSpread(p)<idle);assert.ok(reticleGap(p,390)<=gap);
let pose=cameraPose(p,[]),actual=spreadPose(p,pose,()=>.6);assert.ok(Math.abs(Math.hypot(...actual.dir)-1)<1e-6);assert.notDeepEqual(pose.dir,actual.dir);
let wall={x:0,y:1,z:-3,w:3,h:2,d:.5},ray=traceShot(p,pose,[wall],[createActor(.56,-6,true)]);assert.equal(ray.actor,null);assert.ok(ray.blocked);
let state={impacts:[],stains:[],marks:[]};for(let i=0;i<40;i++){addImpact(state,{kind:'dust',point:[0,1,0],origin:[0,1,2],rng:()=>.5});addStain(state,0,0,0,()=>.5)}
assert.equal(state.impacts.length,effectLimit);assert.equal(state.stains.length,stainLimit);assert.equal(state.marks.length,stainLimit);
updateFeedback(state,.5);assert.equal(state.impacts.length,0);assert.equal(state.stains.length,stainLimit);updateFeedback(state,50);assert.equal(state.marks.length,0);assert.equal(state.stains.length,0);
console.log('Combat feedback: hit classification, reticle/spread coherence, wall occlusion, bounded particles, timed decals.');
