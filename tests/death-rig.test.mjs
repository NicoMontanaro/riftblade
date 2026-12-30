import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {createActor} from '../dist/extraction/world.js';
import {beginFall,tickCorpse} from '../dist/extraction/balance.js';
registerHooks({resolve(specifier,ctx,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,ctx)}});
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:256,height:256,close(){}});
const T=await import('three');
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js');
const {animateOperator}=await import('../dist/extraction/operator-motion.js');
const raw=readFileSync(new URL('../dist/extraction/operative.glb',import.meta.url));
const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const skin=skinPartsFrom(gltf.scene);
for(let impact of [0,Math.PI/4,Math.PI/2,Math.PI*3/4,Math.PI,Math.PI*5/4,Math.PI*3/2,Math.PI*7/4]){
 let p=createActor(0,0,true),o=buildOperator(gltf.scene,skin,p),dt=1/60;
 for(let i=0;i<20;i++)animateOperator(o,p,i*dt,[],dt);
 p.health=0;p.hitDirection=impact;beginFall(p);
 let prev=o.joints.head.getWorldPosition(new T.Vector3());
 for(let i=0;i<100;i++){
  tickCorpse(p,dt,()=>0);animateOperator(o,p,(i+20)*dt,[],dt);o.root.updateMatrixWorld(true);
  let q=o.joints.head.getWorldPosition(new T.Vector3());
  assert.ok(q.distanceTo(prev)<.3,'no discontinuous death snap');prev=q;
 }
 assert.ok(o.deathSettled&&prev.y<.48&&prev.y>-.12,'head rests near ground: '+prev.y);
 let positions=Object.values(o.joints).map(b=>b.getWorldPosition(new T.Vector3()));

 assert.ok(positions.every(v=>Number.isFinite(v.y)&&v.y>-.15&&v.y<.85),'corpse joints within ground envelope');
}
console.log('Skinned GLTF rig: eight directional falls settle near floor without abrupt jumps.');
