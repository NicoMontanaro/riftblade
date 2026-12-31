// Buoys of the lines left in the water, and the mark over whoever was picked
// out from a guard post.
import * as T from 'three';
export function errandProps(scene){
 const cork=new T.MeshStandardMaterial({color:0xb98a55,roughness:.95}),stick=new T.MeshStandardMaterial({color:0x5b4029,roughness:.9}),rag=new T.MeshStandardMaterial({color:0xc4452f,roughness:.95,side:T.DoubleSide}),pool=[];
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.translate(32,32);g.beginPath();g.moveTo(-15,-12);g.lineTo(15,-12);g.lineTo(0,14);g.closePath();g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#14100ed0';g.stroke();g.fillStyle='#ff7a5c';g.fill();
 const mark=new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false,opacity:.9}),tags=[];
 const make=()=>{const o=new T.Group(),add=(geo,m,x,y,z)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=true;o.add(q);return q};
  add(new T.CapsuleGeometry(.13,.20,6,14),cork,0,.02,0);add(new T.CylinderGeometry(.012,.016,1.25,7),stick,0,.62,0);
  const f=new T.PlaneGeometry(.42,.26,6,1);f.translate(.21,0,0);o.flag=add(f,rag,.012,1.08,0);scene.add(o);return o};
 return (buoys,foes,time,p,water)=>{
  while(pool.length<buoys.length)pool.push(make());
  pool.forEach((o,i)=>{const b=buoys[i];o.visible=!!b;if(!b)return;o.position.set(b.x,water+.05*Math.sin(time*1.7+i*2),b.z);o.rotation.set(.10*Math.sin(time*1.3+i),0,.12*Math.sin(time*1.05+i*3));const a=o.flag.geometry.attributes.position;for(let k=0;k<a.count;k++)a.setZ(k,.05*Math.sin(time*5+a.getX(k)*14)*a.getX(k)/.42);a.needsUpdate=true});
  let n=0;for(const e of foes){if(!(e.tagged>0)||e.health<=0)continue;const d=Math.hypot(e.x-p.x,e.z-p.z);if(d>95)continue;let t=tags[n];if(!t){t=new T.Sprite(mark);t.renderOrder=9;tags.push(t);scene.add(t)}n++;t.visible=true;t.position.set(e.x,e.y+2.2+d*.03,e.z);t.scale.setScalar(.18+d*.05)}
  for(;n<tags.length;n++)tags[n].visible=false;
 };
}
