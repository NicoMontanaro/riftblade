import {withinSweep} from './sword-motion.js?v=156';
import {lowerBy,lineClear,damage} from './world.js?v=156';
// Shared timing for visual poses and hit windows; melee never uses a firearm ray.
import {SLASH} from './timing.js?v=156';
export const AMBUSH=2.6;
export function meleeTargets(p,foes,solids){
 const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw);
 return foes.filter(e=>{let dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);return e.health>0&&d<SLASH.range&&((p.plunge&&p.y>e.y)?Math.hypot(d,p.y-e.y)<SLASH.range:Math.abs(e.y-p.y)<(e.launched?2.1:1.28))&&(dx*fx+dz*fz)/Math.max(.01,d)>.24&&lineClear(solids,p.x,p.y+1.05-lowerBy(p),p.z,e.x,e.y+1.05-lowerBy(e),e.z)});
}
// Rising cut, out of the guard: lifts whoever it hits. An airborne enemy cannot
// act, and each further cut keeps the body up a little longer.
export const LIFT=7.0,JUGGLE=3.4;
export function launch(e,p,power=1){
 if(e.health<=0||e.role==='boss'||e.role==='machine')return false;
 if(e.chief){e.stun=Math.max(e.stun||0,.35);return false}
 e.vy=Math.max(e.vy||0,LIFT*power);e.grounded=false;e.launched=true;e.stun=Math.max(e.stun||0,.7);e.guard=false;e.crouched=false;e.duck=e.low=0;e.attack='';e.rest='';
 const d=Math.max(.3,Math.hypot(e.x-p.x,e.z-p.z));e.vx=(e.x-p.x)/d*1.1;e.vz=(e.z-p.z)/d*1.1;return true;
}
export function juggle(e){if(e.launched&&e.health>0){e.vy=Math.max(e.vy,JUGGLE);e.stun=Math.max(e.stun||0,.45)}}
// Everyone near a slam, except behind solid cover.
export function shock(p,foes,solids,radius){
 return foes.filter(e=>e.health>0&&Math.hypot(e.x-p.x,e.z-p.z)<radius&&Math.abs(e.y-p.y)<1.3&&lineClear(solids,p.x,p.y+.7,p.z,e.x,e.y+.7,e.z))
  .map(e=>{const near=1-.45*Math.hypot(e.x-p.x,e.z-p.z)/radius;return {actor:e,amount:damage(e,Math.round((p.bladeDamage||43)*.95*near*(p.slammed||1)*(1+(p.styleBonus||0))),p,true)}});
}
export function strike(p,foes,solids){
 if(p.attack!=='slash'||p.attackAge<SLASH.windup||p.attackAge>SLASH.activeEnd+.017)return [];
 let now=Math.min(p.attackAge,SLASH.activeEnd),last=p.lastSlashAge??SLASH.windup;
 if(now<last)return [];
 p.lastSlashAge=now;p.slashHits??=new Set();
 let hits=meleeTargets(p,foes,solids).filter(e=>!p.slashHits.has(e)&&withinSweep(p,e,last,now));
 for(let e of hits)p.slashHits.add(e);
 return hits.map(e=>({actor:e,amount:damage(e,Math.round((p.bladeDamage||(p.enemy?15:43))*(p.plunge&&!p.enemy?1.25:1)*(e.launched&&!p.enemy?1.2:1)*(p.ambush?.has(e)?AMBUSH:1)*(1+(p.styleBonus||0))),p,true)}));
}
