// Aiming what is thrown by hand: the button held shows where it will land and
// letting go throws it. And the demolition charge: it sticks where it hits and
// waits for the detonator.
import {tickGrenade,FUSE,CARRY} from './grenades.js?v=164';
import {localSolids,floorAt,lowerBy,clamp} from './world.js?v=164';
import {worldHit} from './camera.js?v=164';
export const G=15,TAP=.22,HARD={nade:18.5,c4:12.5},CHARGES=3,RADIO=140;
export const BOOM={reach:7.6,force:250};
export const LETHAL={nade:{name:'Granada',max:CARRY},c4:{name:'Carga C4',max:CHARGES}};
export const other=k=>k==='c4'?'nade':'c4';
// The point in the middle of the screen, and whether it is ground.
export function pointed(cam,solids){
 const d=worldHit(cam.eye,cam.dir,solids,34,.02),at=cam.eye.map((v,i)=>v+cam.dir[i]*d);return {at,floor:d<33.9&&Math.abs(at[1]-floorAt(solids,at[0],at[2],at[1]+.2,0))<.16,far:d>=33.9};
}
export const hand=p=>({x:p.x+Math.sin(p.yaw)*.35+Math.cos(p.yaw)*.22,y:p.y+1.5-lowerBy(p),z:p.z-Math.cos(p.yaw)*.35+Math.sin(p.yaw)*.22});
// Speed needed to reach a point with a comfortable arc, never above what the
// arm can do. A grenade aimed at the ground falls short and rolls the rest.
export function throwAt(p,aim,kind='nade'){
 const o=hand(p),[X,Y,Z]=aim.at,dx=X-o.x,dz=Z-o.z,full=Math.hypot(dx,dz)||.01,roll=kind==='nade'&&aim.floor?.77:1,r=Math.max(.5,full*roll),dy=Y-o.y,rise=Math.atan2(dy,r);
 const a=clamp(Math.max(.34+r*.014,rise+.34),.3,1.35),low=r*Math.tan(a)-dy,v=low>.02?Math.min(HARD[kind],Math.sqrt(G*r*r/(2*Math.cos(a)**2*low))):HARD[kind],h=v*Math.cos(a);
 return {...o,vx:dx/full*h,vy:v*Math.sin(a),vz:dz/full*h,fuse:FUSE,spin:0,...(kind==='c4'?{charge:true}:{})};
}
const R=.05,inside=(list,x,y,z)=>list.find(b=>Math.abs(x-b.x)<b.w/2+R&&Math.abs(z-b.z)<b.d/2+R&&y>b.y-b.h/2-R&&y<b.y+b.h/2+R);
// One step of a charge in the air. Returns true when it sticks.
export function tickCharge(c,dt,solids,extra=[]){
 if(c.stuck)return false;c.vy-=G*dt;const n=Math.max(1,Math.ceil(Math.hypot(c.vx,c.vy,c.vz)*dt/.07)),h=dt/n;
 for(let i=0;i<n;i++)for(const [k,v] of [['x','vx'],['z','vz'],['y','vy']]){
  const old=c[k];c[k]+=c[v]*h;
  if(k==='y'){const f=floorAt(solids,c.x,c.z,old,0)+.035;if(c.y<f){c.y=f;return stick(c,[0,1,0],null)}}
  const b=inside(extra,c.x,c.y,c.z)||inside(localSolids(solids,c.x,c.z),c.x,c.y,c.z);
  if(b){c[k]=old;return stick(c,k==='x'?[-Math.sign(c.vx),0,0]:k==='z'?[0,0,-Math.sign(c.vz)]:[0,-Math.sign(c.vy),0],extra.includes(b)?b:null)}
 }
 c.spin+=dt*5;return false;
}
function stick(c,normal,box){c.stuck=true;c.normal=normal;c.age=0;c.box=box;c.vx=c.vy=c.vz=0;return true}
// Riding on something that moves.
export function mount(c,t){const s=Math.sin(t.yaw),k=Math.cos(t.yaw),dx=c.x-t.x,dz=c.z-t.z;c.on=t;c.local=[dx*k+dz*s,c.y,dx*s-dz*k]}
export function carry(c){const t=c.on;if(!t)return;const s=Math.sin(t.yaw),k=Math.cos(t.yaw),[a,y,f]=c.local;c.x=t.x+k*a+s*f;c.z=t.z+s*a-k*f;c.y=y}
// The whole flight beforehand, with the same steps the real one will take.
export function flight(start,solids,extra=[]){
 const g={...start},pts=[[g.x,g.y,g.z]];let hit=-1;
 for(let i=1;i<=200&&(g.charge||g.fuse>0);i++){
  if(g.charge){if(tickCharge(g,1/60,solids,extra)){hit=pts.length;break}}else if(tickGrenade(g,1/60,solids)&&hit<0)hit=pts.length;
  if(i%3===0)pts.push([g.x,g.y,g.z]);
 }
 pts.push([g.x,g.y,g.z]);return {pts,hit:hit<0?pts.length-1:hit,end:[g.x,g.y,g.z],normal:g.normal||[0,1,0]};
}
// Whoever is fighting and has it before his eyes in plain light may see it.
export const inSight=(c,dark=0,grass=false)=>!!c.stuck&&!grass&&dark<.55&&c.normal[1]>.5&&!c.on&&c.dull<.45;
// A bullet that passes this close sets it off.
export function grazed(c,a,b){const d=b.map((v,i)=>v-a[i]),l=d.reduce((s,v)=>s+v*v,0)||1,t=clamp(((c.x-a[0])*d[0]+(c.y-a[1])*d[1]+(c.z-a[2])*d[2])/l,0,1);return Math.hypot(a[0]+d[0]*t-c.x,a[1]+d[1]*t-c.y,a[2]+d[2]*t-c.z)<.16}
