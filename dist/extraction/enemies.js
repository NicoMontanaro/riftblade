// Enemy locomotion and perception are separate from the player's arcade controller.
import {floorAt,lowerBy,blocked,clamp,norm,lineClear,tickActor,canAct,windowFor} from './world.js?v=165';
import {knockdown,tickDown} from './knockdown.js?v=165';
import {worldHit} from './camera.js?v=165';
import {basin,DEEP} from './relief.js?v=165';
import {pitAt,below,storey} from './under.js?v=165';
import {burrow,guide} from './burrow.js?v=165';
import {bounds} from './frontier.js?v=165';
import {study} from './guise.js?v=165';
import {bladeGuard,lunge} from './chiefs.js?v=165';
import {updateSentry} from './sentries.js?v=165';
import {fight,REACH,reachOf} from './tactics.js?v=165';
import {climb,indoors,hunting} from './squad.js?v=165';
import {updateDog,updateSniper,tend} from './specialists.js?v=165';
import {raised,SHIELD} from './shield.js?v=165';
import {press} from './breacher.js?v=165';
const TAU=2*Math.PI,range=(a,b,r)=>a+(b-a)*r(),angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const direction=(dx,dz)=>Math.atan2(dx,-dz);
export function turnToward(yaw,target,max){return yaw+clamp(angle(yaw,target),-max,max)}
export function configureEnemy(e,i=0,r=Math.random){
 Object.assign(e,{ai:{mode:'patrol',home:[e.x,e.z],goal:null,path:[],scan:range(.06,.36,r),seen:false,memory:0,last:null,react:0,decision:range(.4,1.4,r),rest:range(.3,1.6,r),nextPath:0,stuck:0,strafe:r()<.5?-1:1,burst:0,windup:0,flinch:0,oldHP:e.health,coverTimer:0,coverCooldown:0,coverGoal:null,radio:0,aimBias:range(-.075,.075,r),walk:range(1.15,1.55,r),run:range(2.65,3.3,r),index:i},cd:range(.6,1.6,r),yaw:range(-Math.PI,Math.PI,r),pitch:0,poseSpeed:0});
 return e;
}
// Ground-level navigation grid shared by all enemies, rebuilt only when the map changes.
import {air,carriesLight,nightReach} from './weather.js?v=165';
const navCache=new WeakMap(),X0=bounds.minX+1,X1=bounds.maxX-1,Z0=bounds.minZ+1,Z1=bounds.maxZ-1,W=X1-X0+1,H=Z1-Z0+1,key=(x,z)=>(z-Z0)*W+x-X0,coord=k=>[k%W+X0,Math.floor(k/W)+Z0];
// Soldiers wade, but nobody crosses a lagoon on foot unless something bridges it.
const sunk=(solids,x,z)=>(basin(x,z)>DEEP||pitAt(x,z)>0)&&floorAt(solids,x,z,.1)<-DEEP;
// A board or a fence can stand between two free cells without touching either:
// those steps are kept apart, one bit towards +x and another towards +z.
const cutCache=new WeakMap(),thin=b=>Math.min(b.w,b.d)<.24;
function cutEdges(c,solids,b){for(let z=Math.floor(b.z-b.d/2-1);z<=b.z+b.d/2+1;z++)for(let x=Math.floor(b.x-b.w/2-1);x<=b.x+b.w/2+1;x++)if(x>=X0&&x<=X1&&z>=Z0&&z<=Z1)c[key(x,z)]=(x<X1&&blocked(solids,x+.5,z,.12,.44)?1:0)|(z<Z1&&blocked(solids,x,z+.5,.12,.44)?2:0)}
function grid(solids){if(navCache.has(solids))return navCache.get(solids);let a=new Uint8Array(W*H);const c=new Uint8Array(W*H);for(const b of solids)if(thin(b)&&!b.leaf&&b.y-b.h/2<1.6)cutEdges(c,solids,b);cutCache.set(solids,c);for(let z=Z0;z<=Z1;z++)for(let x=X0;x<=X1;x++)a[key(x,z)]=!sunk(solids,x,z)&&!blocked(solids,x,z,.12,.44);for(const b of solids)if(b.leaf&&!b.leaf.open)leafCells(b,k=>a[k]=0);navCache.set(solids,a);return a}
// A leaf is thinner than a cell: both sides of a shut door count as closed.
function leafCells(b,f){const L=b.leaf,X=L.hor?.8:.56,Z=L.hor?.56:.8;for(let z=Math.ceil(b.z-Z);z<=b.z+Z;z++)for(let x=Math.ceil(b.x-X);x<=b.x+X;x++)if(x>=X0&&x<=X1&&z>=Z0&&z<=Z1)f(key(x,z),x,z)}
// Something large stops, or drives off: look again at the cells under it.
function retouch(solids,boxes){const a=navCache.get(solids),c=cutCache.get(solids);if(c)for(const b of boxes)cutEdges(c,solids,b);if(a)for(const b of boxes)for(let z=Math.ceil(b.z-b.d/2-1);z<=b.z+b.d/2+1;z++)for(let x=Math.ceil(b.x-b.w/2-1);x<=b.x+b.w/2+1;x++)if(x>=X0&&x<=X1&&z>=Z0&&z<=Z1)a[key(x,z)]=!sunk(solids,x,z)&&!blocked(solids,x,z,.12,.44)?1:0}
function refresh(solids,b){const a=navCache.get(solids);if(a)leafCells(b,(k,x,z)=>a[k]=b.leaf.open&&!sunk(solids,x,z)&&!blocked(solids,x,z,.12,.44)?1:0)}
function cell(g,x,z){let a=clamp(Math.round(x),X0,X1),b=clamp(Math.round(z),Z0,Z1),best=-1,d=Infinity;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){let xx=a+i,zz=b+j;if(xx<X0||xx>X1||zz<Z0||zz>Z1)continue;let k=key(xx,zz),n=Math.hypot(x-xx,z-zz);if(g[k]&&n<d){d=n;best=k}}return best}
const parent=new Int32Array(W*H),queue=new Int32Array(W*H),seen=new Int32Array(W*H);let stamp=0;
export function route(solids,sx,sz,tx,tz,limit=Infinity){
 let g=grid(solids),cuts=cutCache.get(solids),start=cell(g,sx,sz),end=cell(g,tx,tz);if(start<0||end<0||start===end)return [];
 // The big map shares its buffers between searches; a stamp marks this one.
 if(++stamp>2e9){seen.fill(0);stamp=1}
 const q=queue;let head=0,tail=0;q[tail++]=start;parent[start]=start;seen[start]=stamp;
 while(head<tail&&head<limit){let id=q[head++];if(id===end)break;let [x,z]=coord(id);for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let xx=x+dx,zz=z+dz;if(xx<X0||xx>X1||zz<Z0||zz>Z1)continue;let k=key(xx,zz);if(g[k]&&seen[k]!==stamp&&!(cuts[dx<0||dz<0?k:id]&(dx?1:2))){seen[k]=stamp;parent[k]=id;q[tail++]=k}}}
 if(seen[end]!==stamp)return [];let out=[];for(let k=end;k!==start;k=parent[k])out.push(coord(k));return out.reverse();
}
function walkClear(solids,x,z,tx,tz){let d=Math.hypot(tx-x,tz-z);for(let t=.35;t<=d;t+=.35){let f=t/d;const X=x+(tx-x)*f,Z=z+(tz-z)*f;if(sunk(solids,X,Z)||blocked(solids,X,Z,.12,.44))return false}return !sunk(solids,tx,tz)&&!blocked(solids,tx,tz,.12,.44)}
// Nobody walks into the fire: that part of the step is turned aside.
export function steer(e,goal,solids,dt){
 const v=headFor(e,goal,solids,dt),q=air.heat&&(v[0]||v[1])?air.heat(e.x,e.z):null;if(!q)return v;const into=v[0]*q[0]+v[1]*q[1];if(into>.2)return v;
 const s=v[0]*-q[1]+v[1]*q[0]<0?-1:1;return norm(q[0]*.8-q[1]*s,q[1]*.8+q[0]*s);
}
// The last steps up to a table or a stove, where there is just room to stand.
function beside(solids,x,z,tx,tz){const d=Math.hypot(tx-x,tz-z);if(d>2.6)return false;for(let t=.15;t<d;t+=.15){const X=x+(tx-x)*t/d,Z=z+(tz-z)*t/d;if(sunk(solids,X,Z)||blocked(solids,X,Z,.14,.27))return false}return true}
function headFor(e,goal,solids,dt){let a=e.ai;if(!goal)return [0,0];let [tx,tz]=goal;a.nextPath-=dt;if(walkClear(solids,e.x,e.z,tx,tz)){a.path=[];return norm(tx-e.x,tz-e.z)}if((e.daily||a.chores)&&beside(solids,e.x,e.z,tx,tz))return norm(tx-e.x,tz-e.z);if(a.nextPath<=0){a.path=route(solids,e.x,e.z,tx,tz,26000);a.nextPath=.85+a.index*.09}while(a.path.length&&Math.hypot(a.path[0][0]-e.x,a.path[0][1]-e.z)<.55)a.path.shift();if(a.path.length){let far=0;for(let i=1;i<Math.min(a.path.length,5);i++)if(walkClear(solids,e.x,e.z,...a.path[i]))far=i;return norm(a.path[far][0]-e.x,a.path[far][1]-e.z)}return [0,0]}
export const nav={walkClear,route,refresh,retouch,inside:(x,z)=>x>X0&&x<X1&&z>Z0&&z<Z1};
function patrolPoint(e,solids,r){let a=e.ai;for(let i=0;i<9;i++){let th=TAU*r(),d=range(2.4,6,r),x=clamp(a.home[0]+Math.cos(th)*d,X0,X1),z=clamp(a.home[1]+Math.sin(th)*d,Z0,Z1);if(!blocked(solids,x,z,.1,.55))return [x,z]}return a.home}
// Look for a nearby reachable place with a real obstacle between the agent
// and its opponent. Low crates are enough to shield the crouched torso.
export function findCover(e,p,solids){
 let best=null,score=Infinity;
 for(let r of [2.2,3.7,5.3])for(let k=0;k<12;k++){
  let th=k*Math.PI/6,x=e.x+Math.cos(th)*r,z=e.z+Math.sin(th)*r;
  if(x<X0||x>X1||z<Z0||z>Z1||blocked(solids,x,z,.1,.43)||!walkClear(solids,e.x,e.z,x,z))continue;
  if(lineClear(solids,p.x,p.y+1.28-lowerBy(p),p.z,x,.88,z))continue;
  // Prefer tall cover, short detours and positions outside melee range.
  let dist=Math.hypot(x-p.x,z-p.z);if(dist<3)continue;
  let rank=r+.35*Math.max(0,5-dist)+(lineClear(solids,p.x,p.y+1.35-lowerBy(p),p.z,x,1.35,z)?1.8:0);
  if(rank<score){score=rank;best=[x,z]}
 }
 return best;
}
// Search once per lost contact. Only the observed position and static
// geometry inform this choice, never the hidden player's current coordinates.
export function searchAngle(e,solids,others){
 const a=e.ai,[x,z]=a.last,[fx,fz]=norm(x-e.x,z-e.z);
 if(e.weapon!=='rifle'||Math.hypot(x-e.x,z-e.z)<3)return null;
 // Fan out from the nearest searching partner instead of crossing paths.
 let side=a.index%2?-1:1,near=7;
 for(const o of others){
  if(o===e||o.health<=0||!o.ai?.memory)continue;
  const dx=e.x-o.x,dz=e.z-o.z,dist=Math.hypot(dx,dz),separation=-fz*dx+fx*dz;
  if(dist<near&&Math.abs(separation)>.25){side=Math.sign(separation);near=dist}
 }
 let best=null,score=Infinity;
 for(const sign of [side,-side])for(const width of [2.4,3.8,5.2]){
  const tx=e.x+fx*1.35-fz*width*sign,tz=e.z+fz*1.35+fx*width*sign;
  if(tx<X0||tx>X1||tz<Z0||tz>Z1||!walkClear(solids,e.x,e.z,tx,tz))continue;
  if(others.some(o=>o!==e&&o.health>0&&o.ai?.flank&&Math.hypot(o.ai.flank[0]-tx,o.ai.flank[1]-tz)<2))continue;
  const clear=lineClear(solids,tx,e.y+1.3,tz,x,(a.lastY||0)+.71,z);
  const cost=width+(clear?0:4)+(sign===side?0:.9);
  if(cost<score){best=[tx,tz];score=cost}
 }
 return best;
}
// What someone is doing decides how much they notice.
const attention=e=>e.rest==='sleep'?{sight:0,cone:0,ear:.45}:e.rest==='sit'?{sight:13,cone:.78,ear:.8}:e.ai.post?.act==='drill'&&!e.ai.memory?{sight:14,cone:.72,ear:.7}:e.busyHands?{sight:15,cone:.7,ear:.75}:{sight:22,cone:1,ear:1};
// Seconds in plain view before a calm man is sure of what he sees. Close up,
// none; far off he needs a moment, less if it runs and more if it keeps low.
// Flat against a wall he is harder to make out, down to arm's length.
export const doubt=(p,d)=>{const flat=p.cover&&!p.cover.out,near=flat?2.4:4.5;return d<near?0:(.20+(d-near)*.055)*(flat?1.9:1)*(1+.45*(p.duck||0)+.6*(p.low||0))*((p.speed||0)>4.2?.6:1)};
export function rouse(e){
 if(!e.rest)return;const deep=e.rest==='sleep',a=e.ai;e.rest='';e.rising=deep?1.1:.55;
 a.react=Math.max(a.react,deep?1.55:.8);if(a.post&&deep)a.post.act='guard';
}
// A loud event somewhere else: troops go and look at that place.
export function hearAt(foes,x,z,radius){
 let n=0;for(const e of foes){if(e.health<=0||!e.ai||e.ai.seen||Math.hypot(e.x-x,e.z-z)>radius)continue;
  Object.assign(e.ai,{heardOnly:true,memory:4.5,last:[Math.round(x),Math.round(z)],lastY:0,planned:true,flank:null,wait:.3,path:[],nextPath:0,react:Math.max(e.ai.react,.35)});rouse(e);n++}
 return n;
}
// A round from far away: whoever is near where it lands takes cover and looks
// towards where it came from. The more shots from one place, the closer he gets.
export function rattle(foes,p,at,solids,shots=1,quiet=false){
 let n=0;const near=quiet?8:24;
 for(const e of foes){
  if(e.health<=0||!e.ai||e.ai.seen||e.lurk||e.craft==='mortar'||e.craft==='dog'||Math.hypot(e.x-at[0],e.z-at[2])>near)continue;
  const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz);if(d<24)continue;
  const go=Math.min(d-4,8+d*.24*shots),a=e.ai;e.stirred=30;rouse(e);
  a.last=[Math.round((e.x+dx/d*go)/3)*3,Math.round((e.z+dz/d*go)/3)*3];a.lastY=0;Object.assign(a,{heardOnly:true,memory:7,planned:true,flank:null,hunt:null,wait:.3,path:[],nextPath:0,react:Math.max(a.react,.35)});
  if(e.weapon==='rifle'&&!e.perch&&!(a.coverCooldown>0)){const c=findCover(e,{x:p.x,y:p.y,z:p.z},solids);if(c){a.coverGoal=c;a.coverTimer=2.6+Math.min(2,shots*.4);a.coverCooldown=6}}
  n++;
 }
 return n;
}
function perceive(e,p,solids,r,d,target){
 const a=e.ai;
 if(!a.seen&&a.scan>0)return;
 const was=a.seen,mind=attention(e);
 if(!mind.sight){a.seen=false;return}
 if(a.scan<=0)a.scan=range(.16,.31,r);
 const cone=was?1.68:a.memory>0?1.53:1.4*mind.cone*(e.wary?1.22:1);
 a.seen=false;
 // Night, rain and fog shorten everyone's sight; a torch gives some back.
 const eyes=was?Math.max(.62,air.sight):carriesLight(e)?Math.max(.68,air.sight):air.sight;
 if(d<Math.min((e.aloft?reachOf(e):p.hiddenInGrass?2.25:was||a.memory>0?a.tac?REACH+1:18:mind.sight*(e.wary?1.15:1)*(1-.23*(p.duck||0))*(p.faint||1)*(1-.30*(p.low||0))*(p.beam?1.3:1))*eyes,nightReach(e,p,angle(e.yaw,target),was||a.memory>0))&&Math.abs(angle(e.yaw,target))<cone){
  const eye=e.y+1.30-lowerBy(e),dy=p.y+1.15+(p.aloft||0)-lowerBy(p)-eye;
  const range3=Math.max(.001,Math.hypot(d,dy));
  a.seen=worldHit([e.x,eye,e.z],[(p.x-e.x)/range3,dy/range3,(p.z-e.z)/range3],solids,range3)>=range3;
 }
 if(a.seen&&d>3.5&&air.smoke?.(e.x,e.z,p.x,p.z))a.seen=false;
 if(a.seen&&!was&&p.guise&&study(e,p,d,a.scan))a.seen=false;
 if(!was&&!p.villager&&!(a.memory>0&&!a.heardOnly)&&!a.tac){
  if(a.seen){const need=doubt(p,d);a.notice=need?Math.min(1,(a.notice||0)+a.scan/need):1;if(a.notice<1)a.seen=false}
  else a.notice=Math.max(0,(a.notice||0)-a.scan*.6);
 }else a.notice=0;
 if(a.seen){
  a.notice=0;if(!was){
   a.react=Math.max(a.react,a.memory>0?range(.10,.22,r):range(.26,.55,r));
   a.path=[];a.nextPath=0;
  }
  a.hunt=null;a.heardOnly=false;a.memory=5;a.last=[p.x,p.z];a.lift=p.aloft||0;a.lastY=p.y+a.lift-lowerBy(p);
  a.flank=null;a.planned=false;a.wait=0;
 }else if(was){
  a.wait=range(.3,.55,r);a.windup=0;a.burst=0;a.scan=.14;
  a.path=[];a.nextPath=0;a.goal=null;
 }
}
// What a trained soldier does when somebody aims at him or cuts at him: he
// rolls aside, or meets the blade with his own. Never on every occasion.
const skill=e=>clamp((e.level||1)*.11+.12,.2,.72);
export function defend(e,p,solids,d,target,dt,r=Math.random){
 const a=e.ai;a.evadeIn=Math.max(0,(a.evadeIn||0)-dt);a.parryIn=Math.max(0,(a.parryIn||0)-dt);
 if(!e.chief&&a.parry>0){a.parry-=dt;e.guard=a.parry>0;if(!e.guard)e.cd=Math.min(e.cd,.12)}
 if(e.health<=0||!a.seen||a.react>0||!e.grounded||e.stun>0||e.attack||e.reload||e.rising||e.low>.1)return null;
 const facing=Math.abs(angle(e.yaw,target))<.8,watched=Math.abs(angle(p.yaw,direction(e.x-p.x,e.z-p.z)));
 // The cut is on its way: one decision per cut.
 if(p.attack==='slash'&&d<3.1&&watched<.9&&a.readCut!==p.slashSerial){
  a.readCut=p.slashSerial;
  if(e.weapon==='katana'&&facing&&!a.parryIn&&!e.chief&&r()<skill(e)){a.parry=.42;a.parryIn=1.9;e.guard=true;e.guardAge=0;return null}
  if(e.weapon==='rifle'&&!a.evadeIn&&r()<skill(e)*.8)return roll(e,p,solids,r,true);
 }
 if(!a.evadeIn&&d>4&&d<20&&e.duck<.2&&watched<.07&&(p.aiming||p.combatLock>0)&&p.weapon==='rifle'){
  a.evadeIn=.5;if(r()<skill(e)*.6)return roll(e,p,solids,r,false);
 }
 return null;
}
function roll(e,p,solids,r,back){
 const [nx,nz]=norm(p.x-e.x,p.z-e.z),first=r()<.5?-1:1;
 for(const s of [first,-first]){const x=-nz*s-(back?nx*.8:0),z=nx*s-(back?nz*.8:0),[ux,uz]=norm(x,z);
  if(e.y<.4&&(below(e)?burrow.walkClear:walkClear)(solids,e.x,e.z,e.x+ux*2.7,e.z+uz*2.7)){e.ai.evadeIn=5.2-.45*Math.min(5,e.level||1)+r()*1.5;e.ai.windup=0;return [ux,uz]}}
 return null;
}
export function updateEnemy(e,p,solids,others,dt,actions={},r=Math.random){
 if(e.craft==='mortar')return 'still';
 // Thrown into the air: nothing to decide until landing.
 if(e.launched){e.ai&&(e.ai.windup=0,e.ai.seen=true,e.ai.memory=Math.max(e.ai.memory||0,3));tickActor(e,dt,solids,{});if(e.grounded){e.launched=false;e.stun=Math.max(e.stun||0,.42);knockdown(e,Math.hypot(e.vx,e.vz)>.2?Math.atan2(e.vx,-e.vz):e.yaw+Math.PI,.5)}return}
 if(e.down)return tickDown(e,dt,solids);
 if(e.passing){tickActor(e,dt,solids,{});return 'breach'}
 if(e.ladder){const l=e.ladder.l;e.yaw=l.dir>0?0:Math.PI;tickActor(e,dt,solids,{x:0,z:(e.ladder.up?-1:1)*l.dir});return 'breach'}
 e.open=Math.max(0,(e.open||0)-dt);
 if(e.craft==='dog')return updateDog(e,p,solids,others,dt,actions,g=>steer(e,g,solids,dt),r);
 if(e.craft==='sniper'){const m=updateSniper(e,p,solids,others,dt,actions,g=>steer(e,g,solids,dt),nav,r);if(m!==null)return m}
 else if(e.perch)return updateSentry(e,p,solids,dt,actions,r);
 let a=e.ai||configureEnemy(e,0,r).ai,dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz),target=direction(dx,dz);
 a.coverTimer=Math.max(0,a.coverTimer-dt);a.coverCooldown=Math.max(0,a.coverCooldown-dt);a.radio=Math.max(0,a.radio-dt);a.scan-=dt;a.memory=Math.max(0,a.memory-dt);a.react=Math.max(0,a.react-dt);a.decision-=dt;a.rest=Math.max(0,a.rest-dt);a.flinch=Math.max(0,a.flinch-dt);a.poise=Math.max(0,(a.poise||0)-dt);e.cd-=dt;
 perceive(e,p,solids,r,d,target);
 const ear=(p.noise>10?Math.max(.8,attention(e).ear):attention(e).ear)*air.ear;
 if(!a.seen&&p.noise&&!(p.guise&&p.noise<=10)&&d<p.noise*ear&&(!a.memory||p.noise>10)){
  const muffled=!lineClear(solids,e.x,e.y+1.2,e.z,p.x,p.y+.9,p.z);
  if(d<p.noise*ear*(muffled?p.noise>10?.72:.48:1)){
   // Investigate a coarse sound origin, never track a silent moving actor.
   a.heardOnly=true;a.memory=p.noise>10?4.2:2.7;a.wait=.32;
   a.last=[Math.round(p.x/3)*3,Math.round(p.z/3)*3];a.lastY=p.y>1.5?Math.round(p.y/3)*3:below(p)?p.y:0;a.hunt=null;
   a.flank=null;a.planned=true;a.path=[];a.nextPath=0;a.windup=0;
   a.react=Math.max(a.react,.25);
  }
 }
 if(e.health<a.oldHP){
  // Pain interrupts him once; after that he stays in the fight for a moment.
  const firm=e.chief||a.poise>0;a.flinch=firm?.07:range(.18,.32,r);a.react=firm?Math.max(a.react,.06):range(.12,.28,r);if(!firm)a.poise=1.7+.2*Math.min(5,e.level||1);a.oldHP=e.health;
  // A hit from outside the view cone gives a direction, not an exact position.
  if(!a.seen&&Number.isFinite(e.hitDirection)){
   a.last=[e.x-6*Math.sin(e.hitDirection),e.z+6*Math.cos(e.hitDirection)];
   a.hunt=null;a.lastY=e.y;a.memory=4;a.planned=true;a.flank=null;a.scan=0;
  }
  if(a.last&&a.memory&&!below(e)&&e.weapon==='rifle'&&a.coverCooldown<=0&&e.health<e.maxHP*.84){
   const cover=findCover(e,{x:a.last[0],y:a.lastY||0,z:a.last[1]},solids);
   if(cover){a.coverGoal=cover;a.coverTimer=range(2.6,3.4,r);a.coverCooldown=5}
  }
 }
 if(a.seen&&a.react<=0&&a.radio<=0){a.radio=5;for(let o of others){if(o===e||o.health<=0||!o.ai||o.ai.memory>0||Math.hypot(o.x-e.x,o.z-e.z)>14)continue;if(!lineClear(solids,e.x,e.y+1.35,e.z,o.x,o.y+1.35,o.z))continue;o.ai.heardOnly=false;o.ai.memory=3.5;o.ai.last=[...a.last];o.ai.lastY=a.lastY;o.ai.planned=false;o.ai.flank=null;o.ai.react=range(.55,1.15,r)}}
 a.nadeAge=(a.nadeAge??99)+dt;e.throwTime=Math.max(0,(e.throwTime||0)-dt);
 e.rising=Math.max(0,(e.rising||0)-dt);if(e.rest&&(a.seen||a.memory>0||a.flinch>0))rouse(e);
 let goal=null,speed=0,face=e.yaw,order=null;
 if(e.craft==='medic'&&!e.rest&&!e.rising)order=tend(e,p,others,dt,actions,nav,solids);
 if(e.craft==='breacher'&&!e.rest&&!e.rising)order=press(e,p,others,dt,actions,r,nav,solids);
 // Round the back and in through the window.
 if(!order&&a.breach&&!e.rest&&!e.rising){
  const b=a.breach;b.t-=dt;const far=Math.hypot(b.out[0]-e.x,b.out[1]-e.z),face=direction(b.dir[0],b.dir[1]);
  if(b.t<=0||a.flinch>0)a.breach=null;
  else if(far>.5)order={goal:b.out,speed:3.5,face,crouch:false,prone:false,mode:'breach'};
  else if(Math.abs(angle(e.yaw,face))>.12)order={goal:null,speed:0,face,crouch:false,prone:false,mode:'breach'};
  else{const way=windowFor(e,solids,b.dir[0],b.dir[1]);a.breach=null;if(way&&!way.bars){e.passing=way;e.crouched=false;a.tac=null;a.path=[];a.memory=Math.max(5,a.memory);tickActor(e,dt,solids,{});return 'breach'}}
 }
 if(!order&&!(a.climb&&e.y<-.1)&&e.weapon==='rifle'&&e.craft!=='breacher'&&!e.rest&&!e.rising&&(a.tac||a.seen&&a.react<=0)){
  a.coverGoal=null;a.coverTimer=0;a.flank=null;order=fight(e,p,solids,others,dt,actions,r,below(e)?burrow:nav);
 }
 if(order){a.mode=order.mode;goal=order.goal;speed=order.speed;face=order.face}
 else if(a.seen&&a.react<=0){
  if(e.weapon==='katana'){
   if(a.ring&&d<6&&Math.abs(p.y-e.y)<1){
    // Others are already striking: circle round to his back and wait the turn.
    a.mode='circle';const at=Math.atan2(dz,dx)+Math.PI,back=Math.atan2(Math.cos(p.yaw),-Math.sin(p.yaw)),s=Math.sign(angle(at,back))||a.strafe,th=at+s*Math.min(.55,Math.abs(angle(at,back)));
    goal=[p.x+Math.cos(th)*3.9,p.z+Math.sin(th)*3.9];speed=2.1;face=target;if(Math.hypot(goal[0]-e.x,goal[1]-e.z)<.35)goal=null;
   }else if(d>2.4){
    a.mode='approach';goal=[p.x,p.z];speed=a.run;
    // Zigzag while the gap is long, so he is harder to hit.
    if(d>5.5&&e.craft!=='shield'){a.weave=(a.weave??a.index)+dt;const [nx,nz]=norm(dx,dz),w=Math.sin(a.weave*2.6)*(a.marked?3.4:2.2),x=e.x+nx*3-nz*w,z=e.z+nz*3+nx*w;if(walkClear(solids,e.x,e.z,x,z))goal=[x,z]}
   }
   else {a.mode='aim';face=target}
  }else if(d>10.5){a.mode='approach';goal=[p.x,p.z];speed=a.run*.87}
  else if(d<4.2&&a.decision<=0){a.mode='reposition';a.decision=range(.8,1.4,r);let [nx,nz]=norm(dx,dz);a.goal=[e.x-nx*2.8-nz*a.strafe,e.z-nz*2.8+nx*a.strafe]}
  else if(a.mode!=='reposition'||a.decision<=0){a.mode='aim';if(a.decision<=0){a.decision=range(1.3,3.2,r);if(r()<.42&&d>4.5){let [nx,nz]=norm(dx,dz);a.strafe=r()<.5?-1:1;a.mode='reposition';a.goal=[e.x-nz*a.strafe*2.7,e.z+nx*a.strafe*2.7];a.decision=range(.8,1.3,r)}}}
  if(a.mode==='reposition'){goal=a.goal;speed=1.65;if(goal&&Math.hypot(goal[0]-e.x,goal[1]-e.z)<.45){goal=null;a.mode='aim'}}
  face=target;
 }else if(a.hunt&&a.memory>0&&a.react<=0){
  const h=hunting(e,dt);a.mode='hunt';if(h){goal=h.goal;speed=h.speed;face=h.face}
 }else if(a.memory>0&&a.last){
  a.mode='search';
  const [x,z]=a.last;
  face=direction(x-e.x,z-e.z);
  a.wait=Math.max(0,(a.wait||0)-dt);
  if(!a.seen&&!a.wait&&!a.coverGoal&&a.react<=0){
   if(!a.planned){
    a.planned=true;a.flank=below(e)?null:searchAngle(e,solids,others);a.flankTime=2.35;
   }
   if(a.flank){
    a.flankTime-=dt;
    if(a.flankTime<=0||Math.hypot(a.flank[0]-e.x,a.flank[1]-e.z)<.45)a.flank=null;
   }
   if(a.flank){a.mode='flank';goal=a.flank;speed=a.walk*1.34}
   // Right under him is not where he is: the way up still has to be found.
   else if(Math.hypot(x-e.x,z-e.z)>1.3||((a.lastY||0)>e.y+1.4||storey(x,a.lastY||0,z)<e.y-1.4)&&climb(e,x,storey(x,a.lastY||0,z),z)){goal=a.last;speed=a.walk*1.25}
   else face+=Math.sin(a.memory*2.1)*.82;
  }
 }
 // Reading somebody's tracks: from one mark to the next.
 else if(e.trail){a.last=a.flank=null;a.planned=a.heardOnly=false;a.mode='trail';goal=e.trail;speed=a.run*.92*(e.stroll||1);face=direction(goal[0]-e.x,goal[1]-e.z)}
 else {a.last=a.flank=null;a.planned=false;a.heardOnly=false;if(a.mode!=='patrol'){a.mode='patrol';a.goal=null;a.path=[];a.nextPath=0;a.rest=range(.8,1.7,r)}if(a.post){
  // Return to the post and resume the routine once everything is calm.
  const q=a.post,far=Math.hypot(q.x-e.x,q.z-e.z);a.goal=null;
  if(far>(e.rest||a.settled?.9:.35)){goal=[q.x,q.z];speed=a.walk;e.rest='';a.settled=false}
  else{a.settled=true;face=q.yaw;if(q.act==='sit'||q.act==='sleep'){if(Math.abs(angle(e.yaw,q.yaw))<.2)e.rest=q.act}
   else if(q.act==='guard')face+=Math.sin(e.guardClock=(e.guardClock??q.phase)+dt*.45)*.62;
   else if(q.act==='drill'&&(a.drill=(a.drill??q.phase%2.2)-dt)<=0){a.drill=1.5+r()*1.4;actions.slash?.(e)}}
 }else{if(!a.goal&&a.rest<=0)a.goal=patrolPoint(e,solids,r);if(a.goal&&Math.hypot(a.goal[0]-e.x,a.goal[1]-e.z)<.5){a.goal=null;a.rest=range(.8,2.4,r)}if(a.goal){goal=a.goal;speed=a.walk}}}
 if(a.coverTimer>0&&a.coverGoal){
  a.mode='cover';goal=a.coverGoal;speed=a.run*.85;face=direction(goal[0]-e.x,goal[1]-e.z);
  if(Math.hypot(goal[0]-e.x,goal[1]-e.z)<.45){speed=0;goal=null;face=a.last?direction(a.last[0]-e.x,a.last[1]-e.z):e.yaw;a.mode='cover-hold'}
 }else if(a.coverGoal){a.coverGoal=null;a.mode='search';a.decision=0;a.nextPath=0;a.path=[]}
 // Another storey: only someone after a person goes up, everyone comes down.
 const after=goal&&(goal===a.last||order?.storm||e.weapon==='katana'&&a.mode==='approach'),floor=after?storey(a.last[0],a.lastY||0,a.last[1]):below(e)&&(a.memory>0||a.seen)?e.y:order?.hold||a.mode==='circle'||a.mode==='reposition'?Math.max(0,e.y):a.post?.y||0;
 const via=goal||a.climb?climb(e,...(after?[a.last[0],floor,a.last[1]]:[e.x,floor,e.z])):null;let vx=0,vz=0;
 if(via){goal=via.to;speed=Math.max(speed,1.9);[vx,vz]=via.direct?norm(goal[0]-e.x,goal[1]-e.z):below(e)?guide(e,goal,solids,dt):e.y>1.5?indoors(e,goal,solids):steer(e,goal,solids,dt)}
 else if(goal)[vx,vz]=below(e)?guide(e,goal,solids,dt):e.y>1.5?indoors(e,goal,solids):steer(e,goal,solids,dt);else steer(e,null,solids,dt);
 if(!vx&&!vz&&air.heat&&e.y<1){const q=air.heat(e.x,e.z);if(q){[vx,vz]=q;speed=Math.max(speed,2.4)}}
 // Walking against something: drop that plan and think again.
 if(goal&&speed>1&&!a.flinch&&!e.attack&&(e.speed||0)<.3){if((a.stuck+=dt)>.9){a.stuck=0;a.path=[];a.nextPath=0;a.flank=null;if(a.hunt)a.hunt.pts.shift();if(a.tac?.state==='bound'){a.tac.failed=a.tac.spot;a.tac.state=''}else if(a.tac?.state==='flank')a.tac.state='';a.strafe*=-1}}else a.stuck=0;
 if(goal&&(order?!order.hold:!['flank','reposition','circle'].includes(a.mode))&&(!a.seen||d>4)&&Math.hypot(vx,vz)>.1)face=direction(vx,vz);
 // Keep some personal space without rhythmic side-to-side oscillation.
 if(!e.rest&&!e.low&&a.mode!=='cover-hold')for(let o of others){if(o===e||o.health<=0)continue;let x=e.x-o.x,z=e.z-o.z,dist=Math.hypot(x,z);if(dist>0.01&&dist<1.35){let push=(1.35-dist)*.75;vx+=x/dist*push;vz+=z/dist*push;if(speed===0)speed=.85}}
 if(order){if(a.flinch>0||e.rising||(e.low>.1&&!order.prone))speed*=.15}
 else if(a.flinch>0||a.react>0||e.attack||e.reload){speed*=a.flinch>0?.17:0;a.windup=0}
 if(!order&&a.seen&&e.duck<.1&&d<(e.weapon==='katana'?2.7:13)&&a.react<=0&&a.flinch<=0&&e.cd<=0&&!e.attack&&!e.reload&&!a.ring&&a.mode!=='reposition'&&a.mode!=='cover'&&a.mode!=='cover-hold'){
  // Telegraph before committing; the player gets a visible aiming/attack window.
  if(Math.abs(angle(e.yaw,target))<.24){a.windup+=dt;speed=0;face=target;if(a.windup>(e.weapon==='katana'?.34:.26)){
    if(e.weapon==='katana'){actions.slash?.(e);e.cd=range(.85,1.5,r)}
    else if(e.ammo<=0){e.reload=range(1.5,2,r);e.cd=2}
    else if(actions.shoot?.(e)){e.cd=range(.65,1.25,r);a.burst++;if(a.burst>=2+(a.index%2)){e.cd=range(1.6,2.7,r);a.burst=0}}
    a.windup=0;
  }}else a.windup=0;
 }else a.windup=0;
 if(a.notice>.4&&!a.seen&&!a.tac&&!e.rest)face=target;
 e.yaw=turnToward(e.yaw,face,dt*(raised(e)?SHIELD.turn:e.low>.5?1.5:order&&goal?2.8:a.mode==='aim'?2.8:2.2));
 const pitch=a.last?clamp(((a.lastY||0)-(a.seen?a.lift||0:0)-e.y)/Math.max(1,Math.hypot(a.last[0]-e.x,a.last[1]-e.z)),-.42,.42):0;
 e.pitch+=(pitch-e.pitch)*(1-Math.exp(-dt*4));
 const wasLow=e.low||0,lie=!!order?.prone;
 e.low=clamp(wasLow+(lie?dt*2.1:-dt*1.7),0,1);
 e.crouched=e.exposed>0||(order?order.crouch||e.low>0:a.mode==='cover-hold'||e.low>0||a.mode==='patrol'&&!!a.settled&&a.post?.act==='lurk');
 if(!e.chief&&!e.craft&&e.weapon==='katana'&&(e.level||1)>=3&&!(a.parry>0)&&!a.ring)bladeGuard(e,d,dt);
 if(e.rooted>0){e.rooted-=dt;vx=vz=speed=0;e.yaw=e.boss?.move?.id==='spray'?e.yaw:turnToward(e.yaw,target,dt*2)}
 else if(e.chief){bladeGuard(e,d,dt);e.pace=Math.max(3.5,a.run);const burst=lunge(e,p,d,dt,walkClear(solids,e.x,e.z,p.x,p.z));if(burst){[vx,vz]=burst.dir;speed=burst.speed;e.pace=Math.max(e.pace,speed);if(speed)e.stun=0;if(burst.strike&&!e.attack){e.guard=false;actions.slash?.(e);e.cd=range(1.2,1.7,r)}e.yaw=direction(vx,vz)}}
 const evade=e.craft==='shield'||e.rooted>0?null:defend(e,p,solids,d,target,dt,r);if(evade){[vx,vz]=evade;speed=e.pace||3.5}
 const pace=e.pace||3.5;let m=Math.max(1,Math.hypot(vx,vz));vx/=m;vz/=m;
 tickActor(e,dt,solids,{x:vx*speed/pace,z:vz*speed/pace,dash:!!evade});return a.mode
}
