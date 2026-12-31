// Fragmentation grenades: a fixed-step ballistic body with real bounces.
import {localSolids,floorAt,lineClear,clamp,lowerBy} from './world.js?v=161';
export const FUSE=2.1,BLAST=5.6,DAMAGE=135,CARRY=4;
const R=.07,G=15;
export function throwFrom(p){
 const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw),up=clamp((p.pitch||0)+.34,-.15,1),h=Math.cos(Math.atan(up)),v=13.5;
 return {x:p.x+fx*.35+Math.cos(p.yaw)*.22,y:p.y+1.5-lowerBy(p),z:p.z+fz*.35+Math.sin(p.yaw)*.22,vx:fx*v*h+(p.vx||0)*.35,vy:v*up*h,vz:fz*v*h+(p.vz||0)*.35,fuse:FUSE,spin:0};
}
// A lob that lands a little short of the point and rolls the rest. Refused when
// something in front of the thrower would send it back.
export function lobAt(e,x,z,solids){
 const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz)||1,fx=dx/d,fz=dz/d,R=Math.max(3,d-2.2),up=.86;
 const h=1.55,v=Math.sqrt(G*R*R/(2*Math.cos(up)**2*(h+R*Math.tan(up))));
 for(let s=1;s<=5;s++){const t=R*s/5/(v*Math.cos(up))*.9,t0=R*(s-1)/5/(v*Math.cos(up))*.9,y=q=>e.y+h+v*Math.sin(up)*q-G*q*q/2,c=Math.cos(up)*v;
  if(!lineClear(solids,e.x+fx*c*t0,y(t0),e.z+fz*c*t0,e.x+fx*c*t,y(t),e.z+fz*c*t))return null}
 return {x:e.x+fx*.3,y:e.y+h,z:e.z+fz*.3,vx:fx*v*Math.cos(up),vy:v*Math.sin(up),vz:fz*v*Math.cos(up),fuse:2.9,spin:0,foe:true};
}
const inside=(solids,x,y,z)=>localSolids(solids,x,z).some(b=>Math.abs(x-b.x)<b.w/2+R&&Math.abs(z-b.z)<b.d/2+R&&y>b.y-b.h/2-R&&y<b.y+b.h/2+R);
export function tickGrenade(g,dt,solids){
 g.fuse-=dt;g.vy-=G*dt;const n=Math.max(1,Math.ceil(Math.hypot(g.vx,g.vy,g.vz)*dt/.09)),h=dt/n;let bounced=false;
 for(let i=0;i<n;i++)for(const [k,v] of [['x','vx'],['z','vz'],['y','vy']]){
  const old=g[k];g[k]+=g[v]*h;
  if(k==='y'){const f=floorAt(solids,g.x,g.z,old,0)+R;if(g.y<f){g.y=f;bounced||=g.vy<-1.5;g.vy=g.vy<-1.2?-g.vy*.36:0;g.vx*=.72;g.vz*=.72;continue}}
  if(inside(solids,g.x,g.y,g.z)){g[k]=old;bounced||=Math.abs(g[v])>1.5;g[v]*=-.42}
 }
 g.spin+=Math.hypot(g.vx,g.vz)*dt*6;return bounced;
}
// Solid cover protects: the blast needs a clear line to the chest or the legs.
export function blastDamage(g,a,solids){
 const y=a.y+.95-lowerBy(a),d=Math.hypot(a.x-g.x,y-g.y,a.z-g.z);const far=g.reach||BLAST;if(d>far)return 0;
 const o=g.y+.25;if(!lineClear(solids,g.x,o,g.z,a.x,y,a.z)&&!lineClear(solids,g.x,o,g.z,a.x,a.y+.45,a.z))return 0;
 return Math.round((g.force||DAMAGE)*Math.min(1,1.18*(1-d/far)));
}
