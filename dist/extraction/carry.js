// What he is not using stays on him: the long gun slung across the back, two
// pistols in the belt behind the waist, the machete in its sheath at the left hip.
// Everything is laid out in the coordinates of the body at rest and follows
// one bone, so it sits right on any jacket and moves with him.
import * as T from 'three';
import {newGun,gunKey,fitParts,newBlade,bladeKey} from './field-design.js?v=151';
import {outline} from './machete.js?v=151';
export const STOW=.26,DRAW=.20;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=t=>t*t*(3-2*t),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Direction of the gun on the back: from the right shoulder to the left hip.
const ACROSS=V(.57,-.82,0).normalize(),NORMAL=V(.82,.57,0).normalize(),CENTER=V(0,1.28,0);
let mats=null;const mat=()=>mats??={web:new T.MeshStandardMaterial({name:'correa',color:0x211f1a,roughness:.95,side:T.DoubleSide}),leather:new T.MeshStandardMaterial({name:'vaina',color:0x4a2f1d,roughness:.78,side:T.DoubleSide}),brass:new T.MeshStandardMaterial({name:'puntera',color:0x8a7446,roughness:.45,metalness:.6})};
// How far the blade hangs back from the vertical so that its tip never goes
// under the ground, given the height of the hip over whatever is below.
export function hang(height){return Math.max(.40,Math.acos(clamp((height-.09)/.62,-.05,1)))}
// A taut strap is the convex outline of what it goes round.
export function hull(points){
 const p=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const half=list=>{const h=[];for(const q of list){while(h.length>1&&turn(h.at(-2),h.at(-1),q)<=0)h.pop();h.push(q)}h.pop();return h};
 return p.length<3?p:[...half(p),...half(p.reverse())];
}
export const stowed=(p,inHand)=>!inHand&&!(p.rest==='sleep')&&!p.down?.unarmed;
function bodyPoints(o){
 const out=[];for(const [name,m] of o.worn||[]){if(!m.visible||/^(head|hair|beard|eyes|brows)/.test(name))continue;const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);if(y>.60&&y<1.60&&Math.abs(x)<.25)out.push([x,y,a.getZ(i)])}}return out;
}
function rig(o,name){
 const bone=o.joints[name],i=o.skeleton?.bones.indexOf(bone),g=new T.Group();if(!bone||!(i>=0))return null;
 g.name='llevado / '+name;g.matrixAutoUpdate=false;g.matrix.copy(o.skeleton.boneInverses[i]);bone.add(g);return g;
}
const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.castShadow=true;return o};
function ribbon(loop,normal,width,m){
 const n=loop.length,p=[],ix=[];for(const v of loop)for(const s of [-1,1])p.push(...v.clone().addScaledVector(normal,s*width/2).toArray());
 for(let i=0;i<n;i++){const a=i*2,b=(i+1)%n*2;ix.push(a,b,a+1,a+1,b,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m);
}
function strap(points){
 const flat=[];for(const [x,y,z] of points){const v=V(x,y,z).sub(CENTER);if(Math.abs(v.dot(NORMAL))<.035&&y>.98)flat.push([v.dot(ACROSS),z])}
 const ring=hull(flat);if(ring.length<6)return null;
 const mid=ring.reduce((a,q)=>[a[0]+q[0]/ring.length,a[1]+q[1]/ring.length],[0,0]);
 return ribbon(ring.map(([d,z])=>{const l=Math.hypot(d-mid[0],z-mid[1])||1,k=1+.013/l;return CENTER.clone().addScaledVector(ACROSS,mid[0]+(d-mid[0])*k).setZ(mid[1]+(z-mid[1])*k)}),NORMAL,.044,mat().web);
}
function sheath(){
 const g=new T.Group(),edge=outline().map(([z,y])=>[z,y]),c=edge.reduce((a,q)=>[a[0]+q[0]/edge.length,a[1]+q[1]/edge.length],[0,0]);
 const shape=new T.Shape(edge.map(([z,y])=>new T.Vector2(z<.335?.335:z+(z>.76?.012:0),y+Math.sign(y-c[1])*.007))),body=new T.ExtrudeGeometry(shape,{depth:.013,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:1,steps:1});
 // The shape is drawn in (z,y); the thickness goes to x.
 body.translate(0,0,-.0065);body.applyMatrix4(new T.Matrix4().makeBasis(V(0,0,1),V(0,1,0),V(-1,0,0)));g.add(mesh(body,mat().leather));
 const box=(w,h,d,y,z,m)=>{const b=new T.BoxGeometry(w,h,d);b.translate(0,y,z);g.add(mesh(b,m))};box(.023,.062,.030,.012,.348,mat().leather);box(.021,.066,.010,.012,.376,mat().brass);box(.010,.030,.090,.049,.360,mat().leather);return g;
}
// A leather loop on the belt, just wide enough for the slide.
function holster(size){return mesh(new T.BoxGeometry(size.x+.010,.048,.042),mat().leather)}
const basis=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
// Where one gun goes when it is not in the hands.
function hangGun(c,p,pts,chest,hip){
 const gun=fitParts(newGun(p),p);
 if(['twins','revolver'].includes(gun?.userData.kind)){
  let back=-.09;for(const [x,y,z] of pts)if(Math.abs(x)<.15&&y>.86&&y<1.0&&z<back)back=z;
  gun.children.slice(0,gun.userData.kind==='twins'?2:1).forEach((g,i)=>{
   const side=i?1:-1;g.position.set(0,0,0);g.updateMatrixWorld(true);const box=new T.Box3().setFromObject(g),size=box.getSize(V()),mid=box.getCenter(V());
   // Tucked in the belt behind: muzzle down, each grip towards its own hand.
   const at=new T.Group(),slot=new T.Group(),down=V(side*.10,-.995,0).normalize(),top=V(-side*.995,-.10,0).normalize();at.position.set(side*.112,.968,back-size.x/2+.010);at.quaternion.copy(basis(V().crossVectors(top,down),top,down));
   slot.position.copy(mid).negate();slot.add(g);at.add(slot);const pouch=holster(size);pouch.position.set(0,box.max.y-mid.y-.020,-.006);at.add(pouch);hip.add(at);c.sides.push({node:g,hand:i});
  });
 }else if(gun){
  gun.updateMatrixWorld(true);const box=new T.Box3().setFromObject(gun),mid=box.getCenter(V());let back=0;for(const [x,y,z] of pts)if(Math.abs(x)<.17&&y>1.02&&y<1.50&&z<back)back=z;
  // The bolt handle side against the back, the magazine towards the elbow.
  const at=new T.Group();at.quaternion.copy(basis(V(0,0,-1),NORMAL.clone(),ACROSS.clone()));at.position.copy(mid).applyQuaternion(at.quaternion).negate().add(V(-.01,1.25,back-(box.max.x-box.min.x)/2-.006));
  at.add(gun);chest.add(at);c.long={node:at,rest:{p:at.position.clone(),q:at.quaternion.clone()}};const s=strap(pts);if(s){chest.add(s);c.strap=s}
 }
}
function build(o,p){
 const c={key:'',parts:[],long:null,sides:[],blade:null};if(!o.skeleton||!o.worn)return c;
 const pts=bodyPoints(o);if(pts.length<50)return c;
 const chest=rig(o,'body'),hip=rig(o,'pelvis');c.parts.push(chest,hip);
 hangGun(c,p,pts,chest,hip);
 // The other gun is always there.
 c.other={long:null,sides:[]};if(p.spareGun)hangGun(c.other,p.spareGun,pts,chest,hip);
 // Against the hip, behind the pouches of the belt rather than outside them.
 let wide=.15;for(const [x,y,z] of pts)if(x>wide&&x<.20&&y>.84&&y<1.02&&Math.abs(z+.075)<.05)wide=x;
 const belt=new T.Group();belt.position.set(wide+.014,.975,-.075);hip.add(belt);const frame=new T.Group();belt.add(frame);const blade=newBlade(p);frame.add(sheath(),blade);
 c.blade={belt,frame,node:blade,rest:{p:V(),q:new T.Quaternion()}};return c;
}
export const carryKey=(o,p)=>[gunKey(p),p.modKey||'',p.rifleId,bladeKey(p),o.look,p.spareGun?gunKey(p.spareGun):''].join('/');
const m4=new T.Matrix4(),pos=V(),scl=V(),quat=new T.Quaternion(),up=V();
// Where a thing in the hand is now, seen from the place where it will rest.
function from(node,held){held.updateWorldMatrix(true,false);node.parent.updateWorldMatrix(true,false);m4.copy(node.parent.matrixWorld).invert().multiply(held.matrixWorld);m4.decompose(pos,quat,scl);return {p:pos.clone(),q:quat.clone()}}
// Before the pose: notices the change of weapon and starts the hand from there.
export function beginCarry(o,p,actor,dt){
 if(!actor.rifleId||actor.enemy||!o.joints?.handL||!o.rifle||!o.sword)return;
 const key=carryKey(o,actor);if(!o.carry||o.carry.key!==key){for(const g of o.carry?.parts||[])g?.removeFromParent();const old=o.carry;o.carry=build(o,actor);o.carry.key=key;if(old){o.carry.weapon=old.weapon;o.carry.t=old.t;o.carry.angle=old.angle}}
 const c=o.carry,was=c.weapon;c.weapon=p.weapon;c.t=(c.t??9)+dt;
 if(was&&was!==p.weapon&&!p.seat&&!p.boat&&!p.rest&&p.health>0){
  c.t=0;c.gunFrom=was==='rifle'&&c.long&&o.rifle.visible?from(c.long.node,o.rifle):null;c.bladeFrom=was==='katana'&&c.blade&&o.sword.visible?from(c.blade.node,o.sword):null;
  // The gun comes round the right side, muzzle up, and settles into the shoulder.
  if(p.weapon==='rifle'&&c.long){o.rifle.position.set(-.27,1.34,.12);o.rifle.quaternion.setFromUnitVectors(V(0,0,1),V(-.25,.93,.26).normalize());o.lastStockOffset=null;o.unkicked=null}
 }
 // The machete leaves the sheath by its handle, unless the cut is already under way.
 o.drawn=null;if(p.weapon==='katana'&&c.blade&&c.t<DRAW&&!p.attack&&!p.guard){
  const f=c.blade.frame;f.updateWorldMatrix(true,false);o.torso.updateWorldMatrix(true,false);
  const hand=o.torso.worldToLocal(f.localToWorld(V(0,.016,.23))),tip=o.torso.worldToLocal(f.localToWorld(V(0,.016,.73)));o.drawn={hand:hand.toArray(),dir:tip.sub(hand).normalize().toArray(),k:1-ease(clamp(c.t/DRAW,0,1))};
 }
}
function settle(part,start,t,arc){
 const k=start?ease(clamp(t/STOW,0,1)):1;if(k>=1){part.node.position.copy(part.rest.p);part.node.quaternion.copy(part.rest.q);return}
 part.node.position.copy(start.p).lerp(part.rest.p,k).addScaledVector(arc,Math.sin(Math.PI*k));part.node.quaternion.copy(start.q).slerp(part.rest.q,k);
}
const overShoulder=V(-.30,.16,0),ahead=V(0,-.34,-.10);
// After the pose: shows what is not in the hands and lets it hang.
export function placeCarry(o,p,dt){
 const c=o.carry;if(!c)return;const worn=!(p.rest==='sleep')&&!p.down?.unarmed,gun=stowed(p,o.rifle.visible),blade=stowed(p,o.sword.visible);
 for(const s of c.sides){s.node.visible=gun;s.node.parent.parent.visible=worn}
 if(c.long){c.long.node.visible=gun;if(c.strap)c.strap.visible=gun;if(gun)settle(c.long,c.gunFrom,c.t,overShoulder)}
 for(const q of c.other?.sides||[]){q.node.visible=true;q.node.parent.parent.visible=worn}if(c.other?.long){c.other.long.node.visible=worn;if(c.other.strap)c.other.strap.visible=worn}
 if(!c.blade)return;const b=c.blade;b.belt.visible=worn;if(!worn)return;b.node.visible=blade;if(blade)settle(b,c.bladeFrom,c.t,ahead);
 b.belt.parent.updateWorldMatrix(true,false);b.belt.getWorldPosition(pos);up.set(0,1,0).transformDirection(b.belt.parent.matrixWorld);
 const yaw=o.root.rotation.y,pitch=Math.atan2(up.x*Math.sin(yaw)+up.z*Math.cos(yaw),up.y),floor=p.seat?Math.max(p.y,p.seat.top+.02):p.boat?p.y+.35:p.y;
 const want=clamp(hang(pos.y-floor)-pitch,-.15,1.60);c.angle=c.angle===undefined?want:c.angle+(want-c.angle)*(1-Math.exp(-dt*14));
 const a=c.angle,dir=V(-.09,-Math.cos(a),-Math.sin(a)).normalize(),spine=V(0,Math.sin(a),-Math.cos(a));spine.addScaledVector(dir,-spine.dot(dir)).normalize();
 b.frame.quaternion.copy(basis(V().crossVectors(spine,dir),spine,dir));b.frame.position.copy(dir).multiplyScalar(-.285);
}
