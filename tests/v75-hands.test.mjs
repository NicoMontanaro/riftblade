import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.js';
import {defaultLook} from '../dist/extraction/outfits.js';
import {registerHooks} from 'node:module';
import {createActor,tickActor} from '../dist/extraction/world.js';
registerHooks({resolve(name,context,next){return name==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(name,context)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js'),{setAgent}=await import('../dist/extraction/agent.js?v=161'),{grips,handPoses}=await import('../dist/extraction/hands.js?v=161');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js?v=161'),{animateOperator}=await import('../dist/extraction/operator-motion.js?v=161');
const load=async f=>{const b=readFileSync(new URL('../dist/extraction/'+f+'.glb',import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene};
setAgent(await load('agent/agent'),null);const base=await load('operative'),gun=await load('field-carbine');
const make=()=>{const p=createActor(0,0);p.look={...defaultLook};return [p,buildOperator(base,skinPartsFrom(base),p,m=>m,[],gun)]};
const at=(o,j,v=new T.Vector3())=>v.clone().applyMatrix4(o.joints[j].matrixWorld);

const play=(p,o,n,input,each)=>{for(let i=0;i<n;i++){tickActor(p,1/120,[],input);if(input.guard)p.guard=true;p.visualYaw??=p.yaw;animateOperator(o,p,i/120,[],1/120);o.root.position.set(p.x,p.y,p.z);o.root.updateMatrixWorld(true);if(i>n/2)each?.(i)}};
const curl=(o,s,f)=>[1,2,3].reduce((a,q)=>a+2*Math.acos(Math.min(1,Math.abs(o.joints['f'+f+q+s].quaternion.w))),0);
test('every pose has sixteen finite, human angles',()=>{
 for(const v of [...Object.values(handPoses),...Object.values(grips).flatMap(g=>Object.values(g).map(h=>h.pose))]){assert.equal(v.length,16);for(const [i,a] of v.entries())assert.ok(Number.isFinite(a)&&a>=-.36&&a<=1.61,i+' '+a)}
});
test('the hand closes on the grip and the index waits outside the trigger',()=>{
 const [p,o]=make();play(p,o,120,{x:0,z:0});for(const f of [3,4,5])assert.ok(curl(o,'L',f)>1.4,'dedo '+f);assert.ok(curl(o,'L',2)<.6);
 p.aiming=true;play(p,o,120,{x:0,z:0});assert.ok(curl(o,'L',2)>1.2,'índice en el gatillo');
});
test('the machete handle stays inside the fist and the free hand never crosses the blade',()=>{
 for(const [z,aim,guard] of [[0,0,0],[-1,0,0],[0,1,0],[0,0,1]]){
  const [p,o]=make();p.weapon='katana';p.aiming=!!aim;let worst=0,second=9;
  play(p,o,360,{x:0,z,guard:!!guard},()=>{const hilt=k=>o.sword.localToWorld(new T.Vector3(0,.034,k));worst=Math.max(worst,hilt(.23).distanceTo(at(o,'handL',o.palm.L)));if(aim||guard){second=Math.min(second,hilt(.15).distanceTo(at(o,'handR',o.palm.R)))}});
  if(guard)assert.ok(p.guard);
  assert.ok(worst<.03,`palma ${worst}`);if(aim||guard)assert.ok(second>.12,`mano libre ${second}`);
 }
});
test('running, the free hand swings in front of the body with the elbow bent',()=>{
 const [p,o]=make();p.weapon='katana';const z=[],bend=[];play(p,o,360,{x:0,z:-1},()=>{const h=o.torso.worldToLocal(at(o,'handR')),e=at(o,'foreR'),s=at(o,'armR'),w=at(o,'handR');z.push(h.z);bend.push(s.clone().sub(e).angleTo(w.sub(e)))});
 assert.ok(z.reduce((a,b)=>a+b)/z.length>.05);assert.ok(Math.min(...z)>-.16,Math.min(...z)+'');assert.ok(Math.max(...bend)<2.5,Math.max(...bend)+'');
});
