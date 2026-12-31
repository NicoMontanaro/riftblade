// The neighbours of a freed place defend it with what they have at hand. How
// many go out depends on how much of the place the occupier has taken; against
// rifles they buy time, they do not win on their own.
import {tickActor,lineClear,canAct,clamp} from './world.js?v=161';
import {keeps} from './chase.js?v=161';
import {steer} from './enemies.js?v=161';
export const HOLD_RANGE=24,OVERRUN=26,RECOVER=100;
// No vest and no training: a round does them more harm than it does you.
export const BARE=2.1;
export const frail=e=>e.crew?1.35:e.preso?.9:e.villager?BARE:1;
export const tools={machete:{name:'machete',damage:18},pala:{name:'pala',damage:12},rastrillo:{name:'rastrillo',damage:9}};
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const able=e=>!!e.villager&&!e.folk&&e.health>0&&!e.hurt;
export const fighters=friends=>friends.filter(e=>e.armed&&able(e)&&!(e.rising>0));
// Better kept places have real machetes; the rest, tools from the shed.
export function toolFor(i,level=1,guard=0){return i<level-1+guard*2?'machete':['pala','rastrillo','machete'][i%3]}
// Share of the place held by the enemy (0 none, 1 all of it) and who goes out.
export function invasion(foes,people){const n=foes+people;return n?foes/n:0}
export function volunteers(foes,people){
 if(!foes||!people)return 0;const share=invasion(foes,people);
 return share<=.4?people:share<.75?Math.max(1,Math.round(people*(.75-share)/.35)):0;
}
export function arm(e,kind){
 if(!kind){if(e.armed)Object.assign(e,{armed:false,unarmed:true,weapon:'none',tool:'',attack:'',foe:null,pace:undefined});return e}
 return Object.assign(e,{armed:true,unarmed:false,weapon:'katana',tool:kind==='machete'?'':kind,bladeId:'blade',bladeDamage:tools[kind].damage,goal:null,act:'',crouched:false});
}
// Decide a couple of times per second for each place; returns what changed.
export function muster(people,foes,place,own){
 const near=foes.filter(e=>e.health>0&&Math.hypot(e.x-place.x,e.z-place.z)<HOLD_RANGE),fit=people.filter(able),n=volunteers(near.length,fit.length);
 let out=0;const was=fit.some(e=>e.armed);
 fit.sort((a,b)=>(b.armed?1:0)-(a.armed?1:0)||b.health-a.health).forEach((e,i)=>{if(i<n&&e.health>e.maxHP*.3){if(!e.armed)arm(e,toolFor(people.indexOf(e),own?.level,own?.guard));out++}else arm(e,'')});
 return {near:near.length,fit:fit.length,out,share:invasion(near.length,fit.length),started:!was&&out>0,hid:was&&!out};
}
export function fall(e){arm(e,'');e.health=1;e.hurt=RECOVER;e.down={age:0};e.crouched=false;e.goal=null;e.act=''}
// Returns true while this module moves him.
export function tickFighter(e,foes,solids,dt,strike,r=Math.random,mates=[]){
 if(e.hurt>0){
  e.hurt-=dt;e.down.age=e.hurt>1?Math.min(1.1,e.down.age+dt):e.down.age+dt;tickActor(e,dt,solids,{});
  if(e.hurt<=0){e.hurt=0;e.down=null;e.health=Math.round(e.maxHP*.6)}return true;
 }
 if(!e.armed)return false;
 e.cd=Math.max(0,(e.cd||0)-dt);
 if(!e.foe||e.foe.health<=0||(e.pick=(e.pick||0)-dt)<=0){e.pick=1.2;let best=null,near=HOLD_RANGE+8;for(const f of foes){if(f.health<=0||f.perch||Math.abs(f.y-e.y)>1.5)continue;const d=Math.hypot(f.x-e.x,f.z-e.z)+(f.down?3:0)+3*mates.filter(o=>o!==e&&o.armed&&o.foe===f).length;if(d<near){near=d;best=f}}e.foe=best}
 const f=e.foe;let input={x:0,z:0},face=e.yaw;e.crouched=false;
 if(f){
  const dx=f.x-e.x,dz=f.z-e.z,d=Math.hypot(dx,dz);face=Math.atan2(dx,-dz);
  if(d>1.75){const [x,z]=steer(e,[f.x,f.z],solids,dt);if(x||z){input={x:x*.58,z:z*.58};if(d>3)face=Math.atan2(x,-z)}}
  else if(!e.cd&&Math.abs(angle(e.yaw,face))<.35&&canAct(e,'slash')){strike(e);e.cd=1+r()*.7}
 }
 // Everybody keeps his own place around the enemy.
 for(const o of mates){if(o===e||!(o.health>0))continue;const x=e.x-o.x,z=e.z-o.z,q=Math.hypot(x,z)||.01;if(q<1.1){input.x+=x/q*(1.1-q)*.9;input.z+=z/q*(1.1-q)*.9}}
 e.yaw+=clamp(angle(e.yaw,face),-dt*6,dt*6);tickActor(e,dt,solids,input);return true;
}
// Whom a soldier goes for: the operator, unless a neighbour is on top of him.
export function quarry(e,p,list,solids,dt){
 if(e.aloft)return p;
 if(e.quarry&&(!list.includes(e.quarry)))e.quarry=null;
 if(e.after){
  if(!list.includes(e.after))e.after=null;
  else if(keeps(e,p,dt)){if(e.quarry!==e.after){e.quarry=e.after;e.ai.scan=0}return e.after}
  else if(e.quarry===e.after){e.quarry=null;e.quarryAt=2.5;Object.assign(e.ai,{seen:false,scan:0,last:[p.x,p.z],lastY:p.y,memory:4})}
 }
 if((e.quarryAt=(e.quarryAt||0)-dt)>0)return e.quarry||p;e.quarryAt=.5;
 const dp=p.health>0?Math.hypot(e.x-p.x,e.z-p.z):Infinity;let best=null,near=Math.min(e.weapon==='rifle'?15:9,dp-(e.quarry?-1.5:2));
 for(const v of list){const d=Math.hypot(v.x-e.x,v.z-e.z);if(d<near&&(d<4||lineClear(solids,e.x,e.y+1.3,e.z,v.x,v.y+1.1,v.z))){near=d;best=v}}
 if(best!==e.quarry){e.quarry=best;if(e.ai){e.ai.scan=0;if(!best)e.ai.seen=false}}
 return best||p;
}
// With nobody left standing around the flag, whoever has the rifles keeps it.
export function overrun(s,{left,standing,player},dt){
 s.lone=left>0&&!standing&&player>32?(s.lone||0)+dt:Math.max(0,(s.lone||0)-dt*2);return s.lone>=OVERRUN;
}
