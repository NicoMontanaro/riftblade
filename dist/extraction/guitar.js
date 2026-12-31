// A classical guitar, modelled along +x: the neck to the player's left.
import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
let made=null;
export function guitar(){
 if(!made){const M=(c,r)=>new T.MeshStandardMaterial({color:c,roughness:r}),s=new T.Shape();
  s.moveTo(-.25,0);s.bezierCurveTo(-.25,.13,-.17,.185,-.08,.18);s.bezierCurveTo(0,.175,.02,.118,.075,.118);s.bezierCurveTo(.12,.118,.13,.14,.17,.138);s.bezierCurveTo(.225,.135,.24,.07,.24,0);s.bezierCurveTo(.24,-.07,.225,-.135,.17,-.138);s.bezierCurveTo(.13,-.14,.12,-.118,.075,-.118);s.bezierCurveTo(.02,-.118,0,-.175,-.08,-.18);s.bezierCurveTo(-.17,-.185,-.25,-.13,-.25,0);
  const body=new T.ExtrudeGeometry(s,{depth:.085,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1,curveSegments:14});body.translate(0,0,-.0425);const top=new T.ShapeGeometry(s,14);top.translate(0,0,.048);
  const box=(w,h,d,x,y,z)=>{const g=softBox(w,h,d);g.translate(x,y,z);return g},disc=(r,z)=>{const g=new T.CircleGeometry(r,24);g.translate(.075,0,z);return g};
  const dark=[box(.46,.05,.022,.40,0,.052),box(.03,.15,.012,-.115,0,.054),disc(.045,.050),box(.17,.066,.018,.70,0,.040)].map(g=>g.toNonIndexed()),pegs=[];for(const k of [-1,1])for(const x of [.65,.70,.75])pegs.push(box(.012,.05,.012,x,k*.045,.034));
  const strings=[];for(let i=0;i<6;i++)strings.push(box(.74,.0012,.0012,.255,-.019+i*.0076,.0665));
  made=[[body,M(0x6d3b20,.42)],[top,M(0xc98f4e,.4)],[mergeGeometries(dark),M(0x2a1a12,.5)],[mergeGeometries(pegs),M(0xe4dcc8,.4)],[mergeGeometries(strings),M(0xd8d4c4,.3)]]}
 const g=new T.Group();for(const [q,m] of made){const o=new T.Mesh(q,m);o.castShadow=true;g.add(o)}return g;
}
