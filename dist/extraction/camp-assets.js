// Camp props built once and instanced: canvas, rope, timber, sacking and stone.
import * as T from 'three';
import {softBox} from './forms.js?v=165';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
function weave(base,dirt){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let s=4271;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
 g.fillStyle=base;g.fillRect(0,0,256,256);
 for(let i=0;i<38;i++){const x=r()*256,y=r()*256,q=18+r()*52,a=g.createRadialGradient(x,y,1,x,y,q);a.addColorStop(0,dirt);a.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.10+r()*.13;g.fillStyle=a;for(const u of [-256,0,256])for(const v of [-256,0,256]){g.save();g.translate(u,v);g.fillRect(x-q,y-q,q*2,q*2);g.restore()}}
 g.globalAlpha=.045;for(let i=0;i<256;i+=2){g.fillStyle=i%4?'#000':'#fff';g.fillRect(i,0,1,256);g.fillRect(0,i,256,1)}
 g.globalAlpha=.20;g.fillStyle='#1b1a14';g.fillRect(0,126,256,2);g.globalAlpha=1;
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function campAssets(mats){
 const canvasMat=new T.MeshStandardMaterial({map:weave('#74745a','#3d3a28'),roughness:1,side:T.DoubleSide}),sack=new T.MeshStandardMaterial({map:weave('#9a8a68','#54472f'),roughness:1}),roll=new T.MeshStandardMaterial({map:weave('#5d6650','#2f3426'),roughness:1});
 const bark=new T.MeshStandardMaterial({color:0x6b543c,roughness:1}),cut=new T.MeshStandardMaterial({color:0xb99a6c,roughness:1}),rope=new T.MeshStandardMaterial({color:0xa9977a,roughness:1}),stone=new T.MeshStandardMaterial({color:0x77746b,roughness:1}),char=new T.MeshStandardMaterial({color:0x201b18,roughness:1}),iron=new T.MeshStandardMaterial({color:0x4b4f4c,roughness:.72,metalness:.5}),paper=new T.MeshStandardMaterial({color:0xd8cda9,roughness:1});
 const plank=mats.wood||bark,V=(...a)=>new T.Vector3(...a);
 const group=parts=>{const o=new T.Group(),by=new Map();for(const [m,g] of parts){const n=g.index?g.toNonIndexed():g;if(!by.has(m))by.set(m,[]);by.get(m).push(n)}for(const [m,l] of by)o.add(new T.Mesh(mergeGeometries(l),m));return o};
 const rod=(a,b,r=.02,r2=r,n=7)=>{const p=V(...a),q=V(...b),d=q.clone().sub(p),g=new T.CylinderGeometry(r2,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(...p.add(q).multiplyScalar(.5).toArray());return g};
 const box=(w,h,d,x,y,z,ry=0)=>{const g=softBox(w,h,d);g.rotateY(ry);g.translate(x,y,z);return g};
 // Cloth panel between four corners, sagging towards its middle.
 const cloth=(a,b,c,d,sag=.07,n=9)=>{const g=new T.PlaneGeometry(1,1,n,n),p=g.attributes.position,uv=g.attributes.uv,A=V(...a),B=V(...b),C=V(...c),D=V(...d),w=A.distanceTo(B),h=A.distanceTo(D);
  for(let i=0;i<p.count;i++){const u=uv.getX(i),v=uv.getY(i),q=A.clone().lerp(B,u).lerp(D.clone().lerp(C,u),v);q.y-=sag*16*u*(1-u)*v*(1-v)+.012*Math.sin(u*23)*Math.sin(v*3.14);p.setXYZ(i,q.x,q.y,q.z);uv.setXY(i,u*w*.6,v*h*.6)}g.computeVertexNormals();return g};
 const lump=(w,h,d,x,y,z,ry,seed)=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=v=>Math.sign(v)*Math.abs(v)**.55,f=1+.045*Math.sin(a*7+seed)*Math.cos(c*6-seed);p.setXYZ(i,k(a)*w/2*f,k(b)*h/2,k(c)*d/2*f)}g.computeVertexNormals();g.rotateY(ry);g.translate(x,y,z);return g};
 const tent=(w,l,h)=>{const x=w/2,z=l/2,f=.10;return [
  [canvasMat,cloth([-x,0,z],[-x,0,-z],[0,h,-z],[0,h,z])],[canvasMat,cloth([x,0,-z],[x,0,z],[0,h,z],[0,h,-z])],[canvasMat,cloth([-x,0,-z],[x,0,-z],[.01,h,-z-f],[-.01,h,-z-f],.02)],
  [canvasMat,cloth([-x,0,z],[-x*.52,0,z+.24],[-.01,h,z+f],[-.02,h,z+f],.03)],[canvasMat,cloth([x*.52,0,z+.24],[x,0,z],[.02,h,z+f],[.01,h,z+f],.03)],
  [bark,rod([0,0,z+f],[0,h+.12,z+f],.026)],[bark,rod([0,0,-z-f],[0,h+.12,-z-f],.026)],[bark,rod([0,h,-z-f],[0,h,z+f],.02)],
  ...[-1,1].flatMap(s=>[-1,1].flatMap(t=>[[rope,rod([0,h+.06,t*(z+f)],[s*(x+.35),.03,t*(z+.75)],.007)],[bark,rod([s*(x+.35),-.02,t*(z+.75)],[s*(x+.40),.16,t*(z+.80)],.017)]])),
  [roll,box(w*.7,.05,l*.8,0,.03,0)]]};
 const fire=[];for(let i=0;i<11;i++){const a=i/11*6.283,q=.40+.03*Math.sin(i*5);fire.push([stone,lump(.23+.05*Math.sin(i*3),.19,.18,Math.cos(a)*q,.07,Math.sin(a)*q,-a+1.57,i)])}
 fire.push([char,new T.CylinderGeometry(.34,.37,.05,14)]);for(let i=0;i<6;i++){const a=i*1.05;fire.push([i%2?char:bark,rod([Math.cos(a)*.31,.04,Math.sin(a)*.31],[-Math.cos(a)*.03,.36,-Math.sin(a)*.03],.042,.03)])}
 // Tripod and pot over the embers.
 for(let i=0;i<3;i++){const a=i*2.094+.5;fire.push([bark,rod([Math.cos(a)*.66,0,Math.sin(a)*.66],[-Math.cos(a)*.05,1.32,-Math.sin(a)*.05],.02)])}fire.push([rope,rod([0,1.27,0],[0,.90,0],.006)],[iron,(()=>{const g=new T.SphereGeometry(.15,14,8,0,6.284,1.1,2.05);g.translate(0,.80,0);return g})()]);
 const log=[[bark,(()=>{const g=new T.CylinderGeometry(.19,.21,1.9,12,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),f=1+.05*Math.sin(a*5+p.getY(i)*2);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}g.computeVertexNormals();g.rotateZ(Math.PI/2);g.translate(0,.19,0);return g})()],...[-1,1].map(s=>[cut,(()=>{const g=new T.CircleGeometry(.185,12);g.rotateY(s*Math.PI/2);g.translate(s*.956,.19,0);return g})()])];
 const stump=[[bark,(()=>{const g=new T.CylinderGeometry(.20,.235,.38,14,3,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),f=1+.06*Math.sin(a*5+1)+.03*Math.sin(a*9);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}g.computeVertexNormals();g.translate(0,.19,0);return g})()],[cut,(()=>{const g=new T.CircleGeometry(.205,20);g.rotateX(-Math.PI/2);g.translate(0,.379,0);return g})()],...[.07,.125,.17].map(q=>[bark,(()=>{const g=new T.TorusGeometry(q,.0035,4,20);g.rotateX(Math.PI/2);g.translate(0,.380,0);return g})()])];
 const bed=[[roll,lump(.78,.10,1.95,0,.05,0,0,2)],[canvasMat,lump(.50,.15,.27,0,.12,.80,0,5)]];
 const pack=[[roll,lump(.42,.52,.28,0,.26,0,0,3)],[roll,lump(.34,.26,.15,0,.19,.18,0,6)],[canvasMat,(()=>{const g=new T.CylinderGeometry(.09,.09,.48,10);g.rotateZ(Math.PI/2);g.translate(0,.57,0);return g})()],[bark,box(.03,.42,.30,-.12,.28,.01)],[bark,box(.03,.42,.30,.12,.28,.01)]];
 const bags=[];for(let r=0;r<4;r++)for(let i=0;i<4-(r%2);i++)bags.push([sack,lump(.56,.25,.36,-.78+i*.52+(r%2)*.26,.115+r*.215,.02*Math.sin(r*3+i),.06*Math.sin(i*4+r),r*4+i)]);
 for(let i=0;i<4;i++)bags.push([sack,lump(.54,.25,.34,-.78+i*.52,.115,.28,.08*Math.sin(i),i+20)]);
 const barrel=[[iron,(()=>{const g=new T.CylinderGeometry(.29,.29,.88,18,1,true);g.translate(0,.44,0);return g})()],[char,(()=>{const g=new T.CylinderGeometry(.27,.27,.02,18);g.translate(0,.74,0);return g})()],...[.03,.30,.58,.87].map(y=>[iron,(()=>{const g=new T.TorusGeometry(.295,.014,6,18);g.rotateX(Math.PI/2);g.translate(0,y,0);return g})()])];
 const tarp=(w,l,h0,h1)=>[[canvasMat,cloth([-w/2,h0,-l/2],[w/2,h0,-l/2],[w/2,h1,l/2],[-w/2,h1,l/2],.13)],...[-1,1].flatMap(s=>[[bark,rod([s*w/2,0,l/2],[s*w/2,h1+.08,l/2],.028)],[bark,rod([s*w/2,0,-l/2],[s*w/2,h0+.08,-l/2],.028)],[rope,rod([s*w/2,h1,l/2],[s*(w/2+.4),.02,l/2+.75],.007)]])];
 const target=[[bark,rod([0,0,0],[0,1.72,0],.045)],[bark,rod([-.42,1.32,0],[.42,1.32,0],.034)],[sack,lump(.46,.72,.30,0,1.10,0,0,4)],[sack,lump(.25,.29,.25,0,1.60,0,0,7)],[rope,(()=>{const g=new T.TorusGeometry(.20,.017,6,16);g.rotateX(Math.PI/2);g.scale(1.16,1,.80);g.translate(0,.98,0);return g})()]];
 const table=[[plank,box(1.5,.05,.85,0,.80,0)],...[-1,1].flatMap(s=>[-1,1].map(t=>[bark,rod([s*.66,0,t*.34],[s*.62,.79,t*.32],.028)])),[paper,box(.74,.006,.52,-.12,.829,.02,.12)],[paper,box(.3,.007,.2,.46,.83,-.14,-.4)],[iron,rod([.42,.83,.22],[.42,1.03,.22],.05,.035)],[iron,box(.22,.13,.15,-.60,.89,-.24)]];
 // Low fence: stakes and what was cut from the scrub, woven between them.
 const cerca=[];for(let i=0;i<5;i++)cerca.push([bark,rod([-1.15+i*.575,-.05,.02*Math.sin(i*3)],[-1.15+i*.575+.04*Math.sin(i*5),.92+.1*Math.sin(i*4),0],.032,.026)]);
 for(let r=0;r<7;r++)for(let i=0;i<4;i++){const x=-1.15+i*.575,s=(i+r)%2?1:-1;cerca.push([r%3?bark:cut,rod([x-.06,.12+r*.105+.02*Math.sin(i*7+r),s*.035],[x+.635,.12+r*.105+.03*Math.sin(i*5+r*2),-s*.035],.017,.012,6)])}
 // Trodden earth that fades into the surrounding field.
 const gc=document.createElement('canvas');gc.width=gc.height=256;{const g=gc.getContext('2d');let s=977;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;for(let i=0;i<420;i++){const a=r()*6.283,q=Math.sqrt(r())*84,x=128+Math.cos(a)*q,y=128+Math.sin(a)*q,w=12+r()*26,v=Math.round(r()*26),d=g.createRadialGradient(x,y,0,x,y,w);d.addColorStop(0,`rgba(${104+v},${88+v},${66+v},.20)`);d.addColorStop(1,`rgba(${104+v},${88+v},${66+v},0)`);g.fillStyle=d;g.fillRect(0,0,256,256)}for(let i=0;i<900;i++){const a=r()*6.283,q=Math.sqrt(r())*92;g.fillStyle=r()<.5?'rgba(58,48,36,.45)':'rgba(150,136,110,.38)';g.fillRect(128+Math.cos(a)*q,128+Math.sin(a)*q,1+r()*1.6,1+r()*1.6)}}
 const gt=new T.CanvasTexture(gc);gt.colorSpace=T.SRGBColorSpace;gt.anisotropy=4;const ground=new T.PlaneGeometry(15,15);ground.rotateX(-Math.PI/2);const dirt=new T.MeshStandardMaterial({map:gt,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1});
 const models={Camp_Ground:[[dirt,ground]],Camp_Tent:tent(1.95,2.45,1.55),Camp_Fire:fire,Camp_Log:log,Camp_Stump:stump,Camp_Bedroll:bed,Camp_Pack:pack,Camp_Sandbags:bags,Camp_Barrel:barrel,Camp_Tarp:tarp(2.7,2.2,1.05,1.75),Camp_Command:tarp(4.8,3.8,2.35,2.6),Camp_Target:target,Camp_Table:table,Camp_Cerca:cerca};
 return Object.fromEntries(Object.entries(models).map(([k,v])=>[k,group(v)]));
}
// Flames, smoke and one shared light that follows the nearest burning fire.
export function campFires(scene,sites,wrecks=[]){
 const cv=document.createElement('canvas');cv.width=64;cv.height=128;{const g=cv.getContext('2d');for(let i=0;i<26;i++){const t=i/25,y=114-t*100,w=(1-t)**.75*23*Math.min(1,.45+t*3),a=g.createRadialGradient(32,y,0,32,y,Math.max(2,w));a.addColorStop(0,`rgba(255,${Math.round(225-95*t)},${Math.round(130-105*t)},.30)`);a.addColorStop(1,'rgba(255,70,10,0)');g.fillStyle=a;g.fillRect(0,0,64,128)}}
 const flame=new T.CanvasTexture(cv);flame.colorSpace=T.SRGBColorSpace;
 const sv=document.createElement('canvas');sv.width=sv.height=64;{const g=sv.getContext('2d'),a=g.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'rgba(120,118,112,.55)');a.addColorStop(1,'rgba(120,118,112,0)');g.fillStyle=a;g.fillRect(0,0,64,64)}
 const puff=new T.CanvasTexture(sv),light=new T.PointLight(0xff9440,0,11,1.7);light.position.y=.9;scene.add(light);
 const spots=sites.flatMap(c=>c.props.filter(p=>p[0]==='Camp_Fire'||p[0]==='Camp_Barrel').map(p=>({id:c.id,x:c.x+p[1],z:c.z+p[2],y:p[0]==='Camp_Barrel'?.74:.10,group:null}))).concat(wrecks.map(w=>({...w,wreck:true,y:1.15,group:null})));
 const mount=s=>{
  s.group=new T.Group();s.group.position.set(s.x,s.y,s.z);s.flames=[];s.smoke=[];
  for(let i=0;i<5;i++){const m=new T.Sprite(new T.SpriteMaterial({map:flame,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.center.set(.5,.08);s.flames.push(m);s.group.add(m)}
  for(let i=0;i<5;i++){const m=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false}));s.smoke.push(m);s.group.add(m)}
  scene.add(s.group);return s;
 };
 spots.forEach(mount);const towns=new Map();
 return function update(state,time,p){
  for(const f of state.townFires||[])if(!towns.has(f.id)){const s=mount({id:f.id,x:f.x,z:f.z,y:.10,town:true});towns.set(f.id,s);spots.push(s)}
  let best=null,near=24;
  for(const s of spots){
   const camp=state.camps?.find(c=>c.id===s.id),lit=s.town?state.mode==='raid'&&state.townFires?.find(f=>f.id===s.id)?.burning:s.wreck||s.id==='base'||state.mode==='raid'&&(camp?.burning??(camp?.occupied||camp?.cleared)),d=Math.hypot(s.x-p.x,s.z-p.z);s.group.visible=!!lit&&d<62;if(!s.group.visible)continue;
   if(d<near){near=d;best=s}
   s.flames.forEach((m,i)=>{const a=i*2.4,f=.5+.5*Math.sin(time*(7.3+i*1.9)+i*4+s.x);m.position.set(Math.cos(a)*.10*(i>0),0,Math.sin(a)*.10*(i>0));m.scale.set(.34+.07*f,.52+.30*f+(i?0:.20),1);m.material.rotation=.09*Math.sin(time*(3.1+i)+i);m.material.opacity=.62+.28*f});
   s.smoke.forEach((m,i)=>{const t=(time*.21+i/5)%1;m.position.set(.35*t*Math.sin(time*.4+i)+.55*t*t,.75+3.1*t,.25*t);m.scale.setScalar(.35+1.35*t);m.material.opacity=.42*Math.min(1,t*5)*(1-t)});
  }
  if(best){light.position.set(best.x,best.y+.75,best.z);light.intensity=(17+3*Math.sin(time*11)+2*Math.sin(time*17.3))*Math.min(1,(24-near)/8)}else light.intensity=0;
 };
}
