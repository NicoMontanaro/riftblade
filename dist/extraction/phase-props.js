// Marks on the ground, falling shells and the mortar of the chiefs.
import * as T from 'three';
import {builder} from './marsh-assets.js?v=151';
export function phaseProps(scene){
 const marks=[],tubes=new Map();let kit=null;
 const ringGeo=new T.RingGeometry(.94,1,56).rotateX(-Math.PI/2),discGeo=new T.CircleGeometry(1,44).rotateX(-Math.PI/2),shellGeo=new T.CapsuleGeometry(.07,.26,4,8);
 const basic=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,fog:false}),shellMat=new T.MeshStandardMaterial({color:0x2d3330,roughness:.6,metalness:.4});
 const mark=()=>{const g=new T.Group(),ring=new T.Mesh(ringGeo,basic(0xff6a4a,.95)),disc=new T.Mesh(discGeo,basic(0xff5438,.22)),fill=new T.Mesh(discGeo,basic(0xff7a45,.34)),shell=new T.Mesh(shellGeo,shellMat);g.add(ring,disc,fill,shell);scene.add(g);return {g,ring,disc,fill,shell}};
 const mortar=()=>{
  if(!kit){const steel=new T.MeshStandardMaterial({color:0x4b5348,roughness:.6,metalness:.45}),dark=new T.MeshStandardMaterial({color:0x23282a,roughness:.5,metalness:.5}),wood=new T.MeshStandardMaterial({color:0x6b5333,roughness:.95}),b=builder();
   b.rod(dark,[0,.02,.30],[0,.07,.30],.36,.32,18);b.rod(steel,[0,.10,.28],[0,1.12,-.26],.095,.085,16);b.rod(dark,[0,1.06,-.23],[0,1.15,-.277],.105,.105,16);b.rod(dark,[0,.12,.27],[0,.20,.227],.12,.115,16);
   for(const s of [-1,1]){b.rod(steel,[0,.74,-.06],[s*.40,.03,-.52],.026,.022,8);b.lump(dark,.12,.05,.12,s*.40,.025,-.52,1,0,1)}b.rod(dark,[-.13,.74,-.06],[.13,.74,-.06],.03,.03,8);
   b.box(wood,.62,.30,.40,.80,.15,.20);b.box(dark,.64,.03,.42,.80,.31,.20);for(let i=0;i<3;i++)b.rod(steel,[.62+i*.17,.36,.08],[.62+i*.17,.36,.36],.045,.045,9);kit=b.done()}
  const g=kit.clone();g.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});scene.add(g);return g;
 };
 return (zones,foes,time,viewer)=>{
  while(marks.length<zones.length)marks.push(mark());
  marks.forEach((m,i)=>{const z=zones[i];m.g.visible=!!z;if(!z)return;const k=1-z.t/z.max;m.g.position.set(z.x,Math.max(0,z.y)+.05,z.z);m.ring.scale.setScalar(z.r);m.disc.scale.setScalar(z.r);m.fill.scale.setScalar(Math.max(.01,z.r*k));m.ring.material.opacity=.65+.35*Math.sin(time*(8+14*k));
   m.shell.visible=z.kind==='shell'&&z.t<.55;if(m.shell.visible){m.shell.position.set(0,z.t*34,0)}});
  for(const e of foes){if(e.craft!=='mortar')continue;let g=tubes.get(e);if(!g)tubes.set(e,g=mortar());g.visible=Math.hypot(e.x-viewer.x,e.z-viewer.z)<70;g.position.set(e.x,e.y,e.z);g.rotation.y=-e.yaw}
  for(const [e,g] of tubes)if(!foes.includes(e)){scene.remove(g);tubes.delete(e)}
 };
}
