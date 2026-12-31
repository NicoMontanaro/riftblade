// Where each flight and each railing goes, and on which sides a flight needs a
// handrail. The models are in fitting-props.js.
import {STEP,TREAD} from './buildings.js?v=161';
const style=m=>/stone|concrete|rubble/.test(m)?'piedra':m==='metal'?'hierro':'madera';
export function stairwork(runs,rails,solids){
 const out=[];
 for(const r of runs){
  const hor=r.axis==='x',yaw=hor?r.dir*Math.PI/2:r.dir>0?0:Math.PI,fx=Math.sin(yaw),fz=Math.cos(yaw),mid=(r.count-1)/2,cx=r.x+fx*mid*TREAD,cz=r.z+fz*mid*TREAD,Y=r.y+(mid+1)*STEP+.5;
  // Its right hand is (cos, −sin): there is a wall or there is nothing.
  const free=s=>{const x=cx+Math.cos(yaw)*s*(r.width/2+.22),z=cz-Math.sin(yaw)*s*(r.width/2+.22);return !solids.some(b=>Math.abs(x-b.x)<b.w/2+.05&&Math.abs(z-b.z)<b.d/2+.05&&Math.abs(Y-b.y)<b.h/2)};
  out.push({kind:'tramo',x:r.x,y:r.y,z:r.z,yaw,inside:r.mat!=='stone',form:[style(r.mat),r.count,r.width,free(1)?1:0,free(-1)?1:0]});
 }
 for(const b of rails){const hor=b.w>b.d;out.push({kind:'baranda',x:b.x,y:b.y-b.h/2,z:b.z,yaw:hor?0:Math.PI/2,form:[style(b.m),+(hor?b.w:b.d).toFixed(2),b.h]})}
 return out;
}
