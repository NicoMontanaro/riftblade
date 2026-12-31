// Lights of the night: the player's torch, the beams of the patrols, the lamps
// of the streets and of the places that are free again.
import * as T from 'three';
import {lowerBy} from './world.js?v=164';
import {places} from './territory.js?v=164';
import {torchOn,carriesLight} from './weather.js?v=164';
export function createLights(scene){
 const gv=document.createElement('canvas');gv.width=gv.height=64;{const c=gv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.12,'rgba(255,255,255,.75)');g.addColorStop(.4,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}
 const glowMap=new T.CanvasTexture(gv),lantern=new T.PointLight(0xffb45f,0,17,1.6);scene.add(lantern);
 const torch=new T.SpotLight(0xfff0cf,0,30,.40,.65,1.5);scene.add(torch,torch.target);let power=0;
 const cv=document.createElement('canvas');cv.width=4;cv.height=64;{const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'#666');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,4,64)}
 const fade=new T.CanvasTexture(cv),coneGeo=new T.ConeGeometry(1.5,8,18,1,true);coneGeo.translate(0,-4,0);coneGeo.rotateX(-Math.PI/2);
 const beam=new T.MeshBasicMaterial({color:0xffe9bd,alphaMap:fade,transparent:true,opacity:.13,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}),halo=(color,o=.9)=>new T.SpriteMaterial({map:glowMap,color,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false});
 const beams=[],lamps=[],bright=halo(0xffe6b8),warm=halo(0xffb661,.85);let posts=[];
 const lampAt=i=>{let m=lamps[i];if(!m){m=new T.Sprite(warm);scene.add(m);lamps.push(m)}return m};
 return {
  rebuild(decor){posts=decor.filter(d=>d[0]==='Urban_Lamp').map(d=>{const r=d[4]||0;return [d[1]+.6*Math.cos(r),d[2]+3.44*(d[6]??1),d[3]-.6*Math.sin(r)]})},
  update(state,p,view,dark,dt,mode){
   const on=torchOn(p,Math.max(dark,state.gloom||0),mode)&&state.mode==='raid';power+=((on?1:0)-power)*(1-Math.exp(-dt*14));torch.intensity=power>.01?95*power:0;
   if(power>.01){const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw);torch.position.set(p.x+fx*.35+Math.cos(p.yaw)*.18,p.y+1.42-lowerBy(p),p.z+fz*.35+Math.sin(p.yaw)*.18);torch.target.position.set(p.x+fx*12,p.y+1.1+12*(view.dir[1]),p.z+fz*12)}
   let n=0;if((dark>.5||state.gloom>.5)&&state.mode==='raid')for(const e of state.foes){if(!carriesLight(e)||dark<=.5&&!(p.y<-1.2&&e.y<-1.2)||Math.hypot(e.x-p.x,e.z-p.z)>62)continue;let b=beams[n];if(!b){b=new T.Group();b.add(new T.Mesh(coneGeo,beam),new T.Sprite(bright));b.children[1].scale.setScalar(.42);scene.add(b);beams.push(b)}n++;
     b.visible=true;const y=e.visualYaw??e.yaw;b.position.set(e.x+Math.sin(y)*.36,e.y+1.33-lowerBy(e),e.z-Math.cos(y)*.36);b.rotation.set(-.10,Math.PI-y,0,'YXZ');if(n>=16)break}
   for(;n<beams.length;n++)beams[n].visible=false;
   let k=0,best=null,close=26;const lamp=(m,x,z)=>{const d=Math.hypot(x-p.x,z-p.z);if(d<close){close=d;best=m}};if(dark>.35){for(const [x,y,z] of posts)if(Math.hypot(x-p.x,z-p.z)<70){const m=lampAt(k++);m.visible=true;m.position.set(x,y,z);m.scale.setScalar(1.5);lamp(m,x,z)}
    for(const v of places)if(state.world?.places[v.id].free&&Math.hypot(v.x-p.x,v.z-p.z)<90){const m=lampAt(k++);m.visible=true;m.position.set(v.x+.3,2.6,v.z);m.scale.setScalar(1.9);lamp(m,v.x,v.z)}
    for(const [x,y,z] of state.townLamps||[])if(Math.hypot(x-p.x,z-p.z)<70){const m=lampAt(k++);m.visible=true;m.position.set(x,y,z);m.scale.setScalar(.9);lamp(m,x,z)}}
   // Lamps under a roof burn at any hour; those below ground only show from below.
   let own=0;if(state.mode==='raid')for(const [x,y,z] of state.lamps||[]){if(y<0?p.y>-.6:p.y<-.6)continue;const d=Math.hypot(x-p.x,z-p.z);if(d>34)continue;const m=lampAt(k++);m.visible=true;m.position.set(x,y,z);m.scale.setScalar(y<0?.8:1.3);if(d<close||!best){close=d;best=m;own=1}}
   const glow=own||Math.min(1,dark*1.4);for(;k<lamps.length;k++)lamps[k].visible=false;warm.opacity=.85*glow;
   lantern.intensity=best?(own?best.position.y<0?5.5:16:26)*glow*Math.min(1,(26-close)/5):0;if(best)lantern.position.copy(best.position);return on;
  }
 };
}
