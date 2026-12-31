// Marksmen on fixed high posts. They never walk: they sweep an arc, and before
// every shot a glint grows for more than a second. The aim is frozen shortly
// before firing, so changing direction or reaching cover always avoids it.
import {DECK,clamp,lineClear,lowerBy,tickActor} from './world.js?v=161';
import {zoneAt} from './expanse.js?v=161';
import {air,nightReach} from './weather.js?v=161';
import {study} from './guise.js?v=161';
import {moved} from './layout.js?v=161';
const TAU=2*Math.PI,turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),direction=(dx,dz)=>Math.atan2(dx,-dz),range=(a,b,r)=>a+(b-a)*r();
export const SIGHT=38,CHARGE=1.35,LOCK=.38,ACTIVE=52;
// [x, z, floor height, facing, half arc]. Every one can be reached on foot.
export const sentryPosts=moved([
 [-124.9,-116.1,4.2,2.55,.7],[-75.7,-181.9,4.2,6.08,.7],[-122.9,-153.9,4.2,.98,.8],[-91.5,-121.5,6,3.33,.7],
 [101.2,-68,4.2,.3,.7],[115.6,-23.6,3,3.5,.6],[103.1,-4.7,3,3.4,.6],[-91.2,-13.9,3,.98,.5],
 [106.1,-120,3,.98,.6],[12.8,-118.7,3,2.55,.5],[22.8,-140.4,3,3.72,.5],[-31.7,-159.9,3,4.12,.5],[-20.5,-198.5,5.2,2.94,.7],[20.5,-198.5,5.2,3.34,.7]]).concat([[-120.4,118.9,4.2,2.4,.7],[186.6,65.9,4.2,5.8,.7],[46.8,171.4,4.2,5.6,.8],[250.5,-73.2,4.2,5.4,.7],[248,-172.7,4.2,5.6,.7]]);
export function placeSentry(e,[x,z,y,yaw,arc],i=0){
 const level=zoneAt(x,z)?.level||2,hp=52+level*8;
 return Object.assign(e,{x,z,y,yaw,role:'scout',title:'Tirador apostado',level,health:hp,maxHP:hp,armor:0,weapon:'rifle',gun:'carbine',outfit:i%2?'regular':'irregular',rifleDamage:18+level*2,range:SIGHT+4,glint:0,perch:{yaw,arc,clock:i*1.7,notice:0,charge:0,rest:0,hide:0,lost:9,lock:null}});
}
export function calmSentry(e){Object.assign(e.perch,{notice:0,charge:0,hide:0,lock:null,lost:9});e.glint=0}
// "actions.warn" is called once when a marksman starts to aim.
export function updateSentry(e,p,solids,dt,actions={},r=Math.random){
 const a=e.ai,s=e.perch,dx=p.x-e.x,dz=p.z-e.z,d=Math.max(.01,Math.hypot(dx,dz)),target=direction(dx,dz),low=lowerBy(p);
 e.cd-=dt;s.clock+=dt;s.hide=Math.max(0,s.hide-dt);s.rest=Math.max(0,s.rest-dt);a.scan-=dt;a.memory=Math.max(0,a.memory-dt);a.pressure=Math.max(0,(a.pressure||0)-dt*.5);
 if(e.health<a.oldHP){a.oldHP=e.health;s.hide=range(1.6,2.6,r);s.charge=0;s.lock=null;a.memory=6;if(Number.isFinite(e.hitDirection))a.last=[e.x-12*Math.sin(e.hitDirection),e.z+12*Math.cos(e.hitDirection)]}
 if(a.pressure>.6&&!s.hide){s.hide=range(1.1,1.8,r);s.charge=0;s.lock=null}
 // Eyes: a narrow cone while calm, and crouching or tall grass shorten it.
 if(a.scan<=0){
  a.scan=.12;const reach=p.hiddenInGrass?3:SIGHT*(p.duck>.6&&s.lost>3?.62:1)*air.sight*(p.beam?1.15:1),cone=s.lost<4?1.5:.85;
  s.sees=!s.hide&&p.health>0&&d<Math.min(reach,nightReach(e,p,1,s.lost<4)*1.7)&&Math.abs(turn(e.yaw,target))<cone&&lineClear(solids,e.x,e.y+1.38,e.z,p.x,p.y+1.1-low,p.z);
 }
 if(s.hide||s.sees&&!a.seen&&p.guise&&study(e,p,d,dt))s.sees=false;
 s.notice=clamp(s.notice+(s.sees?dt*(1.7-d/SIGHT):-dt*.5),0,.6);
 const was=a.seen;a.seen=s.sees&&s.notice>=.55;s.lost=a.seen?0:s.lost+dt;
 if(a.seen){a.last=[p.x,p.z];a.lastY=p.y-low;a.memory=5;a.heardOnly=false;if(!was&&s.charge<=0)s.rest=Math.max(s.rest,.25)}
 else if(!a.memory&&p.noise&&d<p.noise*1.2*air.ear){a.memory=3;a.heardOnly=true;s.start=.9;a.last=[Math.round(p.x/4)*4,Math.round(p.z/4)*4]}
 let face=a.memory>0&&a.last?direction(a.last[0]-e.x,a.last[1]-e.z):s.yaw+Math.sin(s.clock*.4)*s.arc;
 // A noise close by: he listens first and then turns, without hurry.
 s.start=Math.max(0,(s.start||0)-dt);const slow=a.memory>0&&a.heardOnly&&!a.seen;if(slow&&s.start>0)face=e.yaw;
 // Charge, freeze the aim, fire.
 if(a.seen&&!s.rest&&!e.reload&&!s.lock&&Math.abs(turn(e.yaw,target))<.10){if(!s.charge)actions.warn?.(e);s.charge+=dt;if(s.charge>=CHARGE-LOCK)s.lock={yaw:e.yaw,left:LOCK,pitch:(p.y+1.1-low-(e.y+1.38))/d}}
 else if(!s.lock)s.charge=Math.max(0,s.charge-dt*1.6);
 let pitch=a.memory>0&&a.last?clamp(((a.lastY||0)+1.1-(e.y+1.38))/Math.max(4,Math.hypot(a.last[0]-e.x,a.last[1]-e.z)),-.9,.5):-.12;
 if(s.lock){
  face=s.lock.yaw;pitch=s.lock.pitch;s.charge+=dt;
  if((s.lock.left-=dt)<=0){e.yaw=face;e.pitch=pitch;e.aimError=0;e.ammo=Math.max(1,e.ammo);actions.shoot?.(e);s.lock=null;s.charge=0;s.rest=range(1.5,2.4,r);if(r()<.45)s.hide=range(1,1.7,r)}
 }
 e.glint=s.hide?0:clamp(s.charge/CHARGE,0,1);
 {const v=dt*(slow?1.3:a.memory?2.4:.9);e.yaw+=clamp(turn(e.yaw,face),-v,v)}
 e.pitch+=(pitch-e.pitch)*(1-Math.exp(-dt*9));e.crouched=s.hide>0;e.rest='';
 a.mode=s.hide?'cover-hold':a.memory?'aim':'patrol';
 tickActor(e,dt,e.afloat?DECK:solids,{x:0,z:0});return a.mode;
}
