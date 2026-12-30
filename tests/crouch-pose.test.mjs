import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {createActor,tickActor} from '../dist/extraction/world.js';
import {jointLimits,stanceFor} from '../dist/extraction/stance.js';
registerHooks({resolve(name,context,next){return name==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(name,context)}});
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
const T=await import('three'),{GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js');
const {animateOperator}=await import('../dist/extraction/operator-motion.js');
async function load(name){const b=readFileSync(new URL('../dist/extraction/'+name+'.glb',import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene}
const base=await load('operative'),field=await load('field-operator'),gun=await load('field-carbine'),skin=skinPartsFrom(field);
const world=j=>j.getWorldPosition(new T.Vector3());
const flex=(a,b,c)=>Math.PI-a.clone().sub(b).angleTo(c.clone().sub(b));

for(const hz of [30,60,120])for(const enemy of [false,true])for(const weapon of ['rifle','katana']){
 test(`${hz} Hz ${enemy?'enemy':'player'} ${weapon}: crouch, turn, recover, planted soles and anatomical limits`,()=>{
  const p=createActor(0,0,enemy);p.weapon=weapon;p.aiming=weapon==='rifle';
  const o=buildOperator(base,skin,p,m=>m,[],gun),previous=[null,null];
  let slip=0,error=0,snap=0,grip=0,contacts=0,oldKnees=[null,null],restKnee=0;
  for(let i=0;i<hz*5;i++){
   const t=i/hz;
   tickActor(p,1/hz,[],{crouch:i===Math.round(.5*hz)||i===Math.round(3.8*hz),
    z:t>=1.3&&t<2.4?-.4:0,x:t>=2.4&&t<3.3?.4:0});
   animateOperator(o,p,t,[],1/hz);o.root.updateMatrixWorld(true);
   for(const [j,s] of ['L','R'].entries()){
    const hip=world(o.joints['thigh'+s]),knee=world(o.joints['shin'+s]),ankle=world(o.joints['foot'+s]);
    const bend=flex(hip,knee,ankle);assert.ok(bend<=jointLimits.kneeMax+.001,'knee must not overfold');
    if(t>1&&t<1.3)restKnee=Math.max(restKnee,bend);
    if(oldKnees[j])snap=Math.max(snap,oldKnees[j].angleTo(o.joints['shin'+s].quaternion));
    oldKnees[j]=o.joints['shin'+s].quaternion.clone();
    const track=o.motion.feet?.feet[j],foot=track?.display;
    if(track?.planted&&t>.8){
     const target=new T.Vector3(foot.x,foot.y,foot.z);contacts++;
     error=Math.max(error,ankle.distanceTo(target));
     if(previous[j]?.planted&&previous[j].target.distanceTo(target)<1e-7)slip=Math.max(slip,previous[j].ankle.distanceTo(ankle));
     const normal=new T.Vector3(0,1,0).applyQuaternion(o.joints['foot'+s].getWorldQuaternion(new T.Quaternion()));
     // A deep knee bend lifts the heel; the sole may only tilt by that planned roll.
     assert.ok(Math.abs(normal.angleTo(new T.Vector3(0,1,0))-Math.abs(foot.pitch))<.015,'supporting sole follows its plan');
     previous[j]={ankle:ankle.clone(),target,planted:true};
    }else previous[j]=null;
    const hand=o.joints['fore'+s].localToWorld(new T.Vector3(j?.017:-.017,-.265,.025));
    const elbow=flex(world(o.joints['arm'+s]),world(o.joints['fore'+s]),hand);
    assert.ok(elbow<=jointLimits.elbowMax+.001,'elbow flexion limit');
    if(weapon==='rifle'&&t>.8){
     const target=o.rifle.localToWorld(j?o.hold.support.clone():o.hold.trigger.clone());
     grip=Math.max(grip,hand.distanceTo(target));
    }
   }
   if(t>1&&t<1.3){
    const forward=new T.Vector3(0,0,1).applyQuaternion(o.joints.head.getWorldQuaternion(new T.Quaternion()));
    assert.ok(Math.abs(Math.asin(forward.y))<.10,'head remains level through the settled crouch');
   }
   for(const bone of Object.values(o.joints))assert.ok(bone.quaternion.toArray().every(Number.isFinite));
  }
  assert.ok(contacts>hz,'enough actual support contacts');
  assert.ok(restKnee<128*Math.PI/180,'crouched rest avoids the former deep knee fold');
  assert.ok(slip<.015,`planted foot sliding ${slip} m`);
  assert.ok(error<.035,`foot contact error ${error} m`);
  assert.ok(snap<.6,`knee discontinuity ${snap} radians`);
  assert.ok(grip<.012,`weapon grip error ${grip} m`);
  console.log({hz,enemy,weapon,slipMM:Math.round(slip*1000),contactMM:Math.round(error*1000),kneeStepDeg:Math.round(snap*180/Math.PI),gripMM:Math.round(grip*1000)});
 });
}

test('crouch gait uses a shorter reach, lower foot lift and progressive parameter blending',()=>{
 const upright=stanceFor({duck:0}),low=stanceFor({duck:1});
 assert.ok(low.reach<upright.reach&&low.lift<upright.lift&&low.cadence>upright.cadence);
 for(const key in upright)assert.equal(stanceFor({duck:.5})[key],(upright[key]+low[key])/2);
});
