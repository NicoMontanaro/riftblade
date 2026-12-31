// The horse: one mount at a time, stolen from a stable (stables.js). It comes
// when he whistles, throws him if it is hurt too much, and can be killed. Pure rules, like the
// canoe: game.js feeds them, horse-props.js draws and moves the legs.
import {blocked,floorAt} from './world.js?v=165';
import {depthAt} from './relief.js?v=165';
import {mouthAt} from './under.js?v=165';
import {refugeGate,insideRefuge} from './safehouse.js?v=165';
import {bounds} from './frontier.js?v=165';
import {stableOf,stallOf,nameOf} from './stables.js?v=165';
import {normalizeBond,gifts} from './bond.js?v=165';
import {steer} from './enemies.js?v=165';
export const SADDLE=.62,REACH=2.1,TWIST=1.9,CALL=190,DEEP=1.0,JUMP={v:5.7,g:14.5,least:3.2};
export const post={x:refugeGate.x+6.6,z:refugeGate.z-4.6,yaw:Math.PI*.5};
// Pace asked by the rider: speed and how far the hooves are heard.
export const PACE={walk:{v:1.9,noise:3},trot:{v:7.6,noise:12},gallop:{v:12.4,noise:20}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Only a stolen horse is his: earlier saves were given one and start without.
export function normalizeHorse(raw,clock){const s=raw&&stableOf(raw.from),own=s&&normalizeBond(raw,clock),life=s&&gifts(s,own).life;return s&&[raw.x,raw.z,raw.yaw].every(Number.isFinite)&&Math.abs(raw.x)<400&&Math.abs(raw.z)<400?{x:raw.x,z:raw.z,yaw:raw.yaw,from:s.id,n:Math.max(0,Math.round(raw.n)||0),hp:clamp(Number.isFinite(raw.hp)?raw.hp:life,1,life),...own}:null}
export const steed=o=>{const s=stableOf(o.from),g=gifts(s,o);return Object.assign(freshHorse({x:o.x,z:o.z,yaw:o.yaw}),{from:o.from,n:o.n,hp:o.hp??g.life,...g,top:s.top,wind:g.lungs,coat:s.coat,trait:s.trait,wide:s.wide||1,name:nameOf(o.from,o.n)})};
// He became more his: what that gives, at once.
export function raise(h,o){const g=gifts(stableOf(o.from),o),more=g.life-h.life;Object.assign(h,g);h.hp=Math.min(h.life,h.hp+more)}
export const stalled=(s,n)=>Object.assign(steed({...stallOf(s),from:s.id,n}),{stall:s.id});
// A bullet finds the horse nearly as often as the rider.
export const SHARE=.45;
export function wound(h,n){h.hp-=n;h.sore=0;h.fear+=n*.35;return h.hp<=0}
export function mend(h,dt){h.sore=(h.sore||0)+dt;if(h.sore>10)h.hp=Math.min(h.life,h.hp+dt*1.6)}
export function kill(h){Object.assign(h,{mode:'dead',v:0,w:0,speed:0,fall:0,seat:null,side:h.w>0?1:-1})}
export const freshHorse=at=>({...at,y:0,v:0,w:0,vy:0,air:false,phase:0,wind:100,fear:0,k:0,mode:'idle',pace:'trot',t:0,speed:0,noise:0,ai:{path:[],nextPath:0,index:0}});
// Room for the body lengthwise: chest, middle and rump.
export function fits(solids,x,z,yaw,y=0){
 const s=Math.sin(yaw),c=-Math.cos(yaw);for(const [t,r] of [[.72,.30],[0,.34],[-.62,.30]]){const X=x+s*t,Z=z+c*t;if(X<bounds.minX+1||X>bounds.maxX-1||Z<bounds.minZ+1||Z>bounds.maxZ-1||insideRefuge(X,Z,-.7)||depthAt(X,Z)>DEEP||mouthAt(X,Z,.2)||blocked(solids,X,Z,y+.32,r,1.5))return false}return true}
// Puts him on a free spot as near as possible to where he was left.
export function stable(solids,h){
 if(!fits(solids,h.x,h.z,h.yaw)){let done=false;for(const at of [h,post])for(let r=0;r<14&&!done;r+=1)for(let i=0;i<12&&!done;i++){const x=at.x+Math.cos(i*.524)*r,z=at.z+Math.sin(i*.524)*r;for(let k=0;k<4;k++)if(fits(solids,x,z,k*.785)){Object.assign(h,{x,z,yaw:k*.785});done=true;break}}}
 h.y=floorAt(solids,h.x,h.z,.2);return h}
export const near=(h,p)=>!!h&&h.mode!=='flee'&&h.mode!=='dead'&&!h.air&&h.v<2&&Math.hypot(h.x-p.x,h.z-p.z)<REACH&&Math.abs(h.y-p.y)<.9;
export function mount(p,h){
 Object.assign(h,{v:0,w:0,k:0,from:[p.x,p.z,p.y],mode:'ridden',pace:'trot',gun:0,ready:0,fear:0,rider:p.health});p.horse=h;h.seat={k:0,top:0,yaw:h.yaw,mate:0,up:false};
 Object.assign(p,{rest:'ride',crouched:false,prone:false,duck:0,low:0,vx:0,vy:0,vz:0,speed:0,attack:'',guard:false,aiming:false,reload:0,dash:0,peeking:false,cover:null,wet:0});return h}
// A clear place on the ground beside him, the left one first as riders do.
export function beside(solids,h){
 const s=Math.sin(h.yaw),c=-Math.cos(h.yaw);for(const [q,t] of [[-1.05,0],[1.05,0],[-1.05,-.8],[1.05,-.8],[0,-1.7],[0,1.9],[-1.7,0],[1.7,0]]){const x=h.x-c*q+s*t,z=h.z+s*q+c*t,y=floorAt(solids,x,z,h.y+.1);if(Math.abs(y-h.y)<1&&!blocked(solids,x,z,y+.02,.36))return {x,z,y}}return {x:h.x,z:h.z,y:h.y}}
export function dismount(p,spot=null){const h=p.horse;if(!h)return;h.seat=null;h.mode='idle';h.wait=0;p.horse=null;p.rest='';if(spot)Object.assign(p,{x:spot.x,z:spot.z,y:spot.y,vx:0,vy:0,vz:0,grounded:true})}
// Moves the body one step; true when it could. Along the obstacle if not.
function advance(h,dt,solids){
 const dx=Math.sin(h.yaw)*h.v*dt,dz=-Math.cos(h.yaw)*h.v*dt,ok=(x,z)=>fits(solids,x,z,h.yaw,h.y);
 if(h.v<.01)return true;if(ok(h.x+dx,h.z+dz)){h.x+=dx;h.z+=dz;return true}
 // Already touching something: any step that leaves it is good.
 if(!ok(h.x,h.z)){for(const a of [0,1.57,-1.57,3.14]){const x=h.x+Math.sin(h.yaw+a)*dt*1.6,z=h.z-Math.cos(h.yaw+a)*dt*1.6;if(ok(x,z)||a===3.14&&!blocked(solids,x,z,h.y+.32,.3,1.5)){h.x=x;h.z=z;break}}h.v*=1-dt*4;return false}
 const slide=[[dx,0],[0,dz]].sort((a,b)=>Math.hypot(...b)-Math.hypot(...a)).find(([u,v])=>ok(h.x+u,h.z+v));if(slide&&Math.hypot(...slide)>.5*h.v*dt){h.x+=slide[0];h.z+=slide[1];h.v*=1-dt*1.5;return true}
 h.v*=Math.exp(-dt*10);return false}
function rise(h,dt,solids){
 const floor=floorAt(solids,h.x,h.z,h.y+.02);
 if(h.air){h.vy-=JUMP.g*dt;h.y+=h.vy*dt;if(h.y<=floor&&h.vy<0){h.y=floor;h.air=false;h.vy=0;return 'land'}}
 else if(floor<h.y-.45){h.air=true;h.vy=0}else h.y+=(floor-h.y)*(1-Math.exp(-dt*14));return ''}
const settle=(h,dt)=>{h.speed=Math.abs(h.v);h.wet=Math.max(0,-h.y);h.t+=dt};
// Hoof falls: one word each time two feet come down.
function beats(h,dt,solids){const said=rise(h,dt,solids),was=h.phase;if(!h.air)h.phase+=h.v*dt/strideOf(h.v);h.phase%=1;const n=h.v>5.4?3:2;return said||(h.v>.4&&!h.air&&Math.floor(was*n)!==Math.floor(h.phase*n)?'hoof':'')}
export const strideOf=v=>v<2.4?1.7:v<5.4?1.7+(v-2.4)*.30:2.6+(v-5.4)*.42;
export function tickRide(p,{x=0,z=0,hard=false,jump=false}={},dt,solids){
 const h=p.horse;let said='';h.k=Math.min(1,h.k+dt/.7);h.seat.k=h.k;
 const mag=h.k<1?0:Math.min(1,Math.hypot(x,z)),on=mag>.18,off=on?turn(h.yaw,Math.atan2(x,-z)):0,ahead=on?Math.max(0,Math.cos(off)):0;
 if(hard&&!h.tired&&on)h.wind=Math.max(0,h.wind-dt*6.5);else h.wind=Math.min(h.lungs||100,h.wind+dt*11);if(!h.wind)h.tired=true;else if(h.wind>35)h.tired=false;
 const gait=PACE[h.pace==='walk'&&!hard?'walk':hard&&!h.tired?'gallop':'trot'],wade=h.wet>.25?.5:1,want=(gait===PACE.gallop&&h.top||gait.v)*mag*wade*(Math.abs(off)>1.2?.12:.35+.65*ahead);
 h.v+=clamp(want-h.v,-dt*(on?9:7.5),dt*(h.v>7?3.6:6.2));if(h.v<.05&&!on)h.v=0;
 // Turns tight when slow; at a gallop he needs room.
 const rate=on?clamp(off*3.4,-1,1)*(h.air?.25:Math.max(1.25,3.1-h.v*.155)):0;h.w+=(rate-h.w)*(1-Math.exp(-dt*7));const yaw=h.yaw+h.w*dt;if(fits(solids,h.x,h.z,yaw,h.y)||!fits(solids,h.x,h.z,h.yaw,h.y))h.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));else h.w=0;
 if(jump&&!h.air&&h.v>JUMP.least&&h.wet<.3){h.air=true;h.vy=JUMP.v;said='jump'}
 const free=advance(h,dt,solids);if(!free&&h.v>5&&!h.air)said='bump';
 // Never left standing on top of a fence.
 const fell=beats(h,dt,solids);if(!h.air&&h.y>.7)h.v=Math.max(h.v,2.6);said||=fell;h.fear=Math.max(0,h.fear-dt*7);
 const w=h.k*h.k*(3-2*h.k),top=h.y+SADDLE,f=h.from;
 p.x=f&&h.k<1?f[0]+(h.x-f[0])*w:h.x;p.z=f&&h.k<1?f[1]+(h.z-f[1])*w:h.z;p.y=h.k<1?f[2]+(top-f[2])*w+.22*Math.sin(Math.PI*w):top;
 Object.assign(p,{vx:0,vy:0,vz:0,grounded:true,rest:'ride',wet:0,duck:0,low:0,crouched:false,speed:0,launched:false,dash:0});
 h.seat.yaw=h.yaw;settle(h,dt);h.noise=h.v<.3?0:h.v<2.6?PACE.walk.noise:h.v<8.2?PACE.trot.noise:PACE.gallop.noise;return said}
// Wounds taken in the saddle scare him; past the limit he throws the rider.
export function spook(h,hurt){h.fear+=hurt*1.5;return h.fear>=(h.nerve||70)}
export function flee(h,x,z){h.mode='flee';h.t0=5.5;h.goal=Math.atan2(h.x-x,-(h.z-z));h.fear=0}
export function call(h,p){if(!h||p.horse||Math.hypot(h.x-p.x,h.z-p.z)>CALL*(typeof h.call==='number'?h.call:1))return false;h.mode='come';h.lost=0;h.best=1e9;h.ai.path=[];h.ai.nextPath=0;return true}
// On his own: grazing, answering a whistle or running from the shots.
export function tickLoose(h,p,dt,solids){
 let want=0,goal=h.yaw;const d=Math.hypot(p.x-h.x,p.z-h.z);
 if(h.mode==='flee'){h.t0-=dt;want=10.5;goal=h.goal;if(h.stuck>.3){h.goal+=1.1;h.stuck=0}if(h.t0<=0){h.mode='idle';if(h.loyal)call(h,p)}}
 else if(h.mode==='come'){
  if(d<2.7)h.mode='idle';else{const [u,v]=steer(h,[p.x,p.z],solids,dt);if(u||v)goal=Math.atan2(u,-v);want=d>14?11:d>6?6:2.6;
   // Whatever holds him, out of sight he finds his own way round.
   if(d<h.best-1){h.best=d;h.lost=0}else if((h.lost+=dt)>5){h.lost=0;h.best=1e9;for(let i=0;i<10;i++){const a=p.yaw+Math.PI+(i%2?1:-1)*i*.22,x=p.x+Math.sin(a)*17,z=p.z-Math.cos(a)*17;if(fits(solids,x,z,a+Math.PI)&&Math.abs(floorAt(solids,x,z,.2))<.3){Object.assign(h,{x,z,yaw:Math.atan2(Math.sin(a+Math.PI),Math.cos(a+Math.PI)),y:0});h.ai.path=[];break}}}}
 }
 const off=turn(h.yaw,goal);if(want){h.w+=(clamp(off*3,-1,1)*2.6-h.w)*(1-Math.exp(-dt*7));want*=Math.max(.15,Math.cos(off))}else h.w*=Math.exp(-dt*6);
 h.yaw=Math.atan2(Math.sin(h.yaw+h.w*dt),Math.cos(h.yaw+h.w*dt));h.v+=clamp(want-h.v,-dt*8,dt*6);const ok=advance(h,dt,solids);h.stuck=ok?0:(h.stuck||0)+dt;const said=beats(h,dt,solids);h.wind=Math.min(h.lungs||100,h.wind+dt*14);settle(h,dt);h.noise=0;return said}
// ---- How the body moves: shared by the legs, the saddle and the rider.
const mix=(a,b,k)=>a+(b-a)*k,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export function gait(h){
 const v=h.speed||0,t=smooth(2.0,3.4,v),g=smooth(5.0,6.6,v),go=smooth(.05,1.2,v),ph=h.phase*Math.PI*2;
 // Order in which each foot comes down: fore left and right, hind left and right.
 const off=[mix(mix(.25,.5,t),.45,g),mix(mix(.75,1,t),.60,g),mix(0,0,g),mix(.5,mix(.5,.13,g),t)],duty=mix(mix(.62,.46,t),mix(.36,.25,smooth(8,12,v)),g),half=Math.min(.60,strideOf(v)*duty/2)*go;
 const bob=go*(1-g)*.022*Math.cos(ph*2)*(.4+t)+g*.060*Math.sin(ph+.9),pitch=g*.055*Math.sin(ph-.5)+(h.air?clamp(h.vy*.055,-.30,.30):0);
 return {off,duty,half,lift:go*mix(mix(.10,.17,t),.30,g),bob:bob-.022*go,pitch,go,g,ph}}
