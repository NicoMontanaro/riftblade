// Rods left standing on the shore of every lagoon. Cast, wait for the pull and
// strike in time. Walking off or being hunted loses the catch.
import {pools,depthAt} from './relief.js?v=157';
import {blocked} from './world.js?v=157';
export const REACH=1.9,WINDOW=1.15;
// One rod for a pool, up to four around a big lagoon, always from dry ground.
export function rods(solids){
 const out=[];
 for(const [x,z,rx,rz] of pools){
  const want=Math.max(1,Math.min(4,Math.round(Math.max(rx,rz)/16))),mine=[];
  for(let i=0;i<24&&mine.length<want;i++){
   const a=(i*(mine.length?5:1)+.5)*Math.PI/12,c=Math.cos(a),s=Math.sin(a),edge=Math.hypot(rx,rz)*1.4;let wet=0;
   for(let d=0;d<edge;d+=.5){const u=x+c*d,v=z+s*d,deep=depthAt(u,v);if(deep>.3)wet=d;else if(wet&&deep<.04){
    if(d-wet<4.5){const f=wet-.6,spot={x:u,z:v,fx:x+c*f,fz:z+s*f,yaw:Math.atan2(-c,s)};
     if(!blocked(solids,u,v,.1,.6)&&!blocked(solids,spot.fx,spot.fz,.1,.3)&&[...out,...mine].every(o=>Math.hypot(o.x-u,o.z-v)>16))mine.push(spot)}
    break}}
  }
  out.push(...mine);
 }
 return out.map((s,i)=>({...s,id:'rod-'+i}));
}
export const rodAt=(list,p)=>list.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<REACH&&p.y<1&&p.y>-1)||null;
export const cast=(spot,level,rng=Math.random)=>({spot,t:0,at:Math.max(1.2,2.2+3.6*rng()-level*.03),window:WINDOW+level*.008,biting:false});
// 'wait' | 'bite' (once) | 'lost' | 'left'
export function tickFishing(f,p,dt,danger=false){
 if(danger||p.attack||p.dash||p.health<=0||Math.hypot(p.x-f.spot.x,p.z-f.spot.z)>REACH+.5)return 'left';
 f.t+=dt;if(f.t>f.at+f.window)return 'lost';if(!f.biting&&f.t>=f.at){f.biting=true;return 'bite'}return 'wait';
}
