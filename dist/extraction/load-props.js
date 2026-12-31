// What people carry about in a freed place: a pail, a bundle of wood, a basket,
// a box, a tool case. It hangs from the right hand and stays upright; when he
// gets to work it stands on the ground beside him.
import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
const mat=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
export function loadProps(scene){
 const wood=mat(0x7a5636),bark=mat(0x5a4230),wicker=mat(0xa9824e),steel=mat(0x7f8a8c,.45,.6),dark=mat(0x2c2f30,.6,.3),red=mat(0x7d3328,.6,.2),cloth=mat(0xcfc4a8),water=mat(0x39535a,.15);
 const box=(w,h,d,x,y,z,r=0)=>softBox(w,h,d).rotateY(r).translate(x,y,z),tube=(a,b,h,x,y,z,n=14,open=false)=>new T.CylinderGeometry(a,b,h,n,1,open).translate(x,y,z),arc=(r,t,y,flat=1)=>new T.TorusGeometry(r,t,6,18,Math.PI).scale(1,flat,1).translate(0,y,0);
 // Everything is drawn from the grip (y=0) down; the last number is its height.
 const make={
  balde:[[[tube(.145,.105,.25,0,-.32,0,16,true),tube(.105,.105,.01,0,-.44,0),new T.TorusGeometry(.145,.008,6,18).rotateX(Math.PI/2).translate(0,-.195,0),arc(.14,.006,-.2,1.4)],steel],[[tube(.132,.132,.008,0,-.235,0)],water],[[tube(.013,.013,.1,0,-.004,0,8).rotateZ(Math.PI/2)],wood],.445],
  lena:[[[...[[-.09,0],[0,0],[.09,0],[-.045,.075],[.045,.075],[0,-.075]].map(([x,y],i)=>new T.CylinderGeometry(.043,.047,.56+.03*(i%3),8).rotateX(Math.PI/2).translate(x,y-.2,0))],bark],[[new T.TorusGeometry(.135,.008,5,16).translate(0,-.19,.15),new T.TorusGeometry(.135,.008,5,16).translate(0,-.19,-.15),box(.012,.012,.3,0,-.055,0),tube(.006,.006,.06,0,-.025,0,6)],cloth],.33],
  canasta:[[[tube(.19,.145,.17,0,-.31,0,18,true),tube(.145,.145,.012,0,-.39,0,18),new T.TorusGeometry(.19,.014,6,20).rotateX(Math.PI/2).translate(0,-.225,0),arc(.185,.011,-.225,1.2)],wicker],[[new T.SphereGeometry(.165,14,8,0,Math.PI*2,0,Math.PI/2).scale(1,.4,1).translate(0,-.255,0)],cloth],.396],
  caja:[[[box(.40,.03,.28,0,-.35,0),...[-.135,.135].flatMap(z=>[box(.42,.075,.018,0,-.30,z),box(.42,.075,.018,0,-.205,z)]),...[-.2,.2].flatMap(x=>[box(.018,.20,.27,x,-.25,0)])],wood],[[arc(.17,.008,-.165,.95)],cloth],.366],
  herramientas:[[[box(.40,.15,.18,0,-.17,0),box(.40,.02,.18,0,-.085,0)],red],[[box(.13,.022,.028,0,-.012,0),box(.014,.07,.02,-.06,-.045,0),box(.014,.07,.02,.06,-.045,0),box(.05,.04,.01,0,-.105,.094)],dark],.246]};
 const pool=new Map(),at=new T.Vector3();
 const build=kind=>{const g=new T.Group();for(const [l,m] of make[kind].slice(0,-1)){l.forEach(q=>q.index||q.setIndex([...q.attributes.position.array.keys()].slice(0,q.attributes.position.count)));const q=new T.Mesh(l.length>1?mergeGeometries(l.map(o=>o.clone())):l[0],m);q.castShadow=q.receiveShadow=true;g.add(q)}g.userData.h=make[kind].at(-1);return g};
 return (friends,actorMap,p)=>{
  for(const [e,o] of pool)if(!friends.includes(e)||!e.load||e.load.kind!==o.kind){scene.remove(o.g);o.g.traverse(n=>n.geometry?.dispose());pool.delete(e)}
  for(const e of friends){
   if(!e.load||!make[e.load.kind])continue;let o=pool.get(e);if(!o){o={kind:e.load.kind,g:build(e.load.kind)};pool.set(e,o);scene.add(o.g)}
   const body=actorMap.get(e),hand=body?.joints?.handR;o.g.visible=!!hand&&Math.hypot(e.x-p.x,e.z-p.z)<60;if(!o.g.visible)continue;
   if(e.load.down){o.g.position.set(e.load.down[0],(e.y||0)+o.g.userData.h+.01,e.load.down[1]);o.g.rotation.y=-e.yaw;continue}
   hand.updateWorldMatrix(true,false);const m=hand.localToWorld(body.palm?.R?at.copy(body.palm.R):at.set(0,-.06,0));o.g.position.copy(m);o.g.rotation.y=Math.PI/2-(e.visualYaw??e.yaw);
  }
 };
}
