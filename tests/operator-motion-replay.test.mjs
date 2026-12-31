import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {createActor,tickActor} from '../dist/extraction/world.js';
import {rememberPose,visualPose} from '../dist/extraction/presentation.js';
import {cameraPose} from '../dist/extraction/camera.js';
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
function replay(speed,refresh,jitter){
 let actor=createActor(0,0),o=buildOperator(gltf.scene,skin,actor),view=null,camera=new T.PerspectiveCamera(60,2.1,.065,150),sequence=[],maxStep=0;
 let dt=1/60,prev=null,p,acc=0,clock=0,footErr=0,footCount=0;
 let mesh=o.torso.children.find(n=>n.isSkinnedMesh),geo=mesh.geometry,backIndex=-1;
 for(let i=0;i<geo.attributes.position.count;i++){if(geo.attributes.position.getZ(i)<-.18&&geo.attributes.position.getY(i)>1.22){backIndex=i;break}}
 assert.ok(backIndex>=0);let backVertex=new T.Vector3().fromBufferAttribute(geo.attributes.position,backIndex);
 for(let i=0;i<refresh*6;i++){
   let frameDt=(1/refresh)*(jitter?(1+(i%2?.14:-.14)):1);clock+=frameDt;acc+=frameDt;
   while(acc>=dt){rememberPose(actor);tickActor(actor,dt,[],{z:-speed/6.5});acc-=dt}
   p=visualPose(actor,acc/dt);view=cameraPose(p,[],view,frameDt);
   camera.position.fromArray(view.eye);camera.lookAt(view.eye[0]+view.dir[0],view.eye[1]+view.dir[1],view.eye[2]+view.dir[2]);camera.updateMatrixWorld(true);
   animateOperator(o,p,clock,[],frameDt);o.root.updateMatrixWorld(true);
   const head=o.joints.head.getWorldPosition(new T.Vector3()).project(camera);
   const back=mesh.applyBoneTransform(backIndex,backVertex.clone()).applyMatrix4(mesh.matrixWorld).project(camera);
   let points=[head.x*410,head.y*195,back.x*410,back.y*195];
   if(clock>1.5){
    const contacts=o.motion?.feet?.feet||[];for(let j=0;j<2;j++){let q=contacts[j]?.display;if(contacts[j]?.planted){let a=o.joints[j===0?'footL':'footR'].getWorldPosition(new T.Vector3());footErr+=a.distanceTo(new T.Vector3(q.x,q.y,q.z));footCount++}}
    sequence.push(points);
    if(prev)maxStep=Math.max(maxStep,Math.hypot(points[0]-prev[0],points[1]-prev[1]));
    prev=points;
   }
 }
 const peak=sequence[0].map((_,j)=>Math.max(...sequence.map(p=>p[j]))-Math.min(...sequence.map(p=>p[j])));
 console.log({speed,refresh,jitter,peak:peak.map(x=>x.toFixed(3)),maxStep:maxStep.toFixed(3),meanFootError:(footErr/footCount).toFixed(3)});
 let accel=0;for(let i=2;i<sequence.length;i++)accel=Math.max(accel,Math.abs(sequence[i][2]-2*sequence[i-1][2]+sequence[i-2][2])*(jitter?0:refresh*refresh));
 console.log('MEDIDA',speed,refresh,peak.map(x=>x.toFixed(1)).join(' '),'vel',(maxStep*refresh).toFixed(0),'acel',accel.toFixed(0),'apoyos',(footCount/refresh).toFixed(2));
 // Bound movement per second as well as total excursion. A completely
 // rigid body must fail this test even when the camera stays steady.
 assert.ok(peak[0]<5&&peak[1]>1&&peak[1]<11&&peak[3]<12,'controlled vertical loading');
 assert.ok(peak[2]>.8&&peak[2]<6,'controlled shoulder rotation');
 // Per second, so that every display rate is held to the same motion.
 assert.ok(accel<720,'no sudden back oscillation');
 assert.ok(maxStep*refresh<130,'bounded head velocity');
 assert.ok(footCount>refresh*1.4&&footErr/footCount<.015,'planted contacts match the ground');
}
for(let speed of [1.5,3.2,6.5])for(let hz of [24,30,60,120])replay(speed,hz,hz===60);

await (await import('./ayuda/armas.mjs')).loadGuns(await import('../dist/extraction/field-design.js?v=157'));
const gunBytes=readFileSync(new URL('../dist/extraction/field-carbine.glb',import.meta.url));
const gun=await new GLTFLoader().parseAsync(gunBytes.buffer.slice(gunBytes.byteOffset,gunBytes.byteOffset+gunBytes.byteLength),'');
const shooter=createActor(0,0),rig=buildOperator(gltf.scene,skin,shooter,undefined,[],gun.scene);
for(let i=0;i<=66;i++){
 shooter.reload=(66-i)/60;
 animateOperator(rig,shooter,i/60,[],1/60);
 if(i===33)assert.ok(!rig.mag.visible&&rig.mag.position.y<-.18);
 if(i===66)assert.ok(rig.mag.visible&&rig.mag.position.equals(rig.seated));
}
shooter.reload=.54;animateOperator(rig,shooter,2,[],1/60);
shooter.reload=0;shooter.weapon='katana';animateOperator(rig,shooter,2.02,[],1/60);
assert.ok(rig.mag.visible&&rig.mag.position.equals(rig.seated)&&!rig.rifle.visible);

const walker=createActor(0,0),body=buildOperator(gltf.scene,skin,walker);
for(let i=0;i<30;i++)animateOperator(body,walker,i/60,[],1/60);
const beforeStep=body.torso.position.y;
walker.y=.3;animateOperator(body,walker,.5,[],1/60);
assert.ok(Math.abs(body.torso.position.y+.3-beforeStep)<.16);

const ducking=createActor(0,0),duckRig=buildOperator(gltf.scene,skin,ducking);
function settleDuck(crouch){
 for(let i=0;i<40;i++){
  tickActor(ducking,1/60,[],{crouch:crouch&&i===0});
  animateOperator(duckRig,ducking,2+i/60,[],1/60);
 }
 return duckRig.joints.head.getWorldPosition(new T.Vector3()).y;
}
const up=settleDuck(false),down=settleDuck(true);
assert.ok(up-down>.4&&up-down<.56);
for(const side of ['L','R'])assert.ok(Math.abs(duckRig.joints['foot'+side].getWorldPosition(new T.Vector3()).y-.13)<.07); // the rear heel lifts when crouched
assert.ok(Math.abs(up-settleDuck(true))<.02);
