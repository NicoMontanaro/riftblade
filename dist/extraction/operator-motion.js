import {gaitArm} from './bare.js?v=161';
import {guitar} from './guitar.js?v=161';
import {paddle} from './boat-props.js?v=161';
import {gait as mountGait} from './horse.js?v=161';
import {actionShape,openShape} from './firearms.js?v=161';
import {armOf,gapOf} from './cadence.js?v=161';
import {LAID,TOW,restSpot} from './bodies.js?v=161';
import {woundOf} from './mortality.js?v=161';
import {stanceFor,jointLimits,minReach} from './stance.js?v=161';
import {applyAcrobatics,resetAcrobatics} from './acrobatics.js?v=161';
import {reactionPose} from './reaction.js?v=161';
import {hasMotion,makePose,sampleClip,wearPose,idleLife,clipLength,standOn} from './performance.js?v=161';
import {flatness,DOWN} from './knockdown.js?v=161';
import {swordPose,cutBody} from './sword-motion.js?v=161';
import * as T from 'three';
import {balancePose,fallPose} from './balance.js?v=161';
import {settle} from './gunfeel.js?v=161';
import {updateStride,playerBody,bodyOf} from './stride.js?v=161';
import {bootShape,finishShape,throatShape} from './deeds.js?v=161';
import {solveLeg} from './leg-ik.js?v=161';
import {hold as climbHold} from './ladders.js?v=161';
import {solveHand,fistAround} from './agent.js?v=161';
import {mateShape} from './mate.js?v=161';
import {holdKit,theKit} from './mate-props.js?v=161';
import {handPoses,onMagazine,setFingers,grips,gripsFor,onTrigger} from './hands.js?v=161';
import {floorAt,lowerBy,blocked} from './world.js?v=161';
import {bodyFacing,angleDelta} from './mobility.js?v=161';
import {strideSignal,animationPlan,joints as motionJoints} from './animation.js?v=161';
 const qA=new T.Quaternion(),qB=new T.Quaternion(),qC=new T.Quaternion(),qD=new T.Quaternion(),qE=new T.Quaternion();
 function jointSample(out,plan,k){out.fromArray(plan.a,k*4).normalize();qD.fromArray(plan.b,k*4).normalize();out.slerp(qD,plan.alpha);return out}
 function gaitJoint(out,samples,k){let total=0;for(let s of samples){jointSample(qE,s,k);if(!total)out.copy(qE);else out.slerp(qE,s.weight/(total+s.weight));total+=s.weight}return out}
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const rollM=new T.Matrix4();
 function armIK(o,side,target,mix,facing=null,swing=null){
  if(o.palm&&facing){solveHand(o,side,target,facing,mix,o.rifle?.visible?.16:.22);return}
  let upper=o.joints['arm'+side],lower=o.joints['fore'+side],sgn=side==='L'?-1:1;
  let a=upper.position,rest=lower.position.clone(),hand=o.palm?o.joints['hand'+side].position.clone().add(o.palm[side]):V(sgn*.017,-.265,.025),L=rest.length(),M=hand.length(),dir=target.clone().sub(a),len=Math.min(L+M-.015,Math.max(minReach(L,M,jointLimits.elbowMax),dir.length()));dir.normalize();
  let along=(L*L-M*M+len*len)/(2*len),bend=Math.sqrt(Math.max(0,L*L-along*along)),pole=swing?V(sgn*swing[0],swing[1],swing[2]):o.palm?V(sgn*.10,-.45,-.88):V(sgn*(o.rifle?.visible ? .32 : .64),-.94,-.48);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  let elbow=dir.clone().multiplyScalar(along).addScaledVector(pole,bend),end=dir.clone().multiplyScalar(len).sub(elbow);
  let uq=qC.setFromUnitVectors(rest.normalize(),elbow.normalize());
  let lq=qB.setFromUnitVectors(hand.normalize(),end.normalize().applyQuaternion(qA.copy(uq).invert()));
  upper.quaternion.slerp(uq,mix);lower.quaternion.slerp(lq,mix);
  if(o.palm)o.joints['hand'+side].quaternion.slerp(qC.identity(),mix);
 }

// Move the whole rifle into the intersection of the two arm reaches.
// Keep its orientation and the separation of the two grips intact.
// Where one hand rests with a pistol, in the torso's frame. `side` −1 is the
// character's right, `beat` goes from −1 (arm back) to 1 (arm forward).
const mixed=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function easeArm(p,side,beat){
 const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},v=p.speed||0,run=ramp((v-1.5)/3.5),walk=ramp(v/1.3)*(1-run),ahead=(beat+1)/2,low=ramp(p.duck||0)*(1-run);
 const calm={hand:[side*.275,.900+.012*Math.abs(beat)*walk,.085+.085*beat*walk],dir:[-side*.07,-.74+.10*beat*walk,.62]};
 const fast={hand:[side*(.285-.06*ahead),.985+.150*ahead,.02+.250*ahead],dir:[-side*.12,-.80+.62*ahead,.66]};
 const knee={hand:[side*.215,1.070,.300],dir:[-side*.06,-.42,.90]};
 const m=(a,b,t)=>({hand:mixed(a.hand,b.hand,t),dir:mixed(a.dir,b.dir,t)});
 return m(m(calm,fast,run),knee,low);
}
function swingArm(o,side,q,k){
 const s=side==='L'?-1:1,upper=o.joints['arm'+side],lower=o.joints['fore'+side],L=lower.position.length(),M=o.palm?o.joints['hand'+side].position.clone().add(o.palm[side]).length():.266;
 const co=Math.cos(q.out),u=V(s*Math.sin(q.out),-Math.cos(q.shoulder)*co,Math.sin(q.shoulder)*co),a=q.shoulder+q.elbow,w=V(-s*Math.sin(q.inward),-Math.cos(a)*Math.cos(q.inward),Math.sin(a)*Math.cos(q.inward));
 const elbow=u.clone().multiplyScalar(L),hand=elbow.clone().addScaledVector(w,M),dir=hand.clone().normalize(),pole=elbow.clone().addScaledVector(dir,-elbow.dot(dir));
 armIK(o,side,hand.add(upper.position),k,null,pole.lengthSq()>1e-6?[s*pole.x,pole.y,pole.z]:null);
}
// Empty hands in the air: the arm opposite to the leading leg goes ahead, the
// elbows stay bent and close, and both come out a little to meet the ground.
export function leapArm(side,ahead,fall){return mixed(ahead?[side*.205,1.150,.285]:[side*.285,.985,.010],[side*.315,1.040,.150],Math.max(0,Math.min(1,fall)))}
const reachVector=V();
function fitGrip(o,side,grip){
 const delta=reachVector.copy(grip).applyQuaternion(o.rifle.quaternion)
  .add(o.rifle.position).sub(o.joints['arm'+side].position);
 const distance=delta.length();
 const reach=o.reach||.522;
 if(distance>reach)o.rifle.position.addScaledVector(delta,reach/distance-1);
}
// ---- Performances taken from real people (performance.js)
const scenePose=makePose(),legsPose=makePose(),worldQ=new T.Quaternion(),upright=new T.Vector3(0,1,0),life={},cutNow={};
// A weapon let go: thrown aside by the fall, it turns in the air, lands flat on
// its side next to him, gives one short hop and stays. Each pistol goes alone.
const partBox=new T.Box3(),meshBox=new T.Box3(),fromPart=new T.Matrix4(),relM=new T.Matrix4(),G=9.8;
function pieceShape(w){
 w.updateWorldMatrix(true,true);partBox.makeEmpty();fromPart.copy(w.matrixWorld).invert();
 w.traverse(m=>{if(!m.isMesh||!m.visible||!m.geometry?.attributes.position)return;m.geometry.boundingBox||m.geometry.computeBoundingBox();partBox.union(meshBox.copy(m.geometry.boundingBox).applyMatrix4(relM.multiplyMatrices(fromPart,m.matrixWorld)))});
 if(partBox.isEmpty())return null;const size=partBox.getSize(V(0,0,0)).toArray(),order=[0,1,2].sort((a,b)=>size[a]-size[b]),axis=k=>V(k===0?1:0,k===1?1:0,k===2?1:0);
 return {mid:partBox.getCenter(V(0,0,0)),half:size[order[0]]/2,thin:axis(order[0]),long:axis(order[2])};
}
const frame=(l,t)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(l,t,V(0,0,0).crossVectors(l,t)));
function dropPiece(o,w,key,n,p,dt,solids){
 const loose=o.loose??={};let d=loose[key];
 if(!d){
  const shape=pieceShape(w);if(!shape)return true;const turn=w.getWorldQuaternion(new T.Quaternion()),at=shape.mid.clone().applyMatrix4(w.matrixWorld),near=solids||[];
  const clear=(x,z)=>!blocked(near,x,z,p.y+.04,.20,.5)&&Math.abs(floorAt(near,x,z,p.y+.1)-p.y)<.3,a=LAID[p.deathProfile?.clip]?p.deathProfile.face:p.yaw||0;
  const first=loose.side??=(at.x-p.x)*Math.cos(a)+(at.z-p.z)*Math.sin(a)<0?-1:1,spot=restSpot(p,n,clear,first)||{dx:at.x-p.x,dz:at.z-p.z,yaw:p.yaw||0};
  const up=V(0,Math.sign(shape.thin.clone().applyQuaternion(turn).y)||1,0),flat=frame(V(Math.sin(spot.yaw),0,-Math.cos(spot.yaw)),up).multiply(frame(shape.long,shape.thin).invert());
  const x=p.x+spot.dx,z=p.z+spot.dz,floor=floorAt(near,x,z,p.y+.1)+shape.half+.004,v=.9,drop=Math.max(.02,at.y-floor);
  // Found long after he fell: it has been there all along.
  d=loose[key]={shape,turn,flat,at,v,spot,floor,from:at.clone(),t:(p.deathAge||0)>3?9:0,span:(v+Math.sqrt(v*v+2*G*drop))/G,px:p.x,pz:p.z,now:turn.clone()};
 }
 d.t+=dt;const u=Math.min(1,d.t/d.span),after=d.t-d.span;
 // While it flies the body still slides; once down it stays where it is.
 if(!d.down){const x=p.x+d.spot.dx,z=p.z+d.spot.dz;d.at.set(d.from.x+(x-d.from.x)*u,u>=1?d.floor:Math.max(d.floor,d.from.y+d.v*d.t-G*d.t*d.t/2),d.from.z+(z-d.from.z)*u);d.down=u>=1}
 const hop=after>0&&after<.18?Math.sin(after/.18*Math.PI):0;d.now.copy(d.turn).slerp(d.flat,u*u*(3-2*u));if(hop)d.now.premultiply(qHop.setFromAxisAngle(V(Math.cos(d.spot.yaw),0,Math.sin(d.spot.yaw)),hop*.09));
 qV.copy(d.shape.mid).applyQuaternion(d.now);qV.set(d.at.x-qV.x,d.at.y+hop*.035-qV.y,d.at.z-qV.z);
 w.parent.updateWorldMatrix(true,false);w.position.copy(w.parent.worldToLocal(qV));w.quaternion.copy(w.parent.getWorldQuaternion(worldQ).invert().multiply(d.now));w.updateMatrix();
 return after>=.18;
}
const qHop=new T.Quaternion();
// Back on his feet: everything returns to the hands and the next fall is new.
function pickUp(o){if(o.rifle&&o.hold?.pair)o.rifle.children.slice(0,2).forEach((g,i)=>{g.position.set(i*.384,0,0);g.quaternion.identity()});o.loose=o.deathScene=o.deathStart=null;o.deathSettled=false}
function letGo(o,name,p,dt,solids){
 const w=o[name];if(!w||!w.visible)return true;
 if(name==='rifle'&&o.hold?.pair&&w.children.length>1)return w.children.slice(0,2).map((g,i)=>dropPiece(o,g,'par'+i,i,p,dt,solids)).every(Boolean);
 return dropPiece(o,w,name,0,p,dt,solids);
}
const qV=new T.Vector3();
// Carried by the vest: shoulders up, heels on the ground, the gun left behind.
function towed(o,p,dt,solids){
 const prof=p.deathProfile,[S,F]=LAID[prof.clip],a=TOW.lift*(p.lift||0)*(S>F?-1:1);
 p.visualYaw=prof.face;o.root.quaternion.setFromEuler(euler.set(a,Math.PI-prof.face,0,'YXZ'));euler.order='XYZ';o.root.position.y+=F*Math.sin(a);
 letGo(o,'rifle',p,dt,solids);letGo(o,'sword',p,dt,solids);return 0;
}
// The gun stays in the hand that holds the trigger, whatever the arm does.
function keepInHand(o){
 if(!o.rifle||!o.joints.handL)return;const g=o.gripped;o.root.updateMatrixWorld(true);
 if(!g){const m=o.joints.handL.matrixWorld.clone().invert().multiply(o.rifle.matrixWorld);o.gripped=m;return}
 const m=rollM.copy(o.rifle.parent.matrixWorld).invert().multiply(o.joints.handL.matrixWorld).multiply(g);m.decompose(o.rifle.position,o.rifle.quaternion,qV);
}
function playDeath(o,p,dt,prof,solids){
 const t=Math.min(1,(p.fallAge||0)/prof.duration);let s=o.deathScene;
 if(!s){
  s=o.deathScene={face:p.visualYaw??p.yaw,drift:V(0,0,0)};
  sampleClip(prof.clip,prof.from,scenePose);o.torso.updateMatrix();const hip=V(0,o.hipHeight,0).applyMatrix4(o.torso.matrix);if(p.down)s.drift.set(hip.x-scenePose.hip.x,0,hip.z-scenePose.hip.z);
 }
 sampleClip(prof.clip,prof.from+(prof.to-prof.from)*t,scenePose);scenePose.hip.add(s.drift);
 const w=Math.min(1,t*prof.duration/.16+dt*7),k=t>=1?1:1-(1-w)**(dt*30);
 p.visualYaw=s.face+angleDelta(s.face,prof.face)*(1-(1-Math.min(1,t/.55))**2);o.root.rotation.y=Math.PI-p.visualYaw;
 wearPose(o,scenePose,k);for(const n of ['toeL','toeR'])o.joints[n]?.quaternion.slerp(qA.identity(),k);
 if(o.palm){setFingers(o,'L',handPoses.relaxed,k);setFingers(o,'R',handPoses.relaxed,k)}
 // No part of the body may sink below the ground it is falling on.
 o.root.updateMatrixWorld(true);let low=0;for(const [n,r] of bulk){const j=o.joints[n];if(j)low=Math.min(low,j.getWorldPosition(qV).y-p.y-r)}
 if(low<0){o.torso.position.y-=low;o.root.updateMatrixWorld(true)}
 const landed=[letGo(o,'rifle',p,dt,solids),letGo(o,'sword',p,dt,solids)].every(Boolean);
 o.deathSettled=t>=1&&landed;return 0;
}
const bulk=[['head',.05],['handL',.03],['handR',.03],['foreL',.045],['foreR',.045],['shinL',.06],['shinR',.06],['footL',.06],['footR',.06],['pelvis',.10]];
// Thrown into the air, flat on the back, and up again.
function animateDown(o,p,dt){
 const age=p.down?.age,fly=age===undefined;if(!o.wasDown){keepInHand(o);o.wasDown=true}
 if(fly)sampleClip('knock',.14+.05*Math.min(1,Math.max(0,1-(p.vy||0)/7)),scenePose);
 else if(age<DOWN.lie)sampleClip('knock',.20+.63*(age/DOWN.lie)**.8,scenePose);
 else sampleClip('rise',(age-DOWN.lie)/(DOWN.end-DOWN.lie)*clipLength('rise'),scenePose);
 if(fly)scenePose.hip.y=o.hipHeight*.94;
 p.visualYaw=(p.visualYaw??p.yaw)+angleDelta(p.visualYaw??p.yaw,p.yaw)*(1-Math.exp(-dt*14));o.root.rotation.y=Math.PI-p.visualYaw;
 const state=o.motion??(o.motion={});state.feet=null;state.footBlend=0;state.onFoot=false;state.chest=0;
 wearPose(o,scenePose,1-Math.exp(-dt*(fly?12:age<DOWN.lie?20:16)));
 if(p.down?.unarmed){if(o.rifle)o.rifle.visible=false;if(o.sword)o.sword.visible=false;return 0}
 keepInHand(o);if(!fly&&o.rifle)layDown(o,p,flatness(age));return 0;
}
// On the back the weapon lies across the body instead of standing on its stock.
const flatM=new T.Matrix4(),flatQ=new T.Quaternion();
function layDown(o,p,k){
 if(k<=.01)return;
 const g=o.rifle,parent=g.parent;g.updateMatrix();parent.updateWorldMatrix(true,false);parent.getWorldQuaternion(worldQ);
 const f=new T.Vector3(0,0,1).applyQuaternion(qB.copy(worldQ).multiply(g.quaternion));f.y=0;if(f.lengthSq()<.12)f.set(Math.cos(p.yaw),0,Math.sin(p.yaw)).addScaledVector(new T.Vector3(Math.sin(p.yaw),0,-Math.cos(p.yaw)),-.35);f.normalize();
 // Forward is z; the side of the gun points at the sky.
 const x=new T.Vector3(0,1,0),y=new T.Vector3().crossVectors(f,x);flatQ.setFromRotationMatrix(flatM.makeBasis(x,y,f));
 g.quaternion.slerp(worldQ.invert().multiply(flatQ),k);
 const at=parent.localToWorld(g.position.clone()),low=p.y+.30;if(at.y>low)at.y+=(low-at.y)*k;g.position.copy(parent.worldToLocal(at));g.updateMatrix();
}
const chatting=new Set(['talk_loop','arms_loop','yes','no']);
// A person with something to do: talking, waiting, bent over the work.
function animateAct(o,p,time,dt){
 const L=clipLength(p.act);sampleClip(p.act,p.act.endsWith('_loop')?time+(p.phase||0):(p.actAt||0)%L,scenePose);
 if(chatting.has(p.act))standOn(scenePose,sampleClip('wait_loop',time*.8+(p.phase||0),legsPose));
 p.visualYaw=(p.visualYaw??p.yaw)+angleDelta(p.visualYaw??p.yaw,p.yaw)*(1-Math.exp(-dt*7));o.root.rotation.y=Math.PI-p.visualYaw;
 const state=o.motion??(o.motion={});state.feet=null;state.footBlend=0;state.onFoot=false;state.chest=0;
 const k=1-Math.exp(-dt*(o.acting===p.act?11:6));o.actFor=o.acting===p.act?(o.actFor||0)+dt:0;if(o.actFor>.5||!o.acting)o.acting=p.act;if(o.actFor===0)o.acting=p.act;
 wearPose(o,scenePose,k);if(o.rifle)o.rifle.visible=false;if(o.sword)o.sword.visible=false;
 if(o.palm){setFingers(o,'L',handPoses.relaxed,k);setFingers(o,'R',handPoses.relaxed,k)}
 return 0;
}
function animateDeath(o,p,dt,solids){
 const prof=p.deathProfile;if(prof?.clip&&o.joints.handL&&hasMotion(prof.clip))return playDeath(o,p,dt,prof,solids);
 if(!o.deathStart){
  o.deathStart={rotation:o.torso.quaternion.clone(),position:o.torso.position.clone(),yaw:p.visualYaw??p.yaw,joints:motionJoints.map(k=>o.joints[k].quaternion.clone()),pelvis:o.joints.pelvis?.position.clone(),head:o.joints.head?.quaternion.clone()};
 }
 const start=o.deathStart;p.visualYaw=start.yaw;o.root.rotation.y=Math.PI-start.yaw;
 let fall=fallPose(p),t=fall.progress,w=t*t*(3-2*t),transition=Math.min(1,t*5);transition=transition*transition*(3-2*transition);
 const plan=animationPlan(p,o.motion??(o.motion={}),dt);
 for(let k=0;k<motionJoints.length;k++){
  if(fall.variant==='flat'){
   // Face down: arms slack beside the body, legs along the ground.
   const s=k<2||k===4||k===5?-1:1;
   qA.setFromEuler(k<4?new T.Euler(k%2?.05:.08,0,k%2?0:s*.24):k%2?new T.Euler(-.30,0,0):new T.Euler(-.08,0,s*.62));
   o.joints[motionJoints[k]].quaternion.copy(start.joints[k]).slerp(qA,transition);continue;
  }else if(k<4){
   // Source death legs already contain a fall rotation; using those with
   // the tilted torso double-rotates them below the floor. Instead bend
   // around the actual fall axis during the buckle and extend on contact.
   let bend=Math.sin(t*Math.PI),pitch=k%2===0?.13+.38*bend:-.08-.23*bend;
   qA.setFromAxisAngle(V(...fall.axis),pitch);
  }else if(fall.variant==='side'){
   let isLeft=k<6,lower=isLeft===(Math.sin(fall.phi)>0);
   let bend=k%2===0?(lower?.92:-.70):(lower?.25:-.28);
   qA.setFromAxisAngle(V(...fall.axis),bend);
  }else jointSample(qA,plan,k);
  // Asymmetric bracing and relaxed limbs; not a rigid rotation of the body.
  let side=k<2||k===4||k===5?-1:1;
  let spread=(fall.variant==='side'?Math.sin(fall.phi)*side*.19:side*.11)*w;
  if(k>=4&&k%2===0&&fall.variant!=='side'){qC.setFromAxisAngle(V(0,0,1),spread);qA.multiply(qC)}
  o.joints[motionJoints[k]].quaternion.copy(start.joints[k]).slerp(qA,transition);
 }
 if(o.joints.pelvis&&start.pelvis)o.joints.pelvis.position.copy(start.pelvis).lerp(V(0,o.hipHeight,0),transition);
 if(o.joints.head&&start.head)o.joints.head.quaternion.copy(start.head).slerp(fall.variant==='flat'?qA.setFromEuler(new T.Euler(-.12,.9,0)):qA.identity(),transition);
 if(o.palm){setFingers(o,'L',handPoses.relaxed,transition);setFingers(o,'R',handPoses.relaxed,transition)}
 if(o.joints.handL)for(const k of ['handL','handR','toeL','toeR'])o.joints[k]?.quaternion.slerp(qA.identity(),transition);
 if(o.joints.footL){qA.identity();o.joints.footL.quaternion.slerp(qA,transition);o.joints.footR.quaternion.slerp(qA,transition)}
 qA.setFromAxisAngle(V(...fall.axis),fall.angle);
 o.torso.quaternion.copy(start.rotation).slerp(qA,transition);
 let pivot=V(0,.84,0).applyQuaternion(o.torso.quaternion),goal=V(-Math.sin(fall.phi)*fall.shift-pivot.x,fall.hipY-pivot.y,Math.cos(fall.phi)*fall.shift-pivot.z);
 o.torso.position.copy(start.position).lerp(goal,transition);
 o.root.updateMatrixWorld(true);const landed=[letGo(o,'rifle',p,dt,solids),letGo(o,'sword',p,dt,solids)].every(Boolean);
 o.deathSettled=fall.settled&&landed;return 0;
}

// Both hands on the weapon as it lies now. "busy" sends the front hand elsewhere.
// A point (or direction) given from the feet of the man held, in the frame of
// the one who holds him: however he stands, the hand finds the face.
const heldQ=new T.Quaternion();let mouth=null;
function onHim(o,p,v,dir=false,at=p.deed.foe,yaw=at.visualYaw??at.yaw){
 const e=at,c=Math.cos(yaw),s=Math.sin(yaw),w=V(-c*v[0]+s*v[2],v[1],-s*v[0]-c*v[2]);
 if(dir)return w.applyQuaternion(o.torso.getWorldQuaternion(heldQ).invert());
 return o.torso.worldToLocal(w.add(V(e.x,e.y,e.z)));
}
function holdGun(o,p,mixL,mixR,busy=null){
 const near=o.palm&&gripsFor(o.rifle.userData.kind,p.modKey),at=h=>h.clone().applyMatrix4(o.rifle.matrix),turn=h=>o.rifle.quaternion.clone().multiply(h.turn);
 armIK(o,'L',at(near?near.L.at:o.hold.trigger),mixL,near&&turn(near.L));
 armIK(o,'R',busy||at(near?near.R.at:o.hold.support),mixR,near&&!busy?turn(near.R):null);
 if(near){setFingers(o,'L',p.attack==='shot'?onTrigger(near.L.pose):near.L.pose,mixL);setFingers(o,'R',busy?handPoses.run:near.R.pose,mixR)}
}

// Troops off duty: seated by the fire or asleep on a bedroll.
const euler=new T.Euler(),kickQ=new T.Quaternion();
function animateRest(o,p,time,dt,solids){
 const sleep=p.rest==='sleep',k=o.resting?1-Math.exp(-dt*5):1,breath=Math.sin(time*(sleep?1.5:2.1)+(p.phase||0)),beat=Math.sin(time*.55+(p.phase||0)*2);
 o.resting=true;p.visualYaw=p.yaw;o.root.rotation.y=Math.PI-p.yaw;
 const state=o.motion??(o.motion={});state.feet=null;state.footBlend=0;state.onFoot=false;state.chest=0;
 const J=(name,x,y=0,z=0)=>o.joints[name]?.quaternion.slerp(qA.setFromEuler(euler.set(x,y,z)),k);
 const go=(v,x,y,z)=>{v.x+=(x-v.x)*k;v.y+=(y-v.y)*k;v.z+=(z-v.z)*k};
 const lean=sleep?-1.52:.20+.03*beat;
 go(o.torso.rotation,lean,0,0);go(o.torso.position,0,sleep?.115:.47-o.hipHeight,-.89*Math.sin(lean));
 if(o.joints.pelvis){go(o.joints.pelvis.position,0,o.hipHeight,0);o.joints.pelvis.rotation.set(0,0,0)}
 J('body',.012*breath);
 if(sleep){J('head',.12,.42,0);J('thighL',-.05,0,-.07);J('shinL',.09);J('thighR',-.42,0,.16);J('shinR',.80);J('footL',.35);J('footR',.25)}
 else{J('head',-.05+.05*beat,.30*beat);if(o.palm)seatLegs(o,p,p.yaw,1,solids,dt);else{J('thighL',-1.50,0,-.20);J('shinL',1.22);J('thighR',-1.38,0,.17);J('shinR',1.02);J('footL',.12);J('footR',.16)}}
 const blade=p.weapon==='katana';
 if(o.sword){o.sword.visible=blade&&!sleep;o.sword.quaternion.slerp(qA.setFromEuler(euler.set(.15,-1.15,.16)),k)}
 if(o.rifle){
  o.rifle.visible=!blade&&!p.unarmed;
  if(sleep){go(o.rifle.position,-.52,1.02,-.10);o.rifle.quaternion.slerp(qA.setFromEuler(euler.set(-1.5,0,1.4)),k)}
  else{go(o.rifle.position,-.06,1.17,.27);o.rifle.quaternion.slerp(qA.setFromEuler(euler.set(-.12,1.22,.10)),k)}
  o.rifle.updateMatrix();o.lastStockOffset=V(0,.034,.2845).applyQuaternion(o.rifle.quaternion);
 }
 if(sleep){armIK(o,'L',V(-.05,1.14,.17+.006*breath),k);armIK(o,'R',V(.40,1.0,.02),k)}
 else if(blade||p.unarmed||!o.hold){armIK(o,'L',V(-.17,1.10,.40),k);armIK(o,'R',V(.17,1.12,.40),k)}
 else holdGun(o,p,k,k);
 return 0;
}
// The player on a log or a bench, with the gun put away: hands on the knees,
// or gourd in the right hand and flask in the left.
const mateWrap=[.62,.34,.40,.28, .62,.86,.42, .66,.92,.44, .70,.96,.46, .74,.96,.46],flaskWrap=[.50,.30,.34,.24, .55,.74,.36, .58,.78,.38, .62,.80,.38, .66,.80,.38];
const palmAt=(o,side)=>{o.torso.updateMatrixWorld(true);return o.torso.worldToLocal(o.joints['hand'+side].localToWorld(o.palm[side].clone()))};
// Whoever stands on a moving deck: his planted feet travel with it.
function carried(feet,a,b){
 if(!Array.isArray(feet))return;const t=b.yaw-a.yaw,c=Math.cos(t),s=Math.sin(t);
 for(const f of feet)for(const q of new Set([f,f.show,f.flat,f.seen,f.step?.from])){
  if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.z))continue;const u=q.x-a.x,v=q.z-a.z;q.x=b.x+u*c-v*s;q.z=b.z+u*s+v*c;if(Number.isFinite(q.yaw))q.yaw+=t;
 }
}
// Seated legs: the soles stay on the ground, and the knees follow from that.
// `w` goes from standing (0) to seated (1); each foot steps there, never through.
function seatLegs(o,p,yaw,w,solids,dt){
 if(!o.joints.footL)return;o.root.updateMatrixWorld(true);const at=o.seatFeet??={};o.legDt=dt;
 for(const [n,side,ahead,turnOut] of [['L',-1,.40,.16],['R',1,.51,.20]]){
  const ankle=o.kit?.at?.['foot'+n]?.y??.085,by=p.boat?.drawn&&o.seatTwist?p.boat.drawn.yaw:null,to=by===null?o.root.localToWorld(V(side*(.10+(p.boat?.place===2?-.02:.075)*w),0,.02+(ahead*(p.boat?.passenger?p.boat.place===2?.55:.8:1)-.02)*w)):V(p.x-Math.cos(by)*side*.13+Math.sin(by)*ahead,p.y,p.z-Math.sin(by)*side*.13-Math.cos(by)*ahead),ground=p.boat?p.y+.012:Math.max(p.y-.2,Math.min(p.y+.12,floorAt(solids,to.x,to.z,p.y+.05)));
  const f=at[n]??=o.joints['foot'+n].getWorldPosition(V(0,0,0)),k=1-Math.exp(-dt*11);f.x+=(to.x-f.x)*k;f.z+=(to.z-f.z)*k;
  const gap=Math.hypot(to.x-f.x,to.z-f.z);f.y=ground+ankle+Math.min(.07,gap*.35);
  solveLeg(o,n,{x:f.x,y:f.y,z:f.z,yaw:yaw-side*turnOut*w,pitch:0,toe:0},1);
 }
}
// Paddling: the hand on the side of the stroke low on the shaft, the other on
// the grip; in at the feet, out beside the hip, forward again through the air.
function paddling(b){
 const ph=b.phase,drive=ph<.5,reach=drive?Math.cos(Math.PI*ph/.5):-Math.cos(Math.PI*(ph-.5)/.5),lift=drive?0:Math.sin(Math.PI*(ph-.5)/.5),q=-b.side,r=b.row*b.row*(3-2*b.row);
 const low=V(q*.24,.975,.40).lerp(V(q*(.40+.05*lift),.83+.31*lift,.35+.21*reach),r),top=V(-q*.24,.985,.40).lerp(V(q*(.07-.05*lift),1.27+.05*lift,.44+.11*reach),r);
 return {q,r,reach,low,top};
}
function holdPaddle(o,w,dt){
 const g=paddle();if(g.parent!==o.torso)o.torso.add(g);g.visible=true;
 const a=palmAt(o,w.q<0?'R':'L'),b=palmAt(o,w.q<0?'L':'R'),down=b.clone().sub(a).normalize(),z=V(0,0,1);z.addScaledVector(down,-z.dot(down)).normalize();
 const y=down.clone().negate(),turn=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y,z),y,z)),slack=.02+.36*(1-w.r),at=a.addScaledVector(down,-slack),k=o.paddling?1-Math.exp(-dt*20):1;
 g.quaternion.slerp(turn,k);g.position.lerp(at,k);o.paddling=true;
}
// Astride: hips over the saddle, feet in the stirrups, toes a little up.
const RIDER={seat:.93,out:.365,foot:.20,ahead:.10};
function rideLegs(o,p,w,dt){
 if(!o.joints.footL)return;const h=p.horse,yaw=h.drawn?.yaw??h.yaw;o.root.updateMatrixWorld(true);o.legDt=dt;const at=o.seatFeet??={};
 for(const [n,side] of [['L',-1],['R',1]]){
  const c=Math.cos(yaw),s=Math.sin(yaw),out=side*RIDER.out,fwd=RIDER.ahead,ride=V(p.x-c*out+s*fwd,o.root.position.y+RIDER.foot,p.z-s*out-c*fwd),f=at[n]??=o.joints['foot'+n].getWorldPosition(V(0,0,0)),k=w>.98?1:1-Math.exp(-dt*9);
  f.x+=(ride.x-f.x)*k;f.y=(f.y??ride.y)+(ride.y+.25*Math.sin(Math.PI*w)-(f.y??ride.y))*k;f.z+=(ride.z-f.z)*k;
  solveLeg(o,n,{x:f.x,y:f.y,z:f.z,yaw:yaw-side*.42*w,pitch:.12,toe:0},1);
 }
}
// Hand over hand: each limb keeps its rung while the body goes past it.
function animateLadder(o,p,dt){
 const L=p.ladder,l=L.l,k=1-Math.exp(-dt*12),face=l.dir>0?0:Math.PI,w=L.mode==='on'?L.t*L.t*(3-2*L.t):L.mode==='off'?1-L.t*L.t*(3-2*L.t):1,top=l.y1;
 p.visualYaw=(p.visualYaw??p.yaw)+angleDelta(p.visualYaw??p.yaw,face)*k;o.root.rotation.y=Math.PI-p.visualYaw;o.resting=true;
 const st=o.motion??(o.motion={});st.feet=null;st.footBlend=0;st.onFoot=false;st.chest=0;
 const sway=.045*w*Math.sin(p.y/.6*Math.PI*2);o.torso.rotation.set(o.torso.rotation.x+(.10*w-o.torso.rotation.x)*k,0,o.torso.rotation.z+(sway*.6-o.torso.rotation.z)*k);
 const go=(v,x,y,z)=>{v.x+=(x-v.x)*k;v.y+=(y-v.y)*k;v.z+=(z-v.z)*k};go(o.torso.position,sway*.5,-.05*w,0);if(o.joints.pelvis){go(o.joints.pelvis.position,0,o.hipHeight-.05*w,0);o.joints.pelvis.rotation.set(0,0,0)}
 for(const [n,x] of [['body',0],['head',L.v<-.2?.28:-.26]])o.joints[n]?.quaternion.slerp(qA.setFromEuler(euler.set(x*w,0,0)),k);
 if(o.rifle)o.rifle.visible=false;if(o.sword)o.sword.visible=false;o.root.updateMatrixWorld(true);o.legDt=dt;
 const c=Math.cos(face),slide=L.slide&&L.v<-1;
 for(const [n,side] of [['L',-1],['R',1]]){
  const foot=climbHold(p.y,side<0?0:.5,.30),fx=p.x-c*side*(slide?.25:.13),stand=L.mode==='off'||!L.up&&L.mode==='on'?top:0;
  let y=slide?p.y+.10:Math.min(foot.h,top),z=l.z+l.dir*(.15+.10*foot.lift);y=y*w+Math.max(stand,Math.min(p.y,stand+.4))*(1-w)+.16*Math.sin(Math.PI*w)*(w<1?1:0);z=z*w+p.z*(1-w);
  if(o.joints['foot'+n])solveLeg(o,n,{x:fx,y:y+.035,z,yaw:face-side*.10,pitch:.10*w,toe:0},1)}
 o.root.updateMatrixWorld(true);
 for(const [n,side] of [['L',-1],['R',1]]){
  const h=climbHold(p.y,side<0?.5:0,1.80),rail=slide||h.h>top+.02,x=p.x-c*side*(rail?.25:.15),y=slide?p.y+1.42+.10*side:Math.min(h.h,top+.92),at=o.torso.worldToLocal(V(x,y,l.z+l.dir*(.02+.09*h.lift)));
  at.lerp(V(side*.24,.92,.10),1-w);armIK(o,n,at,L.mode==='climb'?1:k*1.6>1?1:k*1.6,null,[.75,-.62,-.10]);if(o.palm)setFingers(o,n,w>.4?handPoses.fist:handPoses.relaxed,k)}
 return 0;
}
function animateSeat(o,p,time,dt,solids){
 const ride=p.horse,under=p.boat||ride,s=p.seat||under.seat,gun=under&&o.rifle&&o.hold?(v=>v*v*(3-2*v))(under.gun||0):0,row=p.boat&&!p.boat.passenger&&s.k>.6&&gun<.02?paddling(p.boat):null,aimed=gun?Math.max(-1.75,Math.min(1.75,angleDelta(under.yaw,p.yaw)))*gun:0,hips=aimed*.42,k=1-Math.exp(-dt*(o.resting?7:4.5)),breath=Math.sin(time*1.9),share=s.share||null,guest=s.guest?.seat?.share||null,m=!s.mate?{hold:0,pour:0,sip:0}:guest?{hold:guest.hold,pour:guest.pour,sip:0}:mateShape(s.mate),give=guest?.give||0,sipping=share?share.sip:m.sip;o.resting=true;
 p.visualYaw=under?.drawn?p.visualYaw===undefined||under.k>=1?under.drawn.yaw:p.visualYaw+angleDelta(p.visualYaw,under.drawn.yaw)*(1-Math.exp(-dt*9)):(p.visualYaw??p.yaw)+angleDelta(p.visualYaw??p.yaw,s.yaw)*(1-Math.exp(-dt*9));o.root.rotation.y=Math.PI-p.visualYaw;
 if(gun){p.visualYaw=under.drawn?under.drawn.yaw+hips*(ride?.45:1):p.visualYaw;o.root.rotation.y=Math.PI-p.visualYaw}
 const state=o.motion??(o.motion={});state.feet=null;state.footBlend=0;state.onFoot=false;state.chest=0;
 const J=(name,x,y=0,z=0)=>o.joints[name]?.quaternion.slerp(qA.setFromEuler(euler.set(x,y,z)),k),go=(v,x,y,z)=>{v.x+=(x-v.x)*k;v.y+=(y-v.y)*k;v.z+=(z-v.z)*k};
 // Down and up again: the weight goes forward over the feet, then back.
 const w=s.k*s.k*(3-2*s.k),lean=ride?(.05+.19*Math.min(1,(ride.speed||0)/11)-(ride.air?-.14:0)+.02*Math.sin((ride.phase||0)*12.57)*Math.min(1,ride.speed||0))*w+.20*Math.sin(Math.PI*w):(.17+(row?.10*row.r*row.reach+.05*row.r:0))*w-.10*sipping+.42*Math.sin(Math.PI*w),height=ride?o.hipHeight+(RIDER.seat-o.hipHeight)*w:o.hipHeight+(Math.max(.32,Math.min(.68,s.top-p.y+.12))-o.hipHeight)*w,look=Math.max(-.75,Math.min(.75,angleDelta(s.yaw,p.yaw)))*w;
 const was=o.seatTwist?o.seatBent:o.torso.rotation.x,bent=was+((gun?lean-.05*gun:lean)-was)*Math.min(1,dt*16),twist=o.seatTwist=aimed-hips;o.seatBent=bent;o.torso.rotation.set(bent,0,0);
 o.torso.position.set(0,height-.89*Math.cos(bent)+.89-o.hipHeight,-.89*Math.sin(bent));
 // With a gun up the whole trunk turns, shoulders included; the hips follow half way.
 if(twist){o.torso.quaternion.premultiply(qB.setFromAxisAngle(V(0,1,0),-twist));o.torso.position.x=.89*Math.sin(bent)*Math.sin(twist);o.torso.position.z=-.89*Math.sin(bent)*Math.cos(twist)}
 if(o.joints.pelvis){go(o.joints.pelvis.position,0,o.hipHeight,0);o.joints.pelvis.rotation.set(0,twist*.55,0)}
 // The trunk turns towards whoever is on the other end of the gourd.
 const turn=give?-s.guestSide*(s.guestSide>0?.42:.62)*give:share?(share.hand==='R'?1:-1)*.42*share.reach:row?-.16*row.q*row.r*row.reach:0;
 J('body',.010*breath,turn);J('head',-.06+.20*m.pour-.05*sipping,gun?0:-look*(1-Math.max(m.pour,sipping,give))+turn*.5,0);
 if(ride)rideLegs(o,p,w,dt);else seatLegs(o,p,p.visualYaw,w,solids,dt);
 if(o.rifle)o.rifle.visible=false;if(o.sword)o.sword.visible=false;
 const mix=(a,b,t)=>V(...a).lerp(V(...b),t),h=m.hold;
 // Right hand (L): knee, chest height in front, and up to the mouth.
 // The straw has to end at the lips whatever the head does, so the target is
 // corrected with what is still missing. A guest uses the hand on the side of
 // whoever pours, and gives the gourd back with it.
 const lips=o.sipAt??=V(-.045,1.50,.235),near=share?.hand==='R'?1:-1,mouthward=V(near*Math.abs(lips.x),lips.y,lips.z);
 let right=mix([-.17,1.045,.40],[-.085,1.215,.345],h),left=mix([.17,1.045,.41],[.195,1.12,.36],h);
 if(!share)right.lerp(lips,m.sip);
 else{const hand=near>0?left:right;hand.lerp(V(near*.34,1.17,.43),share.reach).lerp(mouthward,share.sip)}
 if(give)right.lerp(s.guestSide>0?V(-.33,1.17,.43):V(.24,1.17,.45),give);
 // The flask gets out of the way of an arm that crosses in front of it.
 if(give&&s.guestSide<0)left.lerp(V(.31,1.03,.16),give);
 right.lerp(V(-.055,1.17,.35),m.pour).lerp(V(-.27,.86,.07),1-w);left.lerp(V(.115,1.335,.375),m.pour).lerp(V(.27,.86,.07),1-w);
 if(p.strum&&o.palm){
  // The box on the right thigh, the neck up to the left; the hand on the strings
  // keeps the pulse only while there is music to be heard.
  const g=o.guitar??=guitar();if(g.parent!==o.torso)o.torso.add(g);g.visible=w>.85;g.position.set(-.05,1.125,.265);g.rotation.set(-lean*.4-.10,-.16,.30);g.updateMatrix();
  const on=p.strum==='play',beat=on?Math.sin(time*8.4)*.018+Math.sin(time*4.2)*.010:0,fret=.40+.06*Math.sin(Math.floor(time*.9)*2.4);
  armIK(o,'L',V(-.055,.045+beat,.125).applyMatrix4(g.matrix),k*1.6>1?1:k*1.6,null,[.85,-.35,-.25]);armIK(o,'R',V(fret,-.045,.035).applyMatrix4(g.matrix),k,null,[.55,-.85,-.05]);
  setFingers(o,'L',handPoses.relaxed,k);setFingers(o,'R',mateWrap,k);holdKit(o,false);return 0;
 }
 if(o.guitar)o.guitar.visible=false;
 if(row){const pull=1-Math.exp(-dt*22);right.copy(row.q<0?row.low:row.top);left.copy(row.q<0?row.top:row.low);armIK(o,'L',right,pull,null,[.80,-.50,-.30]);armIK(o,'R',left,pull,null,[.80,-.50,-.30]);if(o.palm){setFingers(o,'L',handPoses.fist,k);setFingers(o,'R',handPoses.fist,k);holdKit(o,false);holdPaddle(o,row,dt)}return 0}
 if(ride&&gun<.02){
  // Reins in both hands, low over the pommel, giving with the neck.
  const give2=.025*Math.sin((ride.phase||0)*12.57)*Math.min(1,ride.speed||0),pull=1-Math.exp(-dt*16),two=ride.double,R=two?V(-.20,1.13,.33).lerp(V(-.27,.86,.07),1-w):V(-.085,1.075,.36+give2).lerp(V(-.27,.86,.07),1-w),Q=two?V(.20,1.13,.33).lerp(V(.27,.86,.07),1-w):V(.085,1.075,.36+give2).lerp(V(.27,.86,.07),1-w);armIK(o,'L',R,pull);armIK(o,'R',Q,pull);if(o.palm){setFingers(o,'L',handPoses.fist,k);setFingers(o,'R',handPoses.fist,k);holdKit(o,false)}return 0;
 }
 if(gun>=.02){
  // The paddle lies across his lap while the gun is up.
  if(!ride&&!under.passenger){const g=paddle();if(g.parent!==o.root)o.root.add(g);g.visible=true;o.paddling=true;const q=1-Math.exp(-dt*12);g.position.lerp(V(.52,s.top-p.y+.17,.36),q);g.quaternion.slerp(qA.setFromEuler(euler.set(0,.12,-Math.PI/2)),q)}holdKit(o,false);
  const rel=aimed-hips,up=p.reload?-.16:(p.pitch||0)*Math.min(1,gun*1.2)-(1-gun)*.55,spring=p.rk&&settle(p.rk,p,dt),fast=1-Math.exp(-dt*26);
  const dir=V(-Math.sin(rel)*Math.cos(up),Math.sin(up),Math.cos(rel)*Math.cos(up)).normalize().applyQuaternion(qB.copy(o.torso.quaternion).invert());
  o.rifle.visible=true;o.rifle.quaternion.slerp(new T.Quaternion().setFromUnitVectors(V(0,0,1),dir),fast);
  const stock=V(0,.034,.2845).applyQuaternion(o.rifle.quaternion);
  o.rifle.position.lerp(V(-.150+stock.x,1.475-.12*(1-gun)+stock.y,.105+stock.z+(spring?spring.push*-.6:0)),fast);
  o.lastStockOffset=stock;o.unkicked=null;o.rifle.updateMatrix();
  for(let i=0;i<2;i++){fitGrip(o,'R',o.hold.support);fitGrip(o,'L',o.hold.trigger)}
  holdGun(o,p,fast,fast,p.reload?V(.10,1.27+.05*Math.sin(p.reload*6),.33):null);return 0;
 }
 // Elbows out to the sides, clear of the vest.
 armIK(o,'L',right,k,null,[.80,-.62,-.12+.10*sipping]);armIK(o,'R',left,k,null,[.80,-.62,-.12+.10*(near>0?sipping:0)]);
 const kit=share?theKit():o.palm&&holdKit(o,s.mate>.02),grab=share?Math.max(share.reach,share.own):0;
 if(o.palm){setFingers(o,'L',(share?near<0&&grab>.2:h>.1&&!(guest?.own>.6))?mateWrap:handPoses.relaxed,k);setFingers(o,'R',share?near>0&&grab>.2?mateWrap:handPoses.relaxed:h>.1?flaskWrap:handPoses.relaxed,k)}
 if(!kit||!o.palm)return 0;
 o.torso.updateWorldMatrix(true,false);const spin=o.torso.getWorldQuaternion(new T.Quaternion()),cup=(side,tilt)=>({at:o.torso.localToWorld(palmAt(o,side).add(V(side==='L'?.030:-.030,.012,.018))),q:spin.clone().multiply(new T.Quaternion().setFromEuler(euler.set(-lean-tilt,0,0)))});
 // Where the gourd would be in the guest's hand: whoever pours places it.
 if(share){share.cup=cup(share.hand,.30*share.sip)}
 else{
  const mine=cup('L',.30*m.sip),his=guest?.cup,own=his?guest.own:0;if(own){mine.at.lerp(his.at,own);mine.q.slerp(his.q,own)}
  kit.mate.position.copy(o.torso.worldToLocal(mine.at));kit.mate.quaternion.copy(spin.clone().invert()).multiply(mine.q);
  kit.flask.position.copy(palmAt(o,'R')).add(V(-.034,.0,.018));kit.flask.rotation.set(-lean,0,1.92*m.pour);
  kit.water.visible=m.pour>.93;
  if(kit.water.visible){kit.flask.updateMatrix();const a=V(0,.165,0).applyMatrix4(kit.flask.matrix),b=kit.mate.position.clone().add(V(0,.04,0)),d=a.clone().sub(b);kit.water.scale.set(1,d.length(),1);kit.water.position.copy(b).addScaledVector(d,.5);kit.water.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 }
 if(sipping>.5&&(!share||share.own>.98)){
  kit.mate.updateWorldMatrix(true,true);
  const tip=o.torso.worldToLocal(kit.mate.userData.tip.localToWorld(V(0,.015,0))),lip=o.torso.worldToLocal(o.joints.head.localToWorld(V(0,.052,.118))),miss=lip.sub(tip);if(share)miss.x*=near;
  lips.addScaledVector(miss,Math.min(.25,dt*8));lips.set(share?Math.max(-.03,Math.min(.12,lips.x)):Math.max(-.12,Math.min(.03,lips.x)),Math.max(1.38,Math.min(1.62,lips.y)),Math.max(.17,Math.min(.36,lips.z)));
 }
 return 0;
}
// Lying face down behind the rifle, chest up on the elbows.
function animateProne(o,p,time,dt){
 const k=1-Math.exp(-dt*(o.lying?9:6)),still=Math.sin(time*2+(p.phase||0))*.006;
 o.lying=true;p.visualYaw=p.yaw;o.root.rotation.y=Math.PI-p.yaw;
 const state=o.motion??(o.motion={});state.feet=null;state.footBlend=0;state.onFoot=false;state.chest=0;
 const J=(name,x,y=0,z=0)=>o.joints[name]?.quaternion.slerp(qA.setFromEuler(euler.set(x,y,z)),k);
 const go=(v,x,y,z)=>{v.x+=(x-v.x)*k;v.y+=(y-v.y)*k;v.z+=(z-v.z)*k},lean=1.20+still;
 // On elbows and knees: one leg draws up as the opposite arm reaches.
 const go4=Math.min(1,(p.speed||0)/.7),back=(p.vx||0)*Math.sin(p.yaw)-(p.vz||0)*Math.cos(p.yaw)<-.1?-1:1;o.crawl=(o.crawl||0)+dt*(p.speed||0)*5.2*back;
 const s1=Math.sin(o.crawl)*go4,up=v=>Math.max(0,v),armed=!p.unarmed&&p.weapon!=='katana';
 go(o.torso.rotation,lean,0,0);
 // The hips are the pivot and rest on the ground.
 const t=o.torso.rotation.x;go(o.torso.position,0,.17-.89*Math.cos(t),0);o.torso.position.z=-.89*Math.sin(t);o.torso.position.x=0;
 if(o.joints.pelvis){go(o.joints.pelvis.position,0,o.hipHeight,0);o.joints.pelvis.rotation.set(0,0,0)}
 J('body',0,.10*s1,.05*s1);J('head',-.92,-.10*s1);
 // The knee comes up along the ground: the thigh opens and turns out.
 for(const [n,side,rest,u] of [['L',-1,.24,up(s1)],['R',1,.30,up(-s1)]]){
  o.joints['thigh'+n].quaternion.slerp(qA.setFromEuler(euler.set(.33,0,side*(rest+.60*u))).multiply(qD.setFromAxisAngle(V(0,1,0),side*1.35*u)),k);J('shin'+n,.07+1.15*u)}
 J('footL',.95);J('footR',.95);
 // On the way down no knee or foot may pass through the ground.
 if(!o.flat){
  o.root.updateMatrixWorld(true);let low=1;
  for(const n of ['shinL','shinR','footL','footR'])if(o.joints[n])low=Math.min(low,o.joints[n].getWorldPosition(V(0,0,0)).y-p.y-(n[0]==='s'?.07:.09));
  if(low<0)o.torso.position.y-=low;o.flat=low>=0&&Math.abs(o.torso.rotation.x-lean)<.02;
 }
 if(o.sword)o.sword.visible=false;
 if(!armed){if(o.rifle)o.rifle.visible=false;armIK(o,'L',V(-.20,1.60+.10*s1,.30),k);armIK(o,'R',V(.20,1.60-.10*s1,.30),k);if(o.palm){setFingers(o,'L',handPoses.relaxed,k);setFingers(o,'R',handPoses.relaxed,k)}return 0}
 if(o.rifle){
  o.rifle.visible=true;const spring=p.rk&&settle(p.rk,p,dt);
  const axis=V(0,(p.pitch||0)+.02,1).normalize().applyQuaternion(qB.copy(o.torso.quaternion).invert());
  o.rifle.quaternion.slerp(qA.setFromUnitVectors(V(0,0,1),axis),k);
  const offset=V(0,.034,.2845).applyQuaternion(o.rifle.quaternion);
  go(o.rifle.position,-.165+offset.x+.03*s1,1.52+offset.y+.055*s1+(spring?spring.push*-.6:0),.11+offset.z);
  o.lastStockOffset=offset;o.unkicked=null;o.rifle.updateMatrix();
  if(o.hold){for(let i=0;i<2;i++){fitGrip(o,'R',o.hold.support);fitGrip(o,'L',o.hold.trigger)}
   holdGun(o,p,p.reload?k:1,p.reload||p.throwTime?k:1,p.reload?V(.10,1.36+.05*Math.sin(p.reload*6),.34):null)}
 }
 return 0;
}
// The free hand on the horse: food, brush, a pat or the halter.
export function animateOperator(o,p,time,solids,frameDt){
 const r=poseOperator(o,p,time,solids,frameDt);if(p.helm&&p.health>0&&o.joints.handL){if(o.rifle)o.rifle.visible=false;o.root.updateMatrixWorld(true);armIK(o,'L',V(-.17,1.10,.36),1);armIK(o,'R',V(.17,1.10,.36),1);if(o.palm){setFingers(o,'L',handPoses.fist,1);setFingers(o,'R',handPoses.fist,1)}return r}if(p.pray>0&&p.health>0&&o.joints.handL&&!p.horse){prayPose(o,p.pray);return r}if(!p.tend||!o.joints.handR||p.horse||p.health<=0)return r;
 const k=p.tend.k;o.root.updateMatrixWorld(true);armIK(o,'R',o.torso.worldToLocal(V(...p.tend.at)),k*k*(3-2*k));if(o.palm)setFingers(o,'R',handPoses.relaxed,k);return r}
// Kneeling with the hands together and the head bowed.
function prayPose(o,k){
 const e=k*k*(3-2*k);if(o.rifle&&k>.35)o.rifle.visible=false;if(o.joints.head)o.joints.head.quaternion.multiply(qA.setFromEuler(new T.Euler(.42*e,0,0)));
 o.root.updateMatrixWorld(true);for(const s of [-1,1])armIK(o,s<0?'L':'R',V(s*.030,1.235,.285),e,new T.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI+.42));if(o.palm){setFingers(o,'L',handPoses.open,e);setFingers(o,'R',handPoses.open,e)}
}
function poseOperator(o,p,time,solids,frameDt){
  resetAcrobatics(o);
  o.root.position.set(p.x,p.y,p.z);
  if(!o.joints.thighL){o.root.rotation.y=Math.PI-p.yaw;return;}
  if(p.health<=0&&p.towed&&o.deathSettled)return towed(o,p,frameDt,solids);
  if(p.health<=0)return o.deathSettled?0:animateDeath(o,p,Math.min(.07,Math.max(.001,frameDt))*(p.fallPace||1),solids);
  if((p.down||p.launched)&&o.joints.handL&&hasMotion('knock'))return animateDown(o,p,Math.min(.07,Math.max(.001,frameDt)));
  o.wasDown=false;o.gripped=null;if(o.loose)pickUp(o);
  if(p.act&&o.joints.handL&&hasMotion(p.act)&&!p.crouched&&p.speed<.15)return animateAct(o,p,time,Math.min(.07,Math.max(.001,frameDt)));
  o.acting='';
  if(o.paddling&&(!p.boat||p.boat.passenger)){o.paddling=false;paddle().removeFromParent()}
  if(p.horse&&p.horse.k>=.4){const g=mountGait(p.horse);o.root.position.y+=g.bob+(p.horse.drawn?.lift||0)}
  if(p.ladder&&o.joints.handL)return animateLadder(o,p,Math.min(.07,Math.max(.001,frameDt)));
  if(p.seat||p.boat?.seat||p.horse?.seat)return animateSeat(o,p,time,Math.min(.07,Math.max(.001,frameDt)),solids);
  if(o.resting)holdKit(o,false);if(!p.rest)o.seatFeet=null;
  if(p.rest)return animateRest(o,p,time,Math.min(.07,Math.max(.001,frameDt)),solids);
  o.resting=false;
  if(p.low>.45)return animateProne(o,p,time,Math.min(.07,Math.max(.001,frameDt)));
  o.flat=false;if(o.lying){o.lying=p.low>0;frameDt*=.4}
  // Getting up reuses the ordinary pose solver, slowed down.
  if(p.rising>0)frameDt*=.22;
  let dt=Math.min(.07,Math.max(.001,frameDt));if(o.lastTime!==undefined&&time-o.lastTime>.18)o.motion={};o.lastTime=time;
  if(p.dash>0&&p.evasion==="roll"&&!o.inRoll)p.rollYaw=p.visualYaw??p.yaw;
  o.inRoll=p.dash>0&&p.evasion==="roll";
  p.visualYaw=bodyFacing(p,p.visualYaw,dt);o.root.rotation.y=Math.PI-p.visualYaw;
  if(p.afloat){const d=p.deck;if(d&&o.deck)carried(o.motion?.feet?.feet||o.motion?.feet,o.deck,d);if(d)o.deck={x:d.x,z:d.z,yaw:d.yaw}}
  let state=o.motion??(o.motion={}),plan=animationPlan(p,state,dt),mix=1-Math.exp(-dt*(p.attack||p.dash?29:19));
  let stride=Math.min(1,p.speed/7),blade=plan.blade,rolling=p.dash>0&&p.evasion==='roll',sliding=p.dash>0&&p.dashGround&&!rolling,acro=p.dash>0||p.wall>0||p.kick>0;
  const lateral=plan.groundMotion?plan.gait.side:0,stance=stanceFor(p);
  const rollPhase=rolling?1-p.dash/p.dashDuration:0;
  const tuck=rolling?Math.sin(Math.PI*Math.min(1,rollPhase))**.7:0;
  const slide=sliding?Math.sin(Math.PI*Math.min(1,p.dash/(p.dashDuration||.29))):0;
  const airborne=!p.grounded&&!sliding;
  const vault=p.hurdle?Math.sin(Math.PI*Math.min(1,Math.max(0,(1-p.vy/p.takeoff)*.68))):0;
  const reach=airborne&&p.vy<0?Math.max(0,1-Math.max(0,p.y-floorAt(solids,p.x,p.z,p.y))/Math.max(.28,-p.vy*.145)):0;
  if(!plan.groundMotion&&state.feet){
   const pts=state.feet.feet;
   const front=f=>(f.display.x-p.x)*Math.sin(p.visualYaw)-(f.display.z-p.z)*Math.cos(p.visualYaw);
   state.lead=front(pts[0])>front(pts[1])?0:1;

  }
  let feet=null;
  if(plan.groundMotion&&o.joints.footL){
   // Resume on the lead foot of the leap instead of starting a fresh,
   // symmetric stride with both ankles directly under the hips.
   state.feet??=p.landing>0?{contact:state.lead??0}:{};
   feet=updateStride(p,state.feet,dt,(x,z,y)=>floorAt(solids,x,z,y),blade,o.agent?playerBody:o.build??=bodyOf(o.joints,o.hipHeight));
   state.footBlend=(state.footBlend??1)+(1-(state.footBlend??1))*(1-Math.exp(-dt*21));
  }else {
   state.feet=null;state.footBlend=0;
   if(sliding&&o.joints.footL){
    const c=Math.cos(p.visualYaw),s=Math.sin(p.visualYaw);
    const points=[0,1].map(i=>{
     const lead=i===(state.lead??0),x=(i?1:-1)*(.13+.025*slide),z=(lead?1:-1)*(.24+.22*slide);
     const X=p.x-c*x+s*z,Z=p.z-s*x-c*z;
     return {x:X,z:Z,y:Math.max(p.y,Math.min(p.y+.22,floorAt(solids,X,Z,p.y)))+.13+(lead?.013:.062)*slide,pitch:(lead?-.12:.36)*slide,yaw:p.visualYaw};
    });
    feet={points,pelvis:-.098-.142*slide**2,steps:0};
    state.footBlend=1-Math.exp(-dt*25);
   }
  }
  let reaction=reactionPose(p);
  // Badly hurt: bent over the wound, breathing hard, one leg that gives way.
  state.hurt=(state.hurt||0)+(woundOf(p)*(p.role==='boss'||p.chief?0:1)*(1-.7*(p.duck||0))-(state.hurt||0))*(1-Math.exp(-dt*3));
  const hurt=state.hurt,limp=hurt&&feet?.moving?Math.sin((state.feet?.phase||0)*Math.PI*2)*Math.min(1,(p.speed||0)/1.2):0,pant=hurt*Math.sin(time*4.1+(p.phase||0));
  const cut=cutBody(p,cutNow),busy=p.attack||acro||airborne||p.guard,quiet=busy?0:Math.max(0,1-(p.speed||0)/.6)*(p.aiming||p.combatLock>0||p.enemy&&p.ai?.seen?.35:1);
  // Standing still is never still: weight, breath and eyes keep moving.
  state.quiet=(state.quiet||0)+(quiet-(state.quiet||0))*(1-Math.exp(-dt*5));idleLife(time*.9+(p.phase||0)*1.7,life);const calm=state.quiet;
  let momentum=balancePose(p,state.balance??(state.balance={}),dt);
  let rifleIK=o.rifle&&!blade&&!p.unarmed&&p.health>0,guardIK=p.guard&&p.health>0,swordIK=blade&&o.sword;
  const freeArms=!!p.bare&&p.unarmed&&p.health>0&&!acro&&!sliding&&!vault&&!p.guard&&!p.attack&&!p.climbing&&!(p.wall>0)&&!(p.hang>0)&&!p.launched&&!p.kick&&!p.deed&&(airborne||(p.speed||0)>.35);
  for(let k=0;k<motionJoints.length;k++){
   // Aiming arms are driven by IK once, rather than pulling them toward
   // a competing animation target before snapping them back each frame.
   if(k>=4&&(guardIK||rifleIK||swordIK||freeArms))continue;
   if(k<4&&feet)continue;
   if(k<4&&rolling){
    // Draw the knees in before inversion. Offset the legs for the exit step.
    const front=(k>>1)===(state.lead??0);
    const fold=tuck*Math.min(1,(1-rollPhase)*3.4);
    const angle=k%2?.38+(front?1.74:1.93)*fold:-.24-(front?1.78:1.50)*fold;
    qA.setFromAxisAngle(V(1,0,0),angle);
    o.joints[motionJoints[k]].quaternion.slerp(qA,1-Math.exp(-dt*42));
    continue;
   }
   if(k<4&&airborne){
    // A split leap keeps the takeoff foot behind, then reaches for ground.
    const lead=(k>>1)===(state.lead??0),up=Math.min(1,Math.max(0,(p.vy+6)/10));
    const bend=.5+.5*Math.cos(Math.min(Math.PI,Math.abs(p.vy)*.39));
    const wallBeat=(.40-p.wall)*(p.climbing?19:16);
    const strideOnWall=p.wall>0?Math.sin(wallBeat)*(k<2?1:-1)*(p.wallSide||1)*.47:0;
    const push=p.wall>0?Math.max(0,strideOnWall)*1.1:0;
    const thigh=(lead?-.32-.46*up-.39*bend:.18-.28*bend)+strideOnWall-(lead?.64:.36)*vault+(lead?.14:-.21)*reach;
    const shin=(lead?.30+.45*up+.46*bend:.45+.60*up+.53*bend)+push+vault*(lead?.56:.94)-reach*(lead?.14:.18);
    qA.setFromAxisAngle(V(1,0,0),k%2?shin:thigh);
    o.joints[motionJoints[k]].quaternion.slerp(qA,1-Math.exp(-dt*15));
    continue;
   }
   if(plan.groundMotion&&(k<4||plan.fullGait))gaitJoint(qA,plan.gait.samples,k);else jointSample(qA,plan,k);
   if(k<4&&plan.groundMotion){let swing=(k<2?1:-1)*Math.sin(plan.gait.phase*Math.PI*2);qC.setFromAxisAngle(k%2===0?V(0,0,1):V(1,0,0),k%2===0?lateral*(.08+.18*swing):.07*Math.abs(lateral));qA.multiply(qC)}
   o.joints[motionJoints[k]].quaternion.slerp(qA,mix);
  }
  // Share vertical loading between hips and chest, without shifting
  // the pelvis sideways. Camera positions stay in simulation space.
  const loadTime=Math.max(0,Math.min(1,1-(p.landing||0)/.2));
  const absorption=loadTime<.32?loadTime/.32:(1-loadTime)/.68;
  const land=absorption*absorption*(3-2*absorption)*Math.min(.115,(p.landingVelocity||0)*.013);
  const load=(feet?feet.pelvis-land:-.035)-(feet?.drop??stance.drop)-(feet?cut.drop+momentum.sink*(1-(p.duck||0))+hurt*(.030+.020*limp):0);
  const pelvis=o.joints.pelvis;
  if(pelvis){pelvis.position.y+=(o.hipHeight-reaction.compression-pelvis.position.y)*(1-Math.exp(-dt*16));pelvis.position.x=0;pelvis.position.z+=(-stance.hipsBack-pelvis.position.z)*(1-Math.exp(-dt*16))}
  // Carry chest height across a step in world space. Feet still target each tread.
  if(feet&&state.onFoot&&Math.abs(p.y-state.floor)<.45){
   o.torso.position.y+=Math.max(-.26,Math.min(.26,state.floor-p.y));
  }
  state.floor=p.y;state.onFoot=!!feet;
  // The step's own rhythm must not pass through the landing filter: a delay
  // there would raise the body when the leg is loaded.
  o.torso.position.y-=(o.stepBob||0)+(o.leanLift||0);
  o.torso.position.y+=(load-o.torso.position.y)*(1-Math.exp(-dt*(sliding?26:23)));
  o.stepBob=feet?.bob?feet.bob*state.footBlend:(o.stepBob||0)*Math.exp(-dt*20);o.torso.position.y+=o.stepBob;
  let leanIn=0;const lean=rolling?.08:p.launched?-.62:p.slam?.42:p.slamRest>0?.62*Math.min(1,p.slamRest/.2):p.hang>0?-.10:p.climbing&&p.wall>0?-.12:sliding?.15+.26*slide**2:p.dash?.38:p.wall?.35:p.kick?-.24:airborne?.12+.21*vault-.09*reach:plan.travel.forward*stride*(o.agent?.25:.16)*(1-(p.duck||0))+reaction.pitch+momentum.forward+land*.95+stance.lean+(feet?.lean||0)-(p.rk?.body||0)+cut.lean+life.pitch*calm+hurt*.15+pant*.018+(feet?momentum.fold*(p.aiming?.35:1)*(1-(p.duck||0)):0);
  if(p.passing)leanIn=.62*Math.sin(Math.PI*Math.min(1,p.passing.t*1.05));
  if(p.cover&&!p.deed){const c=p.cover;if(!c.out&&!c.up&&!p.aiming)leanIn=-.13*(1-(p.duck||0));}
  if(p.deed){const d=p.deed;if(d.kind==='boot')leanIn=-.24*bootShape(d.t).out-.06*bootShape(d.t).raise;else if(d.throat){const s=throatShape(d.t);leanIn=(.10*s.grab+.42*s.lower)*(1-s.rest)}else if(d.kind==='finish'){const s=finishShape(d.t);leanIn=(d.low?.62:.20)*s.thrust*(1-s.rest)-.08*s.wind*(1-s.thrust)}}
  let sideLean=plan.travel.side*stride*.06+momentum.side+reaction.roll+life.roll*calm+hurt*.055*limp;
  // Follow the actual foot planner. Lead turns with the shoulders while
  // keeping the pelvic frame independent and both hands on the weapon.
  const relaxed=state.feet&&!p.enemy&&!p.attack&&!p.guard&&!p.aiming&&!p.combatLock&&!p.reload&&!p.swapTime;
  const gait=Math.min(1,(state.feet?.speed||0)/3.7);
  const lead=relaxed&&p.speed>.4?Math.sin(angleDelta(p.visualYaw,Math.atan2(p.vx,-p.vz))):0;
  const hips=feet?.moving?feet:null;
  const beat=!relaxed?0:hips?-hips.yaw*9:0;
  const target=relaxed?-.12*lead+.064*beat*Math.sqrt(gait)*(1-.6*p.duck):0;
  state.chest=((state.chest||0)+(target-(state.chest||0))*(1-Math.exp(-dt*14)));
  // Lean into the turn only while travelling. Decay after the feet align.
  state.bank=(state.bank||0)+(lead*stride*.095-(state.bank||0))*(1-Math.exp(-dt*9));
  if(feet)sideLean+=state.bank;
  // Model faces +Z. Its anatomical right is the negative X arm.
  const shoulderMount=!blade&&!acro&&!o.hold?.pair&&(p.aiming||p.attack==='shot'||p.combatLock>0||p.enemy&&p.ai?.seen&&!p.launched);
  let twist=acro?0:reaction.twist+state.chest+cut.twist+life.yaw*calm-(shoulderMount?.36:0);
  o.torso.rotation.y+=(twist-o.torso.rotation.y)*mix;
  if(pelvis){pelvis.rotation.y=feet?-o.torso.rotation.y+reaction.twist+(hips?.yaw||0)+cut.twist*.45:0;pelvis.rotation.x*=Math.exp(-dt*14);pelvis.rotation.z=hips?-hips.list*.8:pelvis.rotation.z*Math.exp(-dt*12)}
  if(o.joints.head)o.joints.head.quaternion.slerp(qA.setFromEuler(new T.Euler(reaction.pitch*.45+(reaction.head||0)+hurt*.10+tuck*.72-(stance.lean+(feet?.lean||0)+cut.lean+(feet?momentum.fold*.8:0))*.92+life.nod*calm,-twist*(cut.twist?.9:.68)-.17*lead+life.turn*calm,-reaction.roll*.48+life.tilt*calm)),mix);
  o.torso.rotation.x+=(lean+leanIn-o.torso.rotation.x)*mix;
  const aside=p.cover?.out&&p.cover.shot?.20*p.cover.out:0;o.torso.rotation.z+=(sideLean+aside-o.torso.rotation.z)*mix;
  // Leaning pivots at the ground and would sink the hips; crouched, that
  // pushed the knees into the floor. Give the height back.
  o.leanLift=feet?.drop?.89*(1-Math.cos(o.torso.rotation.x))*(p.duck||0):0;o.torso.position.y+=o.leanLift;
  o.torso.position.z=-.89*Math.sin(o.torso.rotation.x);
  o.torso.position.x=.89*Math.sin(o.torso.rotation.z)-(hips?.sway||0)+(feet?life.x*calm:0);if(feet)o.torso.position.z+=life.z*calm;
  if(feet&&p.deed?.kind==='boot'){
   // The right leg leaves the ground: knee up first, then the sole forward.
   const s=bootShape(p.deed.t),f=feet.points[0],y=p.visualYaw,X=p.x+Math.sin(y)*(.20+.62*s.out)-Math.cos(y)*-.09,Z=p.z-Math.cos(y)*(.20+.62*s.out)-Math.sin(y)*-.09;
   feet={...feet,points:[{...f,x:f.x+(X-f.x)*s.raise,y:f.y+(p.y+.66+.26*s.out-f.y)*s.raise,z:f.z+(Z-f.z)*s.raise,pitch:(f.pitch||0)*(1-s.raise)-(.25+.95*s.out)*s.raise,yaw:y},feet.points[1]]};
  }
  if(feet){o.legDt=dt;o.root.updateMatrixWorld(true);solveLeg(o,'L',feet.points[0],state.footBlend);solveLeg(o,'R',feet.points[1],state.footBlend)}
  else o.knees=null;
  if(!feet&&o.joints.footL){qA.setFromAxisAngle(V(1,0,0),-.32);o.joints.footL.quaternion.slerp(qA,mix);o.joints.footR.quaternion.slerp(qA,mix)}
  let fingersL=null,fingersR=null;
  if(p.craft==='shield'&&p.plate>0&&p.health>0&&!(p.open>0)&&!p.passing)armIK(o,'R',V(.06,1.08,.29),1);
  if(guardIK&&!swordIK){for(let side of ['L','R']){let s=side==='L'?-1:1;armIK(o,side,V(s*.12,1.37,.38),mix)}}
  if(freeArms){
   if(o.rifle)o.rifle.visible=false;
   // The beat is read from the feet themselves, so it never drifts from them.
   let beat=0;if(feet){const [a,b]=feet.points,fx=Math.sin(p.visualYaw??p.yaw),fz=-Math.cos(p.visualYaw??p.yaw),span=.26+.085*Math.min(7,p.speed||0);beat=((b.x-a.x)*fx+(b.z-a.z)*fz)/span}
   const sway=state.armBeat=(state.armBeat||0)+(Math.max(-1,Math.min(1,beat))-(state.armBeat||0))*(1-Math.exp(-dt*22)),k=1-Math.exp(-dt*(airborne?11:24));
   for(const n of ['L','R']){const s=n==='L'?-1:1,ahead=((state.lead??0)===0)===(n==='R');if(airborne)armIK(o,n,V(...leapArm(s,ahead,-(p.vy||0)/7)),k);else swingArm(o,n,gaitArm(p.speed||0,-s*sway,p.duck||0),k)}
   if((p.speed||0)>2.2)fingersL=fingersR=handPoses.run;
  }
  if(o.rifle){
   o.rifle.visible=!blade&&!p.unarmed;
   if(o.mag===undefined){
    o.mag=o.rifle.getObjectByName('magazine')||null;
    if(o.mag)o.seated=o.mag.position.clone();
    o.barrels=o.rifle.getObjectByName('barrels')||null;o.drum=o.rifle.getObjectByName('drum')||null;o.loads=o.rifle.getObjectByName('shells')||null;o.boltPiece=o.rifle.getObjectByName('bolt')||null;o.boltHome=o.boltPiece?.position.clone();
   }
   // Enemies take longer; the same change of magazine is spread over it.
   const span=o.reloadSpan=p.reload?(!p.enemy&&p.reloadSpan>=p.reload?p.reloadSpan:Math.max(o.reloadSpan||0,p.reloadSpan||p.reload)):0,t=p.reload&&!blade?Math.max(0,1-p.reload/span):0;
   const ease=(a,b)=>{let v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)};
   const grip=ease(0,.21)-ease(.78,1),out=ease(.21,.42)-ease(.58,.78),belt=ease(.39,.50)-ease(.50,.61);
   if(o.mag){
    o.mag.position.copy(o.seated);
    o.mag.position.y-=.145*out+.055*belt;
    o.mag.position.x+=.13*belt;
    o.mag.position.z+=.014*out;
    o.mag.visible=!p.reload||t<.46||t>.54;
   }
   if(!blade&&!p.unarmed){
    const {mag,pair}=o.hold,near=o.palm&&gripsFor(o.rifle.userData.kind,p.modKey);
    const trigger=near?near.L.at.clone():o.hold.trigger,support=near?near.R.at.clone():o.hold.support;
    const stow=rolling||sliding;
    const protect=p.attack||p.aiming||p.reload?0:vault;
    // Two pistols, two arms: at ease each hangs by its side and swings on its own.
    let lowered=stow||p.swapTime>0||(!p.enemy&&!p.attack&&!p.aiming&&!p.combatLock&&!p.reload);
    const spring=p.rk&&settle(p.rk,p,dt),recoil=!spring&&p.attack==='shot'?Math.exp(-p.attackAge*24):0;
    if(o.unkicked){o.rifle.position.copy(o.unkicked.position);o.rifle.quaternion.copy(o.unkicked.quaternion);o.unkicked=null}
    const idle=lowered||p.enemy&&!p.ai?.seen&&!p.ai?.memory&&!p.reload;
    const run=idle?gait:0;
    const turn=Math.max(-.6,Math.min(.6,angleDelta(p.visualYaw,p.yaw)));
    // Counter torso lean in the firing line. The stock, not the middle
    // of the receiver, is the pivot through elevation and recoil.
    const axis=V(-Math.sin(turn),(p.pitch||0)-.042+.046*recoil,Math.cos(turn))
     .normalize().applyQuaternion(qB.copy(o.torso.quaternion).invert());
    const desired=qA.setFromUnitVectors(V(0,0,1),axis);
    if(idle||stow)desired.setFromEuler(new T.Euler(
     stow?.30:.40+.20*run+.035*beat-stance.lean*.75,stow?1.02:.52+.20*run+.22*protect,-.13,'YXZ'));
    if(pair&&(idle||stow))desired.setFromEuler(new T.Euler(stow?.75:.62+.10*run+.03*beat,0,0,'YXZ'));
    desired.multiply(pair?qC.setFromAxisAngle(V(1,0,0),.55*grip):qC.setFromAxisAngle(V(0,0,1),-.48*grip));
    o.rifle.quaternion.slerp(desired,mix);
    const pocket=V(-.192,1.455-.026*recoil-reaction.weapon,.062-.027*recoil);
    if(idle||stow){
     pocket.y=stow?1.30:1.396-.065*run+.004*Math.sin(2.7*time)+.011*beat;
     pocket.z=stow?.125:.12+.018*run;
    }else if(pair){pocket.z+=.085;pocket.y-=.03}
    pocket.y-=.085*grip;
    const offset=V(0,.034,.2845).applyQuaternion(o.rifle.quaternion);
    const anchor=o.rifle.position.clone().sub(o.lastStockOffset||offset);
    o.rifle.position.copy(anchor.lerp(pocket,mix)).add(offset);
    o.lastStockOffset=offset;
    for(let i=0;i<4;i++){
     if(!p.reload||grip<.01)fitGrip(o,'R',support);
     fitGrip(o,'L',trigger);
    }
    const fired=spring&&!p.reload?spring.hand:-1;let wristL=null,wristR=null;
    if(spring){
     // The spring moves the drawn weapon, never the solved resting pose.
     kickQ.setFromEuler(euler.set(-spring.rise,spring.side,spring.roll));
     if(!pair){
      o.unkicked={position:o.rifle.position.clone(),quaternion:o.rifle.quaternion.clone()};
      const stock=V(0,.034,-.2845),still=stock.clone().applyQuaternion(o.rifle.quaternion);
      o.rifle.quaternion.multiply(kickQ);o.rifle.position.add(still).sub(stock.applyQuaternion(o.rifle.quaternion)).sub(V(0,0,spring.push).applyQuaternion(o.rifle.quaternion));
     }
    }
    if(pair){
     const want=idle&&!stow&&!p.reload&&!p.guard?1:0,u=o.eased=(o.eased??want)+(want-(o.eased??want))*(1-Math.exp(-dt*(want?7:p.attack==='shot'?34:16))),loose=u*u*(3-2*u);
     const sway=hips?Math.max(-1,Math.min(1,-hips.yaw*11)):0;
     o.rifle.children.slice(0,2).forEach((gun,i)=>{
      const home=gun.userData.home??=gun.position.clone(),hand=i?support:trigger,held=hand.clone(),turn=(gun.userData.turn??=new T.Quaternion()).identity();
      if(loose>.001){
       const e=easeArm(p,i?1:-1,i?-sway:sway);
       qE.copy(o.rifle.quaternion).invert();
       hand.lerp(V(...e.hand).sub(o.rifle.position).applyQuaternion(qE),loose);
       turn.slerp(qD.setFromUnitVectors(V(0,0,1),V(...e.dir).normalize()).premultiply(qE),loose);
      }
      const slide=gun.userData.slide??=gun.getObjectByName('slide')||false;if(slide)slide.position.z=i===fired&&p.attack==='shot'?-.034*Math.max(0,1-(p.attackAge||0)/.085):0;
      if(i===fired){turn.multiply(kickQ);hand.sub(V(0,0,spring.push).applyQuaternion(turn))}
      gun.quaternion.copy(turn);gun.position.copy(home).sub(held).applyQuaternion(turn).add(hand);
      if(i)wristR=turn;else wristL=turn;
     });
    }
    o.rifle.updateMatrix();
    const facing=(wrist,hand)=>{const q=o.rifle.quaternion.clone();if(wrist)q.multiply(wrist);return q.multiply(hand)},holdL=o.palm&&facing(wristL,near.L.turn),holdR=o.palm&&facing(wristR,near.R.turn);
    if(near){fingersL=p.aiming||p.attack==='shot'||p.combatLock>0&&!lowered?onTrigger(near.L.pose):near.L.pose;fingersR=grip>.02&&!pair?grip>.6?onMagazine.pose:handPoses.open:pair&&fingersL!==near.L.pose?onTrigger(near.R.pose):near.R.pose}
    // Worked by hand: the front hand pumps, or the trigger hand goes to the
    // bolt, lifts it, draws it back and leaves it home.
    const arm=o.boltPiece&&armOf(p),act=arm?.cycle?actionShape((p.shotWait||0)/gapOf(arm)):null;
    // Broken open: the barrels drop on their pin and the front hand goes with
    // them; the drum of a revolver swings out to the side.
    if(o.barrels||o.drum){
     const s=p.reload?openShape(t):{open:0,full:p.ammo>0||p.enemy};if(o.loads)o.loads.visible=s.full;
     if(o.drum)o.drum.rotation.z=-1.35*s.open;
     if(o.barrels){const a=.60*s.open;o.barrels.rotation.x=a;const {y:Y,z:Z}=o.barrels.position,y=support.y-Y,z=support.z-Z,c=Math.cos(a),n=Math.sin(a);support.y=Y+y*c-z*n;support.z=Z+z*c+y*n}
    }
    if(o.boltPiece&&act){
     o.boltPiece.rotation.z=-.95*act.lift;const home=o.boltHome,[kx,ky,kz]=o.boltPiece.userData.knob||[-.047,-.029,-.058];o.boltPiece.position.z=home.z-.072*act.slide;
     if(act.hand>.001&&!p.reload){const a=-.95*act.lift;trigger.lerp(V(kx*Math.cos(a)-ky*Math.sin(a)-.016,home.y+kx*Math.sin(a)+ky*Math.cos(a)-.006,home.z+kz-.072*act.slide),act.hand);if(act.hand>.4)fingersL=handPoses.run}
    }
    if(p.health>0&&!p.reload){armIK(o,'L',trigger.clone().applyMatrix4(o.rifle.matrix),1,holdL);armIK(o,'R',support.clone().applyMatrix4(o.rifle.matrix),p.swapTime?mix:1,holdR)}
    else if(p.health>0&&p.reload){
     const hand=pair?support.clone():support.clone().lerp(V((near?onMagazine.x:mag.x)+.13*belt,mag.y-.145*out-.055*belt,mag.z+(near?onMagazine.z:0)+.014*out),grip);
     if(holdR&&!pair&&grip>0)holdR.slerp(o.rifle.quaternion.clone().multiply(onMagazine.turn),grip);
     armIK(o,'L',trigger.clone().applyMatrix4(o.rifle.matrix),1,holdL);
     armIK(o,'R',hand.applyMatrix4(o.rifle.matrix),1,holdR);
    }
   }
  }
  if(o.sword){
   o.sword.visible=blade;
   if(swordIK){
    let pose=rolling?{hand:[-.32,1.21,.25],off:[.28,1.3,.29],dir:[-.94,.08,-.33]}:swordPose(p,!!o.palm,hips?Math.max(-1,Math.min(1,-hips.yaw*11)):0);if(p.attack!=='slash'&&reaction.weapon){pose.hand[1]-=reaction.weapon*.68;pose.off[1]-=reaction.weapon*.45;}
    // The chest carries part of the sweep: take it off the arm, so that the
    // edge still crosses the front exactly when the blow counts.
    if(o.palm&&p.attack==='slash'&&!rolling){const y=-o.torso.rotation.y,c=Math.cos(y),s=Math.sin(y),turnBack=v=>[v[0]*c+v[2]*s,v[1]+cut.lean*Math.max(0,v[2])*.8,v[2]*c-v[0]*s];pose.dir=turnBack(pose.dir);if(pose.lead)pose.lead=turnBack(pose.lead)}
    if(p.deed?.throat&&!rolling){
     const s=throatShape(p.deed.t),k=s.set*(1-s.lower);
     if(k>0){o.root.updateMatrixWorld(true);const mix3=(a,b)=>a.map((x,i)=>x+(b.getComponent(i)-x)*k);
      pose.hand=mix3(pose.hand,onHim(o,p,[-.17-.24*s.cut,1.51,.15-.08*s.cut]));pose.dir=mix3(pose.dir,onHim(o,p,[.97-.2*s.cut,.02,-.10+.6*s.cut],true))}
    }
    if(o.drawn&&!rolling){const d=o.drawn,m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*d.k);pose.hand=m(pose.hand,d.hand);pose.hand[2]+=.20*Math.sin(Math.PI*d.k);pose.dir=m(pose.dir,d.dir)}
    const along=o.palm&&V(...pose.dir).normalize(),gripL=V(...pose.hand),gripR=V(...pose.off),lead=pose.lead&&V(...pose.lead);
    armIK(o,'L',gripL,p.attack==='slash'?1:mix,along&&fistAround(o,'L',along,gripL,qE,lead,pose.turn||0).clone());
    armIK(o,'R',gripR,mix,null);
    // The blade keeps its direction in the torso, and its roll belongs to the
    // fist: the edge looks where the knuckles look, or where the cut goes.
    o.root.updateMatrixWorld(true);
    o.torso.getWorldQuaternion(qB);
    if(along){
     const z=along.clone().applyQuaternion(qB),y=V(0,1,0).applyQuaternion(o.joints.handL.getWorldQuaternion(qC));
     if(lead&&pose.turn)y.lerp(lead.applyQuaternion(qB).negate(),pose.turn*.6);
     y.addScaledVector(z,-y.dot(z)).normalize();qB.setFromRotationMatrix(rollM.makeBasis(V(0,0,0).crossVectors(y,z),y,z));
    }else qB.multiply(qA.setFromUnitVectors(V(0,0,1),V(...pose.dir)));
    o.sword.parent.getWorldQuaternion(qC).invert().multiply(qB);
    o.sword.quaternion.slerp(qC,p.attack==='slash'?1:mix);
    if(o.palm){
     o.sword.position.copy(grips.katana.L.at).applyQuaternion(o.sword.quaternion).negate().add(o.palm.L);
     fingersL=grips.katana.L.pose;fingersR=p.speed>2.2&&!p.guard?handPoses.run:handPoses.relaxed;
    }
   }else o.sword.quaternion.slerp(qA.setFromEuler(new T.Euler(1.15,0,.16)),mix);
  }
  if(o.palm){const k=1-Math.exp(-dt*18);setFingers(o,'L',fingersL||handPoses.relaxed,k);setFingers(o,'R',p.throwTime>0||p.windup>0?handPoses.relaxed:fingersR||handPoses.relaxed,k)}
  // The free hand holds him by the vest; he keeps his own up.
  if(p.drag?.grip&&p.health>0){o.root.updateMatrixWorld(true);armIK(o,'R',o.torso.worldToLocal(V(...p.drag.grip)),Math.min(1,p.drag.t*5));if(o.palm)setFingers(o,'R',handPoses.fist,1)}
  if(p.holding&&p.health>0){armIK(o,'R',V(.22,1.45,.25),1);if(o.palm)setFingers(o,'R',handPoses.fist||handPoses.run,1)}
  // Over the mouth: fingers across the face, palm towards him.
  if(p.deed?.throat&&o.palm&&p.health>0){
   const s=throatShape(p.deed.t),w=s.grab*(1-s.lower),z=o.palm.R.x>0?-1:1;
   if(w>.01){o.root.updateMatrixWorld(true);const e=p.deed.foe,m=mouth&&Math.hypot(mouth.x-e.x,mouth.z-e.z)<.6?mouth:{...p.deed.foe,y:p.y+1.6,yaw:p.yaw},at=(v,dir)=>onHim(o,p,v,dir,m,m.yaw);armIK(o,'R',at([-.02,0,.03]),w,qE.setFromRotationMatrix(rollM.makeBasis(at([0,0,z],true),at([1,0,0],true),at([0,z,0],true))));fingersR=handPoses.relaxed;setFingers(o,'R',handPoses.relaxed,w)}
  }
  // Where his mouth is, whichever way he stands: the other's hand goes there.
  if(p.choked&&p.health>0&&o.joints.head){o.root.updateMatrixWorld(true);const h=o.joints.head,m=h.localToWorld(V(0,.045,.115)),f=V(0,0,1).transformDirection(h.matrixWorld);mouth={x:m.x,y:m.y,z:m.z,yaw:Math.atan2(f.x,-f.z)}}
  if(p.choked&&p.health>0){const s=Math.sin(time*13)*.012;armIK(o,'L',V(-.24,1.36+s,.24),1);armIK(o,'R',V(.24,1.52-s,.20),1);if(o.rifle)o.rifle.visible=false;if(o.sword)o.sword.visible=false}
  else if(p.held&&p.health>0){if(o.palm){setFingers(o,'L',handPoses.open,1);setFingers(o,'R',handPoses.open,1)}const s=Math.sin(time*9+(p.phase||0))*.018;armIK(o,'L',V(-.31,1.63+s,.15),1);armIK(o,'R',V(.32,1.60-s,.13),1);if(o.rifle)o.rifle.visible=false;if(o.sword)o.sword.visible=false}
  if(p.windup>0&&!(p.throwTime>0)&&!rolling)armIK(o,'R',V(.30,1.64,-.12),Math.min(1,p.windup*1.4));
  if(p.throwTime>0&&!rolling){const t=1-p.throwTime/.38,w=Math.max(p.windup||0,Math.sin(Math.PI*Math.min(1,t*1.05)))*(t>.85?(1-t)/.15:1);armIK(o,'R',V(.30-.14*t,1.62+.18*Math.sin(t*3.1),-.16+.72*t),Math.min(1,w*1.6))}
  applyAcrobatics(o,p,rollPhase,tuck,dt);
  return feet?.walkSteps||0;
 }
