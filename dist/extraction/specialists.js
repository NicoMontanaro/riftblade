// Five kinds of enemy that cannot be beaten in the same way: the shield asks
// for an angle, the marksman for a rush, the medic for priorities and the dog
// for timing; the shotgun, for space (breacher.js). Rules only; bodies are in specialist-props.js.
import {blocked,clamp,lineClear,lowerBy,norm,tickActor} from './world.js?v=165';
import {updateSentry,SIGHT} from './sentries.js?v=165';
import {nightReach} from './weather.js?v=165';
import {study} from './guise.js?v=165';
import {depthAt} from './relief.js?v=165';
import {CORPSE_TIME} from './balance.js?v=165';
const TAU=2*Math.PI,range=(a,b,r)=>a+(b-a)*r(),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),direction=(dx,dz)=>Math.atan2(dx,-dz);
export const crafts={
 shield:{name:'Escudero',hint:'ESCUDO · RODEALO, TIRÁ A LOS PIES O ABRILO CON EL CORTE ASCENDENTE'},
 sniper:{name:'Tirador del pajonal',hint:'TIRADOR · CAMBIA DE LUGAR: CORTÁ LA VISTA Y ACERCATE'},
 medic:{name:'Médico de campaña',hint:'MÉDICO · LEVANTA A LOS CAÍDOS: VOLTEALO PRIMERO'},
 breacher:{name:'Escopetero',hint:'ESCOPETERO · TE SACA DE LA COBERTURA: TIENE DOS TIROS: ATACALO CUANDO CARGA'},
 dog:{name:'Perro de rastreo',hint:'PERRO · TE HUELE AUNQUE TE ESCONDAS: ESQUIVÁ EL SALTO'}
};
const hash=s=>{let n=7;for(const c of String(s))n=(n*31+c.charCodeAt(0))>>>0;return n%100};
// Who stands guard where, always the same for a given post and place.
export function craftFor(key,danger){
 const h=hash(key);if(danger<4)return '';if(h<10)return 'shield';if(h<18)return 'dog';if(h>=40&&h<49)return 'breacher';if(danger<7)return '';return h<26?'medic':h<33?'sniper':'';
}
// One in a squad, more often the harder things get.
export function craftIn(level,r=Math.random){if(level<1||r()>.42+.12*level)return '';return ['shield','dog','breacher','medic','sniper'][Math.floor(r()*(level>1?5:3))%5]}
export function specialize(e,craft){
 if(!crafts[craft]||e.chief||e.hunter||e.perch)return e;const rank=e.rank||e.level||1,hp=k=>{e.health=e.maxHP=Math.round(e.maxHP*k);if(e.ai)e.ai.oldHP=e.health};
 Object.assign(e,{craft,title:crafts[craft].name,rest:''});if(e.ai?.post&&e.ai.post.act!=='guard')e.ai.post=null;
 if(craft==='shield'){hp(1.05);Object.assign(e,{weapon:'katana',plate:230+14*rank,plateMax:230+14*rank,open:0,outfit:'regular'});e.ai.run=2.25;e.ai.walk=1.1}
 if(craft==='breacher'){hp(1.2);Object.assign(e,{weapon:'rifle',gun:'shotgun',armor:(e.armor||0)+18,mag:2,ammo:2,reserve:60,rifleDamage:4.4+.26*rank,range:18,outfit:'regular',nades:0});e.ai.run=3.4}
 if(craft==='medic'){hp(.9);Object.assign(e,{weapon:'rifle',gun:'smg'});e.ai.run=3.3}
 if(craft==='sniper'){hp(.62);Object.assign(e,{weapon:'rifle',gun:'carbine',armor:0,rifleDamage:Math.round(17+.9*rank),range:SIGHT+4,glint:0,outfit:'irregular'})}
 if(craft==='dog'){e.maxHP=42+2*rank;hp(1);Object.assign(e,{weapon:'none',role:'scout',armor:0,gun:'',biteDamage:Math.round(9+.5*rank)});e.ai.run=6.6}
 return e;
}

// ------------------------------------------------------------- marksman
const nest=e=>({yaw:e.yaw,arc:.6,clock:0,notice:.25,charge:0,rest:.7,hide:0,lost:0,lock:null});
export function pickNest(e,[tx,ty,tz],solids,others,nav,r=Math.random){
 const found=[],from=Math.atan2(e.z-tz,e.x-tx);
 for(let i=0;i<46;i++){
  const a=from+(r()-.5)*2.6,far=21+r()*13,x=tx+Math.cos(a)*far,z=tz+Math.sin(a)*far,walk=Math.hypot(x-e.x,z-e.z);
  if(walk>30||walk<5||!nav.inside(x,z)||blocked(solids,x,z,.12,.5)||depthAt(x,z)>.35)continue;
  if(others.some(o=>o!==e&&o.craft==='sniper'&&Math.hypot(o.x-x,o.z-z)<9)||!lineClear(solids,x,1.38,z,tx,ty+1.1,tz))continue;
  found.push({x,z,cost:walk*.35+Math.abs(far-28)*.5-(lineClear(solids,x,.6,z,tx,ty+.8,tz)?0:6)});
 }
 found.sort((a,b)=>a.cost-b.cost);
 return found.slice(0,4).find(n=>nav.walkClear(solids,e.x,e.z,n.x,n.z)||nav.route(solids,e.x,e.z,n.x,n.z,9000).length)||null;
}
// Null hands him over to the ordinary rifleman: somebody is on top of him.
export function updateSniper(e,p,solids,others,dt,actions,walk,nav,r=Math.random){
 const a=e.ai,d=Math.hypot(p.x-e.x,p.z-e.z),close=d<9&&lineClear(solids,e.x,e.y+1.3,e.z,p.x,p.y+1.1-lowerBy(p),p.z);
 if(e.perch){
  const hurt=e.health<a.oldHP;
  const mode=updateSentry(e,p,solids,dt,{...actions,shoot:o=>{e.fired=(e.fired||0)+1;return actions.shoot?.(o)}},r);
  if(close||!e.perch.lock&&(e.fired>=2||hurt)){e.perch=null;e.glint=0;e.fired=0;a.nest=null;a.moving=0;a.tac=null;if(close){a.memory=5;a.last=[p.x,p.z];a.lastY=p.y}}
  return mode;
 }
 a.brawl=close?3:Math.max(0,(a.brawl||0)-dt);if(a.brawl>0){e.glint=0;return null}
 if(!a.last){e.perch=nest(e);return 'patrol'}
 if(!a.nest){a.nest=pickNest(e,[a.last[0],a.lastY||0,a.last[1]],solids,others,nav,r)||{x:e.x,z:e.z};a.moving=0;a.path=[];a.nextPath=0}
 a.moving+=dt;a.oldHP=e.health;a.memory=0;a.seen=false;const n=a.nest,far=Math.hypot(n.x-e.x,n.z-e.z);
 if(far<.6||a.moving>13){a.nest=null;e.yaw=direction(a.last[0]-e.x,a.last[1]-e.z);e.perch=nest(e);a.memory=6;tickActor(e,dt,solids,{});return 'aim'}
 const [x,z]=walk([n.x,n.z]);e.crouched=false;e.pace=3.7;e.yaw+=clamp(turn(e.yaw,direction(x,z)),-dt*5,dt*5);tickActor(e,dt,solids,{x,z});return 'relocate';
}

// ---------------------------------------------------------------- medic
export const TEND={raise:3.4,heal:2.3,reach:17,threat:5.5};
export const canRaise=c=>c.enemy&&!c.revived&&!c.chief&&!c.hunter&&c.role!=='boss'&&!['dog','medic'].includes(c.craft)&&c.corpseGrounded&&c.y<1.2;
export function tend(e,p,others,dt,{fallen=[],raise,say},nav,solids){
 const a=e.ai,d=Math.hypot(p.x-e.x,p.z-e.z);a.tendIn=Math.max(0,(a.tendIn||0)-dt);let job=a.job;
 if(a.flinch>0||e.stun>0||d<TEND.threat&&a.seen){if(job){a.job=null;a.tendIn=2.2}return null}
 const good=o=>o.health>0&&o!==e&&o.craft!=='dog'&&!o.down&&o.health<o.maxHP*.55&&Math.abs(o.y-e.y)<1;
 if(job&&(job.corpse?!fallen.includes(job.on)||job.on.revived:!good(job.on)))job=a.job=null;
 if(!job){
  if(a.tendIn)return null;a.tendIn=.5;const near=o=>Math.hypot(o.x-e.x,o.z-e.z),busy=o=>others.some(q=>q!==e&&q.ai?.job?.on===o);
  const free=o=>near(o)<TEND.reach&&!busy(o)&&Math.hypot(o.x-p.x,o.z-p.z)>3.5&&(near(o)<1.6||nav.walkClear(solids,e.x,e.z,o.x,o.z)||nav.route(solids,e.x,e.z,o.x,o.z,5000).length);
  const c=fallen.filter(o=>canRaise(o)&&!o.hidden&&!o.towed&&o.deathAge<CORPSE_TIME&&o.deathAge>.8).sort((x,y)=>near(x)-near(y)).find(free),o=c||others.filter(good).sort((x,y)=>near(x)-near(y)).find(free);if(!o)return null;
  job=a.job={on:o,corpse:!!c,t:c?TEND.raise:TEND.heal,age:0};say?.(e,c?'¡Aguantá, que te levanto!':'¡Te cubro, dejame ver eso!');
 }
 const o=job.on,far=Math.hypot(o.x-e.x,o.z-e.z);job.age+=dt;if(job.age>16){a.job=null;a.tendIn=5;return null}
 // While he is on his way the fallen man holds on.
 if(job.corpse)o.deathAge=Math.min(o.deathAge,CORPSE_TIME-3);
 if(far>1.15)return {goal:[o.x,o.z],speed:3.5,face:direction(o.x-e.x,o.z-e.z),crouch:false,prone:false,hold:false,mode:'tend'};
 if((job.t-=dt)<=0){a.job=null;a.tendIn=job.corpse?6:3;if(job.corpse)raise?.(o);else{o.health=Math.min(o.maxHP,o.health+Math.round(o.maxHP*.4));o.ai.oldHP=o.health}}
 return {goal:null,speed:0,face:direction(o.x-e.x,o.z-e.z),crouch:true,prone:false,mode:'tend'};
}
// The same man, back on his feet and weaker. A new body for the renderer.
export function risen(c){
 const e={...c,health:Math.max(1,Math.round(c.maxHP*.42)),armor:0,revived:true,ai:{...c.ai,seen:false},down:{age:.9},low:.88,duck:0,stun:0,attack:'',reload:0,rest:'',launched:false,vx:0,vy:0,vz:0,impactVX:0,impactVZ:0,bare:false,cutMarks:[]};
 for(const k of ['eased','held','choked','deathProfile','deathAge','fallAge','corpseGrounded','corpseVX','corpseVZ','bloodPool','found','reaction','hitDirection'])delete e[k];
 Object.assign(e.ai,{oldHP:e.health,tac:null,hunt:null,job:null,flinch:0,path:[],nextPath:0,memory:Math.max(4,e.ai.memory||0)});return e;
}

// ------------------------------------------------------------------ dog
export const DOG={smell:9,sight:25,leap:.34,air:.40,speed:9.4,bite:1.15};
export function scareDog(e,time=5){if(e.craft!=='dog'||e.health<=0)return;e.ai.scared=Math.max(e.ai.scared||0,time);e.ai.leap=null}
export function updateDog(e,p,solids,others,dt,actions,walk,r=Math.random){
 const a=e.ai,dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||.01,target=direction(dx,dz),level=Math.abs(p.y-e.y);
 e.cd=Math.max(0,e.cd-dt);a.memory=Math.max(0,a.memory-dt);a.bark=Math.max(0,(a.bark||0)-dt);a.scared=Math.max(0,(a.scared||0)-dt);a.scan-=dt;e.crouched=false;e.rest='';
 if(e.health<a.oldHP){a.oldHP=e.health;a.leap=null;a.memory=6;a.last??=[p.x,p.z];if(e.health<e.maxHP*.5&&r()<.45){a.scared=4+r()*2;actions.bark?.(e,true)}}
 // Nose before eyes: grass and darkness do not hide anyone, water does.
 if(a.scan<=0){
  a.scan=.14;const was=a.seen,smell=d<DOG.smell&&!(p.wet>.28)&&level<3.2,sees=d<Math.min(p.hiddenInGrass?3:DOG.sight,nightReach(e,p,1,was)*1.4)&&Math.abs(turn(e.yaw,target))<(was?2.4:1.5)&&lineClear(solids,e.x,e.y+.62,e.z,p.x,p.y+1-lowerBy(p),p.z);
  a.seen=p.health>0&&(smell||sees);if(a.seen&&!was&&p.guise&&study(e,p,d,.14))a.seen=false;if(!a.seen&&p.noise&&!(p.guise&&p.noise<=10)&&d<p.noise*1.5){a.memory=Math.max(a.memory,3);a.last=[p.x,p.z]}
 }
 if(a.seen){a.last=[p.x,p.z];a.lastY=p.y;a.memory=6;if(!a.bark&&!a.scared){a.bark=2.4+r()*1.6;actions.bark?.(e);
  for(const o of others)if(o!==e&&o.health>0&&o.ai&&!o.ai.seen&&!(o.ai.memory>1)&&Math.hypot(o.x-e.x,o.z-e.z)<22)Object.assign(o.ai,{memory:4.5,last:[Math.round(p.x),Math.round(p.z)],lastY:p.y>1.5?p.y:0,heardOnly:true,planned:true,flank:null,wait:.2,path:[],nextPath:0})}}
 let goal=null,speed=0,face=e.yaw,mode='patrol';const l=a.leap;
 if(e.stun>0){a.leap=null;mode='hurt'}
 else if(a.scared>0){mode='flee';const [nx,nz]=norm(-dx,-dz);goal=null;for(const s of [0,.7,-.7,1.4,-1.4]){const c=Math.cos(s),q=Math.sin(s),x=e.x+(nx*c-nz*q)*2.4,z=e.z+(nx*q+nz*c)*2.4;if(!blocked(solids,x,z,e.y+.12,.4)){goal=[x,z];break}}speed=6.4;if(d>26)goal=null}
 else if(l){
  // The jump is aimed once: stepping aside beats it.
  mode='leap';l.t-=dt;
  if(l.warn){face=target;if(l.t<=0){l.warn=false;l.t=DOG.air;l.dir=norm(dx,dz)}}
  else{
   e.pace=DOG.speed;e.yaw=direction(...l.dir);
   if(!l.hit&&d<DOG.bite&&level<1.1&&!(p.dash>0)){l.hit=true;actions.bite?.(e,p);l.t=Math.min(l.t,.06)}
   if(l.t<=0){a.leap=null;e.cd=1.5+r()*.9;a.side=r()<.5?-1:1}
   tickActor(e,dt,solids,{x:l.dir[0],z:l.dir[1]});return mode;
  }
 }else if(a.memory>0&&a.last){
  if(a.seen&&d<3.6&&d>1&&level<1&&!e.cd&&lineClear(solids,e.x,e.y+.5,e.z,p.x,p.y+.6,p.z)&&Math.abs(turn(e.yaw,target))<.5){a.leap={warn:true,t:DOG.leap};mode='leap';face=target}
  else if(a.seen&&e.cd>0&&d<7){mode='circle';const at=Math.atan2(dz,dx)+Math.PI+(a.side||1)*.6;goal=[p.x+Math.cos(at)*4.4,p.z+Math.sin(at)*4.4];speed=4.4;if(blocked(solids,...goal,.12,.4)){a.side=-(a.side||1);goal=null}}
  else{mode='chase';const far=Math.hypot(a.last[0]-e.x,a.last[1]-e.z);if(far>1.2){goal=a.last;speed=a.run;if(a.seen&&d>8){a.weave=(a.weave||0)+dt;const [nx,nz]=norm(dx,dz),w=Math.sin(a.weave*3.4)*2,x=e.x+nx*3-nz*w,z=e.z+nz*3+nx*w;if(!blocked(solids,x,z,.12,.4)&&lineClear(solids,e.x,.4,e.z,x,.4,z))goal=[x,z]}}else if(!a.seen)face=e.yaw+Math.sin(a.memory*5)*.9}
 }else if(e.trail){mode='trail';goal=e.trail;speed=3.1*(e.stroll||1)}
 else{
  a.last=null;const master=others.find(o=>o!==e&&o.health>0&&o.craft!=='dog'&&!o.perch&&Math.hypot(o.x-e.x,o.z-e.z)<18);
  if(master&&Math.hypot(master.x-e.x,master.z-e.z)>3){goal=[master.x,master.z];speed=Math.max(1.6,Math.min(4,(master.speed||0)+1))}
  else if((a.rest-=dt)<=0){a.goal=[a.home[0]+(r()-.5)*8,a.home[1]+(r()-.5)*8];a.rest=4+r()*4;if(blocked(solids,...a.goal,.12,.5))a.goal=null}
  if(!goal&&a.goal){if(Math.hypot(a.goal[0]-e.x,a.goal[1]-e.z)<.6)a.goal=null;else{goal=a.goal;speed=1.4}}
 }
 let x=0,z=0;if(goal)[x,z]=mode==='flee'?norm(goal[0]-e.x,goal[1]-e.z):walk(goal);if(x||z)face=direction(x,z);
 e.pace=Math.max(1,speed);e.yaw+=clamp(turn(e.yaw,face),-dt*7,dt*7);a.mode=mode;tickActor(e,dt,solids,{x,z});return mode;
}
