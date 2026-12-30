// What the player knows about the enemies, by eye or by ear, and nothing else:
// the radar no longer looks through walls.
import {lineClear,lowerBy} from './world.js?v=153';
import {air} from './weather.js?v=153';
export const freshAwareness=()=>({clock:0,pings:[],loud:0});
const LOOK=.62,KEEP=2.6;
export function audible(e){return e.health<=0||!e.grounded?0:(e.speed||0)>3?15:(e.speed||0)>.9?9:0}
export function hear(w,x,z,kind='step',strength=1){
 const near=w.pings.find(q=>q.kind===kind&&Math.hypot(q.x-x,q.z-z)<2.5);
 if(near){near.x=x;near.z=z;near.age=0;near.strength=strength}else{w.pings.push({x,z,kind,strength,age:0});if(w.pings.length>14)w.pings.shift()}
}
export function tickAwareness(w,p,foes,solids,dt,step=()=>{}){
 for(const q of w.pings)q.age+=dt;w.pings=w.pings.filter(q=>q.age<(q.kind==='shot'?3:1.9));
 w.loud=Math.max(p.noise||0,w.loud*Math.exp(-dt*2.2));if(w.loud<.6)w.loud=0;
 for(const e of foes)if(e.spotted>0)e.spotted=Math.max(0,e.spotted-dt);
 for(const e of foes){const range=audible(e)*air.ear;if(!range){e.pace_=0;continue}const d=Math.hypot(e.x-p.x,e.z-p.z);if(d>range)continue;
  e.pace_=(e.pace_||0)+e.speed*dt;if(e.pace_<(e.speed>3?1.75:.95))continue;e.pace_=0;
  const clear=lineClear(solids,p.x,p.y+1.5-lowerBy(p),p.z,e.x,e.y+1,e.z);step(e,d,!clear);if(!(e.spotted>0))hear(w,e.x,e.z,'step',1-d/range)}
 if((w.clock-=dt)>0)return;w.clock=.12;
 const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw),far=30*Math.max(.55,air.sight);
 for(const e of foes){if(e.health<=0)continue;const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);
  if(d<3.2||d<far&&(dx*fx+dz*fz)/d>LOOK&&!e.hiddenInGrass&&lineClear(solids,p.x,p.y+1.55-lowerBy(p),p.z,e.x,e.y+1.2-lowerBy(e),e.z))e.spotted=KEEP}
}
