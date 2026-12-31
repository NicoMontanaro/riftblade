// The arc of what is about to be thrown, its landing mark, and the charges.
import * as T from 'three';
import {softBox} from './forms.js?v=165';
import {BOOM} from './toss.js?v=165';
import {BLAST} from './grenades.js?v=165';
export function tossProps(scene){
 const white=new T.MeshBasicMaterial({color:0xf4ead0,transparent:true,opacity:.85,depthWrite:false,fog:false}),dots=new T.InstancedMesh(new T.SphereGeometry(.026,8,6),white,80);dots.frustumCulled=false;dots.count=0;scene.add(dots);
 const mark=new T.Group(),ringMat=new T.MeshBasicMaterial({color:0xf4d58a,transparent:true,opacity:.85,depthWrite:false,depthTest:false,side:T.DoubleSide,fog:false}),area=ringMat.clone();area.opacity=.34;
 const small=new T.Mesh(new T.RingGeometry(.15,.20,40),ringMat),dot=new T.Mesh(new T.CircleGeometry(.045,20),ringMat),wide=new T.Mesh(new T.RingGeometry(.985,1,72),area);mark.add(small,dot,wide);scene.add(mark);
 const brick=()=>{const g=new T.Group(),add=(w,h,d,x,y,z,c,o={})=>{const m=new T.Mesh(softBox(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.8,...o}));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  for(const s of [-1,0,1])add(.056,.044,.20,s*.059,.022,0,0x6f7148);for(const z of [-.065,.065])add(.184,.048,.020,0,.0235,z,0x23251f);add(.07,.022,.085,0,.055,0,0x1b1d1c,{roughness:.5});
  for(const s of [-1,1]){const w=new T.Mesh(new T.TorusGeometry(.030,.0025,6,14,Math.PI),new T.MeshStandardMaterial({color:s>0?0xa33528:0x2f5a8a}));w.position.set(s*.045,.046,.02);w.castShadow=true;g.add(w)}
  g.led=new T.Mesh(new T.SphereGeometry(.007,10,8),new T.MeshBasicMaterial({color:0xff3b24,fog:false}));g.led.position.set(.02,.068,.02);g.add(g.led);return g};
 const pool=[],M=new T.Matrix4(),up=new T.Vector3(0,1,0),n=new T.Vector3(),q=new T.Quaternion(),turn=new T.Quaternion();
 return (state,time)=>{
  const t=state.toss,f=t?.shown&&t.path;mark.visible=!!f;let k=0;
  if(f){const last=Math.min(f.pts.length-1,f.hit),eye=state.camera?.eye||[0,0,0];for(let i=1;i<=last&&k<80;i++){const [x,y,z]=f.pts[i],s=Math.max(.55,Math.min(3.4,Math.hypot(x-eye[0],y-eye[1],z-eye[2])/6));M.makeScale(s,s,s).setPosition(x,y,z);dots.setMatrixAt(k++,M)}
   n.fromArray(f.normal);mark.position.set(f.end[0]+n.x*.03,f.end[1]-(t.kind==='c4'?.02:.05)+n.y*.02,f.end[2]+n.z*.03);mark.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);const r=t.kind==='c4'?BOOM.reach:BLAST;wide.scale.setScalar(r);wide.visible=n.y>.5;{const e=state.camera?.eye||f.end,s=Math.max(1,Math.hypot(e[0]-f.end[0],e[1]-f.end[1],e[2]-f.end[2])/5);small.scale.setScalar(s);dot.scale.setScalar(s)}ringMat.color.setHex(t.near?0xff6a4a:0xf4d58a);area.color.copy(ringMat.color)}
  dots.count=k;dots.instanceMatrix.needsUpdate=true;
  const list=state.charges||[];while(pool.length<list.length){const b=brick();scene.add(b);pool.push(b)}
  pool.forEach((b,i)=>{const c=list[i];b.visible=!!c;if(!c)return;b.position.set(c.x,c.y,c.z);if(c.stuck){n.fromArray(c.normal);q.setFromUnitVectors(up,n);b.quaternion.copy(q).multiply(turn.setFromAxisAngle(up,-(c.yaw||0)));b.position.addScaledVector(n,-.035)}else b.rotation.set(c.spin,c.spin*.7,0);b.led.visible=c.stuck?(time+i*.17)%1.2<.16:true});
 };
}
