// The motor launch of the occupiers: up and down the riacho with one
// at the helm and one at the bow. It is heard long before it is seen; reeds, islands and a still canoe
// are the answer. Pure rules: game.js gives it bodies.
import {tide} from './relief.js?v=150';
import {patrolRoute} from './river.js?v=150';
import {clamp,DECK} from './world.js?v=150';
export const LAUNCH={cruise:5.2,near:26,hear:115,back:900,dry:2700,linger:11};
const at=[0];for(let i=1;i<patrolRoute.length;i++)at.push(at[i-1]+Math.hypot(patrolRoute[i][0]-patrolRoute[i-1][0],patrolRoute[i][1]-patrolRoute[i-1][1]));
export const LENGTH=at.at(-1);
export function pointAt(s){s=clamp(s,0,LENGTH);let i=1;while(i<at.length-1&&at[i]<s)i++;const k=(s-at[i-1])/(at[i]-at[i-1]),a=patrolRoute[i-1],b=patrolRoute[i];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
const heading=(s,dir)=>{const a=pointAt(s-5*dir),b=pointAt(s+5*dir);return Math.atan2(b[0]-a[0],a[1]-b[1])},turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Places on board, forward positive: the gunner behind the bow plate, the helmsman at the wheel.
export const crewSeats=[[0,1.42],[0,-1.02]];
// What can be broken: the fuel drum is the weak spot, then the motors.
export const HP=320,DRUM={side:.40,fwd:-1.95,y:.45,r:.36},SINK=13;
const parts={drum:3,motor:1.4,hull:.4};
// Where a shot from a to b touches her, if it does.
export function hitBoat(l,a,b){
 if(l.sunk!==undefined)return null;const s=Math.sin(l.yaw),c=Math.cos(l.yaw),to=q=>{const x=q[0]-l.x,z=q[2]-l.z;return [x*c+z*s,x*s-z*c,q[1]]},A=to(a),B=to(b),D=B.map((v,i)=>v-A[i]),L=D.reduce((n,v)=>n+v*v,0)||1;
 const at=t=>a.map((v,i)=>v+(b[i]-v)*t),q=[DRUM.side,DRUM.fwd,DRUM.y],t=clamp(q.reduce((n,v,i)=>n+(v-A[i])*D[i],0)/L,0,1);
 if(Math.hypot(...q.map((v,i)=>A[i]+D[i]*t-v))<DRUM.r)return {part:'drum',point:at(t)};
 const box=(lo,hi)=>{let u=0,v=1;for(let i=0;i<3;i++){if(Math.abs(D[i])<1e-6){if(A[i]<lo[i]||A[i]>hi[i])return -1;continue}const m=(lo[i]-A[i])/D[i],n=(hi[i]-A[i])/D[i];u=Math.max(u,Math.min(m,n));v=Math.min(v,Math.max(m,n))}return u<=v?u:-1};
 for(const [part,lo,hi] of [['motor',[-.75,-3.6,-.1],[.75,-2.95,1.1]],['hull',[-.98,-3.0,-.12],[.98,2.5,.68]]]){const k=box(lo,hi);if(k>=0)return {part,point:at(k)}}return null;
}
// Returns 'smoke' once at half, 'boom' when she goes.
export function wound(l,n,part='hull'){
 if(l.sunk!==undefined)return '';const was=l.hp;l.hp=Math.max(0,l.hp-n*(parts[part]||1));if(!l.hp){l.sunk=0;l.adrift=true;return 'boom'}return was>HP/2&&l.hp<=HP/2?'smoke':''}
export function blast(l,g,reach=5.5){const s=Math.sin(l.yaw),c=-Math.cos(l.yaw),t=clamp((g.x-l.x)*s+(g.z-l.z)*c,-3,2.8),d=Math.hypot(g.x-l.x-s*t,g.z-l.z-c*t);return d<reach?Math.round(280*Math.min(1,1.15*(1-d/reach))):0}
export const deck=DECK.deck;
export function normalizeLaunch(raw,clock=0){const o=raw&&typeof raw==='object'?raw:{},n=(v,d)=>Number.isFinite(v)?v:d;return {s:clamp(n(o.s,LENGTH*.08),0,LENGTH),dir:o.dir===-1?-1:1,next:clamp(n(o.next,0),0,clock+LAUNCH.dry)}}
export function freshLaunch(w){const [x,z]=pointAt(w.s);return {s:w.s,dir:w.dir,x,z,yaw:heading(w.s,w.dir),v:LAUNCH.cruise,crew:[],hp:HP,wait:0,adrift:false,wet:.5,speed:0}}
export const seatAt=(l,[side,fwd])=>[l.x+Math.sin(l.yaw)*fwd+Math.cos(l.yaw)*side,l.z-Math.cos(l.yaw)*fwd+Math.sin(l.yaw)*side];
// p: whoever they hunt. Returns 'adrift' once, when nobody is left on board.
export function tickLaunch(l,p,dt,{block=null}={}){
 l.was={x:l.x,z:l.z,yaw:l.yaw};
 if(l.sunk!==undefined){l.sunk+=dt;l.v*=Math.exp(-dt*1.5);l.speed=l.v;return l.sunk>SINK?'gone':''}
 const alive=l.crew.filter(e=>e.health>0),d=Math.hypot(l.x-p.x,l.z-p.z);let said='';
 if(l.crew.length&&!alive.length&&!l.adrift){l.adrift=true;said='adrift'}
 const sees=alive.some(e=>e.ai?.seen),knows=sees||alive.some(e=>e.ai?.memory>0);
 l.wait=sees?LAUNCH.linger:Math.max(0,l.wait-dt);
 // In a fight she keeps her distance: closer if far, still when in range.
 let want=l.adrift?0:l.wait>0&&d<LAUNCH.near?0:l.wait>0&&knows?LAUNCH.cruise*.55:LAUNCH.cruise;if(l.hp<HP/2)want*=.6;
 if(l.wait>0&&!l.adrift&&d>LAUNCH.near){const a=pointAt(l.s+6),b=pointAt(l.s-6),up=Math.hypot(a[0]-p.x,a[1]-p.z)<Math.hypot(b[0]-p.x,b[1]-p.z)?1:-1;if(up!==l.dir&&(l.turned=(l.turned||0)+dt)>1.2){l.dir=up;l.turned=0}}
 if(block){const f=(block.x-l.x)*Math.sin(l.yaw)-(block.z-l.z)*Math.cos(l.yaw),q=Math.hypot(block.x-l.x,block.z-l.z);if(f>0&&q<6.5)want=0}
 l.v+=(want-l.v)*(1-Math.exp(-dt*(want<l.v?1.1:.6)));l.s+=l.v*l.dir*dt;
 if(l.s>=LENGTH-1){l.s=LENGTH-1;l.dir=-1}else if(l.s<=1){l.s=1;l.dir=1}
 const [x,z]=pointAt(l.s),goal=heading(l.s,l.dir),k=1-Math.exp(-dt*3);l.x+=(x-l.x)*k;l.z+=(z-l.z)*k;l.yaw+=clamp(turn(l.yaw,goal),-1.1*dt,1.1*dt);l.speed=l.v;l.wet=.5;
 l.crew.forEach((e,i)=>{if(e.health<=0)return;[e.x,e.z]=seatAt(l,crewSeats[i]);e.y=deck+tide.rise;e.deck={x:l.x,z:l.z,yaw:l.yaw};e.vx=e.vy=e.vz=0;e.grounded=true;e.launched=false;e.down=null;e.wet=0;e.speed=0;if(e.perch){const f=l.yaw;e.yaw+=turn(e.perch.yaw,f);e.perch.yaw=f}});
 return said}
