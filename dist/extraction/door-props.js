// The leaves of the back doors: planks, two battens, a latch.
import * as T from 'three';
import {builder} from './marsh-assets.js?v=156';
import {swing} from './doors.js?v=156';
export function doorProps(scene){
 const made=new Map();let kits=null;
 const model=(w,h,tone)=>{
  const wood=new T.MeshStandardMaterial({color:tone,roughness:.9}),dark=new T.MeshStandardMaterial({color:new T.Color(tone).multiplyScalar(.62),roughness:.95}),iron=new T.MeshStandardMaterial({color:0x2b2f2f,roughness:.55,metalness:.6}),b=builder(),n=6,s=w/n;
  b.box(dark,w,h,.03,w/2,h/2,0);for(let i=0;i<n;i++)b.box(wood,s-.014,h-.02,.05,(i+.5)*s,h/2,0);
  for(const y of [.32,h-.36])for(const z of [-.034,.034]){b.box(dark,w-.10,.13,.022,w/2,y,z);b.box(iron,.34,.05,.03,.19,y,z)}
  for(const z of [-.05,.05])b.box(iron,.11,.03,.03,w-.13,1.04,z);b.box(iron,.05,.18,.066,w-.10,1.04,0);
  return b.done();
 };
 return (doors,viewer)=>{
  for(const b of doors){
   const near=Math.hypot(b.x-viewer.x,b.z-viewer.z)<85;let g=made.get(b);
   if(!g){if(!near)continue;kits??=[0x5f4a33,0x4d5f58,0x6b3f30].map(c=>model(b.leaf.w,b.h,c));
    g=kits[Math.abs(Math.round(b.x*3+b.z))%3].clone();g.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});scene.add(g);made.set(b,g);
    const l=b.leaf,h=l.w/2;g.position.set(b.x-(l.hor?h:0),(l.y??b.y)-b.h/2,b.z-(l.hor?0:h))}
   g.visible=near;if(!near)continue;const l=b.leaf;
   g.rotation.y=l.hor?swing(l)*(l.side||1):-Math.PI/2-swing(l)*(l.side||1);
  }
  for(const [b,g] of made)if(!doors.includes(b)){scene.remove(g);made.delete(b)}
 };
}
