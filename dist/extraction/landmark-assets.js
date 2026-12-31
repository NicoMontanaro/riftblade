import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
export function landmarkAssets(mats){
 const paint=new T.MeshStandardMaterial({color:0x767f73,roughness:.68,metalness:.45});
 const rust=new T.MeshStandardMaterial({color:0x745245,roughness:.87,metalness:.30});
 const panel=new T.MeshStandardMaterial({color:0x303a3d,roughness:.70,metalness:.27});
 const porcelain=new T.MeshStandardMaterial({color:0xc7c4a5,roughness:.55,metalness:.13});
 function batch(){
  let sets=new Map();
  const add=(g,m,x=0,y=0,z=0,q=null)=>{if(q)g.applyQuaternion(q);g.translate(x,y,z);if(g.index){let next=g.toNonIndexed();g.dispose();g=next}if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!sets.has(m))sets.set(m,[]);sets.get(m).push(g)};
  const box=(m,x,y,z,w,h,d)=>add(softBox(w,h,d),m,x,y,z);
  const cylinder=(m,x,y,z,r,h,n=16,r2=r)=>add(new T.CylinderGeometry(r,r2,h,n),m,x,y,z);
  const rod=(m,a,b,r=.07,n=8)=>{let p=new T.Vector3(...a),q=new T.Vector3(...b),delta=q.clone().sub(p),mid=p.lerp(q,.5);add(new T.CylinderGeometry(r,r,delta.length(),n),m,...mid.toArray(),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()))};
  const done=()=>{let group=new T.Group();for(let [m,arr] of sets){let g=mergeGeometries(arr);arr.forEach(x=>x.dispose());group.add(new T.Mesh(g,m))}return group};
  return {add,box,cylinder,rod,done};
 }
 let a=batch();
 a.cylinder(paint,0,2.0,0,1.35,3.82,20);
 a.cylinder(paint,0,3.99,0,1.12,.28,20,1.35);
 a.cylinder(paint,0,4.15,0,.36,.15,12);
 for(let y of [.11,.36,1.72,3.67])a.cylinder(rust,0,y,0,1.374,.10,20);
 for(let x of [-.43,.43])a.rod(panel,[x,.12,1.30],[x,4.04,1.30],.032,8);
 for(let y=.22;y<3.98;y+=.32)a.rod(panel,[-.43,y,1.35],[.43,y,1.35],.026,8);
 a.rod(rust,[1.14,.4,0],[1.6,.4,0],.16);a.rod(rust,[1.6,.4,0],[1.6,.15,0],.16);
 const tank=a.done();
 a=batch();
 a.rod(rust,[-1.95,3.32,0],[1.95,3.32,0],.22,12);
 for(let x of [-1.4,1.4]){a.rod(panel,[x,0,1.4],[x,3.32,1.4],.075);a.rod(panel,[x,3.28,1.4],[x,3.28,0],.068);a.rod(panel,[x-.32,2.95,1.4],[x,3.34,1.4],.042)}
 for(let x of [-.8,0,.8])a.rod(paint,[x-.07,3.32,0],[x+.07,3.32,0],.245,12);
 const pipe=a.done();
 a=batch();
 const heights=[0,2.2,4.4,6.6,8.8],radii=[1.22,.99,.76,.52,.30];
 let corner=(i,j)=>[radii[i]*(j&1?1:-1),heights[i],radii[i]*(j&2?1:-1)];
 for(let i=0;i<heights.length-1;i++){
  for(let j=0;j<4;j++)a.rod(rust,corner(i,j),corner(i+1,j),.064,6);
  for(let [j,k] of [[0,1],[1,3],[3,2],[2,0]]){a.rod(panel,corner(i,j),corner(i,k),.038,6);a.rod(panel,corner(i,j),corner(i+1,k),.033,6);a.rod(panel,corner(i,k),corner(i+1,j),.033,6)}
 }
 a.box(panel,0,6.61,0,1.35,.11,1.35);
 a.rod(paint,[0,8.8,0],[0,10.2,0],.055);
 for(let h of [8.86,9.5]){a.rod(porcelain,[-.65,h,0],[.65,h,0],.025);for(let x of [-.65,.65])a.rod(porcelain,[x,h-.20,0],[x,h+.20,0],.018)}
 a.rod(panel,[0,7.5,.46],[0,7.5,.91],.045);
 // The bowl looks away from the mast.
 {porcelain.side=T.DoubleSide;a.add(new T.SphereGeometry(.56,24,9,0,Math.PI*2,0,Math.PI*.36),porcelain,0,7.5,1.46,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2));a.rod(panel,[0,7.5,.9],[0,7.5,1.5],.014);a.rod(panel,[0,7.5,1.46],[0,7.5,1.56],.04)}
 const tower=a.done();
 a=batch();
 a.box(paint,0,.62,0,.80,1.24,.72);a.box(panel,0,1.05,.373,.66,.31,.03);a.box(rust,0,.18,.37,.68,.13,.035);
 for(let i=0;i<3;i++){a.rod(porcelain,[-.19+i*.19,1.05,.389],[-.19+i*.19,1.05,.411],.047,10);a.box(panel,-.19+i*.19,.86,.39,.055,.07,.04)}
 a.box(panel,.30,.56,.38,.055,.24,.038);
 for(let y=.30;y<.73;y+=.085)a.box(panel,-.1,y,.38,.42,.021,.025);
 return {Landmark_Tank:tank,Landmark_PipeBridge:pipe,Landmark_RadioTower:tower,Landmark_Control:a.done()};
}
