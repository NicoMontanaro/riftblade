import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {createActor} from '../dist/extraction/world.js';
import {readFileSync} from 'node:fs';
registerHooks({resolve(specifier,ctx,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,ctx)}});
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:256,height:256,close(){}});
const T=await import('three');
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js');
const {animateOperator}=await import('../dist/extraction/operator-motion.js');
const raw=readFileSync(new URL('../dist/extraction/field-operator.glb',import.meta.url));
const gltf=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const skin=skinPartsFrom(gltf.scene);
import {tickActor} from '../dist/extraction/world.js';
import {rememberPose,visualPose} from '../dist/extraction/presentation.js';
for(const hz of [30,60,120]){
 const a=createActor(0,0),o=buildOperator(gltf.scene,skin,a);
 let acc=0,frame=0,prev=null;
 const worst={};
 for(let i=0;i<10*hz;i++){
  acc+=1/hz;
  while(acc>=1/60){
   rememberPose(a);
   const t=frame++/60;
   const [x,z]=t<1?[0,0]:t<2?[0,-1]:t<3?[0,1]:t<4?[1,0]:t<5?[-1,0]:t<6?[0,0]:t<7?[.7,-.7]:t<8?[0,-1]:t<9?[.7,.7]:[0,0];
   a.aiming=t>=3&&t<5;
   tickActor(a,1/60,[],{x,z,crouch:frame===371||frame===440});
   acc-=1/60;
  }
  const p=visualPose(a,acc*60);
  animateOperator(o,p,i/hz,[],1/hz);
  o.root.updateMatrixWorld(true);
  const sample={};
  for(const name of ['footL','footR','shinL','shinR','head']){
   const v=o.root.worldToLocal(o.joints[name].getWorldPosition(new T.Vector3()));
   sample[name]=v;
   if(prev){
    const speed=v.distanceTo(prev[name])*hz;
    const key=name.slice(0,4);
    if(speed>(worst[key]?.speed||0))worst[key]={speed:+speed.toFixed(3),at:+(i/hz).toFixed(3)};
   }
  }
  prev=sample;
 }
 // Since V77 this body uses the measured human stride: a running heel recovers
 // faster than the former short step. humanLimits() caps it at 4.2+2.2*speed.
 // 9.77 at 120 Hz since V79, when a sprint starts right after a crouch.
 assert.ok(worst.shin.speed<10,"knee speed in body coordinates");
 assert.ok(worst.foot.speed<4.2+2.2*6.5,"no swing snap on reversal");
 assert.ok(worst.head.speed<2.9); // natural weight transfer when a sprint starts (V77)
 console.log(hz,worst);
}
import {joystick} from '../dist/extraction/camera.js';
import {updateFootwork} from '../dist/extraction/footwork.js';
for(let sign of [-1,1]){
 const [x,z]=joystick(1.2,40*sign,40);
 assert.ok(Math.abs(x)<1e-6&&Math.abs(z-sign)<1e-6);
 const diag=joystick(32*sign,-32,40);
 assert.ok(Math.abs(diag[0]-sign*Math.SQRT1_2)<1e-6);
}
for(const contact of [0,1]){
 const p=createActor(0,0);
 p.speed=5;p.vz=-5;
 const f=updateFootwork(p,{contact},1/60,()=>0);
 assert.ok(f.points[contact].z<f.points[1-contact].z);
}
const duck=createActor(0,0);
tickActor(duck,1/60,[],{crouch:true});
assert.ok(duck.duck>0&&duck.duck<.03);
tickActor(duck,1/60,[],{});
tickActor(duck,1/60,[],{crouch:true});
assert.ok(duck.duckRate>=0);
for(let i=0;i<30;i++)tickActor(duck,1/60,[],{});
assert.equal(duck.duck,0);
