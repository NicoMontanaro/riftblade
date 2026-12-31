// People come back to a freed place: they walk between a few spots around the
// flag, stop, look around, and crouch out of the way while there is shooting.
import {tickActor} from './world.js?v=165';
import {steer} from './enemies.js?v=165';
import {blocked,lineClear} from './world.js?v=165';
import {folkOf,campBed} from './folk.js?v=165';
import {freeSpots} from './missions.js?v=165';
import {sit,tickSeat,rise} from './mate.js?v=165';
import {makeCaptive} from './captive.js?v=165';
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const women=[{cara:'ana',piel:'joven'},{cara:'india',piel:'morena'},{cara:'rosa',piel:'madura'},{cara:'clara',piel:'madura'}];
const tops=[['remera','hueso'],['camisa','azul'],['chomba','bordo'],['remera','oliva'],['camisa','hueso']],hairs=['castano','canoso','negro'],cuts=['largo','colita'];
export function makeNeighbors(place,count,solids,actor){
 return freeSpots(solids,place.x,place.z,count,[4,6,5,8,3,7,9]).map(([x,z],i)=>{
  const e=makeCaptive(actor(x,z),i);const [top,topColor]=tops[(i+place.level)%tops.length];
  const she=i%2===1?{body:'mujer',beard:'sin',head:'pelo',hair:cuts[(i>>1)%2],...women[((i>>1)+place.level)%women.length]}:{};
  return Object.assign(e,{villager:place.id,freed:true,rest:'',slim:i%2===1,look:{...e.look,top,topColor:she.body&&topColor==='hueso'?'bordo':topColor,hairColor:hairs[(i+place.level)%3],...she},yaw:i*2.1,goal:null,num:i,idle:1+i*1.7,home:[place.x,place.z],turn:i})});
}
// Seconds that each piece of work takes, whole.
const CHORE={plant:5.5,harvest:5,fix:5.2},chores=['talk_loop','plant','wait_loop','harvest','arms_loop','fix','wait_loop'];
const trades={ramon:'fix',eusebio:'fix',anahi:'fix',tobias:'arms_loop',cacho:'arms_loop',aurelia:'arms_loop'};
export function tickNeighbor(e,solids,dt,danger){
 if(e.armed||e.hurt>0)return;
 e.crouched=danger;let input={x:0,z:0},face=e.yaw;
 if(danger){e.goal=null;e.act=''}else if(e.goal){e.act='';
  const d=Math.hypot(e.goal[0]-e.x,e.goal[1]-e.z);e.walk=(e.walk||0)+dt;
  if(d<.7||e.walk>16){e.goal=null;e.idle=3+(e.turn*1.9)%6}else{const [x,z]=steer(e,e.goal,solids,dt);if(x||z){input={x:x*.3,z:z*.3};face=Math.atan2(x,-z)}}
 }else if((e.idle-=dt)<=0){
  e.turn++;e.walk=0;const a=e.turn*2.4,r=3+(e.turn*1.7)%6,to=freeSpots(solids,e.home[0]+Math.cos(a)*r,e.home[1]+Math.sin(a)*r,1)[0];e.goal=to||null;e.idle=2;}
 else if(!e.act||(e.actAt||0)>7&&e.act.endsWith('_loop')){e.act=chores[(e.turn*3+(e.slim?1:0))%chores.length];e.actAt=0;if(!e.act.endsWith('_loop'))e.idle=Math.max(e.idle,CHORE[e.act]);
 }
 e.actAt=(e.actAt||0)+dt;e.yaw+=Math.max(-dt*5,Math.min(dt*5,angle(e.yaw,face)));tickActor(e,dt,solids,input);
}
// Somebody with a trade keeps to his post, with the tools beside him, and turns
// to whoever comes near.
export function folkSpot(solids,place){
 const free=(x,z)=>!blocked(solids,x,z,.1,.55);
 for(const r of [5.6,6.6,4.8,7.8,9])for(let i=0;i<16;i++){const a=.6+i*Math.PI/8,x=place.x+Math.cos(a)*r,z=place.z+Math.sin(a)*r,yaw=Math.atan2(place.x-x,z-place.z),s=[x+Math.cos(yaw)*1.5,z+Math.sin(yaw)*1.5];
  // In sight of the mast, never behind a wall or inside a house.
  if(free(x,z)&&free(...s)&&lineClear(solids,place.x+Math.cos(a)*.7,1.5,place.z+Math.sin(a)*.7,x,1.5,z)&&!solids.some(b=>b.y-b.h/2>1.9&&Math.abs(b.x-x)<b.w/2&&Math.abs(b.z-z)<b.d/2)&&free(x+Math.sin(yaw)*1.2,z-Math.cos(yaw)*1.2)&&freeSpots(solids,x,z,3,[1.4,2.4]).length===3)return {x,z,yaw,stall:s}}
 return null;
}
export function makeFolk(id,spot,actor){
 const f=folkOf(id),e=makeCaptive(actor(spot.x,spot.z),0);
 return Object.assign(e,{folk:id,villager:'folk',freed:true,rest:'',title:f.name,look:f.look,slim:!!f.slim,yaw:spot.yaw,stand:spot.yaw,stall:spot.stall});
}
// Those who stayed to live in the camp: each one keeps a face and a task.
export function makeSettler(i,spot,actor){
 const e=makeCaptive(actor(spot.x,spot.z),i),she=i%2===1,[top,topColor]=tops[(i*2+1)%tops.length];
 return Object.assign(e,{settler:i+1,villager:'campamento',freed:true,rest:'',slim:she,chore:spot.chore,yaw:spot.yaw,stand:spot.yaw,look:{...e.look,top,topColor,hairColor:hairs[(i+1)%3],...(she?{body:'mujer',beard:'sin',head:'pelo',hair:cuts[(i>>1)%2],...women[(i>>1)%women.length]}:{})}});
}
// Who keeps the pot in each place, and those met on the road.
export function makeAsker(id,who,spot,actor){
 const i=id.length+id.charCodeAt(1),e=makeCaptive(actor(spot.x,spot.z),i),[top,topColor]=tops[i%tops.length];
 return Object.assign(e,{asker:id,villager:'folk',freed:true,rest:'',title:who.name,trade:who.trade,slim:!!who.slim,yaw:spot.yaw,stand:spot.yaw,look:{...e.look,top,topColor,hairColor:hairs[i%3],...(who.slim?{body:'mujer',beard:'sin',head:'pelo',hair:cuts[i%2],...women[i%women.length]}:{})}});
}
// Somebody who was freed: the same face he had in the cell, now with his trade.
export function makeSaved(id,who,spot,place,actor){
 return Object.assign(makeTraveller(null,{...spot,title:who.name,slim:who.slim},actor,who.i),{saved:id,villager:'folk',livesIn:place,trade:who.trade,chore:who.trade==='Camionero'?'fix':'wait_loop'});
}
export function makeTraveller(q,v,actor,i,look){
 const e=makeCaptive(actor(v.x,v.z),i);return Object.assign(e,{met:q,villager:'camino',freed:true,rest:v.rest||'',title:v.title,slim:!!v.slim,yaw:v.yaw,stand:v.yaw,chore:v.act||'wait_loop',look:look||{...e.look,...(v.slim?{body:'mujer',beard:'sin',head:'pelo',hair:cuts[i%2],...women[i%women.length]}:{}),...v.look}});
}
// He walks off, away from whoever he spoke with.
export function walkOff(e,p,solids,dt,run=false){
 e.act='';e.rest='';e.rising=Math.max(0,(e.rising||0)-dt);const a=e.off??=Math.atan2(e.z-p.z,e.x-p.x)+.35,[x,z]=e.rising?[0,0]:steer(e,[e.x+Math.cos(a)*9,e.z+Math.sin(a)*9],solids,dt);if((e.speed||0)<.2&&!e.rising&&(e.halt=(e.halt||0)+dt)>1){e.halt=0;e.off+=1.1}
 if(x||z){const f=Math.atan2(x,-z);e.yaw+=Math.max(-dt*5,Math.min(dt*5,angle(e.yaw,f)))}const k=run?.95:.36;tickActor(e,dt,solids,{x:x*k,z:z*k});
}
// Back to the post after a fight, on foot like everybody.
export function walkBack(e,spot,solids,dt){
 const d=Math.hypot(spot.x-e.x,spot.z-e.z);if(d<.5){e.lost=0;return false}if((e.lost||0)>25)return false;
 e.lost=(e.lost||0)+dt;e.act='';e.crouched=false;const [x,z]=steer(e,[spot.x,spot.z],solids,dt),face=x||z?Math.atan2(x,-z):e.yaw;
 e.yaw+=Math.max(-dt*6,Math.min(dt*6,angle(e.yaw,face)));tickActor(e,dt,solids,{x:x*.4,z:z*.4});return true;
}
export function campSpot(id){const [x,z]=campBed(id),yaw=.4;return {x,z,yaw,stall:[x+1.35,z+.2]}}
export function tickFolk(e,p,solids,dt,danger){
 e.crouched=danger;const d=Math.hypot(p.x-e.x,p.z-e.z),face=!danger&&d<6?Math.atan2(p.x-e.x,e.z-p.z):e.stand;
 // He leaves what he is doing to talk, nods, and goes back to it.
 if(danger)e.act='';else{e.near=d<4?(e.near||0)+dt:0;const act=e.near>0?e.near<5?'talk_loop':e.near<7.5?'yes':'wait_loop':e.chore||trades[e.folk]||'wait_loop';if(act!==e.act){e.act=act;e.actAt=0}}
 e.actAt=(e.actAt||0)+dt;e.yaw+=Math.max(-dt*4,Math.min(dt*4,angle(e.yaw,face)));tickActor(e,dt,solids,{x:0,z:0});
}
// Called to the fire: he walks to his place, sits, and goes back afterwards.
export function invite(e,spot,wait=0){e.act='';e.guest={spot,wait,front:[spot.x+Math.sin(spot.yaw)*.82,spot.z-Math.cos(spot.yaw)*.82],home:[e.x,e.z],t:0,done:false}}
export function tickGuest(e,host,solids,dt){
 const g=e.guest;e.act='';e.crouched=false;if(g.wait>0&&!g.done){g.wait-=dt;tickActor(e,dt,solids,{x:0,z:0});return}g.t+=dt;
 if(e.seat){if(g.done)rise(e);if(tickSeat(e,dt)==='left'){g.t=0;return}if(e.seat?.k>=1)e.yaw=Math.atan2(host.x-e.x,e.z-host.z);return}
 const to=g.done?g.home:g.front,d=Math.hypot(to[0]-e.x,to[1]-e.z);
 if(d<(g.done?.45:.30)){if(g.done){e.guest=null;return}sit(e,g.spot);return}
 // Nobody walks in circles for ever: he gives up and goes home.
 if(g.t>16){if(g.done)e.guest=null;else{g.done=true;g.t=0}return}
 const [x,z]=steer(e,to,solids,dt),face=x||z?Math.atan2(x,-z):e.yaw;e.yaw+=Math.max(-dt*6,Math.min(dt*6,angle(e.yaw,face)));tickActor(e,dt,solids,{x:x*.32,z:z*.32});
}
