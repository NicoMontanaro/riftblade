// The armoury as it is seen: battens on the container with everything he owns
// hanging from them, and the piece being looked at turning over the bench.
import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {newGun,newBlade,fitParts} from './field-design.js?v=164';
import {gear} from './inventory.js?v=164';
import {WALL,BENCH,places} from './armory.js?v=164';
const box=new T.Box3(),mid=new T.Vector3();
export function pieceModel(v){
 const g=gear[v.id],p={gun:g.gun||'carbine',rifleId:v.id,riflePlus:v.plus,rifleEx:v.ex,modKey:v.mods||''},m=g.slot==='blade'?newBlade({bladeId:v.id,bladePlus:v.plus,bladeEx:v.ex}):fitParts(newGun(p),p);if(!m)return null;
 // Two pistols, one behind the other.
 if(g.gun==='twins')m.children.slice(0,2).forEach((c,i)=>c.position.set(0,i?-.19:0,i?-.10:0));
 const o=new T.Group();m.updateMatrixWorld(true);box.setFromObject(m).getCenter(mid);m.position.sub(mid);o.add(m);return o;
}
export function armoryProps(scene){
 const root=new T.Group();root.name='Armería del campamento';scene.add(root);
 const wood=new T.MeshStandardMaterial({name:'tablas de la armería',color:0x6b4a30,roughness:.92}),iron=new T.MeshStandardMaterial({name:'ganchos',color:0x3a3d3c,roughness:.6,metalness:.5});
 const add=(w,h,d,x,y,z,m=wood)=>{const b=new T.Mesh(softBox(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;root.add(b)};
 const back=WALL.x-.052,H=WALL.high-WALL.low;for(const z of [-1.66,-.72,.50,1.72])add(.03,H+.22,.09,back,WALL.low+H/2,WALL.z+z);for(let i=0;i<4;i++)add(.02,.10,WALL.wide,back+.022,WALL.low+.02+i*(H-.04)/3,WALL.z+.03);
 const pegs=new T.Group();root.add(pegs);const pegGeo=softBox(.085,.012,.012);
 const wall=new T.Group();root.add(wall);let hung='',shown='',piece=null;
 return (state,view)=>{
  const a=state.armory,p=state.p;root.visible=!!a&&Math.hypot(p.x-WALL.x,p.z-WALL.z)<45||!!view.bench;if(!root.visible)return;
  const key=JSON.stringify(a.wall);
  if(key!==hung){hung=key;wall.clear();pegs.clear();const at=places(a.wall);for(const v of a.wall){const m=pieceModel(v),q=at.get(v.id);if(!m)continue;m.position.set(q.x,q.y,q.z);wall.add(m);const far=gear[v.id].short?.07:gear[v.id].slot==='blade'?.16:.24;for(const s of [-1,1]){const k=new T.Mesh(pegGeo,iron);k.position.set(WALL.x-.006,q.y-.035,q.z+s*far);pegs.add(k)}}}
  const look=view.bench&&a.eyed?JSON.stringify(a.eyed):'';
  if(look!==shown){shown=look;if(piece){root.remove(piece);piece=null}if(look){piece=pieceModel(a.eyed);if(piece){piece.position.set(BENCH.x,BENCH.y,BENCH.z);root.add(piece)}}}
  if(piece)piece.rotation.set(0,a.turn||0,a.tilt||0,'ZYX');
 };
}
