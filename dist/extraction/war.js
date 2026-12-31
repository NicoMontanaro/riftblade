// Traces of the invasion and places to fight from. The settlers took the
// province by road and by water: they hold bridges and crossings, live in the
// houses they emptied and cart the monuments away. Everything solid here is
// cover for both sides; nothing is placed where it would seal a way through.
import {roads,cuts,zones,bridge} from './expanse.js?v=165';
import {district} from './district.js?v=165';
import {chiefs} from './chiefs.js?v=165';
import {campSites,campClear} from './camps.js?v=165';
import {spot} from './layout.js?v=165';
import {built} from './buildings.js?v=165';
import {basin,RAMP} from './relief.js?v=165';
// Collision of each prop in its own frame: [dx, dz, w, h, d].
export const bodies={
 War_Gavion:[[0,0,4.5,1.35,1.12]],War_Nido:[[0,-.75,2.9,1.02,.62],[-1.3,.25,.62,1.02,1.5],[1.3,.25,.62,1.02,1.5]],Camp_Sandbags:[[0,0,2.1,.92,.62]],
 Urban_Barrier:[[0,0,.65,.88,2.3]],War_Erizo:[[0,0,1.0,1.0,1.0]],War_Camion:[[0,-2.05,2.2,2.3,1.9],[0,1.1,2.35,1.35,4.2]],War_Blindado:[[0,.1,2.6,1.75,5.3],[0,.5,1.6,2.35,2.1]],War_Auto:[[0,0,1.8,1.25,3.95]],
 War_Escombro:[[0,0,2.5,.85,1.5]],War_Muro:[[-1.15,0,1.2,2.2,.36],[0,0,1.2,1.45,.36],[1.15,0,1.2,.8,.36]],War_Barricada:[[0,0,3.3,1.15,.95]],War_Cubiertas:[[0,0,1.25,.95,1.25]],
 War_Red:[[-2.3,-1.8,.14,2.3,.14],[2.3,-1.8,.14,2.3,.14],[-2.3,1.8,.14,2.3,.14],[2.3,1.8,.14,2.3,.14]],War_Saqueo:[[0,-2.05,2.2,2.3,1.9],[0,1.1,2.35,1.35,4.2]],War_Monumento_Caido:[[0,.2,1.5,.95,3.0]],War_Alambre:[],War_Crater:[]
};
export const fires=[];
export function populateWar(B,decor,signs,solids,items=[]){
 fires.length=0;
 const keep=[...district.foes,...district.loot,...district.exits,district.spawn,...chiefs.map(c=>[c.x,c.z]),...campSites.flatMap(c=>c.posts.map(p=>[c.x+p[0],c.z+p[1]]))];
 // Boxes of a prop turned by yaw, as the axis-aligned solids of the simulation.
 const boxes=(kind,x,z,yaw)=>(bodies[kind]||[]).map(([a,b,w,h,d])=>{const c=Math.cos(yaw),s=Math.sin(yaw);return [x+a*c+b*s,h/2,z-a*s+b*c,Math.abs(w*c)+Math.abs(d*s),h,Math.abs(w*s)+Math.abs(d*c)]});
 const fits=list=>list.every(([x,y,z,w,h,d])=>basin(x,z)<.2&&!keep.some(([a,b])=>Math.abs(a-x)<w/2+1&&Math.abs(b-z)<d/2+1)&&!district.exits.some(([a,b])=>Math.abs(a-x)<w/2+3.2&&Math.abs(b-z)<d/2+3.2)&&!solids.some(b=>b.y+b.h/2>.12&&b.y-b.h/2<h&&Math.abs(b.x-x)<(b.w+w)/2+.05&&Math.abs(b.z-z)<(b.d+d)/2+.05));
 // Nets and wire are mostly air to a body, but they still need open sky and
 // must not run through a wall, a gallery or the trunk of a tree.
 const spread={War_Red:[5.6,4.6],War_Alambre:[4.4,1.2],War_Escombro:[2.6,1.6]};
 function roomy(kind,x,z,yaw){
  const v=spread[kind];if(!v)return true;const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),w=v[0]*c+v[1]*s,d=v[0]*s+v[1]*c,hit=b=>Math.abs(b.x-x)<(b.w+w)/2&&Math.abs(b.z-z)<(b.d+d)/2;
  return !items.some(b=>b.y+b.h/2>2.2&&b.y-b.h/2<8&&hit(b))&&!solids.some(b=>b.y+b.h/2>1.5&&hit(b));
 }
 function put(kind,x,z,yaw=0,s=1){
  const list=boxes(kind,x,z,yaw);if(!fits(list)||!roomy(kind,x,z,yaw))return false;
  const own=list.map(([a,b,c,w,h,d])=>Object.assign(B(a,b,c,w,h,d,kind==='War_Erizo'?'metal':'concrete',true),{hidden:true}));
  decor.push(Object.assign([kind,x,.02,z,yaw,s,s,s],{own}));return true;
 }
 const set=(k,x,z,r,s)=>put(k,...spot(x,z),r,s);
 const Q=Math.PI/2,sign=(t,x,z,ry=0)=>signs.push([t,x,2,z,ry]);
 // Frame along a road: "u" runs with it and "v" across.
 const frame=(x,z,axis)=>(kind,u,v,turn=0)=>axis==='z'?put(kind,x+v,z+u,turn):put(kind,x+u,z-v,turn+Q);
 // Staggered blocks slow vehicles down; a person always finds the gap.
 function checkpoint(x,z,axis,dir=1){
  [x,z]=spot(x,z);
  const F=frame(x,z,axis);
  F('War_Gavion',0,-2.5);F('War_Gavion',-6*dir,2.6);F('War_Nido',3.2*dir,5.3,dir>0?Math.PI:0);F('War_Nido',-3.2*dir,-6.1,dir>0?Math.PI:0);
  for(const v of [-5.2,-7,5.2,7])F('War_Erizo',8.6*dir,v,v);F('War_Alambre',7.2*dir,-6.4);F('War_Alambre',7.2*dir,6.4);F('War_Cubiertas',-8.4*dir,-3);F('War_Red',-6*dir,-7.4);
  const [a,b]=axis==='z'?[x+4.6,z+5*dir]:[x+5*dir,z-4.6];sign('ALTO · CONTROL',a,b,axis==='z'?(dir>0?0:Math.PI):dir*Q);
 }
 function ambush(x,z,axis,burn=true){
  [x,z]=spot(x,z);
  const F=frame(x,z,axis);F('War_Camion',0,-1.2,.0);F('War_Auto',7.4,1.7,.25);F('War_Auto',-7.8,2,-.2);F('War_Crater',4,1.4);F('War_Crater',-3.6,2.2);F('War_Escombro',-5.6,-4.6,Q);F('War_Escombro',5.4,5,Q);
  if(burn)fires.push({x:axis==='z'?x-1.2:x,z:axis==='z'?z-2:z+1.2});
 }
 const barricade=(x,z,axis,gap=2.4)=>{[x,z]=spot(x,z);const F=frame(x,z,axis);F('War_Barricada',0,-gap/2-1.7);F('War_Barricada',.4,gap/2+1.7);F('War_Cubiertas',1.6,-gap/2-.8);F('War_Erizo',-1.9,gap/2+1.2,.4)};
 // A nest is not dug under somebody's window: it is moved out into the open.
 const wall=(x,z)=>{let best=[9,0,0];for(const b of built){const u=x-Math.max(b.x-b.w/2,Math.min(b.x+b.w/2,x)),v=z-Math.max(b.z-b.d/2,Math.min(b.z+b.d/2,z)),d=Math.hypot(u,v);if(d<best[0])best=[d,d?u/d:0,d?v/d:1]}return best};
 function redoubt(x,z,yaw=0){[x,z]=spot(x,z);const c=Math.cos(yaw),s=Math.sin(yaw);
  for(let n=0;n<12;n++){const near=[[0,0],[-3.6,1],[3.6,1]].map(([a,b])=>wall(x+a*c+b*s,z-a*s+b*c)).sort((p,q)=>p[0]-q[0])[0];if(near[0]>3)break;x+=near[1]*.5;z+=near[2]*.5}
  const at=(k,a,b,t=0)=>put(k,x+a*c+b*s,z-a*s+b*c,yaw+t);at('War_Nido',0,0);at('Camp_Sandbags',-3.6,1.0,.0);at('Camp_Sandbags',3.6,1.0,.0);at('War_Red',0,1.6);at('War_Alambre',0,-3.4)}
 // A shelled house: stepped corners of wall, open to the sky.
 function ruin(x,z,w=8,d=6.4){
  [x,z]=spot(x,z);if(!campClear(x,z,5))return false;
  const parts=[];for(const [a,b,turn] of [[-1,-1,0],[1,-1,0],[-1,1,0],[1,1,0]]){parts.push(['h',x+a*(w/2-1.3),z+b*d/2,2.6,2.7+.3*a*b],['v',x+a*w/2,z+b*(d/2-1.1),2.2,2.2-.4*a])}
  const list=parts.map(([k,a,b,l,h])=>k==='h'?[a,h/2,b,l,h,.36]:[a,h/2,b,.36,h,l]);if(!fits(list))return false;
  for(const [a,y,b,p,h,q] of list){B(a,y,b,p,h,q,'rubble',true);const long=p>q;for(let i=0;i<3;i++)B(a+(long?(i-1)*p*.3:0),h+.12+.1*(i%2),b+(long?0:(i-1)*q*.3),long?p*.26:.34,.3+.2*(i%2),long?.34:q*.26,'rubble',true)}
  B(x,.02,z,w,.05,d,'cobble');put('War_Escombro',x+w*.12,z,.3);put('War_Barricada',x-w*.2,z-d*.28,0);decor.push(['Weather_Rubble',x-w*.3,.03,z+d*.6,1,1.1,.8,1.1]);return true;
 }
 // ------------------------------------------------------------- trenches
 for(const [x,z,w,d,h] of cuts){
  const long=w>d,L=(long?w:d)-1.6,half=(long?d:w)/2;
  for(const s of [-1,1]){
   const off=s*(half+.5);(long?B(x,(.42-h)/2,z+off,L,.42+h,1,'soil',true):B(x+off,(.42-h)/2,z,1,.42+h,L,'soil',true)).mound=s;
   for(let k=-L/2+.3;k<L/2;k+=1.2){const e=s*(half-.03);long?B(x+k,-h/2+.12,z+e,.12,h+.42,.1,'wood'):B(x+e,-h/2+.12,z+k,.1,h+.42,.12,'wood')}
   for(const y of [-h+.2,-h*.35,.1]){const e=s*(half-.01);long?B(x,y,z+e,L,.2,.05,'wood'):B(x+e,y,z,.05,.2,L,'wood')}
   for(let k=-L/2+1.4;k<L/2-1;k+=3.7){const e=s*(half+.55);decor.push(['War_Bolsas',x+(long?k:e),.40,z+(long?e:k),long?0:Q,1,1,1]);long?B(x+k,.55,z+e,1.9,.3,.5,'wood',true).hidden=true:B(x+e,.55,z+k,.5,.3,1.9,'wood',true).hidden=true}
  }
  for(let k=-L/2+RAMP;k<L/2-RAMP+.3;k+=.5)long?B(x+k,-h+.025,z,.36,.05,half*1.5,'wood'):B(x,-h+.025,z+k,half*1.5,.05,.36,'wood');
 }
 // ------------------------------------------------------- authored places
 checkpoint(0,-106,'z');checkpoint(-78,-84,'z');checkpoint(78,-88,'z',-1);checkpoint(-132,-90,'x',-1);checkpoint(158,-105.5,'x');checkpoint(169.5,-84,'z');checkpoint(-231,-90,'x');checkpoint(-98,-107,'z',-1);
 ambush(-78,-20,'z');ambush(78,-14,'z',false);ambush(-30,-98,'x');ambush(46,-98,'x',false);ambush(118,-105.5,'x');ambush(169.5,-130,'z',false);ambush(-104,-90,'x',false);
 // Street fighting: the avenue, the town square and the housing block.
 for(const [x,z,a] of [[0,-40.8,'z'],[0,-119,'z'],[-31,-150,'x'],[31,-150,'x'],[95,-24,'z'],[95,-51,'z'],[-98,-125,'z'],[-98,-157,'z'],[0,-201.6,'z']])barricade(x,z,a);
 for(const [x,z,r] of [[-13.5,-48,0],[13.5,-47,0],[-22,-61,Q],[24,-60,-Q],[0,-79,0],[-5,-113.4,0],[86,-20,Q],[100.8,-31,-Q],[88,-58,0],[-88,-142,0],[-106,-160,Q],[92,-165,Q],[-250,-90.5,-Q],[-243,-111,Math.PI],[180,-56,Q],[208,-50,-Q],[178,-154,Q],[197,-172,0],[166,-60,Q],[-150,-97,0],[-40,17,Q],[40,-20,0],[-56,-42,Q],[56,-40,-Q],[24,18,0],[-26,-2,Q]])redoubt(x,z,r);
 for(const [x,z] of [[-32,-91],[34,-91],[-62,-150],[62,-146],[-66,-86],[64,-84],[-52,-184],[50,-198],[-86,-78],[90,-79],[-128,-76],[-146,-78],[130,-96],[138,-70],[160,-140],[160,-180],[-206,-206],[-232,-150],[-240,-26],[210,-22],[-30,-74],[28,-74],[-20,-90],[-40,-160],[-128,-98]])ruin(x,z);
 for(const [k,x,z,r] of [['War_Blindado',8.6,-131,.5],['War_Blindado',-104,-126,.2],['War_Blindado',99,-141,.3],['War_Blindado',-18,-98.5,1.2],['War_Blindado',57,-104.5,1.4],['War_Blindado',-78,-52,.25],['War_Blindado',169.6,-60,.1],['War_Blindado',6,-184.5,.6],['War_Blindado',203,-174.2,Q],['War_Camion',13.6,-155,.3],['War_Auto',-12,-128.6,1.2],['War_Auto',40,-151,1.5],['War_Auto',101,-10,.1],['War_Auto',90.6,-36,.1],['War_Camion',-94,-157,.1],['War_Auto',-241,-86.8,1.4],['War_Camion',214,-51,.1],['War_Auto',10.5,-26.8,1.5],['War_Escombro',-9.5,-24.8,0],['War_Muro',-8.6,-84,0],['War_Muro',9,-84.4,Math.PI]])set(k,x,z,r);
 // Bridge: wrecks and sandbags break the longest line of fire in the province.
 for(const [k,u,v,r] of [['War_Camion',-19,-.95,Q],['War_Auto',-6,1.3,Q],['Camp_Sandbags',8,-1.2,Q],['Camp_Sandbags',13.4,1.3,Q],['War_Erizo',20,-1.3,.3],['War_Auto',27,1.35,Q],['Camp_Sandbags',-30,1.2,Q],['War_Erizo',33,-1.4,.7],['Camp_Sandbags',-36,-1.3,Q]]){
  const x=(bridge.x0+bridge.x1)/2+u,z=bridge.z+v,list=boxes(k,x,z,r);for(const [a,b,c,w,h,d] of list)B(a,b,c,w,h,d,'metal',true).hidden=true;decor.push([k,x,.02,z,r,1,1,1])}
 fires.push({x:(bridge.x0+bridge.x1)/2-20.6,z:bridge.z-1});
 // The monuments: what is left standing, what fell and what is being taken.
 set('War_Saqueo',-15.5,-77.5,.35);set('War_Monumento_Caido',5.6,-76,1.1);set('War_Saqueo',94.8,-141,0);set('War_Monumento_Caido',-6.4,-163.6,.7);set('War_Saqueo',-221.8,-90,0);
 for(const [x,z,r] of [[0,-153.6,0],[-3.7,-150,Q],[3.7,-150,-Q]])put('Camp_Sandbags',x,z,r);
 // Loose cover along every road, denser near what they hold.
 let seed=80141;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 // Out on the road there is only what the fighting left: wrecks, holes, a
 // bit of wall. What defends is at the checkpoints, and nothing litters a yard.
 const kinds=['War_Auto','War_Crater','War_Escombro','War_Auto','War_Muro','War_Crater','War_Cubiertas'];
 for(const [x,z,w,d] of roads){
  const long=d>w,L=long?d:w,W=long?w:d;if(L<20)continue;
  for(let u=-L/2+6;u<L/2-4;u+=11+rnd()*8){const side=rnd()<.5?-1:1,v=side*(W/2-.4+rnd()*2.4),k=kinds[Math.floor(rnd()*kinds.length)];if(zones.some(s=>Math.abs((long?x+v:x+u)-(s.minX+s.maxX)/2)<(s.maxX-s.minX)/2+3&&Math.abs((long?z+u:z+v)-(s.minZ+s.maxZ)/2)<(s.maxZ-s.minZ)/2+3))continue;put(k,long?x+v:x+u,long?z+u:z+v,(long?0:Q)+(k==='War_Auto'?(rnd()-.5)*.5:k==='War_Muro'?Q:0))}
 }
}
