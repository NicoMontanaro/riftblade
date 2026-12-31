// The canoe: a hull that only goes where there is water under it, moved stroke
// by stroke. Pure rules: game.js feeds them, operator-motion.js draws the
// paddler and boat-props.js the boats.
import {blocked,floorAt,localSolids} from './world.js?v=161';
import {basin,tide} from './relief.js?v=161';
import {gear} from './inventory.js?v=161';
// Draft is what lets her slide over a ford. Seat: how far behind the middle.
export const HULL={half:1.72,draft:.15,seat:.5,floor:-.065,plank:.23},HOLD=10,REACH=2.4;
// Three ways of paddling: speed, strokes a second and how far they are heard.
export const PACE={quiet:{v:2.1,beat:.52,noise:1.2},normal:{v:3.6,beat:.72,noise:5},hard:{v:5.6,beat:1.05,noise:11}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Moored along the province: near the refuge, on the big lagoon and up north-east.
// How far to each side the seated body can bring a gun, and what holds his feet.
export const TWIST=1.75,PLANKS=Object.assign([],{deck:HULL.floor});
export const berths=[{id:'refugio',x:10.35,z:131,yaw:Math.PI},{id:'laguna',x:-222,z:-22},{id:'fluvial',x:232,z:-183},{id:'sur',x:-178,z:265}];
const clean=i=>i&&typeof i==='object'&&i.id&&(!i.gear||gear[i.gear]);
export function normalizeBoats(raw){
 const old=Array.isArray(raw)?raw:[];return berths.map(m=>{const b=old.find(v=>v?.id===m.id),ok=b&&[b.x,b.z,b.yaw].every(Number.isFinite);return {id:m.id,x:ok?b.x:m.x,z:ok?b.z:m.z,yaw:ok?b.yaw:m.yaw||0,moored:!ok,items:(Array.isArray(b?.items)?b.items:[]).filter(clean).slice(0,40)}})}
const spots=[-HULL.half,-HULL.half/2,0,HULL.half/2,HULL.half];
export function afloat(solids,x,z,yaw){
 const s=Math.sin(yaw),c=-Math.cos(yaw);for(const t of spots){const X=x+s*t,Z=z+c*t;if(basin(X,Z)+tide.rise<HULL.draft||blocked(solids,X,Z,-.09,Math.abs(t)>1.5?.18:.42,1.2))return false}return true}
// Puts every boat where she floats and somebody can step into her.
export function moor(solids,list){
 for(const b of list){
  Object.assign(b,{v:0,w:0,phase:0,row:0,side:1,strokes:0,reeds:false,wet:.4,speed:0});
  const fresh=b.moored;b.moored=false;if(afloat(solids,b.x,b.z,b.yaw)&&(!fresh||(landing(solids,b)?.y??-9)>-.45))continue;let best=null,d=1e9;
  for(let r=0;r<16&&!best;r+=1)for(let i=0;i<(r?14:1);i++)for(let k=0;k<4;k++){const a=i*.449,x=b.x+Math.cos(a)*r,z=b.z+Math.sin(a)*r,yaw=k*.785,q=r;if(q>=d||!afloat(solids,x,z,yaw))continue;const o={x,z,yaw},l=landing(solids,o);if(l&&l.y>-.45){best=o;d=q}}
  if(best)Object.assign(b,best);
 }return list}
const along=(b,x,z)=>clamp((x-b.x)*Math.sin(b.yaw)-(z-b.z)*Math.cos(b.yaw),-HULL.half,HULL.half);
export const gapTo=(b,x,z)=>{const t=along(b,x,z);return Math.hypot(x-b.x-Math.sin(b.yaw)*t,z-b.z+Math.cos(b.yaw)*t)};
export const boatAt=(list,p)=>list.filter(b=>gapTo(b,p.x,p.z)<REACH&&p.y<.7&&p.y>-1.3).sort((a,b)=>gapTo(a,p.x,p.z)-gapTo(b,p.x,p.z))[0]||null;
// Where whoever steps out finds the bottom: the shallowest place at arm's length.
export function landing(solids,b,taken=[]){
 const s=Math.sin(b.yaw),c=-Math.cos(b.yaw);let best=null,cost=1e9;
 for(const t of [0,-.8,.8,-1.6,1.6,-2.1,2.1])for(const q of [1,-1])for(const r of [.95,1.35,1.8,2.2]){
  const x=b.x+s*t-c*q*r,z=b.z+c*t+s*q*r,y=floorAt(solids,x,z,.25);if(y<-1.0||blocked(solids,x,z,Math.max(y,-.3)+.02,.36)||taken.some(o=>Math.hypot(o.x-x,o.z-z)<.8))continue;
  const n=r*.35+Math.abs(t)*.12+Math.max(0,-y)*2.2;if(n<cost){cost=n;best={x,z,y}}}
 return best}
export function seatOf(b){return {x:b.x-Math.sin(b.yaw)*HULL.seat,z:b.z+Math.cos(b.yaw)*HULL.seat}}
export function board(p,b){
 Object.assign(b,{v:0,w:0,row:0,k:0,from:[p.x,p.z,p.y],pace:'normal'});p.boat=b;b.seat={k:0,top:HULL.floor+.295,yaw:b.yaw,mate:0,up:false};
 Object.assign(p,{rest:'sit',crouched:false,prone:false,duck:0,low:0,vx:0,vy:0,vz:0,speed:0,attack:'',guard:false,aiming:false,reload:0,dash:0,peeking:false,cover:null,wet:0});return b}
export function leave(p,spot=null){const b=p.boat;if(!b)return;b.v=b.w=b.row=0;b.speed=0;b.seat=null;p.boat=null;p.rest='';if(spot)Object.assign(p,{x:spot.x,z:spot.z,y:spot.y,vx:0,vy:0,vz:0,grounded:true})}
// One step. The stick says where to go; she turns there while she moves.
// Returns 'stroke' each time the blade goes in, and 'bump' when she touches.
export function tickBoat(p,{x=0,z=0,hard=false}={},dt,solids,others=[]){
 const b=p.boat;let said='';b.k=Math.min(1,b.k+dt/.55);b.seat.k=b.k;
 const mag=b.k<1?0:Math.min(1,Math.hypot(x,z)),pace=PACE[hard?'hard':b.pace==='quiet'?'quiet':'normal'],on=mag>.18,off=on?turn(b.yaw,Math.atan2(x,-z)):0,ahead=on?Math.max(0,Math.cos(off)):0;
 // She answers better with way on, but turns on the spot too.
 const rate=on?clamp(off*2.4,-1,1)*(.75+.13*b.v):0;b.w+=(rate-b.w)*(1-Math.exp(-dt*3.2));
 const pull=b.row>.5?.55+.9*Math.max(0,Math.sin(b.phase*Math.PI*2)):.4;b.v+=(pace.v*mag*ahead-b.v)*(1-Math.exp(-dt*(on&&b.v<pace.v*mag*ahead?.95*pull:.42+(on&&ahead<.2?1.1:0))));
 const free=(X,Z,Y)=>afloat(solids,X,Z,Y)&&others.every(o=>o===b||Math.hypot(o.x-X,o.z-Z)>1.5),yaw=b.yaw+b.w*dt;
 if(free(b.x,b.z,yaw))b.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));else{b.w*=-.2;b.tight=true}
 const dx=Math.sin(b.yaw)*b.v*dt,dz=-Math.cos(b.yaw)*b.v*dt;
 if(b.v>.002){
  if(free(b.x+dx,b.z+dz,b.yaw)){b.x+=dx;b.z+=dz;b.touch=0}
  else{
   // Along the bank rather than dead against it.
   const nudge=[[dx,0],[0,dz]].find(([u,v])=>free(b.x+u,b.z+v,b.yaw));if(nudge&&Math.hypot(...nudge)>.35*b.v*dt){b.x+=nudge[0];b.z+=nudge[1];b.v*=1-dt*1.6}else{if(!b.touch&&b.v>1.2)said='bump';b.touch=1;b.v*=Math.exp(-dt*9)}}
 }
 // Aground or jammed against the dock: he shoves off with the paddle.
 if(on&&(b.tight||b.touch)&&b.v<.7){const a=Math.atan2(z,x);for(const o of [0,.6,-.6,1.2,-1.2,1.8,-1.8]){const X=b.x+Math.cos(a+o)*.75*dt,Z=b.z+Math.sin(a+o)*.75*dt;if(free(X,Z,b.yaw)){b.x=X;b.z=Z;break}}}b.tight=false;
 b.row+=((on?1:0)-b.row)*(1-Math.exp(-dt*5));
 if(on){const was=b.phase;b.phase+=dt*pace.beat;if(was<.06&&b.phase>=.06)said='stroke';if(b.phase>=1){b.phase-=1;b.strokes++;
   // Three strokes on a side, unless a turn asks for the other one.
   const want=Math.abs(off)>.35?-Math.sign(off):b.strokes%3?b.side:-b.side;if(want!==b.side){b.side=want;b.strokes=0}}}
 else b.phase+=(0-b.phase)*(1-Math.exp(-dt*4));
 const s=seatOf(b),w=b.k*b.k*(3-2*b.k),bob=.012*Math.sin((b.t=(b.t||0)+dt)*1.7);
 p.x=b.from&&b.k<1?b.from[0]+(s.x-b.from[0])*w:s.x;p.z=b.from&&b.k<1?b.from[1]+(s.z-b.from[1])*w:s.z;const deck=PLANKS.deck=HULL.floor+tide.rise;b.seat.top=deck+.295;p.y=b.k<1?b.from[2]+(deck-b.from[2])*w+.35*Math.sin(Math.PI*w):deck;b.bob=bob;
 Object.assign(p,{vx:0,vy:0,vz:0,grounded:true,rest:'sit',wet:0,duck:0,low:0,crouched:false,speed:0,launched:false,down:null,dash:0});
 b.seat.yaw=b.yaw;b.speed=Math.abs(b.v);b.noise=on?pace.noise:b.v>1?.8:0;return said}
// Reeds close enough on both hands hide a low boat that hardly moves.
export function reedMap(decor){const m=new Map();for(const [k,x,,z] of decor)if(k==='Juncal'||k==='Reeds'){const id=Math.floor(x/2)+','+Math.floor(z/2);m.set(id,(m.get(id)||0)+1)}return m}
export const inReeds=(m,x,z)=>{let n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)n+=m.get(Math.floor(x/2)+i+','+(Math.floor(z/2)+j))||0;return n>=2};
export const holdSize=save=>HOLD+4*(save.help?.hull||0);
// Weight carried counts for the hold like for a backpack.
export const holdUsed=(b,used)=>used({cargo:b.items});
