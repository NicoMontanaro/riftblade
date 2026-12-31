// Getting a place ready between one wave and the next: barricades to shoot
// from, wires with tins across the ways in, and a box with rounds by the mast.
// The neighbours work too. It also makes sure that no wave hangs for ever on
// one man who got stuck. Pure rules; game.js puts in the words and the sounds.
import {blocked,floorAt,placeSolid,liftSolid,lineClear,tickActor} from './world.js?v=161';
import {nav,steer} from './enemies.js?v=161';
import {knockdown} from './knockdown.js?v=161';
export const REST=32,FIRST=30,READY=4,REACH=2.1;
export const kinds={
 muro:{name:'BARRICADA',act:'LEVANTAR LA BARRICADA',time:4.2,half:[1.75,.6]},
 alambre:{name:'ALAMBRE',act:'TENDER EL ALAMBRE CON LATAS',time:2.8,half:[1.5,.25]},
 cajon:{name:'CAJÓN',act:'AGARRAR BALAS Y VENDAS',time:0,half:[.42,.32]}};
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Quarter turns only: "out" is where they come from.
const outOf=yaw=>[Math.round(Math.sin(yaw)),-Math.round(Math.cos(yaw))];
export const across=w=>[-w.out[1],w.out[0]];
const size=w=>{const [a,b]=kinds[w.kind].half;return w.out[0]?[b,a]:[a,b]};
const boxOf=w=>{const [a,b]=size(w),h=w.kind==='muro'?1.1:.55;return {x:w.x,y:h/2+w.y,z:w.z,w:a*2,h,d:b*2,m:'wood',ry:0,solid:true,hidden:true,works:true}};
// Room for the piece and to walk all around it, on dry and level ground.
function fits(solids,w,dry,margin=1){
 const [a,b]=size(w);for(const u of [-1,-.5,0,.5,1])for(const v of [-1,0,1]){const x=w.x+u*(a+margin),z=w.z+v*(b+margin);if(!dry(x,z)||Math.abs(floorAt(solids,x,z,.3)-w.y)>.12||blocked(solids,x,z,.12,.3))return false}
 return true;
}
// Three ways in, well apart: a barricade on each and a wire further out.
// Nobody shoots at a wall three steps away, nor strings a wire along a house.
const faces=(solids,w,n,back=0)=>[-1,0,1].every(k=>{const [u,v]=across(w),x=w.x+u*k*.9,z=w.z+v*k*.9;return lineClear(solids,x-w.out[0]*back,1.3,z-w.out[1]*back,x+w.out[0]*n,1.3,z+w.out[1]*n)});
export function plan(solids,place,{dry=()=>true,keep=[],walls=3,near=[7,8.5,10,5.8,11.5,13],far=[12.5,14.5,16.5,18.5]}={}){
 const list=[],free=(x,z,r)=>keep.every(q=>Math.hypot(q[0]-x,q[1]-z)>r)&&list.every(o=>Math.hypot(o.x-x,o.z-z)>r+.8);
 const put=(kind,x,z,a,room=1,view=0)=>{const w={kind,x,z,y:0,out:outOf(Math.round(a/(Math.PI/2))*Math.PI/2),k:0,built:false};
  if(!free(x,z,2.6)||!fits(solids,w,dry,kind==='cajon'?.6:room)||view&&!faces(solids,w,view,kind==='alambre'?2:0)||!nav.route(solids,place.x,place.z,x,z,9000).length)return null;list.push(w);return w};
 const taken=[];
 // First the open approaches with room to spare; then whatever there is.
 for(const [room,gap,open] of [[1,1.35,true],[.75,1.1,true],[.7,.95,false]])for(const r of near)for(let i=0;i<32&&taken.length<walls;i++){const a=i*2.399,x=place.x+Math.sin(a)*r,z=place.z-Math.cos(a)*r;
  if(taken.some(b=>Math.abs(turn(a,b))<gap)||open&&!lineClear(solids,place.x+Math.sin(a)*.8,1.3,place.z-Math.cos(a)*.8,x,1.3,z))continue;if(put('muro',x,z,a,room,open?6:2.5))taken.push(a)}
 for(const a of taken)far:for(const r of far)for(const s of [0,.18,-.18,.36,-.36,.55,-.55])if(put('alambre',place.x+Math.sin(a+s)*r,place.z-Math.cos(a+s)*r,a,.45,2.5))break far;
 box:for(const r of [2.6,3.4,4.4])for(let i=0;i<12;i++){const a=i*Math.PI/6;if(put('cajon',place.x+Math.sin(a)*r,place.z-Math.cos(a)*r,a)){const w=list.at(-1);w.k=1;w.built=true;break box}}
 return list;
}
export function wire(solids,[x,z],[u,v]){return {kind:'alambre',x,z,y:0,out:Math.abs(u)>Math.abs(v)?[Math.sign(u),0]:[0,Math.sign(v)||1],k:0,built:false,outside:true}}
export function raiseBox(solids,w){if(w.box)return;w.box=boxOf(w);if(w.kind==='alambre'){w.box=null;return}placeSolid(solids,w.box);nav.retouch(solids,[w.box])}
export function clear(solids,list){for(const w of list||[])if(w.box){liftSolid(solids,w.box);nav.retouch(solids,[w.box]);w.box=null}}
export const count=(list,kind)=>[(list||[]).filter(w=>w.kind===kind&&w.built&&!w.sprung).length,(list||[]).filter(w=>w.kind===kind).length];
// What the hand can do here: finish the nearest one, or open the box.
export function nearWork(list,p){
 let best=null,near=REACH;for(const w of list||[]){if(w.kind==='cajon'?false:w.built&&!w.sprung)continue;const [a,b]=size(w),d=Math.hypot(Math.max(0,Math.abs(p.x-w.x)-a),Math.max(0,Math.abs(p.z-w.z)-b));if(d<near&&Math.abs(p.y-w.y)<1){near=d;best=w}}return best;
}
// Returns true on the instant it is done. Nobody stays inside of the wall.
export function build(solids,w,dt,rate=1,actors=[]){
 if(w.built&&!w.sprung)return false;if(w.sprung){w.sprung=false;w.built=false;w.k=0;w.skip=null}
 w.k=Math.min(1,w.k+dt*rate/kinds[w.kind].time);if(w.k<1)return false;w.built=true;
 if(w.kind==='muro'){const [a,b]=size(w);for(const e of actors){const dx=e.x-w.x,dz=e.z-w.z;if(Math.abs(dx)<a+.36&&Math.abs(dz)<b+.36){const s=dx*w.out[0]+dz*w.out[1]>0?1:-1,far=(w.out[0]?a:b)+.4;if(w.out[0])e.x=w.x+s*far;else e.z=w.z+s*far*Math.sign(w.out[1])}}}
 raiseBox(solids,w);return true;
}
// Behind it, seen from outside.
export const behind=(w,d=1.15,side=0)=>{const [u,v]=across(w);return [w.x-w.out[0]*d+u*side,w.z-w.out[1]*d+v*side]};
// A neighbour in the break: goes to the next unfinished piece and works on it;
// with everything done he waits behind a barricade. False: nothing for him.
export function help(e,list,mates,solids,dt,actors){
 if(e.armed||e.hurt>0||!list?.length)return false;const open=w=>w.kind!=='cajon'&&!w.outside&&(!w.built||w.sprung);
 if(!e.duty||!open(e.duty)){e.duty=list.filter(w=>open(w)&&!mates.some(m=>m!==e&&m.duty===w)).sort((a,b)=>(a.kind==='muro'?0:1)-(b.kind==='muro'?0:1)||Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z))[0]||null}
 const walls=list.filter(w=>w.kind==='muro'&&w.built),i=Math.max(0,mates.indexOf(e)),w=e.duty||walls[i%Math.max(1,walls.length)];if(!w)return false;
 const [x,z]=behind(w,e.duty?1.05:1.25,e.duty?0:i%2?.7:-.7),d=Math.hypot(x-e.x,z-e.z);e.goal=null;e.crouched=false;let input={x:0,z:0},face=Math.atan2(w.out[0],-w.out[1]),done=false;
 if(d>.5){const [u,v]=steer(e,[x,z],solids,dt);input={x:u*.62,z:v*.62};if(u||v)face=Math.atan2(u,-v);e.act='';e.actAt=0}
 else if(e.duty){if(e.act!=='fix'||e.actAt>5.2){e.act='fix';e.actAt=0}done=build(solids,w,dt,.24,actors)}else{e.act='';e.crouched=true}
 e.actAt=(e.actAt||0)+dt;e.yaw+=Math.max(-dt*6,Math.min(dt*6,turn(e.yaw,face)));tickActor(e,dt,solids,input);return done?'done':true;
}
export function dismiss(mates){for(const e of mates)if(e.duty){e.duty=null;e.act=''}}
// Who puts his foot on a wire. Veterans may see it by day and step over it.
export function trip(list,foes,day=1,r=Math.random){
 const out=[];for(const w of list||[]){if(w.kind!=='alambre'||!w.built||w.sprung)continue;const [a,b]=size(w);
  for(const e of foes){if(e.health<=0||e.down||e.launched||e.perch||e.afloat||e.craft==='mortar'||!e.grounded||e.y>1||Math.abs(e.x-w.x)>a+.1||Math.abs(e.z-w.z)>b+.14)continue;
   if(w.skip?.includes(e))continue;if((e.rank||e.level||1)>=3&&day>.5&&r()<.35){(w.skip??=[]).push(e);continue}
   w.sprung=true;const yaw=e.speed>.3?Math.atan2(e.vx,-e.vz):e.yaw;if(!knockdown(e,yaw,.35))e.stun=Math.max(e.stun||0,.9);e.tagged=Math.max(e.tagged||0,8);out.push([w,e]);break}}
 return out;
}
// ---- No wave waits for ever ----
// Contact is a shot, a wound or somebody moving in. Being "seen" does not count:
// one who sees and cannot come would keep everybody waiting.
export const CALM=14,LEAVE=48,STUCK=9;
export function chase(s,crew,p,post,solids,dt,arrive){
 const life=crew.reduce((n,e)=>n+Math.max(0,e.health),0)+p.health,fired=crew.some(e=>e.attack);
 s.quiet=life<(s.life??Infinity)-.01||fired?0:(s.quiet||0)+dt;s.life=life;
 const go=(e,to)=>Object.assign(e.ai,{tac:null,last:[...to],lastY:0,memory:7,heardOnly:false,planned:true,flank:null,hunt:null,coverGoal:null,coverTimer:0,wait:0,rest:0,path:[],nextPath:0});
 for(const e of crew){
  if(!e.ai||e.health<=0||e.job)continue;const a=e.stand0??=[e.x,e.z,0];
  if(Math.hypot(e.x-a[0],e.z-a[1])>1.6||e.attack||e.down){e.stand0=[e.x,e.z,0];continue}a[2]+=dt;
  if(a[2]>STUCK&&!e.pushed){e.pushed=true;go(e,[post.x,post.z])}
  // Out of sight and still nailed to the ground: he comes round another way.
  if(a[2]>STUCK*2.2&&Math.hypot(e.x-p.x,e.z-p.z)>9&&!lineClear(solids,p.x,p.y+1.5,p.z,e.x,e.y+1.2,e.z)){const to=arrive();if(to){Object.assign(e,{x:to[0],z:to[1],y:0,vx:0,vz:0});go(e,[p.x,p.z])}e.stand0=null;e.pushed=false}
  else if(a[2]>STUCK*2.2){e.stand0=[e.x,e.z,0];e.pushed=false}
 }
 if(crew.length&&crew.length<=2)for(const e of crew)e.tagged=Math.max(e.tagged||0,1.5);
 if(s.quiet>CALM&&(s.callAt=(s.callAt||0)-dt)<=0){s.callAt=7;for(const e of crew)if(e.ai&&!e.job&&!e.attack)go(e,[Math.round(p.x/3)*3,Math.round(p.z/3)*3])}
 return s.quiet>LEAVE?'leave':'';
}
