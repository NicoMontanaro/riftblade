// The supply truck on the road. Drawn a touch behind the simulation so that it
// glides at any refresh rate.
import * as T from 'three';
export function convoyProps(scene,models){
 const made=new Map(),lamp=new T.MeshBasicMaterial({color:0xffe7b0});
 let last=0;
 return (trucks,viewer,dark)=>{
  const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-last));last=now;
  for(const t of trucks){
   let o=made.get(t);
   if(!o){const src=models.Convoy_Camion;if(!src)continue;const g=src.clone(),lights=new T.Group();g.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});
    for(const q of [-1,1]){const l=new T.Mesh(new T.CircleGeometry(.12,12),lamp);l.position.set(q*.8,1.1,-3.31);l.rotation.y=Math.PI;lights.add(l)}g.add(lights);scene.add(g);made.set(t,o={g,lights,x:t.x,z:t.z,yaw:t.yaw,bump:0})}
   if(t.burst&&!o.burnt){o.burnt=true;const seen=new Map();o.g.traverse(n=>{if(!n.isMesh||n.material===lamp)return;const char=m=>{if(!seen.has(m)){const c=m.clone();c.color?.multiplyScalar(.22);if('roughness' in c)c.roughness=1;if('envMapIntensity' in c)c.envMapIntensity=.1;seen.set(m,c)}return seen.get(m)};n.material=Array.isArray(n.material)?n.material.map(char):char(n.material)})}
   const k=1-Math.exp(-dt*10);o.x+=(t.x-o.x)*k;o.z+=(t.z-o.z)*k;o.yaw+=Math.atan2(Math.sin(t.yaw-o.yaw),Math.cos(t.yaw-o.yaw))*(1-Math.exp(-dt*5));
   o.roll=(o.roll||0)+((t.halted?0:1)-(o.roll||0))*(1-Math.exp(-dt*3));o.bump+=dt*o.roll*2.4;
   o.g.position.set(o.x,(t.y||0)+.012*o.roll*Math.sin(o.bump*2.7),o.z);o.g.rotation.set(.006*o.roll*Math.sin(o.bump*1.9),-o.yaw,.009*o.roll*Math.sin(o.bump*1.3));
   o.lights.visible=dark>.45&&!t.burst;o.g.visible=Math.hypot(o.x-viewer.x,o.z-viewer.z)<150;
  }
  for(const [t,o] of made)if(!trucks.includes(t)){scene.remove(o.g);made.delete(t)}
 };
}
