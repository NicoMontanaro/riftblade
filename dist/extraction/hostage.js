// A living shield: hold the action button on somebody helpless, or on
// somebody who has not noticed, and keep him between you and the rest.
import {blocked,lineClear} from './world.js?v=165';
import {helpless,FINISH,ready} from './deeds.js?v=165';
import {unaware,offGuard} from './stealth.js?v=165';
import {knockdown} from './knockdown.js?v=165';
export const GRAB={time:7.5,pace:.50,soak:.55,side:.24,ahead:.40,shove:2.6};
const human=e=>e.enemy&&e.health>0&&!e.chief&&!e.hunter&&e.role!=='boss'&&e.role!=='machine'&&e.craft!=='dog'&&!e.afloat&&!e.launched&&!e.passing&&!e.ladder;
// Standing behind a man who suspects nothing.
export function fromBehind(p,e){
 if(!human(e)||!offGuard(e))return false;const d=Math.max(.01,Math.hypot(e.x-p.x,e.z-p.z));return (Math.sin(e.yaw)*(e.x-p.x)-Math.cos(e.yaw)*(e.z-p.z))/d>.35;
}
export function stealthTarget(p,foes,solids){
 const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw);let best=null,score=Infinity;
 for(const e of foes){const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d>FINISH.reach-.2||Math.abs(e.y-p.y)>.6||e.rest==='sleep'||!fromBehind(p,e)||(dx*fx+dz*fz)/Math.max(.01,d)<.5||!lineClear(solids,p.x,p.y+.9,p.z,e.x,e.y+.9,e.z))continue;if(d<score){score=d;best=e}}
 return best;
}
// From the wall: whoever comes round without having made him out is within reach.
// Out of the tall grass it works just the same.
const lurking=p=>!!p.cover&&!p.cover.out||!!p.hiddenInGrass&&!p.boat&&!(p.low>.5);
export const ambushed=(p,e)=>lurking(p)&&human(e)&&!e.down&&(!e.ai.seen||e.ai.react>0)&&Math.hypot(e.x-p.x,e.z-p.z)<1.75&&Math.abs(e.y-p.y)<.6;
export const ambushTarget=(p,foes,solids)=>lurking(p)?foes.filter(e=>ambushed(p,e)&&lineClear(solids,p.x,p.y+.9,p.z,e.x,e.y+.9,e.z)).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]||null:null;
// A low whistle brings the nearest one who suspects nothing, and only him.
export const WHISTLE={reach:16,rest:2.6};
export const lured=(p,foes)=>foes.filter(e=>human(e)&&!e.perch&&unaware(e)&&!e.march&&!e.marching&&!e.trail&&e.rest!=='sleep'&&Math.hypot(e.x-p.x,e.z-p.z)<WHISTLE.reach&&Math.abs(e.y-p.y)<2).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]||null;
export const canGrab=(p,e)=>!e.perch&&ready(p)&&!p.holding&&human(e)&&!e.down&&e.rest!=='sleep'&&(helpless(e)||fromBehind(p,e)||ambushed(p,e));
export function grab(p,e){
 p.holding={foe:e,t:0,took:0};p.attack='';p.guard=false;p.reload=0;p.aiming=false;p.crouched=p.peeking=p.prone=false;
 Object.assign(e,{held:true,attack:'',guard:false,reload:0,crouched:false,duck:0,low:0,rest:'',stun:.2,plate:0,march:false,trail:null});if(e.ai){e.ai.windup=0;e.missedAt??=e.ai.post;e.ai.post=null}return p.holding;
}
export function letGo(p){const h=p.holding;if(!h)return null;p.holding=null;h.foe.held=false;return h.foe}
// Keeps both together. Returns what ended it: 'dead', 'loose' or null.
export function tickHold(p,dt,solids){
 const h=p.holding;if(!h)return null;const e=h.foe;h.t+=dt;p.combatLock=Math.max(p.combatLock||0,.2);
 if(e.health<=0){letGo(p);return 'dead'}
 if(p.health<=0||!p.grounded||p.dash>0){letGo(p);return 'lost'}
 if(h.t>GRAB.time){letGo(p);e.stun=0;e.yaw=p.yaw+Math.PI;if(e.ai){e.ai.seen=true;e.ai.memory=4;e.ai.last=[p.x,p.z]}p.stun=Math.max(p.stun||0,.28);return 'loose'}
 const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw),rx=Math.cos(p.yaw),rz=Math.sin(p.yaw);
 for(const k of [GRAB.ahead,.34,.22]){const x=p.x+fx*k-rx*GRAB.side,z=p.z+fz*k-rz*GRAB.side;if(k>.3&&blocked(solids,x,z,p.y+.31,.2))continue;e.speed=Math.hypot(x-e.x,z-e.z)/Math.max(dt,.001);e.x=x;e.z=z;break}
 Object.assign(e,{y:p.y,yaw:p.yaw,vx:p.vx,vz:p.vz,grounded:true,stun:.2,attack:'',speed:p.speed||0});return null;
}
// In front, near enough: the blow is his. Returns what he took, or -1.
export function soak(p,n,source){
 const e=p.holding?.foe;if(!e||e.health<=0||!source)return -1;const d=Math.max(.01,Math.hypot(source.x-p.x,source.z-p.z));
 if((Math.sin(p.yaw)*(source.x-p.x)-Math.cos(p.yaw)*(source.z-p.z))/d<.42)return -1;
 const took=n*GRAB.soak;e.health=Math.max(0,e.health-took);e.hit=.2;p.holding.took+=took;return took;
}
// Pushed away: he goes down, and so does whoever he runs into.
export function shove(p,foes){
 const e=letGo(p);if(!e||e.health<=0)return [];e.stun=0;const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw),hit=[];
 if(knockdown(e,p.yaw,1.5))hit.push(e);
 for(const o of foes){if(o===e||o.health<=0||Math.abs(o.y-p.y)>1)continue;const dx=o.x-p.x,dz=o.z-p.z,f=dx*fx+dz*fz;if(f>0&&f<GRAB.shove&&Math.abs(dx*fz-dz*fx)<.75){if(knockdown(o,p.yaw,1.1))hit.push(o);else o.stun=Math.max(o.stun||0,.4)}}
 return hit;
}
// Most hold their fire with one of their own in the way. Officers do not.
export const hesitates=(shooter,p,r=Math.random)=>!!p.holding&&p.holding.foe.health>0&&!shooter.chief&&!shooter.hunter&&shooter.role!=='elite'&&r()<.5;
