// The man with the shotgun does not hide: while the others keep the player's
// head down he runs for the side his wall does not cover. He plants his feet
// before every shot and has two barrels: once both are spent he must break
// the weapon open. That is the moment; rounds passing close cost him his run.
import {armOf,gapOf} from './cadence.js?v=156';
import {blocked,lineClear,norm} from './world.js?v=156';
export const RUSH={near:7.6,ring:4.8,aim:.46,cone:.072,pellets:8,range:18,lost:10,shove:5};
const range=(a,b,r)=>a+(b-a)*r(),direction=(dx,dz)=>Math.atan2(dx,-dz),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Where each pellet goes, as [sideways, up] in radians. An even rose, so that
// distance alone decides how many arrive.
export const rose=Array.from({length:RUSH.pellets},(_,i)=>{const a=i*2.399963,q=RUSH.cone*Math.sqrt((i+.35)/RUSH.pellets);return [Math.cos(a)*q,Math.sin(a)*q]});
// How many reach a body of that height standing "far" away and "side" off line.
export const arriving=(far,side,tall=1.7)=>rose.filter(([x,y])=>Math.abs(side+x*far)<.30&&Math.abs(y*far)<tall*.42).length;
// A place near him that looks past his cover, out of his sight if possible.
export function openSide(e,p,solids,nav,lastY=0){
 const [tx,tz]=e.ai.last,from=Math.atan2(e.z-tz,e.x-tx);let best=null,least=Infinity;
 for(const s of [0,.55,-.55,1.05,-1.05,1.6,-1.6,2.2,-2.2]){
  const x=tx+Math.cos(from+s)*RUSH.ring,z=tz+Math.sin(from+s)*RUSH.ring;
  if(!nav.inside(x,z)||blocked(solids,x,z,.12,.44)||!lineClear(solids,x,1.38,z,tx,lastY+.62,tz))continue;
  const straight=nav.walkClear(solids,e.x,e.z,x,z);let far=Math.hypot(x-e.x,z-e.z);
  if(!straight){const way=nav.route(solids,e.x,e.z,x,z,6000).length;if(!way||way>34)continue;far=Math.max(far,way)}
  const watched=Math.cos(turn(p.yaw,direction(x-tx,z-tz))),cost=far+Math.max(0,watched)*3.2;if(cost<least){least=cost;best=[x,z]}
 }
 return best;
}
// Returns what to do this step, or null to leave him to the common soldier.
export function press(e,p,others,dt,actions,r,nav,solids){
 const a=e.ai;if(!a.last||a.breach||!(a.seen||a.memory>0)||!a.push&&(a.react>0||a.heardOnly||a.hunt)){a.push=null;return null}
 a.hunt=null;
 const k=a.push??={state:'wait',t:range(.7,1.5,r),aim:0,lost:0,duck:0,calm:0,think:0,goal:null},arm=armOf(e);
 k.lost=a.seen?0:k.lost+dt;if(k.lost>RUSH.lost){a.push=null;a.memory=Math.min(a.memory,.6);return null}
 a.memory=Math.max(a.memory,1);a.pressure=Math.max(0,(a.pressure||0)-dt*.55);k.t-=dt;k.calm-=dt;k.duck-=dt;k.think-=dt;
 const [tx,tz]=a.last,dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz),look=direction(dx,dz),floor=a.lastY||0;
 const out={goal:null,speed:0,face:look,crouch:false,prone:false,hold:false,mode:'aim'};
 const live=(actions.grenades||[]).find(g=>g.fuse>0&&Math.hypot(g.x-e.x,g.z-e.z)<5.2);
 if(live){const [x,z]=norm(e.x-live.x,e.z-live.z),goal=[e.x+x*3.2,e.z+z*3.2];if((k.notice=(k.notice??range(.3,.6,r))-dt)<=0&&nav.walkClear(solids,e.x,e.z,...goal)){k.aim=0;return {...out,goal,speed:3.6,mode:'evade'}}}else k.notice=undefined;
 if(e.ammo<=0&&!e.reload){e.reload=e.reloadSpan=arm.load[1]*1.25;k.aim=0;actions.say?.(e,'¡Cargando!')}
 if(e.reload>0){
  const [x,z]=norm(dx,dz),goal=[e.x-x*2.2,e.z-z*2.2];out.crouch=true;out.mode='load';if(d<9&&nav.walkClear(solids,e.x,e.z,...goal))Object.assign(out,{goal,speed:1.5,hold:true,crouch:false});return out;
 }
 if(Math.abs(floor-e.y)>1.2){k.aim=0;return {...out,goal:a.last,speed:2.8,mode:'storm',storm:true}}
 // Close enough and in view: feet planted, a moment to see it coming, fire.
 if(a.seen&&d<RUSH.near){
  k.state='rush';if(a.flinch>.1){k.aim=0;return out}
  if(Math.abs(turn(e.yaw,look))<.11&&(e.speed||0)<.95&&(e.shotWait||0)<.30){
   if((k.aim+=dt)>=RUSH.aim){e.aimError=(r()+r()-1)*(.035+.007*Math.min(7,p.speed||0))+(p.dash>0?(r()<.5?-.14:.14):0);if(actions.shoot?.(e))k.aim=-.24}
  }else k.aim=Math.max(0,k.aim-dt);
  return out;
 }
 k.aim=0;
 // Fire that passes close stops the run, but not twice in a row.
 if(a.pressure>.7&&d>6&&k.calm<=0){k.duck=range(.8,1.2,r);k.calm=k.duck+1.7;a.pressure=.2}
 if(k.duck>0)return {...out,crouch:true,mode:'cover-hold'};
 if(k.state==='wait'){
  if(k.t>0&&d>RUSH.near)return {...out,crouch:true,mode:'cover-hold'};
  k.state='rush';k.think=0;const guns=others.filter(o=>o!==e&&o.health>0&&o.ai?.tac&&Math.hypot(o.x-e.x,o.z-e.z)<24);
  for(const o of guns.slice(0,2))if(o.ai.tac.state==='hide'&&!o.reload){o.ai.tac.t=0;o.ai.pressure=0}
  actions.say?.(e,guns.length?'¡Cúbranme, que lo saco de ahí!':'¡Ahí voy!');
 }
 // One side is chosen and kept while it still looks at him: no dithering.
 const at=k.goal&&Math.hypot(k.goal[0]-e.x,k.goal[1]-e.z)<.6;
 if(at){k.goal=null;k.think=1.4}
 else if(k.think<=0){k.think=.8;const g=k.goal,q=g&&Math.hypot(g[0]-tx,g[1]-tz);if(!g||q<2.6||q>RUSH.near||!lineClear(solids,g[0],1.38,g[1],tx,floor+.62,tz))k.goal=openSide(e,p,solids,nav,floor)}
 return {...out,goal:k.goal||a.last,speed:3.55,mode:'rush'};
}
