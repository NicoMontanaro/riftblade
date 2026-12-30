import assert from 'node:assert/strict';
import {updateFootwork} from '../dist/extraction/footwork.js';
for(const hz of [24,30,60,120])for(const speed of [1.5,3.2,6.5]){
 const p={x:0,z:0,y:0,yaw:0,speed,vz:-speed},state={};
 let top=0,prev,slip=0,longest=0,stuck=0,rise=0,peak=0;
 for(let i=0;i<hz*5;i++){
  p.z-=speed/hz;
  const foot=updateFootwork(p,state,1/hz,()=>0).points[0];
  if(i>hz){
   if(foot.planted&&prev.planted)slip=Math.max(slip,Math.abs(foot.z-prev.z));
   if(!foot.planted){
    const d=foot.z-p.z;
    stuck=Math.abs(d-prev.d)<.04/hz?stuck+1:0;
    longest=Math.max(stuck,longest);
    if(foot.y>top){top=foot.y;peak=state.feet[0].progress}
    rise=Math.max(rise,Math.abs(foot.y-prev.y)*hz);
   }else stuck=0;
  }
  prev={...foot,d:foot.z-p.z};
 }
 console.log(hz,speed,...[top,peak,rise,slip,longest/hz].map(v=>v.toFixed(3)));
 if(speed>6){assert.ok(peak>.38&&peak<.47);assert.ok(longest<=1,"no frozen foot during sprint");}
 assert.ok(rise<2.1,"no heel snap");
 assert.ok(slip<.005);
}
