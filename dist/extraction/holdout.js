// Where a wave can appear around a place: near, reachable and out of sight.
import {bounds} from './frontier.js?v=157';
import {sheltered} from './expanse.js?v=157';
import {blocked,lineClear} from './world.js?v=157';
import {route} from './enemies.js?v=157';
// Reachable places near the pad, outside the operator's sight when possible.
export function arrivalPoints(solids,pad,p,count=3,r=Math.random){
 const found=[];const start=r()*Math.PI*2;
 for(const hidden of [true,false])for(const dist of [17,21,14])for(let i=0;i<16&&found.length<count;i++){
  const a=start+i*2.399,x=Math.round(pad[0]+Math.cos(a)*dist),z=Math.round(pad[1]+Math.sin(a)*dist);
  if(x<bounds.minX+2||x>bounds.maxX-2||z<bounds.minZ+2||z>bounds.maxZ-2||sheltered(x,z))continue;
  if(Math.hypot(x-p.x,z-p.z)<11||found.some(([u,v])=>Math.hypot(u-x,v-z)<2.5)||blocked(solids,x,z,.1,.5))continue;
  if(hidden&&lineClear(solids,p.x,p.y+1.4,p.z,x,1.2,z))continue;
  const path=route(solids,x,z,pad[0],pad[1]);if(!path.length||path.length>dist*1.55)continue;
  found.push([x,z]);
 }
 return found;
}
