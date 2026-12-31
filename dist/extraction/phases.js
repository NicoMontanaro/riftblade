// Chiefs fight in three acts. Every special move is announced on the ground or
// by the body, can be avoided in one clear way, and leaves an opening. Rules
// only: game.js deals the damage, phase-props.js draws it.
import {blocked,clamp,lineClear,floorAt} from './world.js?v=157';
export const ACTS=[.66,.33],SET=1.1,OPEN=1.5;
const all={slam:{name:'GOLPE AL SUELO',tip:'SALTÁ O ALEJATE'},rain:{name:'MORTERO',tip:'SALÍ DE LOS CÍRCULOS'},spray:{name:'RÁFAGA',tip:'CUBRITE HASTA QUE RECARGUE'}};
export const moves=all;
// What each one does from the second act on, and who comes when he calls.
export const fights={
 estancia:{2:['slam'],3:['slam'],chain:true,calls:{2:['dog','dog'],3:['shield']},says:['¡Suelten los perros!','¡A mí no me saca nadie de acá!']},
 barrio:{2:['spray'],3:['spray'],calls:{2:['shield'],3:['','dog']},says:['¡Cúbranme con el escudo!','¡Se acabó la paciencia!']},
 pueblo:{2:['rain'],3:['rain'],mortar:true,calls:{2:['',''],3:['sniper']},says:['¡Que suene el mortero!','¡Tiren sobre mi posición!']},
 puerto:{2:['spray'],3:['spray','rain'],mortar:true,calls:{2:['shield'],3:['medic','']},says:['¡Cierren el muelle!','¡Mortero, ahora!']},
 cuartel:{2:['rain'],3:['rain','spray'],mortar:true,calls:{2:['shield','medic'],3:['','']},says:['¡Guarnición, a formar!','¡Fuego de mortero!']},
 fuerte:{1:['rain'],2:['rain','spray'],3:['rain','spray'],mortar:true,calls:{2:['shield','medic'],3:['dog','sniper']},says:['¡Nadie toma este fuerte!','¡Quemen todo!']},
 colonia:{2:['rain'],3:['rain'],mortar:true,calls:{2:['sniper'],3:['shield','']},says:['¡Está todo escrito!','¡Borren el lugar!']},
 casco:{2:['spray'],3:['spray'],calls:{2:['dog','dog'],3:['shield','medic']},says:['¡Los perros, ya!','¡Esta casa es mía!']},
 fluvial:{2:['slam'],3:['slam'],chain:true,calls:{2:['',''],3:['shield']},says:['¡Al agua con él!','¡Ahora vas a ver!']},
 obraje:{2:['slam'],3:['slam'],chain:true,calls:{2:['dog','dog'],3:['shield']},says:['¡Suelten los perros!','¡Acá el que tala soy yo!']},
 arrocera:{2:['spray'],3:['spray','rain'],mortar:true,calls:{2:['shield','medic'],3:['sniper']},says:['¡Ciérrenle el paso!','¡Mortero al campo!']},
 astillero:{2:['spray'],3:['spray'],calls:{2:['shield'],3:['medic','']},says:['¡Traigan la lancha!','¡De este muelle no salís!']},
 rival1:{2:['spray'],3:['spray'],calls:{2:['shield'],3:['medic','']},says:['¡Escolta, conmigo!','¡Preparen la salida!']},
 rival2:{2:['spray'],3:['spray','slam'],calls:{2:['dog','dog'],3:['breacher','']},says:['¡Suelten los perros!','¡Ciérrenle los costados!']},
 rival3:{1:['spray'],2:['rain','spray'],3:['rain','spray'],mortar:true,calls:{2:['shield','medic'],3:['','']},says:['¡Mortero! ¡Sobre su posición!','¡Lo último que quede, acá!']},
 guardian:{2:['slam'],3:['slam'],calls:{},says:['¡De acá no pasás!','¡Uno de los dos!']}
};
export const fightOf=e=>fights[e.fight||e.chief||(e.role==='boss'?'guardian':'')]||null;
export const exposed=e=>e.exposed>0;
const actAt=e=>e.health<=e.maxHP*ACTS[1]?3:e.health<=e.maxHP*ACTS[0]?2:1;
const leaveOpen=(e,t)=>{e.exposed=t;e.stun=Math.max(e.stun||0,t);e.guard=false;e.attack=''};
/** Advances one chief. Returns what happened: {act}, {move}, {zones}, {shot}, {open}. */
export function tickChief(e,p,dt,solids,{mortar=true,r=Math.random}={}){
 const f=fightOf(e);if(!f||e.health<=0)return null;const b=e.boss??={act:1,wait:3,move:null,turn:0};
 e.turning=Math.max(0,(e.turning||0)-dt);e.exposed=Math.max(0,(e.exposed||0)-dt);
 const act=actAt(e);
 if(act>b.act){
  // One act at a time, however hard the blow was.
  b.act++;e.health=Math.max(e.health,Math.round(e.maxHP*(b.act===2?ACTS[1]+.06:.12)));e.turning=SET;e.exposed=0;e.armor+=20;b.move=null;b.wait=1.6;e.rage=b.act;return {act:b.act,calls:f.calls[b.act]||[],say:f.says[b.act-2]};
 }
 const d=Math.hypot(p.x-e.x,p.z-e.z),m=b.move;
 if(m){
  if(e.stun>0&&m.id!=='slam'){b.move=null;b.wait=3;return null}
  m.t-=dt;e.guard=false;
  if(m.id==='slam'){e.rooted=.1;if(m.t<=0){b.move=null;b.wait=5.5-b.act*.6;leaveOpen(e,1.7);return {open:true}}return null}
  if(m.id==='spray'){
   e.rooted=.1;
   if(m.warn){e.yaw=Math.atan2(p.x-e.x,e.z-p.z);if(m.t<=0){m.warn=false;m.t=m.time=2;m.yaw=e.yaw;m.side=r()<.5?-1:1;m.next=0}return null}
   // He follows with a heavy hand: running across or cover beats it, standing does not.
   const to=Math.atan2(p.x-e.x,e.z-p.z),off=Math.atan2(Math.sin(to-m.yaw),Math.cos(to-m.yaw));m.yaw+=clamp(off,-.42*dt,.42*dt);e.yaw=m.yaw+m.side*Math.sin((m.time-m.t)*6.5)*.10;e.pitch=clamp((p.y-e.y)/Math.max(1,d),-.4,.4);
   if(m.t<=0){b.move=null;b.wait=6.5-b.act*.6;e.ammo=0;leaveOpen(e,2.2);return {open:true,empty:true}}
   if((m.next-=dt)<=0){m.next=.10;e.ammo=Math.max(e.ammo||0,6);return {shot:true}}
  }
  return null;
 }
 b.wait-=dt;if(b.wait>0||e.turning||e.stun>0||e.attack||!e.ai?.seen&&!(e.ai?.memory>2.5)||!e.grounded)return null;
 const can={slam:()=>d<5.2&&Math.abs(p.y-e.y)<1.6,rain:()=>mortar&&d>5,spray:()=>e.ai.seen&&d>4&&d<22};
 const list=(f[b.act]||[]).filter(id=>can[id]());if(!list.length)return null;const id=list[b.turn++%list.length];
 if(id==='slam'){b.move={id,t:.95};return {move:id,zones:[{x:e.x,y:e.y,z:e.z,r:4.4,t:.95,max:.95,kind:'shock',damage:Math.round(20+(e.rank||e.level||4)*1.6)}]}}
 if(id==='rain'){b.wait=9.5-b.act;return {move:id,zones:rain(p,2+b.act,solids,e,r)}}
 b.move={id,t:.8,warn:true};return {move:id};
}
export function rain(p,n,solids,e,r=Math.random){
 const out=[],lead=.8;
 for(let i=0;i<n*4&&out.length<n;i++){
  const a=r()*6.283,far=out.length?2.4+r()*4.2:0,x=p.x+(p.vx||0)*lead*(out.length?0:1)+Math.cos(a)*far,z=p.z+(p.vz||0)*lead*(out.length?0:1)+Math.sin(a)*far;
  if(out.some(q=>Math.hypot(q.x-x,q.z-z)<2.2)||Math.hypot(e.x-x,e.z-z)<3.4)continue;
  // A roof stops the shell: indoors one is safe from it.
  if(!lineClear(solids,x,2.4,z,x,16,z))continue;const t=1.7+.32*out.length;
  out.push({x,y:floorAt(solids,x,z,1),z,r:2.7,t,max:t,kind:'shell',damage:30+Math.round((e.rank||e.level||5)*.8)});
 }
 return out;
}
/** Counts the marks down; returns those that go off now. */
export function tickZones(list,dt){const now=[];for(let i=list.length-1;i>=0;i--){const z=list[i];z.t-=dt;if(z.t<=0){list.splice(i,1);now.push(z)}}return now}
/** What a mark does to somebody: jumping clears the ground shock. */
export function zoneDamage(z,a){
 const d=Math.hypot(a.x-z.x,a.z-z.z);if(d>z.r||a.y-z.y>(z.kind==='shock'?.45:2.4)||a.y-z.y<-1.6)return 0;
 return Math.round(z.damage*(z.kind==='shock'?1:1.15-.45*d/z.r));
}
// ---- The mortar: silence it and the shells stop.
export const MORTAR={hp:130,craft:'mortar'};
export function placeMortar(e,solids,r=Math.random){
 const [hx,hz]=e.ai?.home||[e.x,e.z];
 for(let i=0;i<70;i++){const a=i*2.399+r(),far=9+(i%9)*1.4,x=hx+Math.cos(a)*far,z=hz+Math.sin(a)*far;if(!blocked(solids,x,z,.12,.9)&&floorAt(solids,x,z,1)>-.2&&lineClear(solids,x,1.4,z,x,16,z))return [x,z]}
 return null;
}
export function makeMortar(base,chief){
 const hp=MORTAR.hp+(chief.rank||chief.level||4)*6;
 return Object.assign(base,{craft:'mortar',serves:chief.chief,title:'Mortero',role:'machine',weapon:'none',gun:'',health:hp,maxHP:hp,armor:0,speed:0,rank:chief.rank,level:chief.level,rest:'',perch:null,spawnKey:'',ai:Object.assign(base.ai||{},{memory:1e9,seen:false})});
}
