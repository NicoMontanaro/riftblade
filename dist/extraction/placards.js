// Boards at the way in to each place, on two posts by the side of the road, as
// anybody finds them on arriving. Never over the door of somebody's house.
import {zones,roads} from './expanse.js?v=164';
import {mountedSign,signStyle} from './signage.js?v=164';
import {basin,depthAt} from './relief.js?v=164';
export function placards({B,signs,solids,items,decor,keep=[]}){
 const out=[];
 for(const s of zones){const found=[];
  for(const [x,z,w,d] of roads){
   const along=d>=w,half=(along?w:d)/2;if(Math.min(w,d)<3)continue;
   for(const [edge,dir] of along?[[s.minZ,-1],[s.maxZ,1]]:[[s.minX,-1],[s.maxX,1]]){
    const lo=(along?z-d/2:x-w/2),hi=(along?z+d/2:x+w/2);if(edge<lo-14||edge>hi+14||(along?x<s.minX||x>s.maxX:z<s.minZ||z>s.maxZ))continue;
    for(const off of [3,5,7,1,-2,9,-4,-6])for(const side of [1,-1])for(const gap of [1.9,2.5]){
     if(found.some(f=>f.edge===edge+'|'+along))break;const q=Math.max(lo,Math.min(hi,edge+dir*off)),a=along?x+side*(half+gap):q,b=along?q:z+side*(half+gap),W=along?2.9:.6,D=along?.6:2.9;
     if(basin(a,b)>.05||depthAt(a,b)>.05||keep.some(([p,r])=>Math.abs(p-a)<W/2+.8&&Math.abs(r-b)<D/2+.8)||roads.some(([p,r,g,h])=>Math.abs(p-a)<g/2+W/2-.1&&Math.abs(r-b)<h/2+D/2-.1))continue;
     if(solids.some(o=>o.y+o.h/2>.2&&Math.abs(o.x-a)<(o.w+W)/2+.7&&Math.abs(o.z-b)<(o.d+D)/2+.7)||items.some(o=>o.y>1&&o.y<4&&Math.abs(o.x-a)<(o.w+W)/2&&Math.abs(o.z-b)<(o.d+D)/2)||decor.some(o=>!/Grass|Ground|Weather/.test(o[0])&&Math.hypot(o[1]-a,o[3]-b)<(/^War_|Sandbags/.test(o[0])?3.2:1.9)))continue;
     found.push({edge:edge+'|'+along,x:a,z:b,along,dir})}}}
  for(const f of found.slice(0,3)){const {x,z,along,dir}=f;
   for(const k of [-1.12,1.12]){const p=B(along?x+k:x,1.17,along?z:z+k,.13,2.34,.13,'wood',true);p.placard=true}
   B(x,1.92,z,along?2.7:.07,.68,along?.07:2.7,'wood').placard=true;signs.push([s.name,x+(along?0:dir*.036),1.92,z+(along?dir*.036:0),along?(dir>0?0:Math.PI):dir*Math.PI/2]);out.push([s.id,x,z])}
 }
 // What somebody named without a wall to hang it on gets its own post, or it goes.
 const told=new Set(out.map(o=>zones.find(s=>s.id===o[0]).name));
 for(let i=signs.length-1;i>=0;i--){const s=signs[i],[text,x,y,z,ry=0]=s;if(/RUINAS VIEJAS/.test(text)||mountedSign(s,items))continue;const d=signStyle(text,x,y,z),n=[Math.round(Math.sin(ry)),Math.round(Math.cos(ry))],along=!n[0],h=Math.min(d.height,.6),w=d.width+.1;let put=null;
  if(!told.has(text))for(const [u,v] of [[0,0],[.8,0],[-.8,0],[1.6,0],[-1.6,0],[0,1.2],[0,-1.2],[2.6,0],[-2.6,0],[1.6,1.5],[-1.6,1.5],[1.6,-1.5],[-1.6,-1.5],[3.6,0],[-3.6,0],[0,2.6],[0,-2.6],[4.6,0],[-4.6,0],[3.6,1.5],[-3.6,1.5],[0,3.8],[3,2.6],[-3,2.6],[5.6,0],[-5.6,0]]){
   const a=x+(along?u:v),b=z+(along?v:u),W=along?w:.4,D=along?.4:w;if(basin(a,b)>.05||depthAt(a,b)>.05||keep.some(([p,r])=>Math.abs(p-a)<W/2+.7&&Math.abs(r-b)<D/2+.7)||solids.some(o=>o.y+o.h/2>.2&&Math.abs(o.x-a)<(o.w+W)/2+.12&&Math.abs(o.z-b)<(o.d+D)/2+.12)||items.some(o=>o.y>1&&o.y<4&&Math.abs(o.x-a)<(o.w+W)/2&&Math.abs(o.z-b)<(o.d+D)/2))continue;put=[a,b];break}
  signs.splice(i,1);if(!put)continue;const [a,b]=put,top=d.type==='alto'?1.75:1.9;
  for(const k of [-1,1])B(along?a+k*(w/2-.16):a,(top+.3)/2,along?b:b+k*(w/2-.16),.1,top+.3,.1,'wood',true).placard=true;
  B(a,top,b,along?w:.06,h,along?.06:w,'wood').placard=true;signs.push([text,a+n[0]*.032,top,b+n[1]*.032,ry]);out.push([text,a,b])}
 return out;
}
