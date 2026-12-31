// Lightweight effects tied to the real skinned actor and weapon, not a
// screen-space slash graphic. Created lazily and disposed with the actor.
import {TIP,HEEL} from './machete.js?v=164';
import * as T from 'three';
import {swordPose} from './sword-motion.js?v=164';
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const ray=new T.Raycaster(),normalMatrix=new T.Matrix3();
export function cutAnchor(o,p,mark){
 const a=mark.direction-(p.visualYaw??p.yaw),dir=v(-Math.sin(a),0,Math.cos(a));
 const center=v(0,mark.height,0),outside=center.clone().addScaledVector(dir,1.25);
 o.root.updateMatrixWorld(true);
 const origin=o.torso.localToWorld(outside),toward=o.torso.localToWorld(center).sub(origin).normalize();
 ray.set(origin,toward);ray.far=1.65;
 const bodies=o.torso.children.filter(m=>m.isSkinnedMesh&&m.visible);
 for(let m of bodies){m.skeleton.update();m.computeBoundingSphere()}
 const hit=ray.intersectObjects(bodies,false)[0];
 if(!hit)return null;
 const point=o.torso.worldToLocal(hit.point.clone());
 // Only the chest region, avoiding hands, gear held away from body, etc.
 if(point.y<.92||point.y>1.43||Math.hypot(point.x,point.z)>.49)return null;
 let normal=dir.clone();
 if(hit.face){
  const world=hit.face.normal.clone().applyMatrix3(normalMatrix.getNormalMatrix(hit.object.matrixWorld)).normalize();
  const local=world.applyQuaternion(o.torso.getWorldQuaternion(new T.Quaternion()).invert());
  if(local.dot(dir)>.4)normal=local;
 }
 return {point:point.addScaledVector(normal,.012),normal};
}
function makeCutTexture(){
 const cv=document.createElement('canvas');cv.width=256;cv.height=64;let g=cv.getContext('2d');
 // A narrow torn-fabric mark with a dark centre and restrained red edges.
 g.lineCap='round';g.lineJoin='round';
 g.strokeStyle='rgba(101,12,17,.65)';g.lineWidth=15;g.beginPath();g.moveTo(25,35);g.bezierCurveTo(73,24,170,35,231,28);g.stroke();
 g.strokeStyle='rgba(35,10,12,.96)';g.lineWidth=5;g.beginPath();g.moveTo(18,36);g.bezierCurveTo(68,26,174,35,239,27);g.stroke();
 g.strokeStyle='rgba(184,39,35,.78)';g.lineWidth=2;g.beginPath();g.moveTo(33,32);g.bezierCurveTo(80,24,165,30,218,26);g.stroke();
 for(let i=0;i<21;i++){let x=24+(i*67)%208,y=28+Math.sin(i*2.18)*13;g.fillStyle='rgba(97,13,16,.56)';g.beginPath();g.ellipse(x,y,1+i%4,.9+i%2,.4,0,7);g.fill()}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t;
}
let cutMaterial,cutGeo;
export function updateCutMarks(o,p){
 if(!p.cutMarks?.length)return;
 o.cuts??=new Map();o.cutAttempts??=new Map();
 for(let id of o.cutAttempts.keys())if(!p.cutMarks.some(s=>s.id===id))o.cutAttempts.delete(id);
 for(let [id,m] of o.cuts)if(!p.cutMarks.some(s=>s.id===id)){o.torso.remove(m);o.cuts.delete(id)}
 for(let mark of p.cutMarks){
  if(o.cuts.has(mark.id)||(o.cutAttempts.get(mark.id)||0)>=2)continue;
  o.cutAttempts.set(mark.id,(o.cutAttempts.get(mark.id)||0)+1);
  const hit=cutAnchor(o,p,mark);
  if(!hit)continue;
  cutMaterial??=new T.MeshBasicMaterial({map:makeCutTexture(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide});
  cutGeo??=new T.PlaneGeometry(.43,.13);
  const m=new T.Mesh(cutGeo,cutMaterial);m.position.copy(hit.point);m.quaternion.setFromUnitVectors(v(0,0,1),hit.normal);m.rotateZ(mark.side*.55);m.renderOrder=3;o.torso.add(m);o.cuts.set(mark.id,m);
 }
}
export function updateBladeTrail(o,p,scene){
 const active=p.health>0&&o.sword?.visible&&swordPose(p).active;
 if(!active){if(o.trail){o.trail.points.length=0;o.trail.mesh.visible=false}return}
 if(!o.trail){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(6*3*7),3));
  const material=new T.MeshBasicMaterial({color:0xc6d9da,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false});
  const mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;scene.add(mesh);o.trail={mesh,points:[],serial:p.slashSerial};
 }
 const trail=o.trail;if(trail.serial!==p.slashSerial){trail.points.length=0;trail.serial=p.slashSerial}
 o.sword.updateWorldMatrix(true,false);
 trail.mesh.material.color.set(o.sword.userData.trail??0xc6d9da);
 let base=o.sword.localToWorld(v(...HEEL)),tip=o.sword.localToWorld(v(...TIP));
 trail.points.push([base,tip]);if(trail.points.length>7)trail.points.shift();
 let attr=trail.mesh.geometry.attributes.position,j=0;
 for(let i=1;i<trail.points.length;i++){let [a,b]=trail.points[i-1],[c,d]=trail.points[i];for(let q of [a,b,d,a,d,c])attr.setXYZ(j++,q.x,q.y,q.z)}
 attr.needsUpdate=true;trail.mesh.geometry.setDrawRange(0,j);trail.mesh.visible=j>0;
}
export function releaseBladeEffects(o,scene){
 if(o.trail){scene.remove(o.trail.mesh);o.trail.mesh.geometry.dispose();o.trail.mesh.material.dispose();o.trail=null}
}
export function hideBladeTrail(o){if(o.trail){o.trail.mesh.visible=false;o.trail.points.length=0}}
