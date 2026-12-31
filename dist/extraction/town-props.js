// What the neighbours put up in a freed place: hearth and logs, washing on a
// line, market stalls, lights over the fire, the long table and the bunting.
import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {logs,FLAGS} from './town.js?v=164';
// Small things built from boxes, balls and rods, merged by material.
export function propKit(){
 const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.9,...o}),M={wood:mat(0x77573a),dark:mat(0x4b3626),rope:mat(0xa89a78),sack:mat(0xb29a6c,{roughness:1}),iron:mat(0x555b58,{roughness:.55,metalness:.5}),tomato:mat(0xb5382a,{roughness:.5}),squash:mat(0xc9862f,{roughness:.6}),leaf:mat(0x55753a),root:mat(0x7a5a41),fish:mat(0x9aa5a3,{roughness:.35,metalness:.25}),glass:mat(0x58724f,{roughness:.2}),cream:mat(0xd9cfb4,{side:T.DoubleSide}),red:mat(0x9c3f33,{side:T.DoubleSide}),green:mat(0x4d6b4c,{side:T.DoubleSide}),blue:mat(0x5d7f98,{side:T.DoubleSide}),sky:mat(0x74acdf,{side:T.DoubleSide}),white:mat(0xf1efe6,{side:T.DoubleSide}),rust:mat(0x8a5f3f,{side:T.DoubleSide}),olive:mat(0x6d7350,{side:T.DoubleSide}),amber:mat(0x7a4a1e,{roughness:.2}),clear:mat(0xc9d6d2,{roughness:.1,transparent:true,opacity:.45}),meat:mat(0x6b2a24,{roughness:.6})};
 const bulb=new T.MeshStandardMaterial({color:0xfff0cf,emissive:0xffb95a,emissiveIntensity:0});
 const kit=()=>{const by=new Map(),add=(m,g)=>{g.deleteAttribute?.('uv');if(g.index)g=g.toNonIndexed();if(!by.has(m))by.set(m,[]);by.get(m).push(g)};
  return {box(m,w,h,d,x,y,z,ry=0,rx=0,rz=0){const g=softBox(w,h,d);g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);add(m,g)},
   ball(m,r,x,y,z,sy=1,sx=1){const g=new T.SphereGeometry(r,10,7);g.scale(sx,sy,1);g.translate(x,y,z);add(m,g)},
   rod(m,a,b,r,r2=r){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),g=new T.CylinderGeometry(r2,r,v.length(),8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);add(m,g)},
   sag(m,a,b,drop,r=.008){let last=a;for(let i=1;i<=8;i++){const u=i/8,q=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-4*drop*u*(1-u),a[2]+(b[2]-a[2])*u];this.rod(m,last,q,r);last=q}},
   shape(m,pts,x,y,z,ry=0){const g=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))));g.rotateY(ry);g.translate(x,y,z);add(m,g)},
   done(){const o=new T.Group();for(const [m,l] of by){const q=new T.Mesh(l.length>1?mergeGeometries(l):l[0],m);q.castShadow=q.receiveShadow=true;o.add(q)}return o}}};
 const rnd=n=>{let s=n*7919%2147483647;return()=>(s=s*16807%2147483647)/2147483647};
 return {M,bulb,kit,rnd};
}
export function townProps(scene,models){
 const {M,bulb,kit,rnd}=propKit();
 function stall(k,a,b){
  for(const x of [-1.3,1.3])for(const z of [-.95,.95])k.rod(M.wood,[x,0,z],[x,z>0?2.12:2.42,z],.045);
  for(const z of [-.95,.95])k.rod(M.wood,[-1.42,z>0?2.12:2.42,z],[1.42,z>0?2.12:2.42,z],.035);
  // Striped awning, with a valance to the street.
  for(let i=0;i<9;i++){const x=-1.44+(i+.5)*.32,m=i%2?a:b;k.box(m,.32,.02,2.32,x,2.27,.05,0,.155);k.shape(m,[[-.16,0],[.16,0],[.16,-.15],[0,-.24],[-.16,-.15]],x,2.09,1.205)}
  k.box(M.wood,2.3,.05,.78,0,.90,.35);for(let i=0;i<4;i++)k.box(i%2?M.wood:M.dark,2.24,.19,.03,0,.14+i*.21,.70);for(const x of [-1.1,1.1])for(const z of [.05,.66])k.box(M.wood,.07,.88,.07,x,.44,z);
 }
 const crate=(k,x,z,fill)=>{for(const s of [-1,1]){k.box(M.wood,.56,.12,.02,x,.985,z+s*.21);k.box(M.wood,.02,.12,.42,x+s*.28,.985,z)}k.box(M.dark,.54,.02,.4,x,.94,z);fill(x,z)};
 const make={
  fogon(q,r){const g=new T.Group();for(const [name,x,y,z,ry] of logs(q)){const m=models[name]?.clone();if(!m)continue;m.position.set(x-q.x,0,z-q.z);m.rotation.y=-ry;m.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});g.add(m)}g.world=true;return g},
  ropa(q,r){const k=kit();for(const s of [-1,1]){k.rod(M.wood,[s*2.1,0,0],[s*2.1,1.92,0],.05,.04);k.rod(M.wood,[s*2.1-.22,1.8,0],[s*2.1+.22,1.8,0],.022)}k.sag(M.rope,[-2.1,1.84,0],[2.1,1.84,0],.09);const g=k.done();g.cloth=[];
   const list=[['cream','sheet'],['blue','shirt'],['red','shirt'],['olive','pants'],['white','shirt'],['rust','towel']];
   list.forEach(([m,t],i)=>{const x=-1.68+i*.66+r()*.06,u=(x+2.1)/4.2,y=1.835-.36*u*(1-u),p=t==='shirt'?[[-.17,0],[.17,0],[.34,-.14],[.27,-.25],[.18,-.19],[.19,-.62],[-.19,-.62],[-.18,-.19],[-.27,-.25],[-.34,-.14]]:t==='pants'?[[-.18,0],[.18,0],[.22,-.86],[.05,-.86],[0,-.34],[-.05,-.86],[-.22,-.86]]:t==='sheet'?[[-.30,0],[.30,0],[.30,-.95],[-.30,-.95]]:[[-.17,0],[.17,0],[.17,-.55],[-.17,-.55]];
    const c=new T.Mesh(new T.ShapeGeometry(new T.Shape(p.map(v=>new T.Vector2(...v)))),M[m]);c.position.set(x,y,0);c.castShadow=c.receiveShadow=true;g.add(c);g.cloth.push(c)});return g},
  huerta(q,r){const k=kit();stall(k,M.red,M.cream);
   crate(k,-.80,.36,(x,z)=>{for(let i=0;i<14;i++)k.ball(M.tomato,.055,x-.2+(i%5)*.1+r()*.02,1.0+(i>9?.07:0),z-.12+Math.floor(i%10/5)*.13+r()*.02,.9)});
   crate(k,-.16,.36,(x,z)=>{for(let i=0;i<5;i++)k.ball(M.squash,.10,x-.16+(i%3)*.16,1.03,z-.09+(i>2?.18:0),.75)});
   for(let i=0;i<6;i++){const x=.24+i*.07;k.rod(M.root,[x,.955,.14],[x+.02,.955,.56],.038,.018)}
   for(let i=0;i<4;i++){const x=.80+i*.09;k.ball(M.fish,.045,x,.95,.34,.55,1);k.box(M.fish,.012,.05,.26,x,.95,.36);k.shape(M.fish,[[0,0],[.05,.05],[.05,-.05]],x,.95,.51,Math.PI/2)}
   for(const [x,z] of [[-1.0,-.55],[.95,-.6]]){k.ball(M.sack,.24,x,.22,z,1.05);k.ball(M.leaf,.17,x,.44,z,.5)}for(let i=0;i<4;i++)k.ball(M.leaf,.10,.62+.08*(i%2),1.96-.06*i,.92,1.3);return k.done()},
  almacen(q,r){const k=kit();stall(k,M.green,M.cream);
   for(let i=0;i<5;i++){const x=-.95+i*.13;k.rod(M.glass,[x,.925,.2],[x,1.10,.2],.038);k.rod(M.glass,[x,1.10,.2],[x,1.19,.2],.016,.013)}
   k.box(M.olive,.34,.17,.22,-.10,1.01,.38,.1);k.box(M.olive,.34,.17,.22,.30,1.01,.34,-.15);k.box(M.iron,.30,.10,.2,-.06,1.145,.38,.3);for(let i=0;i<6;i++)k.rod(M.iron,[.62+(i%3)*.12,.925,.24+(i>2?.14:0)],[.62+(i%3)*.12,1.03,.24+(i>2?.14:0)],.047);
   k.box(M.wood,.6,.4,.42,-.85,.2,-.6,.15);k.box(M.dark,.5,.34,.4,-.84,.57,-.6,-.1);k.ball(M.sack,.25,.9,.23,-.58,1.05);k.rod(M.rope,[1.24,2.02,.6],[1.24,1.72,.6],.03,.045);k.rod(M.iron,[-1.24,2.05,.5],[-1.24,1.8,.5],.05,.07);return k.done()},
  luces(q,r,lv){const k=kit(),P=[[-2.6,-2.6],[2.6,-2.6],[2.6,2.6],[-2.6,2.6]];for(const [x,z] of P)k.rod(M.wood,[x,0,z],[x,2.72,z],.05,.036);const bulbs=[];
   for(let i=0;i<4;i++){const a=[P[i][0],2.64,P[i][1]],c=P[(i+1)%4],b=[c[0],2.64,c[1]];if(i!==2||true)k.sag(M.dark,a,b,.26);for(let j=1;j<8;j+=2){const u=j/8;bulbs.push([a[0]+(b[0]-a[0])*u,2.64-1.04*u*(1-u)-.05,a[2]+(b[2]-a[2])*u])}
    if(lv>=FLAGS)for(let j=1;j<16;j++){const u=j/16,ry=i%2?Math.PI/2:0;k.shape(j%2?M.sky:M.white,[[-.09,0],[.09,0],[0,-.2]],a[0]+(b[0]-a[0])*u,2.63-1.04*u*(1-u),a[2]+(b[2]-a[2])*u,ry)}}
   k.sag(M.dark,[-2.6,2.64,-2.6],[2.6,2.64,2.6],.3);k.sag(M.dark,[2.6,2.64,-2.6],[-2.6,2.64,2.6],.3);const g=k.done(),geo=mergeGeometries(bulbs.map(b=>{const s=new T.SphereGeometry(.05,8,6);s.translate(...b);return s}));g.add(new T.Mesh(geo,bulb));return g},
  mesa(q,r){const k=kit();for(let i=0;i<4;i++)k.box(i%2?M.wood:M.dark,2.5,.05,.19,0,.755,-.3+i*.2);for(const x of [-.95,.95]){k.box(M.wood,.08,.73,.6,x,.365,0);for(const s of [-1,1])k.box(M.wood,.08,.44,.3,x,.22,s*.82)}k.box(M.wood,1.9,.07,.06,0,.3,0);for(const s of [-1,1])k.box(M.wood,2.2,.05,.38,0,.455,s*.82);
   k.rod(M.iron,[-.2,.78,0],[-.2,.95,0],.15,.17);for(let i=0;i<5;i++){const x=-1+i*.48,z=i%2?.22:-.22;k.rod(M.cream,[x,.78,z],[x,.80,z],.10,.12);k.rod(M.glass,[x+.17,.78,z],[x+.17,.87,z],.03,.035)}k.box(M.sack,.3,.08,.12,.62,.82,.02,.4);return k.done()}};
 const made=new Map();
 return (towns,p,time,dark)=>{
  bulb.emissiveIntensity=2.4*Math.max(0,Math.min(1,(dark-.25)*2.5));const seen=new Set();
  for(const id in towns||{}){const t=towns[id];for(const {q} of t.built){
   const lv=q.kind==='luces'&&t.level>=FLAGS?FLAGS:0,key=id+'|'+q.kind+'|'+lv;seen.add(key);let g=made.get(key);const d=Math.hypot(q.x-p.x,q.z-p.z);
   if(!g){if(d>95)continue;g=make[q.kind](q,rnd(1+Math.round(Math.abs(q.x*31+q.z*17))),lv);g.position.set(q.x,0,q.z);if(!g.world)g.rotation.y=-q.yaw;scene.add(g);made.set(key,g)}
   g.visible=d<95;if(g.visible&&g.cloth&&d<40)g.cloth.forEach((c,i)=>{c.rotation.x=.07+.10*Math.sin(time*1.25+i*.9+q.x)+.04*Math.sin(time*3.1+i)})}}
  for(const [k,g] of made)if(!seen.has(k)){scene.remove(g);g.traverse(n=>{if(n.isMesh&&!g.world)n.geometry.dispose()});made.delete(k)}
 };
}
