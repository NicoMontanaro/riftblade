// Movement intent, facing and action timing are independent of render rate.
export const DASH_TIME=.36;
export const SLIDE_TIME=.29;
export const CANCEL_TIME=.22;
export const AIR_DASH_TIME=.24;
export const BUFFER_TIME=.16;
export const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const approachAngle=(a,b,dt,k)=>a+angleDelta(a,b)*(1-Math.exp(-dt*k));
export function movementProfile(p,ax,az){
 const f=ax*Math.sin(p.yaw)-az*Math.cos(p.yaw);
 const locked=!!(p.aiming||p.guard||p.attack||p.combatLock>0);
 let speed=p.weapon==='katana'||p.weapon==='none'?7.2:6.5;
 if(locked){speed*=p.aiming?.60:f<-.15?.65:.83}
 if(!locked&&p.weapon==='rifle'){
  const reverse=Math.max(0,-f/Math.max(.001,Math.hypot(ax,az)));
  speed*=1-.51*reverse*reverse;
 }
 if(p.guard)speed*=.66;if(p.holding)speed*=.5;if(p.drag)speed*=.78;
 if(p.attack==='slash')speed*=.76;
 return speed;
}
// A grounded operator builds speed progressively but brakes promptly. The
// turn rate is bounded independently of frame rate to avoid whipping the rig.
export function groundResponse(p,ax,az,tx,tz){
 const intent=Math.hypot(ax,az),current=Math.hypot(p.vx,p.vz),desired=Math.hypot(tx,tz);
 if(intent<.03)return 18;
 if(current>.35&&desired>.1&&(p.vx*tx+p.vz*tz)/(current*desired)<.25)return 13;
 return desired>current?12.5:16;
}
export function bodyFacing(p,previous,dt){
 const locked=p.enemy||p.tend||p.pray>0||p.deed||p.holding||p.aiming||p.guard||p.attack||p.combatLock>0||p.swapTime>0;
 let desired=p.yaw;
 if(p.deed)desired=p.deed.yaw;
 else if(p.dash>0)desired=p.evasion==='roll'?p.rollYaw??p.yaw:p.yaw;
 else if(p.cover&&!p.cover.out&&!p.cover.up&&!p.aiming&&!p.attack&&!p.reload)desired=Math.atan2(p.cover.n[0],-p.cover.n[1]);
 else if(p.hang>0)desired=p.hangYaw;
 else if(p.kick>0)desired=Math.atan2(p.kx,-p.kz);
 else if(!locked&&p.speed>.25){
  const travel=Math.atan2(p.vx,-p.vz);
  // Fade from travel facing into a backstep through the rear diagonal.
  // Either side of the angle seam maps to the same forward heading.
  const offset=angleDelta(p.yaw,travel);
  const rear=Math.min(1,Math.max(0,(-Math.cos(offset)-.01)/.68));
  desired=p.weapon==='rifle'?p.yaw+offset*(1-rear*rear*(3-2*rear)):travel;
 }
 else if(!locked&&previous!==undefined)desired=previous;
 if(previous===undefined)return desired;
 const delta=angleDelta(previous,desired),rate=p.dash||p.kick?13:locked?15:8.6;
 const move=delta*(1-Math.exp(-dt*(locked?24:p.dash?32:15)));
 return previous+Math.max(-rate*dt,Math.min(rate*dt,move));
}
export function travelPose(p,yaw){
 const side=p.vx*Math.cos(yaw)+p.vz*Math.sin(yaw);
 const forward=p.vx*Math.sin(yaw)-p.vz*Math.cos(yaw);
 const d=Math.max(.2,Math.hypot(side,forward));
 return {side:side/d,forward:forward/d};
}
export function bufferAction(p,name,pressed,dt){
 const key=name+'Buffer';p[key]=pressed?BUFFER_TIME:Math.max(0,(p[key]||0)-dt);
 return p[key]>0;
}
