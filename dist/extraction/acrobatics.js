// Motion layer above the animated skeleton. Neither the camera nor the
// collision body inherits the rotation, and the two grips share one frame.
import * as T from 'three';
// Sphere probes in joint space keep the roll near the current floor
// without scanning mesh vertices or modifying collision state.
const probes=[['head',0,.18,0,.162],['body',0,1.28,-.09,.25],
 ...['L','R'].flatMap(s=>[['arm'+s,0,0,0,.122],['shin'+s,0,0,0,.115],
 ['foot'+s,0,-.064,.119,.086],['foot'+s,0,-.063,-.044,.078],
 ['fore'+s,0,0,0,.09],['fore'+s,0,-.265,.025,.072]])];
const probe=new T.Vector3();
const center=new T.Vector3(),axis=new T.Vector3();
export function resetAcrobatics(o){
 if(o.stunt){o.stunt.position.set(0,0,0);o.stunt.quaternion.identity()}
}
export function applyAcrobatics(o,p,t,tuck,dt){
 const roll=p.evasion==='roll'&&p.dash>0;
 const dive=p.evasion==='dive'&&p.dash>0&&!p.grounded;
 const side=p.dx*Math.cos(p.visualYaw)+p.dz*Math.sin(p.visualYaw);
 const forward=p.dx*Math.sin(p.visualYaw)-p.dz*Math.cos(p.visualYaw);
 const fly=dive?Math.sin(Math.PI*p.dash/p.dashDuration):0;
 const follow=1-Math.exp(-dt*26);
 o.bank=(o.bank||0)+((fly*side*1.08+(p.wall>0&&!p.climbing?.26*(p.wallSide||1):0))-(o.bank||0))*follow;
 o.pitch=(o.pitch||0)+(fly*forward*.74-(o.pitch||0))*follow;
 if(!roll&&Math.abs(o.bank)+Math.abs(o.pitch)<.001)return;
 if(!o.stunt){
  o.stunt=new T.Group();o.root.add(o.stunt);o.stunt.add(o.torso);
 }
 const group=o.stunt;
 if(roll){
  // Roll toward the stick. A smooth entry and exit bracket the tucked phase.
  const angle=2*Math.PI*(.46*t+.54*t*t*(3-2*t));
  axis.set(forward,0,side).normalize();
  group.quaternion.setFromAxisAngle(axis,angle);
  // Move the pivot down on the shoulder, then clear the helmet at inversion.
  const lift=Math.max(0,-Math.cos(angle));
  const h=.975-.34*tuck**4+.345*lift*lift;
  center.set(0,.96,0).applyQuaternion(o.torso.quaternion).add(o.torso.position);
  group.position.copy(center).applyQuaternion(group.quaternion).negate();
  group.position.y+=h;
  group.updateWorldMatrix(true,true);
  let bottom=Infinity;
  for(const [joint,x,y,z,r] of probes){
   const bone=o.joints[joint];if(!bone)continue;
   const yWorld=probe.set(x,y,z).applyMatrix4(bone.matrixWorld).y;
   bottom=Math.min(bottom,yWorld-p.y-r);
  }
  if(Number.isFinite(bottom)){
   const clearance=.041+.044*Math.sin(Math.PI*t)**2;
   group.position.y+=Math.max(-.42,Math.min(.18,clearance-bottom));
  }
  o.bank=o.pitch=0;
 }else{
  group.rotation.set(o.pitch,0,o.bank,'ZXY');
  center.set(0,.93,0);
  group.position.copy(center).applyQuaternion(group.quaternion).negate().add(center);
 }
}
