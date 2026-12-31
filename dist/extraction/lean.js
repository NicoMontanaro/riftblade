// Backs to the wall. Walking straight into one leans on it; aiming or firing
// from there steps out at the nearer corner, or rises over a low wall, and
// letting go brings him back. He really moves: what shows can be hit.
import {overTop,blocked} from './world.js?v=165';
export const LEAN={enter:.16,reach:1.25,stay:.38};
const solid=(s,x,z,y,r=.12)=>blocked(s,x,z,y,r,.2);
const touching=(s,p,n,x=p.x,z=p.z)=>solid(s,x-n[0]*.50,z-n[1]*.50,p.y+.70);
const tall=(s,p,n,x=p.x,z=p.z)=>solid(s,x-n[0]*.50,z-n[1]*.50,p.y+1.32);
// Which wall is in front of that step, if any.
// The invisible edge of the map is no wall to lean on.
const edge=(s,p,n)=>s.some(b=>b.hidden&&b.m==='earth'&&Math.abs(p.x-n[0]*.5-b.x)<b.w/2+.12&&Math.abs(p.z-n[1]*.5-b.z)<b.d/2+.12);
export function wallAhead(p,solids,x,z){
 for(const n of [[1,0],[-1,0],[0,1],[0,-1]])if(x*n[0]+z*n[1]<-.80&&touching(solids,p,n)&&!edge(solids,p,n))return n;
 return null;
}
// Facing the wall, how far to the first place with a clear view past it.
export function corner(p,solids,n,s,from=[p.x,p.z]){
 const r=[n[1]*s,-n[0]*s];
 for(let d=.05;d<=LEAN.reach;d+=.05){
  const x=from[0]+r[0]*d,z=from[1]+r[1]*d;if(blocked(solids,x,z,p.y+.31,.28))return Infinity;
  if([.45,.9,1.4].every(k=>!solid(solids,x-n[0]*k,z-n[1]*k,p.y+1.32)))return d;
 }
 return Infinity;
}
export function leave(p){const c=p.cover;p.cover=null;p.side=1;if(c?.low&&c.ducked&&!p.prone)p.crouched=false;return c}
const free=p=>p.grounded&&!p.dash&&!p.kick&&!p.wall&&!p.passing&&!p.deed&&!p.holding&&!p.drag&&!p.prone&&!(p.low>.2)&&!(p.stun>0)&&p.attack!=='slash'&&!p.guard&&p.health>0;
// Takes the wish to move and gives back the one that suits the wall.
export function lean(p,wish,want,solids,dt){
 let c=p.cover;const m=Math.hypot(wish.x,wish.z),x=m?wish.x/m:0,z=m?wish.z/m:0;
 if(!c){
  const n=free(p)&&m>.55&&!want&&!p.guard&&!p.attack?wallAhead(p,solids,x,z):null;p.pressed=n&&(p.speed||0)<1.4?(p.pressed||0)+dt:0;
  if(p.pressed<LEAN.enter)return wish;
  c=p.cover={n,low:!tall(solids,p,n),out:0,home:null,left:9,right:9,t:0,look:0,shot:0,ducked:false};p.pressed=0;if(c.low&&!p.crouched){p.crouched=true;c.ducked=true}
 }
 c.t+=dt;const [nx,nz]=c.n,rx=nz,rz=-nx,off=x*nx+z*nz,along=x*rx+z*rz;
 if(!free(p)||m>.5&&off>.5){leave(p);return wish}
 c.shot=want?LEAN.stay:Math.max(0,c.shot-dt);
 const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw),past=-(fx*nx+fz*nz);
 if(c.low){
  // Over the top. With the aim button the crouched peek already does it.
  if(c.shot&&past>.1&&!p.aimPress&&(c.up||overTop(p,solids))){p.crouched=false;c.up=true}else if(c.up&&!c.shot){p.crouched=true;c.up=false}
 }else{
  if((c.look-=dt)<=0&&!c.out){c.look=.1;c.right=corner(p,solids,c.n,1);c.left=corner(p,solids,c.n,-1);p.side=c.left<c.right?-1:1}
  if(!c.out&&c.shot&&past>.1&&Math.min(c.left,c.right)<9){
   const turn=(fx*rx+fz*rz)*.6;c.out=c.right-turn<=c.left+turn?1:-1;p.side=c.out;c.home=[p.x,p.z];
   const d=(c.out>0?c.right+.10:c.left+.26);c.goal=[p.x+rx*c.out*d,p.z+rz*c.out*d];
  }
  if(c.out){
   const to=c.shot?c.goal:c.home,dx=to[0]-p.x,dz=to[1]-p.z,d=Math.hypot(dx,dz);
   if(!c.shot&&(d<.10||(c.back=(c.back||0)+dt)>1)){c.out=0;c.back=0;c.look=0;return {x:0,z:0}}
   if(c.shot)c.back=0;const k=d<.04?0:Math.min(1,d/.22)/d;return {x:dx*k,z:dz*k};
  }
 }
 // Walking on along the wall, not into it: he straightens up and goes.
 c.go=m>.5&&off>-.25?(c.go||0)+dt:0;if(c.go>.28||!touching(solids,p,c.n)&&c.t>.2){leave(p);return wish}
 if(m<.2)return {x:0,z:0};
 const s=along>0?1:-1,edge=s>0?c.right:c.left,stop=!c.low&&edge<.16;
 return stop?{x:0,z:0}:{x:rx*along*.75*m,z:rz*along*.75*m};
}
// Still behind the wall: the shot waits until the barrel is clear of it.
export function hidden(p){
 const c=p.cover;if(!c)return false;const past=-(Math.sin(p.yaw)*c.n[0]-Math.cos(p.yaw)*c.n[1]);if(past<=.1)return false;
 if(c.low)return p.duck>.12;
 return c.out?Math.hypot(c.goal[0]-p.x,c.goal[1]-p.z)>.14:Math.min(c.left,c.right)<9;
}
