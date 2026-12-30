import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.js';
import {wardrobe,normalizeLook,wear,dress,defaultLook} from '../dist/extraction/outfits.js';
const dir=new URL('../dist/extraction/agent/',import.meta.url),glb=readFileSync(new URL('agent.glb',dir)),n=glb.readUInt32LE(12),doc=JSON.parse(glb.subarray(20,20+n)),hair=readFileSync(new URL('pelo.glb',dir)),hairDoc=JSON.parse(hair.subarray(20,20+hair.readUInt32LE(12))),names=new Set([...doc.meshes,...hairDoc.meshes].map(m=>m.name));
test('every wardrobe choice has its mesh and textures',()=>{
 for(const [slot,{options}] of Object.entries(wardrobe))for(const id of Object.keys(options))for(const base of [{},{face:'sin',head:'pelo'},{face:'sin',head:'gorra',beard:'larga'},{bottom:'bermuda',top:'remera'}])
  for(const d of dress({...defaultLook,...base,[slot]:id})){assert.ok(names.has(d.mesh),d.mesh);if(d.map)assert.ok(existsSync(new URL(d.map+'.webp',dir)),d.map);if(d.normal)assert.ok(existsSync(new URL((d.normal===true?d.map:d.normal)+'-n.webp',dir)),d.mesh)}
});
test('looks saved by earlier versions and broken ones recover',()=>{
 assert.deepEqual(normalizeLook({look:{top:'corta',bottom:'largo',head:'casco'}}).look,{...defaultLook,top:'remera',bottom:'cargo',head:'casco'});
 assert.deepEqual(normalizeLook({look:{top:'toString',vest:7}}).look,defaultLook);
 const s=normalizeLook({});assert.ok(wear(s,'shoes','tenis'));assert.equal(s.look.shoes,'tenis');assert.ok(!wear(s,'constructor','x'));assert.ok(!wear(s,'top','toString'));
});
test('the skeleton adds wrists and toes and soles rest on the ground',()=>{
 const joints=doc.skins[0].joints.map(i=>doc.nodes[i].name);assert.equal(joints.length,47);for(const s of ['L','R'])for(let f=1;f<6;f++)for(let q=1;q<4;q++)assert.ok(joints.includes(`f${f}${q}${s}`));for(const k of ['handL','handR','toeL','toeR','pelvis','head'])assert.ok(joints.includes(k));
 for(const m of doc.meshes.filter(m=>m.name.startsWith('shoes_'))){const y=doc.accessors[m.primitives[0].attributes.POSITION].min[1];assert.ok(Math.abs(y)<.004,m.name+' '+y)}
});
import {registerHooks} from 'node:module';
import {createActor,tickActor} from '../dist/extraction/world.js';
registerHooks({resolve(name,context,next){return name==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(name,context)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js'),{setAgent}=await import('../dist/extraction/agent.js?v=153'),{grips}=await import('../dist/extraction/hands.js?v=153');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js?v=153'),{animateOperator}=await import('../dist/extraction/operator-motion.js?v=153');
const load=async f=>{const b=readFileSync(new URL('../dist/extraction/'+f+'.glb',import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene};
setAgent(await load('agent/agent'),null);const base=await load('operative'),gun=await load('field-carbine');
const make=()=>{const p=createActor(0,0);p.look={...defaultLook};return [p,buildOperator(base,skinPartsFrom(base),p,m=>m,[],gun)]};
const at=(o,j,v=new T.Vector3())=>v.clone().applyMatrix4(o.joints[j].matrixWorld);
test('both palms stay on the weapon while walking, running, aiming and crouching',()=>{
 for(const hz of [60,120])for(const [speed,aim,duck] of [[0,0,0],[.45,0,0],[1,0,0],[.6,1,0],[.5,0,1]]){
  const [p,o]=make();let worst=0;
  for(let i=0;i<hz*3;i++){p.aiming=!!aim;p.crouched=!!duck;tickActor(p,1/hz,[],{x:0,z:-speed});p.visualYaw??=p.yaw;animateOperator(o,p,i/hz,[],1/hz);o.root.position.set(p.x,p.y,p.z);o.root.updateMatrixWorld(true);if(i<hz)continue;
   for(const [s,k] of [['L','trigger'],['R','support']]){const want=grips.carbine[s].at.clone().applyMatrix4(o.rifle.matrixWorld);worst=Math.max(worst,want.distanceTo(at(o,'hand'+s,o.palm[s])))}}
  assert.ok(worst<.03,`${hz} Hz v${speed} ${worst}`);
 }
});
test('feet bend at the toes: soles neither sink nor twist while running',()=>{
 const [p,o]=make(),hz=120;let sink=0,twist=0,heel=0,slide=0;const last={};
 for(let i=0;i<hz*4;i++){tickActor(p,1/hz,[],{x:0,z:-1});p.visualYaw??=p.yaw;animateOperator(o,p,i/hz,[],1/hz);o.root.position.set(p.x,p.y,p.z);o.root.updateMatrixWorld(true);if(i<hz)continue;
  for(const s of ['L','R']){
   const tip=at(o,'toe'+s,new T.Vector3(0,-.030,.05)),ball=at(o,'toe'+s,new T.Vector3(0,-.034,0)),ankle=at(o,'foot'+s),pt=o.motion.feet.feet[s==='L'?0:1].display;
   sink=Math.min(sink,tip.y,ball.y);const q=o.joints['foot'+s].quaternion;twist=Math.max(twist,2*Math.atan2(Math.abs(q.y),Math.abs(q.w)));heel=Math.max(heel,ankle.y);
   if(pt.planted&&last[s]&&pt.heel>.05)slide=Math.max(slide,Math.hypot(ball.x-last[s].x,ball.z-last[s].z));last[s]=pt.planted&&pt.heel>.05?ball:null;
  }}
 console.log({sink:+sink.toFixed(3),twist:+twist.toFixed(3),heel:+heel.toFixed(3),slide:+slide.toFixed(4)});
 assert.ok(sink>-.045);assert.ok(twist<.35);assert.ok(slide<.03);
});
