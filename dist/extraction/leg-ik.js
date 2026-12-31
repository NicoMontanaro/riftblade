import {jointLimits,minReach} from './stance.js?v=157';
// Two-link analytic IK, applied to the existing weighted mesh. The ankle has
// its own bone so sole orientation does not inherit knee pitch.
import * as T from 'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),side1=new T.Vector3(1,0,0);
const target=V(),dir=V(),pole=V(),knee=V(),end=V(),rest=V(),footRest=V(),euler=new T.Euler();
const hipQ=new T.Quaternion(),shinQ=new T.Quaternion(),ankleQ=new T.Quaternion(),invQ=new T.Quaternion(),worldQ=new T.Quaternion();
export function solveLeg(o,side,point,weight=1){
 let upper=o.joints['thigh'+side],lower=o.joints['shin'+side],foot=o.joints['foot'+side];
 if(!upper||!lower||!foot)return;
 const toe=o.joints['toe'+side];
 target.set(point.x,point.y,point.z);
 upper.parent.worldToLocal(target);dir.copy(target).sub(upper.position);
 rest.copy(lower.position);footRest.copy(foot.position);
 let L=rest.length(),M=footRest.length(),len=Math.max(minReach(L,M,jointLimits.kneeMax),dir.length());dir.normalize();
 // A soft reach limit removes the knee velocity spike near a straight leg.
 const room=.028,soft=.024,threshold=L+M-room;
 if(len>threshold)len=threshold+soft*Math.tanh((len-threshold)/soft);
 {
  // A knee opens and closes at up to about 1300 degrees per second. Near a
  // straight leg a few millimetres would otherwise demand far more.
  const memo=o.knees??={},dt=o.legDt||1/60,full=Math.min(len,L+M-1e-4);let bend=Math.acos(Math.max(-1,Math.min(1,(full*full-L*L-M*M)/(2*L*M))));
  if(memo[side]!==undefined&&weight>.9)bend=memo[side]+Math.max(-21*dt,Math.min(21*dt,bend-memo[side]));
  memo[side]=bend;len=Math.sqrt(L*L+M*M+2*L*M*Math.cos(bend));
 }
 let along=(L*L-M*M+len*len)/(2*len),bend=Math.sqrt(Math.max(0,L*L-along*along));
 // Anatomical knee bends forward (+Z), with slight outward bias.
 pole.set(side==='L'?-.025:.025,0,1);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
 knee.copy(dir).multiplyScalar(along).addScaledVector(pole,bend);end.copy(dir).multiplyScalar(len).sub(knee);
 hipQ.setFromUnitVectors(rest.normalize(),knee.normalize());
 shinQ.setFromUnitVectors(footRest.normalize(),end.normalize().applyQuaternion(invQ.copy(hipQ).invert()));
 // Ground sole follows world heading, not calf. Preserve planted yaw as the
 // body turns and use a short toe/heel roll only during the swing.
 worldQ.setFromEuler(euler.set(point.pitch||0,Math.PI-point.yaw,0,'YXZ'));
 upper.parent.getWorldQuaternion(invQ).invert();
 ankleQ.copy(hipQ).multiply(shinQ).invert().multiply(invQ).multiply(worldQ);
 upper.quaternion.slerp(hipQ,weight);lower.quaternion.slerp(shinQ,weight);foot.quaternion.slerp(ankleQ,weight);
 if(toe)toe.quaternion.setFromAxisAngle(side1,-Math.max(-.3,Math.min(.95,point.toe||0)));
}
