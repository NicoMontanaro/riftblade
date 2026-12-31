// Short committed actions: the finisher and the kick at a door. They can be
// started out of a cut and left with an evade once the blow has landed.
import {lineClear,blocked,damage} from './world.js?v=165';
export const FINISH={time:.72,hit:.34,reach:1.95,weak:.28,energy:25,chief:.15},THROAT={time:1.30,hit:.54},BOOT={time:.56,hit:.22},EASE={time:.42,hit:.10};
// Open to a finisher: on the ground, stunned, exposed, or nearly gone.
export function helpless(e){
 if(!e.enemy||e.health<=0||e.role==='boss'||e.role==='machine'||e.craft==='dog'||e.launched||e.afloat||e.ladder||e.turning>0)return false;
 if(e.chief)return e.exposed>0;
 if(e.craft==='shield'&&e.plate>0&&!(e.open>0)&&!e.down)return false;
 return !!e.down||e.stun>.12||e.health<=e.maxHP*FINISH.weak;
}
export function finishTarget(p,foes,solids){
 const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw);let best=null,score=Infinity;
 for(const e of foes){
  if(!helpless(e))continue;const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);
  if(d>FINISH.reach||Math.abs(e.y-p.y)>.6)continue;const front=(dx*fx+dz*fz)/Math.max(.01,d);if(front<.35)continue;
  if(!lineClear(solids,p.x,p.y+.9,p.z,e.x,e.y+(e.down?.5:.9),e.z))continue;
  const s=d-front;if(s<score){score=s;best=e}
 }
 return best;
}
// Where the chest is: somebody floored lies back from the feet.
export const chestOf=e=>e.down?[e.x-Math.sin(e.yaw)*.62,e.z+Math.cos(e.yaw)*.62]:[e.x,e.z];
// His back is turned: hand over the mouth, blade across, and down with him.
export const turned=(p,e)=>{const d=Math.max(.01,Math.hypot(e.x-p.x,e.z-p.z));return !e.chief&&!e.down&&!(e.exposed>0)&&(Math.sin(e.yaw)*(e.x-p.x)-Math.cos(e.yaw)*(e.z-p.z))/d>.35};
export const behindOf=(p,e)=>{const d=Math.max(.01,Math.hypot(p.x-e.x,p.z-e.z));return [e.x+(p.x-e.x)/d*.31,e.z+(p.z-e.z)/d*.31]};
export function drop(p){const e=p.deed?.throat&&p.deed.foe;if(e){e.held=e.choked=false}p.deed=null}
// Where to stand for it: in front, or beside the body on the nearer side.
export function standFor(p,e){
 const [x,z]=chestOf(e);if(!e.down){const d=Math.max(.01,Math.hypot(p.x-x,p.z-z));return [x+(p.x-x)/d*.92,z+(p.z-z)/d*.92]}
 const rx=Math.cos(e.yaw),rz=Math.sin(e.yaw),s=(p.x-e.x)*rx+(p.z-e.z)*rz<0?-1:1;return [x+rx*s*.66,z+rz*s*.66];
}
export const ready=p=>!p.enemy&&p.health>0&&p.grounded&&!p.ladder&&!p.deed&&!p.holding&&!p.drag&&!(p.dash>0)&&!p.passing&&!p.slam&&!(p.slamRest>0)&&!(p.stun>0)&&!(p.hang>0);
export function begin(p,kind,o){
 const rule=o.throat?THROAT:kind==='finish'?FINISH:kind==='boot'?BOOT:EASE;
 p.deed={kind,t:0,time:rule.time,hit:rule.hit,done:false,...o};p.attack='';p.guard=false;p.reload=0;p.fireBuffer=0;p.aiming=false;p.vx=p.vz=0;
}
// One step. Returns the deed on the instant the blow lands.
export function tickDeed(p,dt,solids){
 const d=p.deed;if(!d)return null;
 if(p.health<=0||!p.grounded||p.dash>0||!d.done&&(p.stun>0||d.foe&&d.foe.health<=0)){drop(p);return null}
 d.t+=dt;
 if(d.foe&&!d.done){const e=d.foe;e.stun=Math.max(e.stun||0,.3);e.attack='';e.guard=false;const a=chestOf(e);d.yaw=Math.atan2(a[0]-p.x,p.z-a[1]);
  if(d.throat)Object.assign(e,{held:true,choked:true,vx:0,vz:0,speed:0,rest:'',crouched:false,duck:0,low:0,yaw:e.yaw+Math.atan2(Math.sin(d.yaw-e.yaw),Math.cos(d.yaw-e.yaw))*(1-Math.exp(-dt*14))})}
 // Step to the right distance; never through anything.
 if(!d.done&&d.spot){const k=1-Math.exp(-dt*11),x=p.x+(d.spot[0]-p.x)*k,z=p.z+(d.spot[1]-p.z)*k;if(!blocked(solids,x,z,p.y+.31)){p.x=x;p.z=z}}
 let landed=null;if(!d.done&&d.t>=d.hit){d.done=true;landed=d}
 if(d.t>=d.time)drop(p);
 return landed;
}
export function finishBlow(p,e){
 if(e.chief){const n=damage(e,e.maxHP*FINISH.chief,p,true);e.exposed=0;return n}
 e.guard=false;if(e.craft==='shield')e.open=Math.max(e.open||0,.2);
 let n=damage(e,1e6,p,true);if(e.health>0&&!(e.turning>0))n+=damage(e,1e6,p,true);return n;
}
// 0..1 shape of the kick: knee up, out, and back under the body.
const ease=(t,a,b)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
export const bootShape=t=>({raise:ease(t,0,.14)-ease(t,.34,.56),out:ease(t,.13,.21)-ease(t,.27,.42)});
export const throatShape=t=>({grab:ease(t,0,.26),set:ease(t,.12,.40),cut:ease(t,.48,.62),lower:ease(t,.62,1.0),rest:ease(t,1.04,1.30)});
export const finishShape=t=>({wind:ease(t,0,.20),thrust:ease(t,.25,.35),rest:ease(t,.52,.72)});
