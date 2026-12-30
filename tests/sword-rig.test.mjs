import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {createActor,mapData} from '../dist/extraction/world.js';
import {mountedSign} from '../dist/extraction/signage.js';
import {strike} from '../dist/extraction/combat.js';
registerHooks({resolve(specifier,ctx,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,ctx)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:256,height:256,close(){}});
const T=await import('three');
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js');
const {animateOperator}=await import('../dist/extraction/operator-motion.js');
const {TIP}=await import('../dist/extraction/machete.js');
const {cutAnchor,updateBladeTrail,releaseBladeEffects}=await import('../dist/extraction/blade-effects.js');
const raw=readFileSync(new URL('../dist/extraction/operative.glb',import.meta.url));
const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
let skin=skinPartsFrom(gltf.scene),p=createActor(0,0),o=buildOperator(gltf.scene,skin,p);p.weapon='katana';
let scene=new T.Scene();scene.add(o.root);
const dt=1/120;
for(let i=0;i<40;i++)animateOperator(o,p,i*dt,[],dt);
for(let side of [-1,1]){
 p.slashSide=side;p.slashSerial=(p.slashSerial||0)+1;p.attack='slash';let last=null,active=0;
 for(let i=0;i<59;i++){
  p.attackAge=i*dt;animateOperator(o,p,(40+i)*dt,[],dt);o.root.updateMatrixWorld(true);
  let tip=o.sword.localToWorld(new T.Vector3(...TIP)),grip=o.sword.localToWorld(new T.Vector3());
  assert.ok(Math.abs(tip.distanceTo(grip)-Math.hypot(...TIP))<.002,'blade stays rigid');
  assert.ok(grip.distanceTo(o.joints.armL.getWorldPosition(new T.Vector3()))<.60,'sword grip remains anatomically reachable');
  if(last)assert.ok(tip.distanceTo(last)<.33,'no sword snap '+tip.distanceTo(last));
  last=tip;updateBladeTrail(o,p,scene);if(o.trail?.mesh.visible)active++;
 }
 assert.ok(active>5&&!o.trail.mesh.visible);
 p.attack='';animateOperator(o,p,1,[],dt);
}
releaseBladeEffects(o,scene);
p.weapon='rifle';for(let i=0;i<40;i++)animateOperator(o,p,2+i*dt,[],dt);
let anchors=0;
for(let i=0;i<8;i++){let h=cutAnchor(o,p,{direction:i*Math.PI/4,height:1.19});if(h){anchors++;assert.ok(Math.hypot(h.point.x,h.point.z)<.51&&h.point.y>.9);}}
console.log('Actual mesh cut anchors:',anchors,'/ 8');assert.ok(anchors>=6);
let d=mapData(),mounted=d.signs.filter(a=>mountedSign(a,d.items));assert.ok(mounted.length>3&&mounted.length<d.signs.length);assert.ok(!mounted.some(a=>/^PARCELA|^EXTRACCIÓN$/.test(a[0])));
assert.equal(mountedSign(['TEST',0,3,0,0],[]),null);
let a=createActor(0,0),e=createActor(0,-1.5,true);a.attack='slash';a.slashSide=1;a.attackAge=.13;assert.equal(strike(a,[e],[]).length,0);a.attackAge=.18;assert.equal(strike(a,[e],[]).length,1);a.attackAge=.23;assert.equal(strike(a,[e],[]).length,0);
console.log('Sword rig: continuous grip and tip, bounded trail, mesh cut anchor, physically mounted signage and one damage event per swept target.');
