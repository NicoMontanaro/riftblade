// Sitting down and drinking mate. Logs, pews and benches are found in the map
// itself; whoever sits faces the fire if there is one. Pure rules: game.js
// feeds them and operator-motion.js draws them.
import {sites} from './chapels.js?v=150';
// In a chapel everybody sits facing the altar, whichever side he came from.
export function altarSide(x,z,n){for(const s of Object.values(sites)){const [a,b,yaw]=s.pray;if(Math.abs(x-a)<5.5&&Math.abs(z-b)<15)return Math.sign(Math.sin(yaw)*n[0]-Math.cos(yaw)*n[1])||null}return null}
export const SEAT={reach:.80,down:.60,up:.45};
// A mate that goes to somebody else and comes back.
export const PASS={round:11.2,give:[3.1,4.0],over:[4.05,4.45],leave:[4.55,5.2],lift:[5.0,5.9],sip:6.3,lower:[8.0,8.8],back:[8.9,9.6],home:[9.65,10.05],end:[10.15,10.8]};
export const MATE={round:8.4,pour:[.9,2.7],lift:[3.5,4.4],sip:4.9,lower:[6.5,7.4],heal:6,field:.6};
const ease=(t,[a,b])=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
export function seats(solids,decor){
 const out=[],fires=decor.filter(d=>d[0]==='Camp_Fire');
 const put=(x,z,along,len,top,back=null)=>{
  if(out.some(s=>Math.hypot(s.x-x,s.z-z)<.7))return;
  const n=along?[0,1]:[1,0],fire=fires.map(f=>({x:f[1],z:f[3],d:Math.hypot(f[1]-x,f[3]-z)})).filter(f=>f.d<4).sort((a,b)=>a.d-b.d)[0]||null;
  out.push({x,z,along,len,top,n,fire,face:fire?Math.sign((fire.x-x)*n[0]+(fire.z-z)*n[1])||1:back});
 };
 for(const d of decor)if(d[0]==='Camp_Log')put(d[1],d[3],Math.abs(Math.cos(d[4]||0))>.7,1.9,.38);
 for(const d of decor)if(d[0]==='Camp_Stump'){const f=fires.map(f=>({x:f[1],z:f[3],d:Math.hypot(f[1]-d[1],f[3]-d[3])})).sort((a,b)=>a.d-b.d)[0];if(f?.d<4)out.push({x:d[1],z:d[3],along:true,len:.84,top:.38,n:[(f.x-d[1])/f.d,(f.z-d[3])/f.d],fire:f,face:1})}
 // Church pews and street benches: long, narrow and knee high.
 for(const b of solids){const top=b.y+b.h/2,L=Math.max(b.w,b.d),S=Math.min(b.w,b.d);
  if(top>.44&&top<.52&&L>=1.4&&(L<2.3||L<3.2&&altarSide(b.x,b.z,b.w>b.d?[0,1]:[1,0]))&&S>.36&&S<.56&&b.y-b.h/2<.45&&b.y>0)put(b.x,b.z,b.w>b.d,L,top,altarSide(b.x,b.z,b.w>b.d?[0,1]:[1,0]))}
 return out;
}
// The free place on a seat nearest to him: where he sits and which way he looks.
export function seatAt(list,p,others=[]){
 if(p.y>.7||p.y<-1)return null;let best=null,near=SEAT.reach;
 for(const s of list){
  const dx=p.x-s.x,dz=p.z-s.z;if(Math.abs(dx)>2.4||Math.abs(dz)>2.4)continue;
  const along=s.along?dx:dz,across=s.along?dz:dx,half=s.len/2,d=Math.hypot(Math.max(0,Math.abs(along)-half),Math.max(0,Math.abs(across)-.2));
  // Between the fire and the log, whichever is closer.
  if(d>=near||s.fire&&Math.hypot(p.x-s.fire.x,p.z-s.fire.z)-.35<d)continue;
  // By the fire people leave room for each other: one at each end.
  const want=s.fire?(along<-.35?-1:1)*(half-.42):Math.max(-half+.42,Math.min(half-.42,along));
  for(const u of [want,want>0?-half+.42:half-.42]){
   const x=s.x+(s.along?u:0),z=s.z+(s.along?0:u);if(others.some(o=>o.health>0&&Math.hypot(o.x-x,o.z-z)<.62))continue;
   const f=s.face||(Math.sign(across)||1);near=d;
   best={x:x+s.n[0]*f*.06,z:z+s.n[1]*f*.06,yaw:Math.atan2(s.n[0]*f,-s.n[1]*f),top:s.top,fire:!!s.fire};break;
  }
 }
 return best;
}
// Places beside somebody already seated by the fire, one on each side.
export function beside(list,at,others=[]){
 const out=[];for(const s of list){if(!s.fire)continue;for(const u of s.len>1?[-s.len/2+.42,s.len/2-.42]:[0]){
  const x=s.x+(s.along?u:0)+s.n[0]*s.face*.06,z=s.z+(s.along?0:u)+s.n[1]*s.face*.06,d=Math.hypot(x-at.x,z-at.z);if(d<.7||d>1.5||others.some(o=>o.health>0&&Math.hypot(o.x-x,o.z-z)<.5))continue;
  out.push({x,z,yaw:Math.atan2(s.n[0]*s.face,-s.n[1]*s.face),top:s.top,fire:true,d,side:Math.sign((x-at.x)*Math.cos(at.yaw)+(z-at.z)*Math.sin(at.yaw))||1})}}
 out.sort((a,b)=>a.d-b.d);const one=out[0],two=out.find(o=>one&&o.side!==one.side);return [one,two].filter(Boolean);
}
export function sit(p,spot){
 p.seat={...spot,from:[p.x,p.z],turn:p.yaw,k:0,up:false,mate:0,rounds:0,hp:p.health};
 p.crouched=false;p.prone=false;p.duck=0;p.low=0;p.vx=p.vz=0;p.speed=0;p.attack='';p.guard=false;p.aiming=false;return p.seat;
}
export function rise(p){if(p.seat&&!p.seat.up){putAway(p);p.seat.up=true;p.rest=''}}
export function putAway(p){const s=p.seat;if(!s)return;if(s.guest?.seat)s.guest.seat.share=null;s.guest=null;s.mate=0}
export function clear(p){if(p.seat){p.seat=null;p.rest=''}}
// Advances the whole thing. 'pour' | 'sip' | 'round' once each, 'left' when up.
export function tickSeat(p,dt,{move=false}={}){
 const s=p.seat;if(!s)return '';
 if(p.health<=0){clear(p);return 'left'}
 const k=s.k,smooth=v=>v*v*(3-2*v);
 if(Math.hypot(p.x-(s.from[0]+(s.x-s.from[0])*smooth(k)),p.z-(s.from[1]+(s.z-s.from[1])*smooth(k)))>.9){clear(p);return 'left'}
 // The stick that brought him here has to be let go before it can lift him.
 if(!move)s.free=true;if(move&&s.free||p.health<s.hp-.01)rise(p);s.hp=p.health;
 s.k=Math.max(0,Math.min(1,k+dt/(s.up?-SEAT.up:SEAT.down)));const w=smooth(s.k);
 p.x=s.from[0]+(s.x-s.from[0])*w;p.z=s.from[1]+(s.z-s.from[1])*w;p.vx=p.vz=p.speed=0;
 if(s.up){if(s.k<=0){clear(p);return 'left'}return ''}
 p.rest='sit';
 if(k<1){let d=s.yaw-s.turn;d=Math.atan2(Math.sin(d),Math.cos(d));p.yaw=s.turn+d*w;return ''}
 if(!s.mate)return '';
 const t=s.mate,g=s.guest,at=g?PASS:MATE;s.mate+=dt;
 if(g&&(!g.seat||g.seat.up)){s.guest=null;s.mate=.001;return ''}
 if(g)Object.assign(g.seat.share??={},passShape(s.mate),{hand:s.guestSide>0?'R':'L'});
 for(const [when,name] of [[MATE.pour[0]+.45,'pour'],[at.sip,'sip']])if(t<when&&s.mate>=when)return name;
 if(s.mate>=at.round){
  s.mate=.001;if(g)g.seat.share=null;else s.rounds++;
  // He who pours drinks first; then it goes around, one by one.
  const near=(s.with||[]).filter(w=>w.e.seat?.k>=1&&!w.e.seat.up),n=near.findIndex(w=>w.e===g)+1,next=near[n]||null;s.last=g||null;s.guest=next?.e||null;s.guestSide=next?.side||0;
  return g?'shared':'round';
 }
 return '';
}
// A mate warms; it does not replace the kit. In the field it stops short.
export function warm(p,field){const cap=(p.maxHP||100)*(field?MATE.field:1),n=Math.max(0,Math.min(MATE.heal,cap-p.health));p.health+=n;if(p.seat)p.seat.hp=p.health;return Math.round(n)}
export const mateShape=t=>({hold:Math.min(1,t/.6),pour:ease(t,[MATE.pour[0]-.6,MATE.pour[0]])-ease(t,[MATE.pour[1]-.3,MATE.pour[1]+.4]),sip:ease(t,MATE.lift)-ease(t,MATE.lower)});
// give: his arm out; own: whose hand it is in; reach and sip: the guest's.
export const passShape=t=>({hold:Math.min(1,t/.6),pour:mateShape(t).pour,give:ease(t,PASS.give)-ease(t,PASS.leave)+ease(t,PASS.back)-ease(t,PASS.end),own:ease(t,PASS.over)-ease(t,PASS.home),
 reach:ease(t,[PASS.give[0]+.3,PASS.give[1]+.05])-ease(t,PASS.lift)+ease(t,PASS.back)-ease(t,PASS.end),sip:ease(t,PASS.lift)-ease(t,PASS.lower)});
export const words=['¿Me cebás uno?','Está bueno. Amargo, como corresponde.','Con este fuego dan ganas de quedarse.','Si le ponés azúcar, no me hablés más.','Acá antes se juntaba todo el paraje.','Gracias. Cuando digo gracias es que no quiero más.'];
