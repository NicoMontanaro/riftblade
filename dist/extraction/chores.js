// What a garrison does when nothing happens. Every piece of furniture that
// somebody could be using gives a spot to stand or sit at, and each soldier
// goes round two or three of them near his post: stirs the pot, looks at the
// map, tightens an engine, keeps the door. Busy hands see less, and the weapon
// hangs on the back until it is needed.
import {blocked} from './world.js?v=165';
import {built} from './buildings.js?v=165';
import {tradeOf,sizes as indoor} from './rooms.js?v=165';
import {sizes as yard} from './yards.js?v=165';
import {zoneAt} from './expanse.js?v=165';
import {route} from './enemies.js?v=165';
// Height of the hands and the way they move.
export const works={cocina:[1.0,'stir'],fogon:[1.05,'stir'],horno:[1.0,'stir'],taller:[1.05,'hammer'],banco_motor:[1.05,'turn'],maquina:[.95,'turn'],motor:[.95,'turn'],banco_sierra:[.98,'turn'],mapas:[.98,'point'],escritorio:[.88,'point'],radio:[1.0,'turn'],
 estante:[1.2,'sort'],estanteria:[1.2,'sort'],armero:[1.1,'sort'],botiquin:[1.2,'sort'],archivo:[1.1,'sort'],municion:[.95,'sort'],requisa:[.95,'sort'],pallet:[1.0,'sort'],bolsas:[.9,'sort'],parva_bolsas:[1.1,'sort'],tolva:[.95,'turn'],bote:[1.08,'hammer'],
 lavatorio:[.98,'stir'],costura:[.95,'stir'],mostrador:[1.12,'point'],redes:[1.1,'stir'],aljibe:[1.0,'turn'],lenera:[.9,'sort'],carro:[.95,'hammer'],canon:[1.0,'turn'],mesada:[.86,'sort']};
export const seats=['comedor','mesada','cocina','barriles','radio','lenera','horno'];
const guarded=/^(cuadra|oficina|mando|arsenal|deposito|saqueo|garaje)$/,sizes={...yard,...indoor},cache=new WeakMap();
export const REST=[34,75];
// Every spot of the map, once per world.
export function spots(data){
 if(cache.has(data.solids))return cache.get(data.solids);const S=data.solids,out=[];
 const clear=(x,z,r=.3)=>!blocked(S,x,z,.14,r),taken=(x,z,r)=>out.some(o=>Math.abs(o.x-x)<r&&Math.abs(o.z-z)<r);
 for(const o of data.fittings){
  if(o.y>1||o.y<-1||!sizes[o.kind]||!works[o.kind]&&!seats.includes(o.kind))continue;const zone=zoneAt(o.x,o.z)?.id;if(!zone)continue;
  const [w,d]=sizes[o.kind],c=Math.cos(o.yaw),s=Math.sin(o.yaw),sides=[[0,1,d/2],[1,0,w/2],[-1,0,w/2],[0,-1,d/2]];let first=null;
  const at=([u,v,h],gap)=>[o.x+(u*c+v*s)*(h+gap),o.z+(-u*s+v*c)*(h+gap)];
  const face=(x,z,[u,v])=>Math.atan2(-(u*c+v*s),-u*s+v*c);
  if(works[o.kind])for(const q of sides){const [x,z]=at(q,.40);if(!clear(x,z)||taken(x,z,.8))continue;const yaw=face(x,z,q);first=q;out.push({x,z,y:0,yaw,act:'work',zone,kind:o.kind,hand:[x+Math.sin(yaw)*.44,works[o.kind][0],z-Math.cos(yaw)*.44],move:works[o.kind][1]});break}
  if(seats.includes(o.kind))for(const q of sides){if(q===first)continue;const [x,z]=at(q,.46);if(!clear(x,z,.34)||taken(x,z,.9))continue;out.push({x,z,y:0,yaw:face(x,z,q),act:'sit',zone,kind:o.kind,stool:true});break}
 }
 for(const b of built){const t=tradeOf(b,0);if(!guarded.test(t||''))continue;const zone=zoneAt(b.x,b.z)?.id;if(!zone)continue;const s=b.front||1;
  for(const k of [1,-1]){const x=b.x+(b.doorAt||0)+k*((b.gate||1.35)/2+.75),z=b.z+s*(b.d/2+.85);if(clear(x,z,.4)&&!taken(x,z,.9)){out.push({x,z,y:0,yaw:s>0?Math.PI:0,act:'guard',zone,kind:'puerta'});break}}}
 out.forEach((o,i)=>{o.i=i;o.phase=i*1.37%6.28});cache.set(S,out);return out;
}
const fit=e=>e.enemy&&!e.chief&&!e.perch&&!e.afloat&&!['boss','machine'].includes(e.role)&&!['dog','mortar','shield'].includes(e.craft)&&!e.ai?.post;
// Three of every five have something to do; the others walk their rounds.
export const busy=e=>Math.abs(Math.round(e.x*7+e.z*13))%5<3;
export function give(e,data,foes){
 if(!e.ai||!fit(e)||!busy(e))return e;const zone=zoneAt(e.x,e.z)?.id;if(!zone)return e;
 const held=new Set(foes.map(o=>o.ai?.post?.i)),list=[],near=spots(data).filter(o=>o.zone===zone).map(o=>[Math.hypot(o.x-e.x,o.z-e.z)+(o.i*7.3+e.x*3.1)%5-(o.act==='guard'?8:0),o]).filter(o=>o[0]<21).sort((a,b)=>a[0]-b[0]);
 for(const [,o] of near){if(list.length>2)break;if(list.some(q=>q.kind===o.kind)||!list.length&&held.has(o.i))continue;if(Math.hypot(o.x-e.x,o.z-e.z)>1.6&&!route(data.solids,e.x,e.z,o.x,o.z,5000).length)continue;list.push(o)}
 if(!list.length)return e;e.ai.chores=list;take(e,list[0]);return e;
}
// A few at a time, as they appear; those far from the player are already at it.
export function employ(foes,data,p,most=4){
 let n=0;for(const e of foes){if(!e.spawnKey||e.tasked)continue;e.tasked=true;give(e,data,foes);const q=e.ai?.post;if(e.ai?.chores&&q&&Math.hypot(e.x-p.x,e.z-p.z)>48&&Math.hypot(q.x-p.x,q.z-p.z)>48)Object.assign(e,{x:q.x,z:q.z,y:0,yaw:q.yaw});if(++n>=most)break}return n;
}
function take(e,o){const a=e.ai;a.post={...o};a.settled=false;a.goal=null;a.path=[];a.nextPath=0;a.stay=REST[0]+Math.abs(o.i*11.7+(e.x*5|0))%(REST[1]-REST[0]);a.at=0}
export function stop(e,startled=false){if(!e.busyHands)return;e.busyHands=false;e.tend=null;if(e.health>0){e.unarmed=false;if(startled)e.ai.react=Math.max(e.ai.react||0,.6)}}
const sway=(m,t)=>m==='stir'?[.07*Math.cos(t*3.1),0,.07*Math.sin(t*3.1)]:m==='hammer'?[0,.11*Math.abs(Math.sin(t*3.6)),0]:m==='turn'?[.05*Math.sin(t*2.2),.04*Math.cos(t*2.2),0]:m==='sort'?[.17*Math.sin(t*.9),.10*Math.max(0,Math.sin(t*1.8)),.02]:[.16*Math.sin(t*.6),.015*Math.sin(t*2.4),.07*Math.sin(t*.43)];
// The last hand's breadth, onto the stool and not beside it.
export function settle(e,o,dt){const d=Math.hypot(o.x-e.x,o.z-e.z);if(d<.005||d>.6)return;const k=Math.min(1,.4*dt/d);e.x+=(o.x-e.x)*k;e.z+=(o.z-e.z)*k}
// Where the hand is, a given time after starting.
export function handAt(q,at){
 const t=at+q.phase,m=sway(q.move,t),c=Math.cos(q.yaw),s=Math.sin(q.yaw),k=Math.min(1,(at-.35)/.6)*(q.move==='sort'?.55+.45*Math.sin(t*.9+1)**2:1);
 return {k,at:[q.hand[0]+m[0]*c+m[2]*s,q.hand[1]+m[1],q.hand[2]+m[0]*s-m[2]*c]};
}
export function tickChores(foes,dt){
 for(const e of foes){
  const a=e.ai;if(!a?.chores)continue;const q=a.post;
  if(e.health<=0){e.tend=null;e.busyHands=false;a.chores=null;continue}
  if(e.siege||e.march||e.trail||e.held||q&&q.i===undefined){stop(e);a.chores=null;if(q?.i!==undefined)a.post=null;continue}
  const calm=!a.seen&&!(a.memory>0)&&!(a.flinch>0)&&!e.attack&&!e.down&&!e.launched&&!(e.stun>0);
  if(!calm||!q){stop(e,true);continue}
  if(!a.settled){stop(e);continue}
  settle(e,q,dt);a.stay-=dt;a.at+=dt;
  if(a.stay<=0&&a.chores.length>1){const held=new Set(foes.filter(o=>o!==e).map(o=>o.ai?.post?.i)),i=a.chores.findIndex(o=>o.i===q.i);let next=null;for(let k=1;k<a.chores.length&&!next;k++){const o=a.chores[(i+k)%a.chores.length];if(!held.has(o.i))next=o}
   if(!next)a.stay=12;else{stop(e);if(e.rest){e.rest='';e.rising=.55}take(e,next);continue}}
  if(q.act!=='work'||a.at<.35)continue;
  if(!e.busyHands){e.busyHands=true;e.unarmed=true}
  e.tend=handAt(q,a.at);
 }
}
// A stool wherever somebody may sit down.
export const stools=data=>spots(data).filter(o=>o.stool).map(o=>({kind:'banqueta',x:o.x,y:.06,z:o.z,yaw:0,inside:true}));
