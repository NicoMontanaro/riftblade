// The rods, their line and the float. Only what is near gets drawn.
import * as T from 'three';
import {level,SURFACE,depthAt} from './relief.js?v=150';
export function fishingProps(scene){
 const cane=new T.MeshStandardMaterial({color:0xa5803f,roughness:.8}),wood=new T.MeshStandardMaterial({color:0x5d432c,roughness:.95}),red=new T.MeshStandardMaterial({color:0xc4402c,roughness:.6}),white=new T.MeshStandardMaterial({color:0xe9e4d4,roughness:.6});
 const thread=new T.LineBasicMaterial({color:0xe8ece8,transparent:true,opacity:.7}),items=[];let built=null;
 function make(s){
  const root=new T.Group(),dx=s.fx-s.x,dz=s.fz-s.z,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d;root.position.set(s.x+ux*.55,0,s.z+uz*.55);const base=-depthAt(root.position.x,root.position.z);
  const post=new T.Mesh(new T.CylinderGeometry(.035,.045,.75,7),wood);post.position.y=base+.33;
  const from=new T.Vector3(-ux*.25,base+.35,-uz*.25),tip=new T.Vector3(ux*1.35,2.05,uz*1.35),rod=new T.Mesh(new T.CylinderGeometry(.007,.022,from.distanceTo(tip),7),cane);rod.position.copy(from).add(tip).multiplyScalar(.5);rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tip.clone().sub(from).normalize());
  const bucket=new T.Mesh(new T.CylinderGeometry(.15,.12,.26,12),white);bucket.position.set(-uz*.75-ux*.5,-depthAt(root.position.x-uz*.75-ux*.5,root.position.z+ux*.75-uz*.5)+.13,ux*.75-uz*.5);
  const float=new T.Group(),top=new T.Mesh(new T.SphereGeometry(.055,10,8),red),low=new T.Mesh(new T.SphereGeometry(.05,10,8),white);low.position.y=-.04;float.add(top,low);
  const line=new T.Line(new T.BufferGeometry().setFromPoints([tip,tip]),thread);line.frustumCulled=false;
  for(const m of [post,rod,bucket])m.castShadow=true;root.add(post,rod,bucket,float,line);scene.add(root);return {s,root,float,line,tip,out:new T.Vector3(s.fx-root.position.x,SURFACE,s.fz-root.position.z)};
 }
 return (list,active,time,p)=>{
  if(built!==list){for(const i of items){scene.remove(i.root);i.root.traverse(o=>o.geometry?.dispose())}items.length=0;built=list;for(const s of list)items.push(make(s))}
  for(const i of items){i.out.y=level();
   i.root.visible=Math.hypot(i.s.x-p.x,i.s.z-p.z)<60;if(!i.root.visible)continue;const on=active?.spot===i.s,pull=on&&active.biting;
   if(on)i.float.position.copy(i.out);else i.float.position.set(i.tip.x,i.tip.y-.75,i.tip.z);
   if(on)i.float.position.y+=pull?-.09+.07*Math.sin(time*26):.02*Math.sin(time*2.2);
   const a=i.line.geometry.attributes.position;a.setXYZ(0,i.tip.x,i.tip.y,i.tip.z);a.setXYZ(1,i.float.position.x,i.float.position.y+.05,i.float.position.z);a.needsUpdate=true;
  }
 };
}
