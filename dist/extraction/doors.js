// Back doors with a real leaf. Kicked they swing in and floor whoever is
// behind; crouched they open without a sound. The front stays an open way.
import {nav} from './enemies.js?v=151';
import {lineClear} from './world.js?v=151';
export const DOOR={reach:1.45,side:.80,noise:14,blast:2.7,wide:1.15};
export const shut=b=>!!b.leaf&&!b.leaf.open;
const across=(b,p)=>b.leaf.hor?p.z-b.z:p.x-b.x,along=(b,p)=>b.leaf.hor?p.x-b.x:p.z-b.z;
export function doorAhead(p,doors){
 for(const b of doors||[]){
  if(!shut(b)||Math.abs(b.y-b.h/2-p.y)>.6)continue;
  const n=across(b,p);if(Math.abs(n)>DOOR.reach||Math.abs(along(b,p))>DOOR.side)continue;
  const face=b.leaf.hor?-Math.cos(p.yaw):Math.sin(p.yaw);if(-Math.sign(n)*face>.55)return b;
 }
 return null;
}
// Direction of the push, as a yaw, for somebody standing at p.
export const pushYaw=(b,p)=>{const s=-(Math.sign(across(b,p))||1);return b.leaf.hor?Math.atan2(0,-s):Math.atan2(s,0)};
export function openDoor(b,p,solids,kicked){
 b.leaf.open=true;b.leaf.kicked=kicked;b.leaf.age=0;b.leaf.side=Math.sign(across(b,p))||1;b.leaf.y??=b.y;b.y=-50;nav.refresh(solids,b);
}
export function resetDoors(doors,solids){for(const b of doors||[])if(b.leaf.open){b.y=b.leaf.y;b.leaf.open=false;b.leaf.age=0;nav.refresh(solids,b)}}
// Who the leaf hits: on the far side, close, and not behind another wall.
export function behind(b,p,foes,solids){
 const s=-(Math.sign(across(b,p))||1);
 return foes.filter(e=>e.health>0&&Math.abs(e.y-p.y)<1&&across(b,e)*s>-.1&&across(b,e)*s<DOOR.blast&&Math.abs(along(b,e))<DOOR.wide&&lineClear(solids,b.x,p.y+1.05,b.z,e.x,e.y+1.05,e.z));
}
// Swing of the leaf in radians, 0 shut. A kick slams it and it bounces back.
export function swing(l){
 if(!l.open)return 0;
 const t=l.age;if(!l.kicked){const k=Math.min(1,t/.55);return 1.45*k*k*(3-2*k)}
 const k=Math.min(1,t/.13);return 1.95*k-(t>.13?.38*Math.exp(-(t-.13)*4.5)*Math.abs(Math.sin((t-.13)*9)):0);
}
