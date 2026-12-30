// The image in its shrine, the light of the candles, and the marks of an
// attack: flames at the chapel door, soot, or an empty niche until it is mended.
import * as T from 'three';
import {virgin} from './faith-assets.js?v=156';
import {sites} from './chapels.js?v=156';
export function faithProps(scene){
 const image=virgin(),g=sites.gruta,r=sites.roque;image.scale.setScalar(1.12);image.position.set(g.x,.92,g.z+.72);image.rotation.y=Math.PI;image.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});scene.add(image);
 const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 const glowMap=paint(64,64,q=>{const a=q.createRadialGradient(32,32,1,32,32,31);a.addColorStop(0,'rgba(255,214,140,.9)');a.addColorStop(.35,'rgba(255,180,90,.28)');a.addColorStop(1,'rgba(255,160,70,0)');q.fillStyle=a;q.fillRect(0,0,64,64)});
 const flameMap=paint(64,128,q=>{for(let i=0;i<26;i++){const t=i/25,y=114-t*100,w=(1-t)**.75*23*Math.min(1,.45+t*3),a=q.createRadialGradient(32,y,0,32,y,Math.max(2,w));a.addColorStop(0,`rgba(255,${Math.round(225-95*t)},${Math.round(130-105*t)},.30)`);a.addColorStop(1,'rgba(255,70,10,0)');q.fillStyle=a;q.fillRect(0,0,64,128)}});
 const smokeMap=paint(64,64,q=>{const a=q.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'rgba(70,68,64,.6)');a.addColorStop(1,'rgba(70,68,64,0)');q.fillStyle=a;q.fillRect(0,0,64,64)});
 const sootMap=paint(256,256,q=>{let s=5;const n=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<150;i++){const x=128+(n()+n()-1)*96,y=256-n()**1.3*235,w=16+n()*34,a=q.createRadialGradient(x,y,0,x,y,w);a.addColorStop(0,'rgba(22,18,15,.20)');a.addColorStop(1,'rgba(22,18,15,0)');q.fillStyle=a;q.fillRect(0,0,256,256)}});
 // Candle light: a glow by each group of candles and one shared lamp.
 const lamp=new T.PointLight(0xffc070,0,7,1.8);scene.add(lamp);const glows=[];
 const altar=(x,y,z,k=1)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.position.set(x,y,z);m.userData={k,x,z};scene.add(m);glows.push(m)};
 altar(g.x-.60,1.02,g.z+.28);altar(g.x+.58,1.02,g.z+.28);altar(r.x-.61,1.36,r.z-3.62);altar(r.x+.61,1.36,r.z-3.62);altar(-.79,1.30,-185.35);altar(.79,1.30,-185.35);
 const fire=new T.Group(),flames=[],smoke=[];fire.position.set(...r.fire);for(let i=0;i<11;i++){const m=new T.Sprite(new T.SpriteMaterial({map:flameMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.center.set(.5,.08);flames.push(m);fire.add(m)}for(let i=0;i<8;i++){const m=new T.Sprite(new T.SpriteMaterial({map:smokeMap,transparent:true,depthWrite:false}));smoke.push(m);fire.add(m)}
 const blaze=new T.PointLight(0xff8a3a,0,13,1.6);blaze.position.y=1.1;fire.add(blaze);scene.add(fire);
 const sootMat=new T.MeshStandardMaterial({map:sootMap,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}),soot=new T.Group();
 {const wall=(w,h,x,y,z,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),sootMat);m.position.set(x,y,z);m.rotation.y=ry;soot.add(m)};wall(2.0,3.4,r.x+1.95,1.72,r.z+4.68,0);wall(2.0,3.2,r.x-1.95,1.62,r.z+4.68,0);wall(4.6,3.4,r.x+3.18,1.72,r.z+2.3,Math.PI/2)}scene.add(soot);
 // The torch of whoever came to burn it.
 const torch=new T.Group(),stick=new T.Mesh(new T.CylinderGeometry(.016,.020,.62,10),new T.MeshStandardMaterial({color:0x5b4230,roughness:.9})),tip=new T.Sprite(new T.SpriteMaterial({map:flameMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));tip.center.set(.5,.08);tip.position.y=.28;torch.add(stick,tip);scene.add(torch);
 return (state,p,time,dark)=>{
  const a=state.missions?.active,near=(s,d)=>Math.hypot(s.x-p.x,s.z-p.z)<d,hurt=id=>(state.harm?.[id]||0)>(state.world?.clock||0);
  image.visible=near(g,130)&&!hurt('gruta');const hit=a?.kind==='virgen'&&a.shake>0?a.shake:0;image.rotation.z=.05*hit*Math.sin(time*46);
  const e=a?.kind==='capilla'&&!a.lit&&a.crew?.length&&a.doer&&Math.hypot(a.doer.x-p.x,a.doer.z-p.z)<48?a.doer:null;torch.visible=!!e;if(e){torch.position.set(e.x+Math.sin(e.yaw)*.42+Math.cos(e.yaw)*.24,1.22,e.z-Math.cos(e.yaw)*.42+Math.sin(e.yaw)*.24);torch.rotation.set(.35*Math.cos(e.yaw),0,.35*Math.sin(e.yaw));tip.scale.set(.30,.52+.08*Math.sin(time*17),1)}
  let best=null,d=7;for(const m of glows){const q=Math.hypot(m.userData.x-p.x,m.userData.z-p.z);m.visible=q<60;if(!m.visible)continue;const f=.9+.1*Math.sin(time*9+m.userData.x*5)*Math.sin(time*5.3);m.scale.setScalar((.34+.42*dark)*f);m.material.opacity=.35+.5*dark;if(q<d){d=q;best=m}}
  if(best){lamp.position.copy(best.position);lamp.position.y+=.25;lamp.intensity=(.7+4.2*dark)*Math.min(1,(7-d)/2)*(.94+.06*Math.sin(time*11))}else lamp.intensity=0;
  const k=a?.kind==='capilla'&&a.lit?a.fire:0,burnt=hurt('roque');fire.visible=near(r,150)&&(k>0||burnt);soot.visible=near(r,150)&&(k>.15||burnt);sootMat.opacity=burnt?1:Math.min(1,k*1.4);
  if(fire.visible){flames.forEach((m,i)=>{const s=.55+1.5*k,f=.5+.5*Math.sin(time*(7+i*1.3)+i*4),o=(i%5-2)*.26*(1+2*k);m.visible=k>0;m.position.set(o,(i>5?.5*k:0),.05*(i%3));m.scale.set(s*(.55+.12*f),s*(.95+.45*f),1);m.material.rotation=.08*Math.sin(time*3+i);m.material.opacity=.6+.3*f});
   smoke.forEach((m,i)=>{const t=(time*.17+i/8)%1,s=burnt?.35:.5+k;m.position.set(.5*Math.sin(time*.4+i)*t+1.1*t*t,1+5*t*s,.3*t);m.scale.setScalar((.6+2.2*t)*s*1.4);m.material.opacity=(burnt?.25:.6)*Math.min(1,t*5)*(1-t)});blaze.intensity=k?(16+40*k)*(.9+.1*Math.sin(time*13)):0}
 };
}
