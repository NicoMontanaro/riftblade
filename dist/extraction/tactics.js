// How a rifleman fights: he takes cover, leans out to fire short bursts, drops
// to the ground in the open and works with the others. Everything here uses the
// last position he saw, never the hidden player's current one.
import {armOf,gapOf} from './cadence.js?v=153';
import {blocked,clamp,norm,lineClear,lowerBy} from './world.js?v=153';
import {raised} from './shield.js?v=153';
import {below,DOWN} from './under.js?v=153';
// Cover is measured from the floor he stands on, also in a tunnel.
const ground=e=>below(e)?-DOWN:0;
const TAU=2*Math.PI,range=(a,b,r)=>a+(b-a)*r();
const direction=(dx,dz)=>Math.atan2(dx,-dz),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Those shooting at the lookout do it from further away, and stay there.
export const reachOf=e=>e.aloft?46:REACH;
export const REACH=20,SHOOTERS=3,FORGET=11,NADE_PAUSE=11;
const HIDDEN=.80,MUZZLE=1.38;
const rifleman=o=>o.health>0&&o.weapon==='rifle'&&o.ai?.tac;
const near=(e,o,d)=>Math.hypot(o.x-e.x,o.z-e.z)<d;

// A place is cover only if it hides the crouched body and also offers a shot:
// over a low obstacle, or one step to the side of a tall one.
export function firingSpot(solids,x,z,tx,ty,tz,f=0){
 if(lineClear(solids,tx,ty+1.38,tz,x,f+HIDDEN,z)||lineClear(solids,tx,ty+1.38,tz,x,f+.45,z))return null;
 if(lineClear(solids,x,f+MUZZLE,z,tx,ty+1.05,tz))return {x,z,low:true,peek:[x,z]};
 const [fx,fz]=norm(tx-x,tz-z);
 for(const out of [.75,1.15])for(const s of [1,-1]){
  const X=x-fz*s*out,Z=z+fx*s*out;
  if(!blocked(solids,X,Z,f+.12,f<0?.35:.40)&&lineClear(solids,X,f+MUZZLE,Z,tx,ty+1.05,tz))return {x,z,low:false,peek:[X,Z]};
 }
 return null;
}
export function pickSpot(e,target,solids,others,nav,{advance=0,avoid=null}={}){
 const f=ground(e),[tx,ty,tz]=target,here=Math.hypot(e.x-tx,e.z-tz),found=[];
 for(const r of [0,1.4,2.8,4.4,6.2,8.4])for(let k=0,n=r?r<3?10:16:1;k<n;k++){
  const th=(k+(r*3%1))*TAU/n,x=e.x+Math.cos(th)*r,z=e.z+Math.sin(th)*r,far=Math.hypot(x-tx,z-tz);
  if(far<(e.aloft?14:4.5)||far>reachOf(e)-1||!nav.inside(x,z)||blocked(solids,x,z,f+.12,f<0?.37:.46))continue;
  if(avoid&&Math.hypot(avoid.x-x,avoid.z-z)<2)continue;
  if(others.some(o=>o!==e&&o.health>0&&(near({x,z},o,1.3)||o.ai?.tac?.spot&&Math.hypot(o.ai.tac.spot.x-x,o.ai.tac.spot.z-z)<1.7)))continue;
  found.push({x,z,cost:r+.5*Math.max(0,7-far)+.35*Math.max(0,far-(e.aloft?24:13))+advance*.9*(far-here)});
 }
 found.sort((a,b)=>a.cost-b.cost);let routes=0;
 for(const c of found){
  const spot=firingSpot(solids,c.x,c.z,tx,ty,tz,f);if(!spot)continue;
  if(nav.walkClear(solids,e.x,e.z,c.x,c.z))return spot;
  if(routes++<3){const path=nav.route(solids,e.x,e.z,c.x,c.z);if(path.length&&path.length<(f<0?30:15))return spot}
 }
 return null;
}
// Room to lie down at full length, facing the threat.
export function canLie(solids,e,yaw){
 const fx=Math.sin(yaw),fz=-Math.cos(yaw);
 return [-1,-.5,.5,.9].every(d=>!blocked(solids,e.x+fx*d,e.z+fz*d,e.y+.1,.24));
}
// Reach the side of the target while the others keep it busy.
export function flankPoint(e,target,solids,others,nav,r){
 const [tx,,tz]=target,from=Math.atan2(e.z-tz,e.x-tx),dist=clamp(Math.hypot(e.x-tx,e.z-tz),7,12),first=r()<.5?-1:1;
 for(const s of [first,-first])for(const a of [1.35,1.0,1.7]){
  const x=tx+Math.cos(from+s*a)*dist,z=tz+Math.sin(from+s*a)*dist;
  if(!nav.inside(x,z)||blocked(solids,x,z,ground(e)+.12,.44))continue;
  const path=nav.route(solids,e.x,e.z,x,z);if(path.length>3&&path.length<34)return [x,z];
 }
 return null;
}
// Rounds that pass close make a soldier keep his head down.
export function underFire(foes,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=dx*dx+dy*dy+dz*dz||1;
 for(const e of foes){
  if(e.health<=0||!e.ai||!e.ai.tac&&!e.perch&&!e.ai.push)continue;const y=e.y+1.1-lowerBy(e),t=clamp(((e.x-a[0])*dx+(y-a[1])*dy+(e.z-a[2])*dz)/L,0,1);
  if(Math.hypot(a[0]+dx*t-e.x,a[1]+dy*t-y,a[2]+dz*t-e.z)<1.7)e.ai.pressure=Math.min(1.6,(e.ai.pressure||0)+.45);
 }
}
const set=(t,state,time)=>{t.state=state;t.t=time;t.fired=0;t.aimed=0;t.settle=0};
function decide(e,t,target,solids,others,nav,r,d){
 const mates=others.filter(o=>o!==e&&rifleman(o)&&near(e,o,24)),a=e.ai;
 const flanking=mates.some(o=>o.ai.tac.state==='flank'),holding=mates.filter(o=>['hide','peek','prone','open'].includes(o.ai.tac.state)).length;
 if(!e.aloft&&holding&&!flanking&&!t.flanked&&e.health>e.maxHP*.45&&d>6&&r()<(a.order==='flank'?1:.55)){
  const goal=flankPoint(e,target,solids,others,nav,r);if(goal){t.flanked=true;t.goal=goal;t.spot=null;return set(t,'flank',9)}
 }
 a.order=null;const spot=e.y>1.5||d<4.6&&!(a.pressure>.5)?null:pickSpot(e,target,solids,others,nav,{advance:t.cycles>2?1:0,avoid:t.failed||t.cycles>2&&t.spot});
 t.failed=null;t.cycles=0;
 // A shield is cover that walks.
 const wall=others.find(o=>o!==e&&raised(o)&&o.ai.seen&&near(e,o,13)&&!others.some(q=>q!==e&&q.health>0&&q.ai?.tac?.wall===o&&q.ai.tac.state==='shelter'));
 t.wall=null;if(wall&&d>5&&(!spot||r()<.4)){t.wall=wall;t.spot=null;return set(t,'shelter',7)}
 if(spot){t.spot=spot;return set(t,'bound',5)}
 t.spot=null;
 if(d>7.5&&canLie(solids,e,direction(target[0]-e.x,target[2]-e.z)))return set(t,'prone',range(5,8,r));
 return set(t,'open',range(1.4,2.6,r));
}
// Returns where to go, where to look and the posture for this step.
export function fight(e,p,solids,others,dt,actions,r,nav){
 const a=e.ai,t=a.tac??={state:'',t:0,cycles:0,lost:0};
 t.lost=a.seen?0:t.lost+dt;t.track=a.seen?Math.min(2.4,(t.track||0)+dt):Math.max(0,(t.track||0)-dt*2);t.t-=dt;a.flush=Math.max(0,(a.flush||0)-dt);a.pressure=Math.max(0,(a.pressure||0)-dt*.55);const tier=1.18-.06*Math.min(5,e.level||1);
 if(t.lost>FORGET||!a.last){a.tac=null;a.planned=false;a.wait=.2;return null}
 // Going in after someone on another floor: straight up, guns ready at the top.
 if(a.storm&&!e.reload&&(!a.seen||Math.abs(e.y-(a.lastY||0))>1.2)&&t.lost<FORGET-1){
  a.memory=Math.max(a.memory,1);t.state='';const X=a.last[0]-e.x,Z=a.last[1]-e.z,far=Math.hypot(X,Z);
  return {goal:far>1.1||Math.abs(e.y-(a.lastY||0))>1.2?a.last:null,speed:2.7,face:direction(X,Z)+(far>1.1?0:Math.sin(t.lost*2.6)*1.5),crouch:false,prone:false,mode:'storm',storm:true};
 }
 // Caught without cover and with nobody in sight: go and look for an angle.
 if(t.state==='open'&&t.lost>.3){a.tac=null;a.planned=false;return null}
 a.memory=Math.max(a.memory,1);
 const target=[a.last[0],a.lastY||0,a.last[1]],dx=target[0]-e.x,dz=target[2]-e.z,d=Math.hypot(dx,dz),look=direction(dx,dz);
 const out={goal:null,speed:0,face:look,crouch:false,prone:false,mode:'aim'};

 // A live grenade outranks everything else.
 const live=(actions.grenades||[]).find(g=>g.fuse>0&&Math.hypot(g.x-e.x,g.z-e.z)<5.2);
 if(live){
  if(t.nade!==live){t.nade=live;t.notice=r()<.7?range(.30,.65,r):9}
  if((t.notice-=dt)<=0){
   if(live.fuse<.35)return {...out,prone:true,crouch:true,mode:'evade'};
   const [ax,az]=norm(e.x-live.x,e.z-live.z);let goal=null;
   for(const s of [0,.7,-.7,1.3,-1.3]){const c=Math.cos(s),q=Math.sin(s),x=e.x+(ax*c-az*q)*3.2,z=e.z+(ax*q+az*c)*3.2;if(nav.inside(x,z)&&nav.walkClear(solids,e.x,e.z,x,z)){goal=[x,z];break}}
   t.state='';return {...out,goal,speed:goal?3.5:0,face:goal?direction(goal[0]-e.x,goal[1]-e.z):look,mode:'evade'};
  }
 }
 if(!t.state||t.t<=0&&['open','bound','flank','prone','shelter'].includes(t.state))decide(e,t,target,solids,others,nav,r,d);
 // Badly hurt: fall back once to cover further away and patch up.
 if(!t.fell&&a.squad&&!e.chief&&e.role!=='boss'&&e.y<1.5&&e.health<e.maxHP*.35){
  t.fell=true;const back=pickSpot(e,target,solids,others,nav,{advance:-1});
  if(back){t.spot=back;t.mend=3.2;set(t,'bound',5);actions.say?.(e,'¡Me dieron! ¡Cúbranme!')}
 }
 const shooting=others.filter(o=>o!==e&&rifleman(o)&&near(e,o,24)&&['peek','prone','open','shelter'].includes(o.ai.tac.state)&&o.ai.tac.t>0).length;
 const aligned=Math.abs(turn(e.yaw,look))<.12;
 // Short bursts. The spread depends on support, pressure and the target.
 const fire=(rounds,blind=false)=>{
  if((e.speed||0)>.95||e.dash>0||e.reload||e.throwTime>0||a.flinch>0||!aligned||d>reachOf(e)||!a.seen&&!blind)return false;
  if((t.aimed+=dt)<(t.fired?0:e.low>.8?.22:.27)||e.cd>0)return false;
  if(e.ammo<=0){e.reload=range(1.6,2.1,r);return true}
  // He settles on a target that stays in view; quick movement shakes him off.
  const busy=(p.dash>0||p.wall>0||p.kick>0?.075:p.grounded===false?.035:0),settled=1-.45*Math.min(1,(t.track||0)/2.4);
  const steady=e.low>.8?.030:t.spot?.040:.048;
  e.aimError=(r()+r()-1)*(steady+.006*Math.min(7,p.speed||0)+.02*Math.min(1,a.pressure)+(blind?.05:0)+.006*t.fired)*1.75*settled*tier*(e.aloft?1.6:1)+(r()+r()-1)*busy;
  if(actions.shoot?.(e)){t.fired++;e.cd=gapOf(armOf(e))*(armOf(e).semi?1.6:1);if(t.fired>=rounds){t.fired=0;t.aimed=0;return true}}
  else e.cd=Math.max(e.cd||0,.02);
  return false;
 };
 const s=t.spot;
 switch(t.state){
 case 'bound':
  Object.assign(out,{goal:[s.x,s.z],speed:3.4,mode:'cover'});
  if(Math.hypot(s.x-e.x,s.z-e.z)<.32){t.lay=0;set(t,'hide',range(.5,1.2,r));out.goal=null}
  else if(t.t<.05){t.failed=s;t.t=0}
  break;
 case 'hide':{
  out.crouch=true;out.mode='cover-hold';
  if(Math.hypot(s.x-e.x,s.z-e.z)>.22)Object.assign(out,{goal:[s.x,s.z],speed:1.9});
  if(a.pressure>.5)t.t=Math.max(t.t,.45);
  if(t.mend>0&&e.duck>.9){t.t=Math.max(t.t,.4);if(a.pressure<.3&&(t.mend-=dt)<=0){t.mend=0;e.health=Math.min(e.maxHP,e.health+Math.round(e.maxHP*.25));a.oldHP=e.health}}
  // The spot no longer hides him: he has been outflanked.
  if(a.seen&&e.duck>.9&&d>3){t.settle+=dt;if(t.settle>.45){t.failed=s;t.state='';break}}else t.settle=0;
  if(e.ammo<7&&!e.reload&&e.reserve>0)e.reload=range(1.6,2.1,r);
  if(!e.reload&&!e.throwTime&&(e.nades??=a.index%2||e.level>1?1:0)>0&&(a.flush>0||t.lost>1.6&&t.lost<9)&&d>7&&d<16&&e.duck>.9&&!others.some(o=>o.ai?.nadeAge<NADE_PAUSE)){
   if(actions.grenade?.(e,target)){a.flush=0;actions.say?.(e,'¡Va granada!');e.nades--;a.nadeAge=0;e.throwTime=.38;t.t=1.1}
  }
  if(t.t<=0&&!e.reload){if(shooting<SHOOTERS)set(t,'peek',2.6);else t.t=range(.3,.7,r)}
  break}
 case 'peek':{
  out.mode='aim';out.crouch=false;
  if(!s.low&&Math.hypot(s.peek[0]-e.x,s.peek[1]-e.z)>.16)Object.assign(out,{goal:s.peek,speed:2.4,hold:true});
  const ready=e.duck<.12&&(s.low||!out.goal||a.seen),cover=others.some(o=>o!==e&&rifleman(o)&&o.ai.tac.state==='flank'&&near(e,o,24));
  const done=ready&&fire(3+a.index%3,cover&&t.lost<5);
  if(ready&&a.seen&&aligned)out.goal=null;
  if(done||t.t<=0||a.pressure>.95||a.flinch>0){
   t.cycles=done&&a.seen?t.cycles:t.cycles+1;t.bursts=(t.bursts||0)+1;
   if(t.cycles>2||t.bursts>4&&r()<.4){t.bursts=0;t.cycles=3;t.state=''}else set(t,'hide',range(.55,1.45,r));
  }
  break}
 case 'prone':
  out.prone=out.crouch=true;out.mode='prone';
  if(e.low>.95&&fire(3+a.index%2))e.cd=range(.9,1.7,r);
  if(e.ammo<=0&&!e.reload)e.reload=range(1.8,2.3,r);
  if(d<4.8||t.lost>2.6)t.state='';
  break;
 case 'shelter':{
  const w=t.wall;if(!w||!raised(w)||!near(e,w,16)){t.wall=null;t.state='';break}
  const [bx,bz]=norm(w.x-target[0],w.z-target[2]),gx=w.x+bx*1.35-bz*.35,gz=w.z+bz*1.35+bx*.35,far=Math.hypot(gx-e.x,gz-e.z);
  if(far>.45&&!blocked(solids,gx,gz,ground(e)+.12,.40))Object.assign(out,{goal:[gx,gz],speed:far>1.6?3.3:1.5,hold:far<1.6});out.mode='shelter';
  if(far<1.8&&fire(3))e.cd=range(.6,1.1,r);
  if(d<4)t.state='';
  break}
 case 'flank':
  Object.assign(out,{goal:t.goal,speed:3.3,mode:'flank'});
  if(Math.hypot(t.goal[0]-e.x,t.goal[1]-e.z)<.6||a.pressure>.8||d<5||a.flinch>0){t.goal=null;t.state=''}
  break;
 default:{
  // In the open and close: keep moving sideways between bursts.
  out.mode='aim';
  if(a.pressure>.7&&d>6&&canLie(solids,e,look)){t.spot=null;set(t,'prone',range(4,6,r));break}
  if(fire(3)){e.cd=range(.45,.85,r);t.side=r()<.5?-1:1;t.move=.7}
  if((t.move=(t.move||0)-dt)>0&&!t.fired){
   const [fx,fz]=norm(dx,dz),back=d<4?-1.4:0,goal=[e.x-fz*t.side*1.8+fx*back,e.z+fx*t.side*1.8+fz*back];
   if(nav.walkClear(solids,e.x,e.z,...goal))Object.assign(out,{goal,speed:2.1,hold:true,mode:'reposition'});
  }
 }}
 return out;
}
