// What instinct shows: silhouettes through walls and the reach of each gaze.
import * as T from 'three';
import {INSTINCT} from './instinct.js?v=157';
export function instinctView(scene){
 const calm=new T.MeshBasicMaterial({color:0xffa53a,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}),angry=calm.clone();angry.color.set(0xff5a45);
 const sector=new T.CircleGeometry(7,20,Math.PI/2-.62,1.24);sector.rotateX(-Math.PI/2);
 const fade=[],q=sector.attributes.position;for(let i=0;i<q.count;i++){const k=1-Math.hypot(q.getX(i),q.getZ(i))/7;fade.push(1,1,1,k*k*.9+.1*Math.sign(k))}sector.setAttribute('color',new T.Float32BufferAttribute(fade,4));
 const gaze=new T.MeshBasicMaterial({color:0xffa53a,vertexColors:true,transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide});
 const seen=new Map(),lump=new T.CapsuleGeometry(.24,.5,3,8);
 return (s,p,actors)=>{
  const k=s?.shown||0;
  if(!k){for(const v of seen.values()){v.body.removeFromParent();v.cone.removeFromParent()}seen.clear();return}
  calm.opacity=angry.opacity=.42*k;gaze.opacity=.75*k;const now=new Set();
  for(const e of p){
   if(e.health<=0||Math.hypot(e.x-p.me.x,e.z-p.me.z)>INSTINCT.range)continue;now.add(e);
   const o=actors.get(e),skin=o?.distant;let v=seen.get(e);
   if(!v){let body;if(skin){body=new T.SkinnedMesh(skin.geometry,calm);o.torso.add(body);body.bind(o.skeleton,new T.Matrix4())}else{body=new T.Mesh(lump,calm);scene.add(body)}
    body.frustumCulled=false;body.renderOrder=60;const cone=new T.Mesh(sector,gaze);cone.renderOrder=5;scene.add(cone);seen.set(e,v={body,cone,skin:!!skin})}
   v.body.material=e.ai?.seen||e.ai?.memory>0?angry:calm;if(!v.skin)v.body.position.set(e.x,e.y+(e.craft==='dog'?.45:.9),e.z);
   v.cone.visible=!!e.ai&&!e.ai.seen&&!e.down&&!e.held&&e.rest!=='sleep';v.cone.position.set(e.x,e.y+.07,e.z);v.cone.rotation.y=-e.yaw;
  }
  for(const [e,v] of seen)if(!now.has(e)){v.body.removeFromParent();v.cone.removeFromParent();seen.delete(e)}
 };
}
