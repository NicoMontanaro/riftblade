// Children of the freed places. They play tag by day in an open spot near the
// mast. They are kept apart from everybody else in the game (state.kids, never
// state.friends or state.foes): nothing can aim at them, hit them or push them,
// and at the first sign of danger they run indoors.
import {blocked,createActor,tickActor} from './world.js?v=164';
import {steer,nav} from './enemies.js?v=164';
import {freeSpots} from './missions.js?v=164';
import {beds} from './stealth.js?v=164';
import {hourAt} from './weather.js?v=164';
export const SIZE=.74,LEVEL=2,CALM=45,ROUND=22,REST=11;
export const count=level=>level<LEVEL?0:level<4?2:3;
export const hours=clock=>{const h=hourAt(clock);return h>=8.5&&h<18.8};
const base={vest:'sin',kit:'sin',beard:'sin',face:'sin',body:'chico',head:'pelo'};
export const looks=[
 {...base,piel:'joven',top:'remera',topColor:'bordo',bottom:'bermuda',bottomColor:'indigo',hair:'costado',hairColor:'castano',shoes:'tenis'},
 {...base,piel:'morena',top:'remera',topColor:'azul',bottom:'jean',bottomColor:'gastado',hair:'trenza',hairColor:'negro',shoes:'tenis'},
 {...base,piel:'joven',top:'chomba',topColor:'oliva',bottom:'jean',bottomColor:'indigo',hair:'colita',hairColor:'oscuro',shoes:'running'}];
export const words=['¿Vos sos el que los echó?','¡Yo te vi! ¡Venías por el pajonal!','Mi mamá dice que ahora podemos jugar afuera.','¿Me dejás ver el machete? Bueno, de lejos.','¡No vale, estaba en la casa!','Ayer pescamos una mojarra así de grande. Bueno, así.'];
const R=3.6,angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Where they play, and the roof they run to.
export function ground(data,place,taken=[]){
 const S=data.solids,roof=(x,z)=>S.some(b=>b.y-b.h/2>2&&b.w>3&&b.d>3&&Math.abs(b.x-x)<b.w/2-.7&&Math.abs(b.z-z)<b.d/2-.7),open=(x,z,m)=>!blocked(S,x,z,.1,m);
 let best=null,score=1e9;
 for(let r=5;r<=24;r+=1.5)for(let i=0;i<20;i++){const a=i/20*Math.PI*2+r,x=place.x+Math.cos(a)*r,z=place.z+Math.sin(a)*r;if(!open(x,z,.6)||roof(x,z)||taken.some(q=>Math.hypot(q[0]-x,q[1]-z)<(q[2]||2)))continue;
  let shut=0;for(let k=0;k<12;k++)for(const m of [.5,1])if(!open(x+Math.cos(k*.524)*R*m,z+Math.sin(k*.524)*R*m,.4))shut++;for(const [a,b,w,d] of beds)if(Math.abs(a-x)<w+R*.6&&Math.abs(b-z)<d+R*.6)shut+=2;const v=shut*4+r*.4;if(v<score){score=v;best=[x,z]}}
 if(!best)return null;
 const homes=[];for(let r=2;r<=34;r+=1.5)for(let i=0;i<Math.ceil(r*2);i++){const a=i/Math.ceil(r*2)*Math.PI*2,x=best[0]+Math.cos(a)*r,z=best[1]+Math.sin(a)*r;if(!roof(x,z)||!open(x,z,.45)||homes.some(h=>Math.hypot(h[0]-x,h[1]-z)<6))continue;homes.push([x,z])}
 // The house has to be one they really get to: a child runs the way first.
 const from=freeSpots(S,...best,1,[0,.8,1.6])[0]||best,home=homes.slice(0,10).find(h=>{
  if(!nav.route(S,...from,...h,60000).length)return false;const c=createActor(...from);c.ai={path:[],nextPath:0,index:0};
  for(let t=0;t<10;t+=1/30){if(Math.hypot(c.x-h[0],c.z-h[1])<1.3)return true;const [x,z]=steer(c,h,S,1/30);tickActor(c,1/30,S,{x:x*.72,z:z*.72})}return false});
 return home?{x:best[0],z:best[1],home}:null;
}
export const game=at=>({at,it:0,left:ROUND,rest:0,safe:0,home:false,tags:0});
// One step of the game. "danger" sends them in; returns 'tag' or 'in' once.
export function tick(g,kids,p,solids,dt,danger){
 let said='';if(danger)g.home=true;
 g.left-=dt;g.safe-=dt;if(g.left<=0){g.rest=g.rest?0:1;g.left=g.rest?REST:ROUND}
 const it=kids[g.it%kids.length],near=!g.home&&kids.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<3.2);
 for(const c of kids){
  let to=null,pace=0,face=c.yaw;c.act='';
  if(g.home){to=g.at.home;pace=.72;if(Math.hypot(c.x-to[0],c.z-to[1])<1.3){c.inside=true;said||='in'}}
  else if(near){face=Math.atan2(p.x-c.x,c.z-p.z);c.act='wait_loop'}
  else if(g.rest){const i=kids.indexOf(c),a=i/kids.length*6.28,x=g.at.x+Math.cos(a)*1,z=g.at.z+Math.sin(a)*1;if(Math.hypot(c.x-x,c.z-z)>.5&&g.left>REST-4){to=[x,z];pace=.34}else{face=Math.atan2(g.at.x-c.x,c.z-g.at.z);c.act=i%2?'wait_loop':'talk_loop'}}
  else if(c===it){const prey=kids.filter(k=>k!==c).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[0];
   if(prey&&g.safe<=0){to=[prey.x,prey.z];pace=.60;if(Math.hypot(prey.x-c.x,prey.z-c.z)<.75){g.it=kids.indexOf(prey);g.safe=1.6;g.tags++;said='tag'}}else c.act='wait_loop'}
  else{ // Away from whoever is "it", bending back towards the middle at the edge.
   const dx=c.x-it.x,dz=c.z-it.z,d=Math.hypot(dx,dz)||1,ox=g.at.x-c.x,oz=g.at.z-c.z,far=Math.hypot(ox,oz),k=Math.min(1.8,(far/R)**3);
   if(d<3.4){const s=c.num%2?1:-1;to=[c.x+dx/d*2-dz/d*s*.9+ox/(far||1)*2*k,c.z+dz/d*2+dx/d*s*.9+oz/(far||1)*2*k];pace=d<1.9?.56:.42}else face=Math.atan2(-dx,dz)}
  let input={x:0,z:0};if(to){let [x,z]=g.home||pace<.4?steer(c,to,solids,dt):[to[0]-c.x,to[1]-c.z];const n=Math.hypot(x,z);if(n>.05){x/=n;z/=n;input={x:x*pace,z:z*pace};face=Math.atan2(x,-z)}}
  c.actAt=c.act?(c.actAt||0)+dt:0;c.yaw+=Math.max(-dt*9,Math.min(dt*9,angle(c.yaw,face)));tickActor(c,dt,solids,input);
 }
 return said;
}
