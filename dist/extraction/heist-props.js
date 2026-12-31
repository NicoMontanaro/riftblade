// The fort's weak points and its store: a rusty grille, a stretch of mended
// wall, and the crates in the keep.
import * as T from 'three';
import {builder} from './marsh-assets.js?v=161';
import {spots} from './heist.js?v=161';
export function heistProps(scene){
 const std=(color,roughness=.9,o={})=>new T.MeshStandardMaterial({color,roughness,...o}),iron=std(0x5a4437,.75,{metalness:.35}),stone=[std(0x5d4c39,.97),std(0x4b3e30,.98),std(0x6e5c45,.96)],green=std(0x4c5538,.85),lid=std(0x5a6443,.85),dark=std(0x25292a,.5,{metalness:.55}),wood=std(0x76583a,.85),brass=std(0xb58a45,.4,{metalness:.7}),red=std(0x9c3a2c,.8);
 const put=(g,geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 let s=77;const r=()=>(s=s*16807%2147483647)/2147483647;
 const gate=new T.Group(),leaf=new T.Group();gate.position.set(spots.reja.x,0,spots.reja.z);gate.add(leaf);leaf.position.z=-.74;
 for(let i=0;i<7;i++)put(leaf,new T.CylinderGeometry(.022,.022,2.08,10),iron,0,1.04,.1+i*.21);for(const y of [.18,1.04,1.94])put(leaf,new T.BoxGeometry(.05,.07,1.46),iron,0,y,.74);
 put(leaf,new T.TorusGeometry(.07,.016,8,20),dark,.06,1.02,1.36,0,Math.PI/2);put(leaf,new T.BoxGeometry(.05,.12,.1),brass,.07,.9,1.36);
 const wall=new T.Group();wall.position.set(spots.muro.x,0,spots.muro.z);{const b=builder();for(let row=0;row<8;row++){let z=-1.2,h=.3125;while(z<1.19){const w=Math.min(1.2-z,.34+r()*.4);for(const side of [-1,1])b.box(stone[Math.floor(r()*3)],1.06+r()*.09,h-.025,w-.025,side*.55,row*h+h/2,z+w/2);z+=w}}wall.add(b.done())}
 const heap=new T.Group();heap.position.copy(wall.position);for(let i=0;i<34;i++){const k=.12+r()*.2,a=r()*6.28,d=r()*1.5,o=put(heap,new T.SphereGeometry(k,9,7),stone[i%3],Math.cos(a)*d*1.5,k*.4,(i%2?1:-1)*(.75+r()*.6)*(d>.9?1:1.1));o.scale.set(1+r()*.5,.65,.8+r()*.5);o.rotation.set(r(),r()*6,r())}
 const store=new T.Group();store.position.set(spots.armas.x,0,spots.armas.z);const lids=[];
 for(const [x,y,w] of [[-.62,.05,1.1],[.6,.05,1.1],[-.55,.5,1.05]]){put(store,new T.BoxGeometry(w,.38,.62),green,x,y+.2,0);for(const k of [-1,1])put(store,new T.BoxGeometry(.05,.4,.65),wood,x+k*w*.38,y+.2,0);const h=new T.Group();h.position.set(x,y+.4,-.31);put(h,new T.BoxGeometry(w,.05,.62),lid,0,.02,.31);for(const k of [-1,1])put(h,new T.BoxGeometry(.06,.1,.03),dark,k*w*.3,-.02,.63);store.add(h);if(y>.3||x>0)lids.push(h)}
 const guns=new T.Group();store.add(guns);for(const [x,y] of [[-.55,.9],[.6,.45]])for(let i=0;i<4;i++){put(guns,new T.CylinderGeometry(.016,.016,.5,10),dark,x+.2,y+.01,-.2+i*.13,0,0,Math.PI/2);put(guns,new T.BoxGeometry(.3,.05,.05),dark,x-.1,y+.01,-.2+i*.13);put(guns,new T.BoxGeometry(.22,.06,.04),wood,x-.34,y,-.2+i*.13)}
 for(let i=0;i<5;i++)put(store,new T.CylinderGeometry(.014,.014,.09,8),brass,.25+i*.07,.5,.1+.05*(i%2),Math.PI/2,0,i);
 const charge=new T.Group();for(let i=0;i<5;i++)put(charge,new T.CylinderGeometry(.03,.03,.26,14),red,(i-2)*.058,.16+(i%2)*.05,0);put(charge,new T.BoxGeometry(.32,.05,.1),dark,0,.17,0);const spark=new T.Mesh(new T.SphereGeometry(.035,12,8),new T.MeshBasicMaterial({color:0xffd27a}));spark.position.set(0,.4,0);charge.add(spark);
 // A board over the crates and chalk on the floor: nobody walks past them.
 {const c=document.createElement('canvas');c.width=512;c.height=112;const g=c.getContext('2d');g.fillStyle='#5a2a20';g.fillRect(0,0,512,112);g.strokeStyle='#d9c9a2';g.lineWidth=6;g.strokeRect(8,8,496,96);g.fillStyle='#e8dcba';g.font='700 46px Arial';g.textAlign='center';g.fillText('ARMAS · NO TOCAR',256,72);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;put(store,new T.BoxGeometry(1.7,.37,.03),wood,-.1,2.42,1.38);const f=new T.Mesh(new T.PlaneGeometry(1.64,.34),new T.MeshStandardMaterial({map:t,roughness:.9}));f.position.set(-.1,2.42,1.36);f.rotation.y=Math.PI;store.add(f)}
 for(const [w,d,x,z] of [[3,.07,0,-.95],[.07,1.9,-1.5,0],[.07,1.9,1.5,0]])put(store,new T.BoxGeometry(w,.006,d),std(0xc9a13a,.9),x,.075,z);
 scene.add(gate,wall,heap,store,charge);const all=[gate,wall,heap,store];let swing=0;
 return (h,p,time,dt)=>{
  const near=Math.hypot(p.x,p.z+253)<120;for(const o of all)o.visible=near;charge.visible=!!h.fuse;if(!near)return;
  swing+=((h.reja?1:0)-swing)*(1-Math.exp(-dt*3.5));leaf.rotation.y=-1.45*swing;wall.visible=!h.muro;heap.visible=!!h.muro;
  for(const l of lids)l.rotation.x+=((h.armas?-1.75:0)-l.rotation.x)*(1-Math.exp(-dt*4));guns.visible=!h.empty;
  if(h.fuse){charge.position.set(h.fuse.x,h.fuse.y||0,h.fuse.z);spark.scale.setScalar(.6+.6*Math.abs(Math.sin(time*23)))}
 };
}
