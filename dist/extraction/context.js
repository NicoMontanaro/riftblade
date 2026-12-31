// Nothing lies in the middle of nowhere. What can be found leans on something
// that explains it, or gets a small scene of its own; and wherever a camp is
// watched there is tall grass to come close through. Pure placement.
import {beds,plantBeds} from './stealth.js?v=165';
import {roads,cuts,piers,zoneAt} from './expanse.js?v=165';
import {campSites} from './camps.js?v=165';
import {places} from './missions.js?v=165';
import {basin,depthAt} from './relief.js?v=165';
import {insideRefuge} from './safehouse.js?v=165';
import {bodies} from './war.js?v=165';
export const NEAR=1.1,REACH=7;
const gap=(b,x,z)=>Math.hypot(Math.max(0,Math.abs(x-b.x)-b.w/2),Math.max(0,Math.abs(z-b.z)-b.d/2));
const stands=b=>b.y+b.h/2>.45&&b.y-b.h/2<1.3;
// Worth leaving something against: a wall, a fence, sandbags, a truck.
const leans=b=>stands(b)&&b.h>=.8&&b.y-b.h/2<.3&&Math.max(b.w,b.d)>=1.2&&!b.leaf&&!b.veil;
const open=(near,x,z,r)=>!near.some(b=>stands(b)&&Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);
const way=(near,x,z,u,v)=>{const n=Math.ceil(Math.hypot(u-x,v-z)/.3);for(let i=0;i<=n;i++)if(!open(near,x+(u-x)*i/n,z+(v-z)*i/n,.36))return false;return true};
export const around=(solids,x,z,r)=>solids.filter(b=>Math.abs(b.x-x)<b.w/2+r&&Math.abs(b.z-z)<b.d/2+r);
// The nearest spot against something, that can be walked to from here.
export function against(solids,x,z,reach=REACH){
 const near=around(solids,x,z,reach+2);let best=null,score=reach;
 for(const b of near){
  if(!leans(b))continue;
  const cx=Math.max(b.x-b.w/2+.3,Math.min(b.x+b.w/2-.3,x)),cz=Math.max(b.z-b.d/2+.3,Math.min(b.z+b.d/2-.3,z));
  for(const [u,v] of [[b.x-b.w/2-.58,cz],[b.x+b.w/2+.58,cz],[cx,b.z-b.d/2-.58],[cx,b.z+b.d/2+.58]]){
   const d=Math.hypot(u-x,v-z)+(b.h<1.1?1.2:0);
   if(d<score&&basin(u,v)<.02&&open(near,u,v,.42)&&way(near,x,z,u,v)){score=d;best=[u,v]}
  }
 }
 return best;
}
// Small scenes. [model, dx, dz, yaw]; what is found lies at the origin.
export const scenes={
 auto:[['War_Auto',1.75,.2,.12],['Camp_Pack',.35,-1.3,.7]],
 parapeto:[['Camp_Sandbags',0,-1.05,0],['Camp_Barrel',-1.35,-.2,0],['Camp_Pack',1.1,-.2,.5]],
 pescador:[['Bote',1.75,0,.1],['Camp_Barrel',-1.35,.9,0],['Camp_Log',-1.6,-.6,1.4]],
 puestero:[['Camp_Tent',0,-2.1,0],['Camp_Barrel',-1.55,-.6,0],['Camp_Log',-.2,2.2,.1]],
 hachero:[['Camp_Log',0,-.95,0],['Camp_Log',.15,-1.4,.12],['Camp_Stump',1.35,.2,0],['Camp_Pack',-1.2,-.1,.6]],
 carga:[['SimReady_Crate',0,-1.15,0],['Fuel_Drum',-1.25,-.75,0],['Fuel_Drum',-1.35,.05,.4],['Camp_Pack',1.1,-.4,.5]],
 matrero:[['Camp_Tarp',0,-.5,0],['Camp_Bedroll',-.85,-.5,0],['Camp_Pack',.95,-.9,.5]],
 ruina:[['War_Muro',0,-.95,0],['Weather_Rubble',1.4,.5,.4]]
};
const small={Bote:[[0,0,1.2,.62,3.9]],Camp_Stump:[[0,0,.5,.34,.5]],Camp_Tent:[[0,0,1.9,1.5,2.5]],SimReady_Crate:[[0,0,1.3,1.1,1.3]],Fuel_Drum:[[0,0,.62,.9,.62]],Camp_Barrel:[[0,0,.62,.9,.62]],Camp_Tarp:[[-1.35,1.0,.12,1.2,.12],[1.35,1.0,.12,1.2,.12]]};
const turned=(kind,dx,dz,own,yaw)=>{const c=Math.cos(yaw),s=Math.sin(yaw),x=dx*c+dz*s,z=dz*c-dx*s,t=yaw+own,C=Math.cos(t),S=Math.sin(t);
 return {x,z,yaw:t,boxes:(bodies[kind]||small[kind]||[]).map(([a,b,w,h,d])=>[x+a*C+b*S,z-a*S+b*C,Math.abs(w*C)+Math.abs(d*S),h,Math.abs(w*S)+Math.abs(d*C)])}};
const onRoad=(x,z,pad)=>roads.some(([a,b,w,d])=>Math.abs(x-a)<w/2+pad&&Math.abs(z-b)<d/2+pad);
const shore=(x,z)=>[0,1,2,3,4,5,6,7].some(i=>[5,8].some(r=>basin(x+Math.cos(i*.785)*r,z+Math.sin(i*.785)*r)>.25));
// The place decides: a fisherman by the water, a woodcutter among the trees,
// cargo in the villages, a car or sandbags by the road, a hand's tent afield.
const suits=(x,z,trees)=>{const own=shore(x,z)?['pescador','matrero']:zoneAt(x,z)?['carga','ruina']:onRoad(x,z,5)?['auto','parapeto']:trees>2?['hachero','matrero']:['puestero','matrero'],odd=Math.abs(Math.round(x*3+z))%3===0;return [...new Set([...odd?own.toReversed():own,'matrero','hachero','carga','parapeto'])]};
export const used={};
export function settleLoot(points,{B,decor,solids,items,keep=[]}){
 const roofed=(x,z)=>items.some(b=>b.y>2&&b.w>1.5&&b.d>1.5&&Math.abs(b.x-x)<b.w/2&&Math.abs(b.z-z)<b.d/2);
 const inGrass=(x,z)=>beds.some(([a,b,w,d])=>Math.abs(x-a)<=w&&Math.abs(z-b)<=d);
 for(const k in used)delete used[k];
 return points.map(point=>{
  const [x,z,y=0,...rest]=point,near=around(solids,x,z,14);
  if(y>.3||insideRefuge(x,z)||roofed(x,z)||inGrass(x,z)||near.some(b=>leans(b)&&gap(b,x,z)<NEAR))return point;
  const wall=against(solids,x,z);if(wall)return [...wall,y,...rest];
  const trees=decor.filter(([k,a,,b])=>/Tree|Pine|Monte/.test(k)&&Math.hypot(a-x,b-z)<11).length;
  for(const r of [0,1.6,3.2,4.8])for(let i=0;i<(r?8:1);i++){
   const X=x+Math.cos(i*Math.PI/4)*r,Z=z+Math.sin(i*Math.PI/4)*r;if(!open(near,X,Z,.45)||!way(near,x,z,X,Z))continue;
   for(const id of suits(X,Z,trees))for(let q=0;q<4;q++){
    const parts=scenes[id].map(([k,a,b,t])=>[k,turned(k,a,b,t,q*Math.PI/2+.15)]);
    const fits=parts.every(([,p])=>basin(X+p.x,Z+p.z)<.05&&open(near,X+p.x,Z+p.z,.3)&&p.boxes.every(([a,b,w,,d])=>
     !near.some(s=>stands(s)&&Math.abs(X+a-s.x)<(w+s.w)/2+.1&&Math.abs(Z+b-s.z)<(d+s.d)/2+.1)&&!keep.some(([u,v])=>Math.abs(X+a-u)<w/2+1&&Math.abs(Z+b-v)<d/2+1)&&!(Math.abs(a)<w/2+.42&&Math.abs(b)<d/2+.42)));
    if(!fits)continue;
    for(const [k,p] of parts){decor.push([k,X+p.x,k==='Bote'?.14:.02,Z+p.z,p.yaw,1,k==='Weather_Rubble'?.8:1,1]);for(const [a,b,w,h,d] of p.boxes)B(X+a,h/2,Z+b,w,h,d,'wood',true).hidden=true}
    used[id]=(used[id]||0)+1;return [X,Z,y,...rest];
   }
  }
  return point;
 });
}
let authored=0;
export function growGrass({decor,solids,items,keep=[]}){
 authored||=beds.length;beds.length=authored;
 // Nothing grows through a paved yard.
 const paved=items.filter(b=>b.h<.12&&b.y<.12&&/^(cobble|asphalt|gravel|concrete|paving)$/.test(b.m)&&b.w*b.d>4);
 const clear=(x,z,w,d)=>!paved.some(b=>Math.abs(x-b.x)<b.w/2+w&&Math.abs(z-b.z)<b.d/2+d)&&basin(x,z)<.02&&depthAt(x,z)<.02&&!insideRefuge(x,z,-4)&&
  ![...roads,...piers].some(([a,b,p,q])=>Math.abs(x-a)<p/2+w+.3&&Math.abs(z-b)<q/2+d+.3)&&!cuts.some(([a,b,p,q])=>Math.abs(x-a)<p/2+w+1.4&&Math.abs(z-b)<q/2+d+1.4)&&
  !solids.some(b=>b.y+b.h/2>.1&&b.y-b.h/2<1.6&&Math.abs(x-b.x)<b.w/2+w+.1&&Math.abs(z-b.z)<b.d/2+d+.1)&&
  !items.some(b=>b.y>1.8&&Math.abs(x-b.x)<b.w/2+w&&Math.abs(z-b.z)<b.d/2+d)&&!keep.some(([a,b])=>Math.abs(x-a)<w+1.2&&Math.abs(z-b)<d+1.2)&&
  !beds.some(([a,b,p,q])=>Math.abs(x-a)<p+w+1&&Math.abs(z-b)<q+d+1);
 const sites=[...campSites.filter(c=>!c.water).map(c=>[c.x,c.z,c.r,3]),...places.filter(q=>!campSites.some(c=>c.id===q.id)).map(q=>[q.x,q.z,17,2])];
 for(const [x,z,r,want] of sites){
  const used=[];
  for(const far of [4.2,6,8,3])for(let i=0;i<16&&used.length<want;i++){
   const a=i*2.399+x*.13+z*.07,X=x+Math.cos(a)*(r+far),Z=z+Math.sin(a)*(r+far),wide=Math.abs(Math.sin(a))>.7,[w,d]=wide?[2.7,1.25]:[1.25,2.7];
   if(used.some(u=>Math.cos(u-a)>.35)||campSites.some(c=>Math.hypot(c.x-X,c.z-Z)<c.r+1.5)||!clear(X,Z,w,d))continue;
   beds.push([X,Z,w,d]);used.push(a);
  }
 }
 plantBeds(decor,beds.slice(authored));
}
// Where a body could be left out of sight, close to here.
export function hideaway(p,decor,solids,reach=26){
 let best=null,score=reach;const near=around(solids,p.x,p.z,reach),try_=(x,z,extra=0)=>{const d=Math.hypot(x-p.x,z-p.z)+extra;if(d<score&&open(near,x,z,.3)){score=d;best={x,z}}};
 // Well inside: he trails a body's length behind whoever pulls.
 const well=(c,h,v)=>{const m=Math.max(0,h-1.5);return Math.max(c-m,Math.min(c+m,v))};
 for(const [a,b,w,d] of beds)try_(well(a,w,p.x),well(b,d,p.z));
 for(const [k,x,y,z] of decor)if(y<.4&&/^(Frontier_Shrub|Juncal)/.test(k)&&Math.abs(x-p.x)<reach&&Math.abs(z-p.z)<reach)try_(x,z,1);
 return best&&{...best,d:Math.hypot(best.x-p.x,best.z-p.z)};
}
