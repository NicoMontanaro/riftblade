import assert from 'node:assert/strict';
import {createActor,mapData,tickActor,freshSave} from '../dist/extraction/world.js';
import {configureEnemy,updateEnemy,route} from '../dist/extraction/enemies.js';
import {applyEncounter,paceEncounter} from '../dist/extraction/encounters.js';
import {district} from '../dist/extraction/district.js';
import {concealed,alertLevel,updateNoise} from '../dist/extraction/stealth.js';
import * as inv from '../dist/extraction/inventory.js';
const dt=1/60,r=()=>.52;
const p=createActor(-48,-9);
p.crouched=true;p.duck=1;p.speed=2;
updateNoise(p,dt);assert.ok(concealed(p)&&!p.noise);
function observer(z,yaw){
 const e=configureEnemy(createActor(-48,z,true),0,r);
 e.yaw=yaw;e.ai.scan=0;
 updateEnemy(e,p,[],[e],dt,{},r);return e;
}
assert.equal(alertLevel(p,[observer(-3,0)]),0);
assert.equal(alertLevel(p,[observer(-7,0)]),3);
p.attack='shot';updateNoise(p,dt);
assert.ok(!concealed(p));assert.equal(alertLevel(p,[observer(-3,Math.PI)]),1);
p.attack='';p.duck=0;p.speed=6;p.soundCD=0;
updateNoise(p,dt);assert.equal(alertLevel(p,[observer(-3,Math.PI)]),1);
assert.equal(alertLevel(p,[observer(-3,0)]),3);
const {solids,decor}=mapData();assert.ok(decor.some(d=>d[0]==='Reeds'));
const save=freshSave();inv.upgradeSave(save);
const doc=inv.makeCaches(district.loot,0).find(c=>c.x===-52&&c.z===-13);
const run=inv.begin(save);
const player=createActor(...district.spawn);
const team=district.foes.map(([x,z],i)=>paceEncounter(configureEnemy(applyEncounter(createActor(x,z,true),i),i,r)));
function step(input){
 tickActor(player,dt,solids,input);updateNoise(player,dt);
 for(const e of team)if(Math.hypot(player.x-e.x,player.z-e.z)<39)updateEnemy(e,player,solids,team,dt,{},r);
 assert.notEqual(alertLevel(player,team),3,'detected at '+player.x+','+player.z);
}
step({crouch:true});
for(const [x,z] of [[-48,7],[-48,-13],[doc.x,doc.z],[-63,11]]){
 for(const [a,b] of route(solids,player.x,player.z,x,z)){
  let count=0;
  while(Math.hypot(player.x-a,player.z-b)>.28){
   assert.ok(count++<90,'stuck at '+player.x+','+player.z);
   const dx=a-player.x,dz=b-player.z;
   step({x:dx*3,z:dz*3});
  }
 }
 if(x===doc.x){assert.ok(Math.hypot(x-player.x,z-player.z)<1);assert.ok(inv.collect(run,doc))}
}
for(let i=0;i<180;i++)step({});
assert.ok(Math.hypot(player.x+63,player.z-11)<2.45);
assert.ok(inv.settle(save,run,true).success);

import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,ctx,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,ctx)}});
const {natureAssets}=await import('../dist/extraction/nature.js');
const T=await import('three');
const reeds=natureAssets().Reeds;
reeds.geometry.computeBoundingBox();
assert.ok(reeds.geometry.boundingBox.max.y>1.2);
const shader={vertexShader:T.ShaderLib.basic.vertexShader};
reeds.material.onBeforeCompile(shader);
assert.ok(shader.vertexShader.includes('rootWorld'));
