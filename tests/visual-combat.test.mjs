import assert from 'node:assert/strict';
import {signStyle,paintSign} from '../dist/extraction/signage.js';
import {beginFall,fallPose,tickCorpse,CORPSE_TIME} from '../dist/extraction/balance.js';
import {addStain,stainScale,addImpact,updateFeedback} from '../dist/extraction/feedback.js';
import {mapData,createActor} from '../dist/extraction/world.js';
const rng=()=>.5;
let signs=mapData().signs;
for(let [text,x,y,z] of signs){let d=signStyle(text,x,y,z);assert.ok(d.width<=3.5&&d.height<=.55&&d.centerY>0);assert.ok(d.mounted||d.postCount>0);}
assert.ok(signStyle('UMBRAL',0,1.8,-10).postCount===2);
let calls=0,g=new Proxy({measureText:s=>({width:s.length*15}),createLinearGradient:()=>({addColorStop(){}})},{get(o,k){return k in o?o[k]:(...args)=>{calls++}}});
for(let [text,x,y,z] of signs)paintSign(g,text,signStyle(text,x,y,z).type);
assert.ok(calls>1000,'sign art generated for all locations');
let variants=[];
for(let angle of [0,Math.PI/2,Math.PI]){
 let p=createActor(0,0,true);p.health=0;p.hitDirection=angle;p.hitStrength=.8;p.vz=4;beginFall(p);variants.push(p.deathProfile.variant);
 let prev=0;
 for(let i=0;i<80;i++){tickCorpse(p,1/60,()=>0);let f=fallPose(p);assert.ok(f.angle>=prev-1e-6&&f.angle<=1.48&&f.hipY>=.20);prev=f.angle;}
 assert.ok(fallPose(p).settled&&p.corpseGrounded&&p.deathAge<CORPSE_TIME);
}
assert.equal(new Set(variants).size,3);
let air=createActor(0,0,true);air.y=4;air.vy=1;air.health=0;beginFall(air);
for(let i=0;i<20;i++)tickCorpse(air,1/60,()=>0);
assert.equal(air.corpseGrounded,false);assert.ok(!fallPose(air).settled);
for(let i=0;i<120;i++)tickCorpse(air,1/60,()=>0);
assert.ok(air.corpseGrounded&&fallPose(air).settled);
let state={stains:[],marks:[],impacts:[]};
addStain(state,0,.035,0,rng,{pool:true});
addStain(state,0,.035,0,rng,{melee:true});
let initial=stainScale(state.stains[0]);updateFeedback(state,3);assert.ok(stainScale(state.stains[0])>initial*2.5);assert.equal(stainScale(state.stains[1]),state.stains[1].size);
addImpact(state,{kind:'kill',point:[0,1,0],origin:[0,1,2],rng});assert.ok(state.impacts[0].particles.every(p=>p.vz<0));
console.log('Sign dimensions, supported post signs, directional collapse, gravity, pool growth and blood particle direction passed.');
