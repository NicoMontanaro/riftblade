// Boats that move, drawn a touch behind the simulation so that they glide at
// any refresh rate, and the wake each one leaves.
import * as T from 'three';
import {SURFACE,tide,level} from './relief.js?v=151';
import {shapes,waterline,N} from './hulls.js?v=151';
// Water and floating plants give way inside a hull: up to three boats near the
// viewer, each as centre, heading and half sizes.
const hulls={value:[0,1,2].map(()=>new T.Vector4(0,-9999,0,1))},sizes={value:[0,1,2].map(()=>new T.Vector2(1,0))},edges={value:new Float32Array(N*3)};
// Height of each deck over the ground plane, and its cut by the water.
const Y={Bote:-.12,Lancha:-.18},cut=Object.fromEntries(Object.keys(shapes).map(k=>[k,waterline(shapes[k],SURFACE-Y[k]+.02)]));
export function parts(material,spare=0){
 if(!material||material.userData.parts)return;material.userData.parts=true;const inner=material.onBeforeCompile,key=material.customProgramCacheKey?.bind(material);
 material.onBeforeCompile=(sh,r)=>{inner?.call(material,sh,r);sh.uniforms.riftHulls=hulls;sh.uniforms.riftSizes=sizes;sh.uniforms.riftEdges=edges;
  sh.vertexShader='varying vec2 riftHullAt;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 hullAt=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    hullAt=instanceMatrix*hullAt;
   #endif
   riftHullAt=(modelMatrix*hullAt).xz;`);
  sh.fragmentShader='varying vec2 riftHullAt;uniform vec4 riftHulls[3];uniform vec2 riftSizes[3];uniform float riftEdges['+N*3+'];\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   for(int i=0;i<3;i++){vec2 d=riftHullAt-riftHulls[i].xy,h=riftHulls[i].zw;float t=(d.x*h.x-d.y*h.y)/riftSizes[i].x,q=abs(d.x*h.y+d.y*h.x);if(abs(t)<.985){float u=(t+1.)*.5*${(N-1).toFixed(1)};int j=int(u);if(q<mix(riftEdges[i*${N}+j],riftEdges[i*${N}+j+1],fract(u))-riftSizes[i].y+${spare.toFixed(2)})discard;}}`)};
 material.customProgramCacheKey=()=>(key?key():'')+'|hull'+spare;material.needsUpdate=true;
}
export function boatProps(scene,models){
 const made=new Map(),foam=new T.MeshBasicMaterial({color:0xdfe8df,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});let last=0,puffMap=null;
 const puffs=o=>{if(o.puffs)return o.puffs;if(!puffMap){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),a=g.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'rgba(255,255,255,.9)');a.addColorStop(.5,'rgba(255,255,255,.4)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,64,64);puffMap=new T.CanvasTexture(c)}
  return o.puffs=Array.from({length:18},(_,i)=>{const fire=i<7,m=new T.Sprite(new T.SpriteMaterial({map:puffMap,color:fire?0xe8590c:0x1d1c1b,transparent:true,depthWrite:false,fog:!fire,blending:fire?T.AdditiveBlending:T.NormalBlending}));m.userData={fire,at:i/18*3.1};m.renderOrder=fire?4:3;scene.add(m);return m})};
 // The drum is gone and everything is black with soot.
 const char=o=>{if(o.charred)return;o.charred=true;o.g.traverse(n=>{if(!n.isMesh)return;if(n.material.name==='nafta'){n.visible=false;return}n.material=n.material.clone();n.material.color.multiplyScalar(.32)})};
 // Smoke when she is hurt, flames while she goes down.
 const burn=(o,b)=>{
  const down=b.sunk!==undefined,on=down||b.hp<160;if(!on&&!o.puffs)return;if(down&&b.sunk>.12)char(o);const out=down?Math.max(0,1-Math.max(0,b.sunk-8)/5):.55,s=Math.sin(o.yaw),c=-Math.cos(o.yaw);
  puffs(o).forEach((m,i)=>{const f=m.userData.fire,life=f?.7:2.6,t=(((o.t+m.userData.at)%life+life)%life)/life,q=f||!down?-1.9+(i%3-1)*.5:-1.6+(i%5)*.8,w=((i*7)%5-2)*.16;m.visible=on&&o.g.visible&&(down||!f);if(!m.visible)return;m.position.set(o.x+s*q-c*w+.5*t*t,.55+(f?.9:3.4)*t,o.z+c*q+s*w);m.scale.setScalar(f?1.7*(1-t*.55):1.1+3.1*t);m.material.opacity=out*(f?.42*(1-t*.8):.85*Math.sin(Math.PI*Math.min(1,t*1.1+.12)))})};
 // Two thin arms that open behind the hull.
 const wake=(L,W)=>{const g=new T.BufferGeometry(),p=[];for(const q of [-1,1])p.push(q*W*.35,0,-L*.38,q*W*.52,0,L*.45,q*W*.60,0,L*.45, q*W*.52,0,L*.45,q*W*1.45,0,L*1.7,q*W*.60,0,L*.45);g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.Mesh(g,foam.clone());m.renderOrder=2;return m};
 return (list,viewer,alpha=1)=>{
  const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-last));last=now;
  for(const b of list){
   let o=made.get(b);const big=!!b.crew;
   if(!o){const src=models[big?'Lancha':'Bote'];if(!src)continue;const g=src.clone();g.traverse(n=>{if(n.isMesh){n.castShadow=n.receiveShadow=true}});const w=wake(big?6.2:3.9,big?2.2:1.15);scene.add(g,w);made.set(b,o={g,w,x:b.x,z:b.z,yaw:b.yaw,t:b.x})}
   o.g.visible=o.w.visible=Math.hypot(b.x-viewer.x,b.z-viewer.z)<150;
   if(Math.hypot(b.x-o.x,b.z-o.z)>4){o.x=b.x;o.z=b.z;o.yaw=b.yaw}
   // Those that carry somebody go exactly with them.
   if(viewer.boat===b||big&&b.drawn){const p=b.drawn||b;o.x=p.x;o.z=p.z;o.yaw=p.yaw}else{const k=1-Math.exp(-dt*12);o.x+=(b.x-o.x)*k;o.z+=(b.z-o.z)*k;o.yaw+=Math.atan2(Math.sin(b.yaw-o.yaw),Math.cos(b.yaw-o.yaw))*(1-Math.exp(-dt*7))}
   o.t+=dt;const v=b.speed||0,lift=big?.05*Math.min(1,v/5):0,gone=b.sunk===undefined?0:Math.min(1,Math.max(0,b.sunk-1.2)/9);
   o.g.position.set(o.x,tide.rise+(big?Y.Lancha:Y.Bote)+(b.crew?.02:.008)*Math.sin(o.t*1.7)-2.3*gone*gone,o.z);o.g.rotation.set(lift+.30*Math.min(1,gone*2.2)+.008*Math.sin(o.t*1.3),-o.yaw,(big?.012:.020)*Math.sin(o.t*1.1)-(b.w||0)*.05,'YXZ');
   o.w.position.set(o.x,level()+.014,o.z);o.w.rotation.y=-o.yaw;o.w.scale.set(1,1,.4+.6*Math.min(1,v/4));o.w.material.opacity=.34*Math.min(1,Math.max(0,v-.5)/4);if(big)burn(o,b);
  }
  const near=list.filter(b=>made.has(b)&&b.sunk===undefined).sort((a,b)=>Math.hypot(a.x-viewer.x,a.z-viewer.z)-Math.hypot(b.x-viewer.x,b.z-viewer.z));
  for(let i=0;i<3;i++){const b=near[i],o=b&&made.get(b);if(!o){hulls.value[i].set(0,-9999,0,1);continue}hulls.value[i].set(o.x,o.z,Math.sin(o.yaw),Math.cos(o.yaw));const k=b.crew?'Lancha':'Bote';sizes.value[i].set(shapes[k].L/2,shapes[k].wall*.6);edges.value.set(cut[k],i*N)}
  for(const [b,o] of made)if(!list.includes(b)){scene.remove(o.g,o.w);for(const m of o.puffs||[]){scene.remove(m);m.material.dispose()}o.w.geometry.dispose();o.w.material.dispose();made.delete(b)}
 };
}
let made=null;
// One paddle, held only by whoever is aboard. Its shaft runs down from the origin.
export function paddle(){
 if(made)return made;const g=new T.Group(),wood=new T.MeshStandardMaterial({color:0x8a5f38,roughness:.78}),pale=new T.MeshStandardMaterial({color:0xa77a4a,roughness:.72});
 const shaft=new T.Mesh(new T.CylinderGeometry(.0145,.0155,1.10,10),wood);shaft.position.y=-.50;const grip=new T.Mesh(new T.CapsuleGeometry(.017,.075,4,8),wood);grip.rotation.z=Math.PI/2;grip.position.y=.05;
 const s=new T.Shape();s.moveTo(-.016,0);s.bezierCurveTo(-.03,-.07,-.082,-.12,-.082,-.24);s.bezierCurveTo(-.082,-.38,-.06,-.44,0,-.45);s.bezierCurveTo(.06,-.44,.082,-.38,.082,-.24);s.bezierCurveTo(.082,-.12,.03,-.07,.016,0);
 const blade=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1,curveSegments:8}),pale);blade.position.set(0,-1.0,-.007);
 g.add(shaft,grip,blade);g.traverse(n=>{if(n.isMesh)n.castShadow=true});return made=g;
}
