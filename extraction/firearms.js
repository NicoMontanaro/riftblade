// How weapons open, cycle and carry their engraving. The models themselves are
// in armas.glb.
import * as T from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
// How far a weapon that opens is open, and whether its chambers hold shells,
// along a reload that runs from 0 to 1.
export function openShape(t){const e=(a,b)=>{const v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)};return {open:e(.07,.19)-e(.82,.92),full:t<.20||t>.60}}
// How far the action is open after a shot, 0 to 1, and how far the bolt has
// turned. `w` runs from 1 (just fired) to 0 (ready again).
export function actionShape(w){
 const t=1-Math.max(0,Math.min(1,w)),e=(a,b)=>{const v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)};
 return {hand:e(.14,.30)-e(.84,1),lift:e(.28,.38)-e(.74,.84),slide:e(.38,.54)-e(.56,.74)};
}

// Where the engraving of a worked weapon runs: half width, height and stretch.
export const plates={carbine:[.0126,.008,.060,.170],akm:[.0166,.006,-.010,.160],smg:[.0188,.026,.005,.150],shotgun:[.0195,.005,.030,.100],recortada:[.0126,.010,.085,.210],bolt:[.0198,.004,.080,.210],twins:[.0137,-.008,.105,.195],revolver:[.0078,-.013,.118,.150]};
const lines=new Map();
export function engraving(kind,plus,color){
 const n=plus>=7?3:plus>=5?2:1,id=kind+n+color+(plus>=9);if(!lines.has(id)){
  const [w,y,a,b]=plates[kind]||plates.carbine,l=[];for(const s of [-1,1])for(let i=0;i<n;i++){const cut=i*.012,g=new T.BoxGeometry(.0012,.0021,b-a-cut);g.translate(s*w,y-(i-(n-1)/2)*.0056,(a+b)/2-cut/2);l.push(g);const e=new T.BoxGeometry(.0012,.0021,.0075);e.rotateX(-.9);e.translate(s*w,y-(i-(n-1)/2)*.0056+.0028,b-cut+.0018);l.push(e)}
  lines.set(id,new T.Mesh(mergeGeometries(l),new T.MeshBasicMaterial({name:'grabado',color})));
 }
 const m=lines.get(id).clone();m.name='grabado';return m;
}
