// The boards over the smugglers' mouth, the lamps below, and the switch and the
// wires of the shed.
import * as T from 'three';
import {JAIL,FUEL} from './cellars.js?v=161';
import {shaftOf,low as lights,DOWN,SHED,whole} from './under.js?v=161';
export function underProps(scene){
 const std=(color,roughness=.9,o={})=>new T.MeshStandardMaterial({color,roughness,...o}),wood=[std(0x6d5438,.95),std(0x5c4630,.96),std(0x7b6243,.94)],iron=std(0x3f4442,.6,{metalness:.5}),tin=std(0x6f7a70,.6,{metalness:.35}),glass=new T.MeshBasicMaterial({color:0xffc873}),off=std(0x4b4a44,.4);
 const put=(g,geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const s=shaftOf('tunel'),lid=new T.Group(),W=s.x1-s.x0,D=s.z1-s.z0;lid.position.set(s.x0-.1,.06,(s.z0+s.z1)/2);
 for(let i=0;i<9;i++)put(lid,new T.BoxGeometry(W+.3,.06,D/9-.035),wood[i%3],W/2+.1,(i%2)*.012,-D/2+(i+.5)*D/9,0,(i%3-1)*.018);for(const x of [.4,W-.2])put(lid,new T.BoxGeometry(.13,.07,D-.3),wood[1],x,.06,0);
 // Dead leaves and earth thrown over them.
 let n=9;const r=()=>(n=n*16807%2147483647)/2147483647,leaf=std(0x6b5c35,1);for(let i=0;i<26;i++)put(lid,new T.BoxGeometry(.16+r()*.2,.012,.05+r()*.05),leaf,r()*W+.1,.10,(r()-.5)*(D-.4),0,r()*3,(r()-.5)*.2);
 const low=new T.Group(),flames=[];for(const [x,y,z] of lights){const g=new T.Group();g.position.set(x,y,z);put(g,new T.CylinderGeometry(.012,.012,.36,8),iron,0,.32,0);put(g,new T.CylinderGeometry(.05,.075,.06,18),iron,0,.13,0);put(g,new T.CylinderGeometry(.07,.08,.05,18),iron,0,-.12,0);const m=put(g,new T.CylinderGeometry(.052,.058,.18,18),glass,0,0,0);m.castShadow=false;flames.push(m);for(let i=0;i<4;i++)put(g,new T.CylinderGeometry(.005,.005,.22,6),iron,Math.cos(i*1.57)*.068,0,Math.sin(i*1.57)*.068);low.add(g)}
 // The cell door on its hinge, with the padlock, and the drums.
 const J=JAIL.gate,H=DOWN-.36,door=new T.Group(),lock=new T.Group();door.position.set(J.x,-DOWN,J.z-J.w/2);for(let k=.06;k<J.w;k+=.18)put(door,new T.CylinderGeometry(.02,.02,H-.1,12),iron,0,H/2,k);for(const y of [.10,H*.5,H-.08])put(door,new T.BoxGeometry(.045,.06,J.w-.04),iron,0,y,J.w/2);
 const brass=std(0x9b7b3c,.45,{metalness:.7});lock.position.set(JAIL.lock[0]-J.x+.02,JAIL.lock[1]+DOWN,JAIL.lock[2]-J.z+J.w/2);put(lock,new T.BoxGeometry(.05,.10,.085),brass,0,0,0);put(lock,new T.TorusGeometry(.032,.008,10,22,Math.PI),iron,0,.05,0,0,Math.PI/2,0);door.add(lock);
 const red=std(0x8c2c22,.55,{metalness:.35}),soot=std(0x221f1c,.95),drums=FUEL.drums.map(([x,z],i)=>{const g=new T.Group();g.position.set(x,-DOWN,z);g.rotation.y=i*1.3;const skin=[put(g,new T.CylinderGeometry(.285,.285,.88,32),red,0,.44,0)];for(const y of [.02,.30,.58,.87])skin.push(put(g,new T.TorusGeometry(.288,.013,10,32),red,0,y,0,Math.PI/2));put(g,new T.CylinderGeometry(.035,.035,.03,14),iron,.17,.89,0);low.add(g);return {g,skin}});low.add(door);let swing=0;
 const shed=new T.Group(),bulbs=[];for(const [x,y,z] of SHED.lamps){put(shed,new T.CylinderGeometry(.012,.012,1.5,8),iron,x,y+.95,z);put(shed,new T.CylinderGeometry(.07,.30,.20,28,1,true),Object.assign(tin.clone(),{side:T.DoubleSide}),x,y+.14,z);const m=put(shed,new T.SphereGeometry(.075,18,14),glass,x,y+.02,z);m.castShadow=false;bulbs.push(m)}
 // The board stands outside, by the east wall, with its lever.
 const b=SHED.board,box=new T.Group();box.position.set(b.x,1.35,b.z);put(box,new T.BoxGeometry(.14,.62,.46),tin,0,0,0);put(box,new T.BoxGeometry(.02,.5,.36),iron,.075,0,0);put(box,new T.CylinderGeometry(.02,.02,1.6,10),iron,0,1.1,.1);const lever=new T.Group();lever.position.set(.09,0,0);put(lever,new T.CylinderGeometry(.016,.016,.24,10),iron,.02,.12,0);put(lever,new T.SphereGeometry(.035,16,12),std(0x8e2f24,.5),.02,.25,0);box.add(lever);shed.add(box);
 scene.add(lid,low,shed);let slide=0,pull=0;
 return (state,p,dt)=>{
  const raid=state.mode==='raid',open=!!state.fort?.tunel;slide+=((open?1:0)-slide)*(1-Math.exp(-dt*4));
  lid.visible=raid&&Math.hypot(p.x-s.x,p.z-s.top)<90;lid.position.x=s.x0-.1-slide*(W+.35);lid.position.y=.06+.10*Math.sin(Math.min(1,slide)*Math.PI)+slide*.02;
  low.visible=raid&&p.y<-.25;shed.visible=raid&&Math.hypot(p.x-b.x,p.z-b.z)<95;if(low.visible)flames.forEach((m,i)=>m.material=whole(state.power,lights[i])?glass:off);
  if(low.visible){const j=state.jail;swing+=((j?.open?1:0)-swing)*(1-Math.exp(-dt*5));door.rotation.y=-swing*1.75;lock.visible=!j?.open;const out=!!state.fuel?.burnt;drums.forEach(({g,skin},i)=>{if(g.userData.out===out)return;g.userData.out=out;for(const m of skin)m.material=out?soot:red;g.rotation.z=out&&i%2?.22:0})}
  if(!shed.visible)return;
  const on=state.power?.on!==false;bulbs.forEach((m,i)=>m.material=on&&whole(state.power,SHED.lamps[i])?glass:off);pull+=((on?0:1)-pull)*(1-Math.exp(-dt*12));lever.rotation.x=pull*2.4;
 };
}
