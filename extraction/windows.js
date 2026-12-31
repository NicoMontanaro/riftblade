// Going through a window: where there is one within reach, and the way through.
// The opening is read from the walls themselves, so it works on every building;
// the only thing walls cannot tell is whether it has bars.
import {barred} from './buildings.js?v=165';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export const PASS={time:.72,reach:1.45,low:.36,high:1.22,clear:.98,width:.80};
/** The window ahead of `p` looking along (dx,dz), or null; `{bars:true}` if it cannot be crossed. `hit(x,z,y,r,h)` and `floor(x,z,y)` query the walls. */
export function windowAhead(p,dx,dz,hit,floor){
 const n=Math.hypot(dx,dz);if(n<.3)return null;dx/=n;dz/=n;
 // Walls stand on the two axes; only a wall that is being faced counts.
 const hor=Math.abs(dx)>Math.abs(dz),ux=hor?Math.sign(dx):0,uz=hor?0:Math.sign(dz);if(Math.max(Math.abs(dx),Math.abs(dz))<.80)return null;
 const solid=(x,z,lo,hi)=>hit(x,z,p.y+lo,.02,hi-lo);
 let near=0;for(let i=1;i<=PASS.reach*20;i++){const s=i*.05;if(solid(p.x+dx*s,p.z+dz*s,.12,.30)){near=s;break}}
 if(!near)return null;
 const wx=p.x+dx*near,wz=p.z+dz*near;let depth=0;while(depth<.75&&solid(wx+ux*(depth+.02),wz+uz*(depth+.02),.12,.30))depth+=.05;
 if(depth>=.75)return null;
 const mx=wx+ux*depth/2,mz=wz+uz*depth/2;
 let sill=0;for(let h=PASS.low;h<=PASS.high;h+=.04)if(!solid(mx,mz,h,h+PASS.clear)){sill=h;break}
 if(!sill||!solid(mx,mz,sill-.16,sill-.02))return null;
 // Widen to both sides to stand in the middle of the opening.
 const side=k=>{let w=0;while(w<.9&&!solid(mx+(hor?0:k*(w+.05)),mz+(hor?k*(w+.05):0),sill+.05,sill+.9))w+=.05;return w},a=side(-1),b=side(1);
 if(a+b<PASS.width)return null;
 const off=a>=.9&&b>=.9?0:clamp((b-a)/2,-.6,.6),cx=mx+(hor?0:off),cz=mz+(hor?off:0),y=p.y+sill;
 for(const [bx,by,bz] of barred.values())if(Math.hypot(bx-cx,bz-cz)<.55&&Math.abs(by-y-.6)<.8)return {bars:true};
 // A free place to come down on the other side.
 for(const out of [.62,.85,1.15]){const x=cx+ux*(depth/2+out),z=cz+uz*(depth/2+out),g=floor(x,z,y+.05);
  if(!hit(x,z,Math.max(g,y-.6)+.02,.32,1.60)&&!hit(x,z,g+.02,.32,1.60))return {x0:p.x,z0:p.z,y0:p.y,cx,cz,sill:y,x1:x,z1:z,y1:Math.max(g,y-.75),ux,uz,t:0,lintel:solid(cx,cz,sill+1.05,sill+1.9)}}
 return null;
}
/** Moves the body along the way; true while it is still going through. */
export function tickPass(p,dt){
 const v=p.passing;v.t=Math.min(1,v.t+dt/PASS.time);const t=v.t,a=smooth(t/.46),b=smooth((t-.46)/.54),over=v.sill+.06;
 const ox=p.x,oz=p.z;p.x=(t<.46?v.x0+(v.cx-v.x0)*a:v.cx+(v.x1-v.cx)*b);p.z=(t<.46?v.z0+(v.cz-v.z0)*a:v.cz+(v.z1-v.cz)*b);
 p.y=t<.5?v.y0+(over-v.y0)*smooth(t/.34):over+(v.y1-over)*smooth((t-.60)/.40);
 p.vx=(p.x-ox)/dt;p.vz=(p.z-oz)/dt;p.speed=Math.hypot(p.vx,p.vz);p.hurdle=.9;p.takeoff=5;p.vy=5*(1-2*t);p.grounded=false;p.jumps=1;p.aiming=false;p.guard=false;p.attack='';
 p.duck=clamp(t<.5?t/.28:(1-t)/.22,0,1);p.duckRate=0;
 if(t<1)return true;
 p.passing=null;p.duck=p.vy=p.hurdle=0;p.vx=v.ux*2.4;p.vz=v.uz*2.4;p.landing=.2;p.landingVelocity=3;return false;
}
