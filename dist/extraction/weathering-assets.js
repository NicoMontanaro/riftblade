import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
export function weatheringAssets(mats){
 let seed=911;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 function merge(geos,mat){
  let plain=geos.map(g=>{if(!g.index)return g;let r=g.toNonIndexed();g.dispose();return r});
  let result=mergeGeometries(plain);plain.forEach(g=>g.dispose());return new T.Mesh(result,mat)
 }
 function chunk(x,y,z,w,h,d){let g=new T.IcosahedronGeometry(1,0),p=g.attributes.position;for(let i=0;i<p.count;i++){let a=p.getX(i),b=p.getY(i),c=p.getZ(i),f=.84+.14*Math.sin(a*11+b*3+c*7);p.setXYZ(i,a*w*f,b*h*f,c*d*f)}g.rotateY(rnd()*Math.PI*2);g.translate(x,y,z);g.computeVertexNormals();return g}
 let rubble=new T.Group(),concrete=[],brick=[];
 for(let i=0;i<27;i++){let a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*.8,x=Math.cos(a)*r,z=Math.sin(a)*r*.72,size=.05+rnd()*.15,high=size*(.6+rnd()*.55);(i%6===0?brick:concrete).push(chunk(x,high*.8,z,size*1.35,high,size*.98))}
 for(let i=0;i<3;i++){let a=i*2.4;concrete.push(chunk(Math.cos(a)*.28,.11,Math.sin(a)*.25,.30,.15,.20))}
 rubble.add(merge(concrete,mats.concrete),merge(brick,mats.brick));
 let patch=new T.Group(),n=20,vertices=[0,0,0],uv=[.5,.5],index=[];for(let i=0;i<=n;i++){let a=i/n*2*Math.PI,r=.8+rnd()*.27;vertices.push(Math.cos(a)*r,0,Math.sin(a)*r*.7);uv.push(.5+Math.cos(a)*r*.5,.5+Math.sin(a)*r*.5);if(i<n)index.push(0,i+2,i+1)}
 let pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(vertices,3));pg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));pg.setIndex(index);pg.computeVertexNormals();patch.add(new T.Mesh(pg,mats.trail));
 let pipe=new T.Group(),metal=[],collars=[];let g=new T.CylinderGeometry(.075,.075,3.05,10);g.translate(0,1.56,.12);metal.push(g);
 for(let y of [.28,1.35,2.85]){let c=new T.CylinderGeometry(.092,.092,.10,10);c.translate(0,y,.12);collars.push(c);let q=softBox(.18,.09,.20);q.translate(0,y,.03);metal.push(q)}
 let joint=new T.CylinderGeometry(.075,.075,.24,10);joint.rotateX(Math.PI/2);joint.translate(0,3.13,.02);metal.push(joint);
 pipe.add(merge(metal,mats.metal),merge(collars,mats.ochre));
 let cable=new T.Group(),wires=[];for(let z of [-.20,.19]){let points=[];for(let i=0;i<=12;i++){let t=i/12;points.push(new T.Vector3(-9.1+18.2*t,-.95*Math.sin(Math.PI*t),z))}let path=new T.CatmullRomCurve3(points);wires.push(new T.TubeGeometry(path,16,.025,5,false))}
 cable.add(merge(wires,mats.dark));
 return {Weather_Rubble:rubble,Weather_GravelPatch:patch,Weather_Pipe:pipe,Weather_Cable:cable}
}
