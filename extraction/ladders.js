// Ladders: upright, thin, and climbed hand over hand by whoever walks into one.
// The guard posts put theirs here. Pure rules; operator-motion.js moves the limbs.
export const ladders=new Map();
export const RUNG=.30,GAP=.40,UP=1.45,DOWN=1.85,SLIDE=4.8,RAIL=1.0;
// x,z: middle of the rungs. dir: side one climbs from, along z. y1: the deck.
export function addLadder(x,z,dir,y1){const l={x,z,dir,y1};ladders.set([x,z].join(),l);return l}
const sm=t=>t*t*(3-2*t),agile=p=>!['dog','shield','mortar'].includes(p.craft)&&p.role!=='machine'&&!p.folk&&!p.settler&&!p.mio;
// Walking towards the rungs is enough, from below or from the deck.
export function catchLadder(p,ax,az){
 if(Math.hypot(ax,az)<.2||!p.grounded||p.dash>0||p.stun>0||p.down||p.launched||p.prone||p.low>.2||p.drag||p.holding||p.deed||p.ladderRest>0||!agile(p))return false;
 for(const l of ladders.values()){
  if(Math.abs(p.x-l.x)>.5)continue;const out=(p.z-l.z)*l.dir,push=az*l.dir/(Math.hypot(ax,az)||1);
  const low=Math.abs(p.y)<.5&&out>.05&&out<.95&&push<-.6,high=Math.abs(p.y-l.y1)<.3&&out<=.05&&out>-.55&&push>.6;if(!low&&!high)continue;
  Object.assign(p,{ladder:{l,mode:'on',t:0,from:[p.x,p.y,p.z],up:low,sneak:!!p.crouched,v:0,rung:0,beats:0},reload:0,attack:'',guard:false,aiming:false,peeking:false,cover:null,crouched:false,duck:0,vx:0,vy:0,vz:0});return true}
 return false}
export function letGo(p,push=0){const L=p.ladder;if(!L)return;p.ladder=null;p.ladderRest=.5;p.grounded=false;p.vx=0;p.vz=push*L.l.dir;p.vy=push?1.4:0}
export function tickLadder(p,input,dt){
 const L=p.ladder,l=L.l,z=l.z+l.dir*GAP;if(p.stun>.25||p.down||p.launched||p.health<=0){letGo(p);return}
 Object.assign(p,{vx:0,vy:0,vz:0,grounded:true,crouched:false,duck:0,low:0,aiming:false,dash:0,wet:0});
 if(L.mode==='on'){
  const low=L.up;L.t=Math.min(1,L.t+dt/(low?.26:.60));const k=sm(L.t),f=L.from;p.x=f[0]+(l.x-f[0])*k;p.z=f[2]+(z-f[2])*k;p.y=low?f[1]*(1-k):f[1]-.12*Math.max(0,(L.t-.5)*2);p.speed=0;if(L.t>=1)L.mode='climb';return}
 if(L.mode==='off'){
  L.t=Math.min(1,L.t+dt/.52);const k=sm(L.t);p.x=l.x;p.z=z+(l.z-l.dir*.75-z)*k;p.y=l.y1+.05*Math.sin(Math.PI*k);p.speed=0;if(L.t>=1){p.y=l.y1;p.ladder=null;p.ladderRest=.25;if(L.sneak)p.crouched=true}return}
 if(input.jump){letGo(p,2.4);return}
 const want=-(input.z||0)*l.dir,go=Math.abs(want)<.25?0:Math.max(-1,Math.min(1,want)),aim=input.slide?-SLIDE:go>0?go*UP:go*DOWN;L.slide=!!input.slide;
 L.v+=(aim-L.v)*(1-Math.exp(-dt*(L.slide?6:14)));p.x=l.x;p.z=z;p.y+=L.v*dt;p.speed=Math.min(2,Math.abs(L.v));
 const n=Math.floor(p.y/RUNG);if(n!==L.rung){L.rung=n;L.beats++}
 if(p.y>=l.y1-.02&&L.v>0){p.y=l.y1;L.mode='off';L.t=0;return}
 if(p.y<=0&&L.v<=0&&(L.v<-.2||go<0)){p.y=0;p.ladder=null;p.ladderRest=.35}p.y=Math.max(0,p.y)}
// Where each hand and foot holds, in height over the ground: a rung stays held
// while the body goes past it, and then the limb goes for the next but one.
export function hold(y,off,base){const c=y/(2*RUNG)+off,n=Math.floor(c),u=c-n;return {h:(n-off+(u<.5?0:sm((u-.5)*2)))*2*RUNG+base,lift:u<.5?0:Math.sin(Math.PI*(u-.5)*2)}}
