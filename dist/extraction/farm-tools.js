// A spade and a rake, held where the machete is held.
import * as T from 'three';
import {softBox} from './forms.js?v=164';
const cache=new Map();
function build(kind){
 const mat=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness}),wood=mat(0x8a6a43,.85,0),iron=mat(0x5d6260,.55,.55),worn=mat(0xa9aca6,.4,.6),parts=[],Y=.016;
 const add=(g,m,x,y,z)=>{g.translate(x,y,z);parts.push([g,m])};
 const shaft=new T.CylinderGeometry(.0155,.0175,1.42,9);shaft.rotateX(Math.PI/2);add(shaft,wood,0,Y,.33);
 if(kind==='pala'){
  const s=new T.Shape();s.moveTo(-.098,0);s.lineTo(.098,0);s.lineTo(.10,.17);s.quadraticCurveTo(.075,.255,0,.285);s.quadraticCurveTo(-.075,.255,-.10,.17);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:.005,bevelEnabled:false,curveSegments:8});g.rotateX(Math.PI/2);add(g,iron,0,Y,1.04);
  const edge=softBox(.13,.007,.018);add(edge,worn,0,Y-.002,1.285);
  const neck=new T.CylinderGeometry(.021,.024,.17,9);neck.rotateX(Math.PI/2);add(neck,iron,0,Y,1.0);
  const grip=new T.CylinderGeometry(.014,.014,.13,8);grip.rotateZ(Math.PI/2);add(grip,wood,0,Y,-.385);
 }else{
  const bar=softBox(.38,.022,.022);add(bar,iron,0,Y,1.05);
  for(let i=0;i<11;i++){const g=new T.CylinderGeometry(.0055,.0025,.105,5);g.rotateZ(Math.PI);add(g.rotateX(.18),worn,-.175+i*.035,Y-.055,1.05)}
 }
 return parts;
}
export function farmTool(kind){if(!cache.has(kind))cache.set(kind,build(kind));const g=new T.Group();for(const [geo,m] of cache.get(kind)){const o=new T.Mesh(geo,m);o.castShadow=true;g.add(o)}return g}
