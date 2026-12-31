import {groundHit,bottomAt} from './relief.js?v=161';
import {bodyTop,lowerBy,clamp,segmentSolids} from './world.js?v=161';
import {through,lensOf,turnRate} from './scope.js?v=161';
export const unit3=v=>{let n=Math.hypot(...v)||1;return v.map(x=>x/n)};
const add=(a,b,t=1)=>a.map((v,i)=>v+b[i]*t);
export function rayBox(origin,dir,lo,hi,limit=Infinity){
 let near=0,far=limit;
 for(let i=0;i<3;i++){if(Math.abs(dir[i])<1e-7){if(origin[i]<lo[i]||origin[i]>hi[i])return null;continue}
 let a=(lo[i]-origin[i])/dir[i],b=(hi[i]-origin[i])/dir[i];if(a>b)[a,b]=[b,a];near=Math.max(near,a);far=Math.min(far,b);if(near>far)return null}
 return far>=0?near:null;
}
export function worldHit(origin,dir,solids,limit=100,pad=0){
 const soil=groundHit(origin,dir,limit);let closest=soil<limit?Math.max(0,soil-pad):limit;
 for(let b of segmentSolids(solids,origin[0],origin[2],origin[0]+dir[0]*limit,origin[2]+dir[2]*limit,pad)){let lo=[b.x-b.w/2-pad,b.y-b.h/2-pad,b.z-b.d/2-pad],hi=[b.x+b.w/2+pad,b.y+b.h/2+pad,b.z+b.d/2+pad],t=rayBox(origin,dir,lo,hi,closest);if(t!==null)closest=t}
 return closest;
}
export function cameraPose(p,solids,previous=null,dt=1/60){
 const actor=p.actor||p;
 const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw),rx=Math.cos(p.yaw),rz=Math.sin(p.yaw),pitch=p.pitch||0,aim=!!p.aiming&&p.weapon==='rifle';
 const target=aim?1.55:p.horse?3.7+.07*(p.horse.speed||0):p.dash?2.76:2.62,shoulder=(aim?.61:.83)*(p.side||1),height=aim?1.56:1.65;
 const smooth=(value,to,k)=>value+(to-value)*(1-Math.exp(-dt*k));
 let dist=previous?.actor===actor?smooth(previous.dist,target,aim?12:9):target;
 let sh=previous?.actor===actor?smooth(previous.shoulder,shoulder,14):shoulder;
 const base=p.y-lowerBy(p);let pivotY=base+1.46;if(previous?.actor===actor)pivotY=smooth(previous.pivotY??pivotY,pivotY,p.grounded?18:13);pivotY=clamp(pivotY,base+1.13,base+1.79);
 const lift=previous?.actor===actor?smooth(previous.lift??1.65,height,12):height;
 const pivot=[p.x,pivotY,p.z],offset=[-fx*dist+rx*sh,lift-1.46-pitch*dist*.46,-fz*dist+rz*sh];
 let len=Math.hypot(...offset),d=unit3(offset),hit=worldHit(pivot,d,solids,len,.15),safe=hit<len?Math.max(.12,hit-.10):len;
 // Collapse immediately at a wall; extend gradually as the space opens.
 let old=previous?.actor===actor?previous.safe:len;
 if(safe>old)safe=Math.min(safe,smooth(old,safe,12));
 let eye=add(pivot,d,safe),dir=unit3([fx,pitch-.042+(p.recoil||0)*.012,fz]);
 // The eye at the glass, beside the barrel: what the mark covers can be hit.
 if(through(p)){
  const side=p.muzzleSide??.17,near=[p.x+rx*side,base+1.42,p.z+rz*side],s=p.sway||[0,0];
  return {actor,eye:near,dir:unit3([dir[0]+rx*s[0],dir[1]+s[1],dir[2]+rz*s[0]]),dist:1.55,shoulder:sh,safe:1.55,pivotY,lift,fov:lensOf(p).fov,glass:p.glass};
 }
 return {actor,eye,dir,dist,shoulder:sh,safe,pivotY,lift,fov:aim?(p.scoped?25:43):p.horse?53+Math.min(7,(p.horse.speed||0)*.55):p.dash?55:53};
}
function bodyHit(origin,dir,actors,limit,assist){
 let best=null,dist=limit;
 for(let e of actors){if(e.health<=0)continue;let r=(e.rest==='sleep'?.72:.37+.23*(e.low||0))+assist,t=rayBox(origin,dir,[e.x-r,e.y+.10,e.z-r],[e.x+r,e.y+bodyTop(e),e.z+r],dist);if(t!==null&&t<dist){dist=t;best=e}}
 return {actor:best,dist};
}
export function surfaceNormal(point,solids,dir){
 let best=null,dist=.10;
 for(let box of solids){let lo=[box.x-box.w/2,box.y-box.h/2,box.z-box.d/2],hi=[box.x+box.w/2,box.y+box.h/2,box.z+box.d/2];if(point.some((v,i)=>v<lo[i]-.11||v>hi[i]+.11))continue;
  for(let i=0;i<3;i++)for(let sign of [-1,1]){if(dir[i]*sign>-.01)continue;let d=Math.abs(point[i]-(sign<0?lo[i]:hi[i]));if(d<dist){dist=d;best=[0,0,0];best[i]=sign}}
 }
 return best||dir.map(v=>-v)
}
// Where a straight line passes through a body: the height and the side at which
// it crosses the axis of whoever stands there.
export const ZONES={head:2.2,body:1,arm:.85,leg:.7};
export function hitZone(origin,dir,e){
 if(e.craft==='dog'||e.craft==='mortar'||e.rest==='sleep'||e.down)return 'body';
 // Lying down the head leads: it is a small mark, close to the ground.
 if((e.low||0)>.3){const h=[e.x+Math.sin(e.yaw||0)*.68*e.low-origin[0],e.y+.42-origin[1],e.z-Math.cos(e.yaw||0)*.68*e.low-origin[2]],t=h[0]*dir[0]+h[1]*dir[1]+h[2]*dir[2];return Math.hypot(...h.map((v,i)=>v-dir[i]*t))<.21?'head':'body'}
 const flat=dir[0]**2+dir[2]**2;if(flat<1e-6)return 'body';
 const t=((e.x-origin[0])*dir[0]+(e.z-origin[2])*dir[2])/flat,side=Math.abs((e.x-origin[0])*dir[2]-(e.z-origin[2])*dir[0])/Math.sqrt(flat),y=origin[1]+dir[1]*t-e.y,top=bodyTop(e);
 if(y>top-.29)return y<top+.06&&side<.20?'head':'arm';if(y<top*.46)return 'leg';return side>.25?'arm':'body';
}
export function traceShot(p,pose,solids,foes,{assist=.10,range=45,preview=false}={}){
 const camWall=worldHit(pose.eye,pose.dir,solids,range),target=bodyHit(pose.eye,pose.dir,foes,camWall,assist),point=add(pose.eye,pose.dir,target.dist);
 const side=p.muzzleSide??.17,muzzle=[p.x+Math.cos(p.yaw)*side,p.y+1.38-lowerBy(p),p.z+Math.sin(p.yaw)*side],dir=unit3(point.map((v,i)=>v-muzzle[i]));
 let distance=Math.min(range,Math.hypot(...point.map((v,i)=>v-muzzle[i]))+.08),wall=worldHit(muzzle,dir,solids,distance),hit=bodyHit(muzzle,dir,foes,wall,assist);
 let b=add(muzzle,dir,hit.dist),blocked=wall<distance-.05&&!hit.actor;const zone=hit.actor?target.actor===hit.actor?hitZone(pose.eye,pose.dir,hit.actor):hitZone(muzzle,dir,hit.actor):'';return {a:muzzle,b,zone,actor:hit.actor,blocked,obstructed:blocked&&wall<2.4,normal:blocked&&!preview?(b[1]+bottomAt(b[0],b[2])<.03?[0,1,0]:surfaceNormal(b,solids,dir)):null};
}
export function joystick(x,y,r=44,dead=.13){const d=Math.hypot(x,y);if(d<r*dead)return [0,0];let amount=clamp((d/r-dead)/(1-dead),0,1);amount=Math.pow(amount,1.22);
 // Feather the smaller axis on near-straight drags. Keep full analog speed,
 // diagonals and immediate reversals without a time-based input filter.
 const nx=x/d,ny=y/d;
 const u=clamp((Math.min(Math.abs(nx),Math.abs(ny))-.038)/.19,0,1);
 const free=u*u*(3-2*u);
 const sx=Math.abs(nx)<Math.abs(ny)?nx*free:nx;
 const sy=Math.abs(ny)<Math.abs(nx)?ny*free:ny;
 const gain=amount/Math.hypot(sx,sy);
 return [sx*gain,sy*gain]}


// Touch-only magnetic friction: slows an intentional swipe near a visible
// target, never rotates the camera, never moves the shot or locks onto actors.
export function aimFriction(p,pose,solids,foes){
 if(!p.aiming||p.weapon!=='rifle'||!pose)return 1;
 let best=1;const lens=through(p),tight=lens?turnRate(p):1;
 for(let e of foes){
  if(e.health<=0)continue;
  let dx=e.x-pose.eye[0],dy=e.y+1.18-lowerBy(e)-pose.eye[1],dz=e.z-pose.eye[2],d=Math.hypot(dx,dy,dz);
  if(d<2.8||d>(lens?140:28))continue;
  let dir=[dx/d,dy/d,dz/d],dot=dir.reduce((sum,x,i)=>sum+x*pose.dir[i],0);
  if(dot<.993)continue;
  let angle=Math.acos(clamp(dot,-1,1)),outer=.115*tight,inner=.022*tight;
  if(angle>=outer||worldHit(pose.eye,dir,solids,d)<d-.16)continue;
  let t=clamp((angle-inner)/(outer-inner),0,1);t=t*t*(3-2*t);
  best=Math.min(best,.58+.42*t);
 }
 return best;
}

export function followThumb(joy,clientX,clientY){
 const x=clientX-joy.sx,y=clientY-joy.sy,d=Math.hypot(x,y);
 if(d>joy.r){joy.sx+=x*(1-joy.r/d);joy.sy+=y*(1-joy.r/d)}
}
