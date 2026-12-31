import * as T from 'three';
import {softBox} from './forms.js?v=165';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {vehicleAssets} from './vehicles.js?v=165';
// Original mesh props. Shared material batches are instanced by 24m cell.
export function urbanAssets(mats){
 const material=(c,r=.8,m=.05)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const paint=material(0x6a7469,.60,.35),rubber=material(0x1a2020,.95),rim=material(0x7c8582,.48,.52),glass=material(0x344b51,.28,.43),rust=material(0x885e44,.92),head=material(0xb8b6a0,.32),tail=material(0x9e382c,.55),leaf=material(0x6c7f42,1);
 const groups={};
 function builder(){let parts=new Map();return {
   add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);if(g.index){let a=g.toNonIndexed();g.dispose();g=a}if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);return g},
   box(m,w,h,d,x,y,z,rx=0,ry=0,rz=0){return this.add(softBox(w,h,d),m,x,y,z,rx,ry,rz)},
   cyl(m,r1,r2,h,x,y,z,rx=0,ry=0,rz=0,n=12){return this.add(new T.CylinderGeometry(r1,r2,h,n),m,x,y,z,rx,ry,rz)},
   done(){let group=new T.Group();for(let [m,arr] of parts){let g=mergeGeometries(arr);arr.forEach(a=>a.dispose());if(g)group.add(new T.Mesh(g,m))}return group}
 }}
 Object.assign(groups,vehicleAssets());
 let b=builder(),shape=new T.Shape();shape.moveTo(-.32,0);shape.lineTo(.32,0);shape.lineTo(.29,.20);shape.lineTo(.12,.64);shape.lineTo(.12,.88);shape.lineTo(-.12,.88);shape.lineTo(-.12,.64);shape.lineTo(-.29,.2);shape.closePath();
 let bg=new T.ExtrudeGeometry(shape,{depth:2.25,bevelEnabled:false});bg.translate(0,0,-1.125);b.add(bg,mats.concrete);
 for(let z of [-.78,-.24,.30,.84])for(let side of [-1,1]){b.box(mats.ochre,.012,.16,.24,side*.12,.77,z);b.box(rubber,.015,.16,.11,side*.125,.77,z+.10)}
 groups.Urban_Barrier=b.done();
 let l=builder();l.cyl(mats.metal,.075,.10,3.45,0,1.725,0,0,0,0,8);l.cyl(mats.concrete,.18,.20,.14,0,.07,0);
 l.cyl(mats.metal,.035,.035,.75,.31,3.55,0,0,0,Math.PI/2,8);l.box(rubber,.44,.10,.26,.60,3.54,0,0,0,-.09);l.box(mats.lamp,.31,.03,.20,.60,3.48,0);
 groups.Urban_Lamp=l.done();
 let vent=builder();vent.box(mats.metal,1.4,.22,1.0,0,.11,0);vent.cyl(rim,.47,.52,.24,0,.35,0,0,0,0,16);vent.cyl(rubber,.39,.39,.025,0,.485,0);
 for(let i=0;i<7;i++){let a=i*Math.PI*2/7;vent.box(rim,.08,.025,.44,Math.sin(a)*.18,.51,Math.cos(a)*.18,0,a)}
 groups.Urban_Vent=vent.done();
 let weeds=builder();
 for(let i=0;i<14;i++){let a=i*2.399,x=Math.cos(a)*.35,z=Math.sin(a)*.3,h=.12+i%4*.075;let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x-.035,0,z,x+.035,0,z,x+.045,h,z+.08],3));g.computeVertexNormals();weeds.add(g,leaf)}
 leaf.side=T.DoubleSide;groups.Urban_Weeds=weeds.done();
 return groups;
}
