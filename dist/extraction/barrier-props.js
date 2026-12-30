// The gate leaf and the panels that can be cut: they move, so they are drawn
// apart from the still pieces of the camp.
import * as T from 'three';
export function barrierProps(scene,models){
 const made=new Map(),ease=(a,b,k)=>a+(b-a)*k;
 return (list,p,dt=.016)=>{
  const near=list.length&&Math.hypot(list[0].x-p.x,list[0].z-p.z)<95,k=1-Math.exp(-dt*7);
  for(const b of list){
   let g=made.get(b);
   if(!g){if(!near)continue;const src=models[b.id==='gate'?'Refuge_Hoja':'Refuge_Alambre'];if(!src)continue;
    g=new T.Group();const leaf=src.clone();leaf.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});g.add(leaf);g.leaf=leaf;g.rotation.order='YXZ';
    if(b.id==='gate')g.position.set(b.x+1.82,0,b.z);else{g.position.set(b.x,0,b.z);g.rotation.y=b.ry;leaf.scale.x=b.len/3}g.at=0;g.fall=0;scene.add(g);made.set(b,g)}
   g.visible=near;if(!near)continue;b.shake=Math.max(0,(b.shake||0)-dt*5);const j=b.shake*.025*Math.sin(performance.now()*.05);
   g.at=ease(g.at,b.closed?1:0,k);g.fall=ease(g.fall,b.broken?1:0,k*.8);
   if(b.id==='gate'){g.rotation.y=Math.PI/2*g.at+j;g.rotation.z=0;g.leaf.position.y=-.9*g.fall;g.leaf.rotation.z=0;if(g.fall>.01){g.rotation.y=Math.PI/2+.5*g.fall;g.leaf.rotation.z=-1.35*g.fall;g.leaf.position.y=.1*g.fall}}
   else{g.leaf.rotation.x=-1.42*g.fall*b.lean+j;g.leaf.position.y=.05*g.fall}
  }
  for(const [b,g] of made)if(!list.includes(b)){scene.remove(g);made.delete(b)}
 };
}
