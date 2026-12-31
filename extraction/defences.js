// What the player adds to hold the camp: a gate that shuts and takes blows,
// and fence panels the enemy may cut. Each barrier owns its collision box.
import {CAMP} from './safehouse.js?v=165';
import {placeSolid,liftSolid} from './world.js?v=165';
import {nav,steer} from './enemies.js?v=165';
export const REACH=2.3,LEAF=3.62,CUT=5,BLOW=9;
export const HP=[0,80,150,240];
const lv=(s,id)=>Math.max(0,Math.min(3,s.levels?.[id]||0));
const names={gate:'LA TRANQUERA',este:'EL ESTE',oeste:'EL OESTE',sur:'EL SUR'};
export const sideOf=b=>names[b.id];
export const gateOf=list=>list?.find(b=>b.id==='gate')||null;
// "out" points away from the camp; the enemy works from there.
export const front=b=>[b.x+b.out[0]*1.05,b.z+b.out[1]*1.05];
const swap=(solids,off,on)=>{if(off)liftSolid(solids,off);if(on)placeSolid(solids,on);nav.retouch(solids,[off,on].filter(Boolean))};
export function shutGate(b,solids,closed){
 if(!b||b.broken||b.closed===closed)return false;b.closed=closed;swap(solids,closed?b.openBox:b.box,closed?b.box:b.openBox);return true;
}
// Somebody standing in the way keeps the gate from closing.
export const gateClear=(b,actors)=>!actors.some(a=>a&&a.health>0&&Math.abs(a.x-b.x)<2.2&&Math.abs(a.z-b.z)<.75);
export const nearGate=(p,b)=>!!b&&!b.broken&&b.level>0&&p.y<.8&&Math.abs(p.x-b.x)<2.3&&Math.abs(p.z-b.z)<REACH;
export function ready(list,save){
 for(const b of list||[]){b.level=b.id==='gate'?lv(save,'tranquera'):lv(save,'latas');b.max=b.id==='gate'?HP[b.level]:CUT*(1+b.level);if(!b.used){b.hp=b.max}}
}
// The way in is shut only while every barrier stands.
export const sealed=list=>!!gateOf(list)?.closed&&!list.some(b=>b.broken);
// Returns 'first' when it starts, 'down' when it gives.
export function hurt(b,dt,solids){
 if(b.broken)return '';const first=!b.used;b.used=true;b.hp-=dt*(b.id==='gate'?BLOW:1);b.shake=1;
 if(b.hp>0)return first?'first':'';b.hp=0;b.broken=true;b.closed=false;swap(solids,b.box,null);return 'down';
}
// Between waves the neighbours put back what was knocked down.
export function patch(list,dt,solids){
 let up=0;for(const b of list||[]){if(b.hp>=b.max)continue;b.hp=Math.min(b.max,b.hp+b.max/14*dt);if(b.broken&&b.hp>=b.max){b.broken=false;swap(solids,null,b.id==='gate'?b.openBox:b.box);up++}}return up;
}
export function mend(list,solids){
 for(const b of list||[]){if(b.broken){b.broken=false;swap(solids,null,b.id==='gate'?b.openBox:b.box)}b.used=false;b.hp=b.max;b.shake=0}
}
// Two at the gate, one with the cutters; the rest cover them.
export function assign(crew,list,wave){
 const fit=crew.filter(e=>e.health>0&&!e.aloft&&!e.down&&!(e.shy>0)&&e.craft!=='dog'&&e.craft!=='sniper'),wires=list.filter(b=>b.id!=='gate'),gate=gateOf(list),wire=wires[wave>1?wires.findIndex(b=>b.id==='sur'):(crew[0]?.ai?.index||0)%2];
 if(!sealed(list)){for(const e of crew)e.job=null;return}
 const held=(b,n)=>{const own=fit.filter(e=>e.job===b);for(const e of fit){if(own.length>=n)break;if(!e.job){e.job=b;own.push(e)}}};
 fit.sort((a,b)=>(a.weapon==='katana'?0:1)-(b.weapon==='katana'?0:1));for(const e of crew)if(!fit.includes(e))e.job=null;
 held(wire,1);held(gate,2);
}
// Moves whoever has a job. False gives him back to his usual wits.
export function work(e,p,solids,dt,tick,done){
 const b=e.job;e.shy=Math.max(0,(e.shy||0)-dt);
 if(!b||b.broken||e.health<=0||e.down||e.launched||e.stun>0){e.job=null;return false}
 // Hit, or the operator on top of him: he drops everything and fights.
 if(e.health<(e.jobHP??e.health)||p.health>0&&Math.hypot(p.x-e.x,p.z-e.z)<5&&Math.abs(p.y-e.y)<2){e.job=null;e.shy=4;e.jobHP=undefined;return false}
 e.jobHP=e.health;const i=e.ai.index||0,to=front(b),along=[b.out[1],-b.out[0]],k=b.id==='gate'?(i%2?.7:-.7):0,x=to[0]+along[0]*k,z=to[1]+along[1]*k,d=Math.hypot(x-e.x,z-e.z);
 let input={x:0,z:0},face;
 if(d>.45){const [u,v]=steer(e,[x,z],solids,dt);input={x:u*.62,z:v*.62};face=u||v?Math.atan2(u,-v):e.yaw;e.crouched=false}
 else{face=Math.atan2(-b.out[0],b.out[1]);e.crouched=b.id!=='gate';done(e,b)}
 const q=Math.atan2(Math.sin(face-e.yaw),Math.cos(face-e.yaw));e.yaw+=Math.max(-dt*7,Math.min(dt*7,q));e.cd=Math.max(0,(e.cd||0)-dt);tick(e,dt,solids,input);return true;
}
