// Articulated hands for the occupiers. Their body mesh ends in a one-piece fist;
// it is cut at the cuff and replaced by the open hand of agent.glb, thickened
// into a field glove, on a wrist and fifteen finger bones per side. The hand is
// the one the weapon grips were fitted to, so those grips work unchanged.
import * as T from 'three';
import {handKit,paint} from './agent.js?v=157';
// Height of the cuff on the body, and what carries the open hand onto it.
const CUFF=.962,shift=[-.052,-.005,.001],V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const cuts=new WeakMap();
export function withoutHands(source){
 if(cuts.has(source))return cuts.get(source);
 const p=source.attributes.position,ix=source.index;if(!ix)return source;
 // Only what hangs from the forearms (bones 3 and 5): never gear on the hips.
 const bone=source.attributes.skinIndex,weight=source.attributes.skinWeight,part=(i,k)=>bone.getComponent(i,k)===3||bone.getComponent(i,k)===5?weight.getComponent(i,k):0;
 const hand=i=>p.getY(i)<CUFF&&part(i,0)+part(i,1)+part(i,2)+part(i,3)>.5,low=i=>p.getY(i)<CUFF-.03&&hand(i),keep=[];
 for(let t=0;t<ix.count;t+=3){const a=ix.getX(t),b=ix.getX(t+1),c=ix.getX(t+2);if(!(hand(a)&&hand(b)&&hand(c)||low(a)||low(b)||low(c)))keep.push(a,b,c)}
 const g=new T.BufferGeometry();for(const k in source.attributes)g.setAttribute(k,source.attributes[k]);
 g.setIndex(keep);g.boundingSphere=source.boundingSphere;g.boundingBox=source.boundingBox;cuts.set(source,g);return g;
}
// The open hand only covers 3 % of the skin atlas; the glove spreads those
// islands over a texture of its own (art/agent/gloves.py uses the same rule).
function spread(u,v){
 const r=v>.5?u>.5625:u>.4;
 return v>.5?[(u-(r?.570:.361))/.193*.48+.01+(r?.5:0),(v-.803)/.186*.78+.20]:[(u-(r?.729:.009))/.023*.46+.02+(r?.5:0),(v-.144)/.058*.16+.01];
}
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
let made=null;
function glove(kit){
 if(made?.kit===kit)return made.geometry;
 const src=kit.hands,p=src.attributes.position,n=src.attributes.normal,out=new Float32Array(p.count*3),knuckles=['f21L','f31L','f41L','f51L'].map(k=>kit.at[k]);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=x<0?1:-1,back=-n.getX(i)*s;
  // Cloth all round, a moulded guard on the knuckles and a wider closed cuff.
  let t=.0016+.0042*smooth(.932,.950,y);
  if(back>.2)for(const k of knuckles)t+=.0026*smooth(.015,.008,Math.hypot(y-k.y,z-k.z))*smooth(.2,.6,back);
  // The top ring tucks into the sleeve.
  t-=.0060*smooth(.970,.986,y);
  out.set([x+n.getX(i)*t+s*shift[0],y+n.getY(i)*t+shift[1],z+n.getZ(i)*t+shift[2]],i*3);
 }
 const uv=src.attributes.uv,own=new Float32Array(uv.count*2);for(let i=0;i<uv.count;i++)own.set(spread(uv.getX(i),uv.getY(i)),i*2);
 const g=new T.BufferGeometry();for(const k in src.attributes)if(k!=='position'&&k!=='uv')g.setAttribute(k,src.attributes[k]);
 g.setAttribute('position',new T.BufferAttribute(out,3));g.setAttribute('uv',new T.BufferAttribute(own,2));g.setIndex(src.index);made={kit,geometry:g};return g;
}
// Adds wrists and fingers to a body that ends at the forearm. The torso must be
// in its bind pose with world matrices up to date. Returns the glove mesh.
export function fitGloves(o,p){
 const kit=handKit();if(!kit?.hands||!kit.at.f53L)return null;
 const {joints,torso}=o,place=(n,s)=>kit.at[n].clone().add(V(s*shift[0],shift[1],shift[2]));
 for(const side of ['L','R']){
  const s=side==='L'?1:-1,fore=joints['fore'+side],hand=new T.Bone(),wrist=place('hand'+side,s);hand.name='hand'+side;
  hand.position.copy(torso.worldToLocal(fore.getWorldPosition(V())).negate().add(wrist));fore.add(hand);joints[hand.name]=hand;
  for(let f=1;f<6;f++)for(let k=1;k<4;k++){const n='f'+f+k+side,up=k===1?'hand'+side:'f'+f+(k-1)+side,b=new T.Bone();b.name=n;b.position.copy(kit.at[n]).sub(kit.at[up]);joints[up].add(b);joints[n]=b}
 }
 o.root.updateMatrixWorld(true);
 const mesh=new T.SkinnedMesh(glove(kit),paint({mesh:'guante',map:'guante',color:p.role==='elite'?0xb4b6b4:0xf2f2ee,rough:.88}));
 mesh.name='Guantes';torso.add(mesh);mesh.bind(new T.Skeleton(kit.names.map(n=>joints[n]||joints.body)));mesh.frustumCulled=false;mesh.castShadow=true;
 o.palm={L:V(.030,-.079,.006),R:V(-.030,-.079,.006)};o.reach=joints.foreL.position.length()+joints.handL.position.length()+.036;
 return mesh;
}
