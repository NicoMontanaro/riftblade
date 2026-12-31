// His own dog. Nobody gives it to him: it is a stray that keeps its distance,
// and food, patience and a quiet hand bring it closer. Rules only, so that it
// can be tested without the game.
import {tickActor,blocked,clamp} from './world.js?v=161';
import {steer} from './enemies.js?v=161';
const direction=(x,z)=>Math.atan2(x,-z);
export const ranks=[{at:0,name:'HUIDIZO'},{at:3,name:'CURIOSO'},{at:7,name:'TUYO'},{at:18,name:'COMPAÑERO'},{at:36,name:'LEAL'}];
export const HUNGER=150,PET=90,METRES=350,EAT=4,STROKE=2.2,TEND=2.6,LIMP=70,HEAL=600,SEND=26,SCENT=[0,0,46,54,62],TRACK=150,HOLD=[0,0,0,2.4,3.6],LIFE=[70,70,90,110,135],TOP=60;
// Where he hangs around: the bank by the camp's pier.
export const HAUNT=[2,113],BOW=.02;
export const coats=['bayo','negro','overo'],names=['Mancha','Chamigo','Sultán','Moro','Lobo','Pampa'];
export const rankOf=d=>{let n=0;while(ranks[n+1]&&d.trust>=ranks[n+1].at)n++;return n};
export const rankName=d=>ranks[rankOf(d)].name;
export const own=d=>rankOf(d)>=2;
export const nameOf=d=>d.name||'EL PERRO';
export function normalizeDog(save){
 const o=save.dog&&typeof save.dog==='object'?save.dog:{},n=(v,hi=1e9)=>Number.isFinite(v)?clamp(v,0,hi):0;
 save.dog={trust:n(o.trust,TOP),fed:n(o.fed),pat:n(o.pat),far:n(o.far),name:names.includes(o.name)?o.name:'',coat:coats.includes(o.coat)?o.coat:coats[Math.floor(Math.random()*coats.length)],with:o.with===true,rest:n(o.rest),met:o.met===true};
 if(!own(save.dog)){save.dog.with=false;save.dog.name='';save.dog.rest=0}if(save.dog.rest>save.world.clock)save.dog.with=false;return save;
}
export const hungry=(d,clock)=>d.fed<=clock;
export const wantsHand=(d,clock)=>rankOf(d)>=1&&d.pat<=clock;
// True when he takes the next step.
export function gain(d,n){const was=rankOf(d);d.trust=Math.min(TOP,d.trust+n);return rankOf(d)>was}
export function feed(d,clock){if(!hungry(d,clock))return null;d.fed=clock+HUNGER;return {up:gain(d,1)}}
export function pet(d,clock){if(rankOf(d)<1)return null;if(d.pat>clock)return {up:false,again:true};d.pat=clock+PET;return {up:gain(d,1)}}
export function walked(d,m){d.far+=m;if(d.far<METRES)return false;d.far-=METRES;return gain(d,1)}
export function dress(e,d){const n=rankOf(d),life=LIFE[n],more=life-(e.maxHP||life);return Object.assign(e,{craft:'dog',mine:true,enemy:true,title:nameOf(d),coat:d.coat,collar:own(d),weapon:'none',armor:0,maxHP:life,health:e.mutt?Math.min(life,e.health+Math.max(0,more)):life})}
export const freshMutt=(e,d,at)=>Object.assign(dress(e,d),{mutt:{mode:'idle',home:at,t:4,cd:0,sniff:0,foe:null,lie:0},ai:{path:[],nextPath:0,index:0}});
export const down=e=>e.mutt.mode==='hurt';
export const busy=e=>e.mutt.mode==='sic'||e.mutt.mode==='hold';
// How close he lets a stranger come: standing up straight and running is worst.
export function shy(d,p){const n=rankOf(d);if(n>=2)return 0;const quick=p.speed>4||p.attack==='shot',low=(p.duck||0)>.5;return n===0?quick?13:low?4:6.5:quick?7:0}
const go=(e,to,pace,solids,dt,stop=.5)=>{
 const d=to?Math.hypot(to[0]-e.x,to[1]-e.z):0;let v=[0,0];if(to&&d>stop)v=steer(e,to,solids,dt);e.pace=Math.max(1,pace);
 if(v[0]||v[1])look(e,direction(v[0],v[1]),dt);tickActor(e,dt,solids,{x:v[0],z:v[1]});return d<=stop+.15;
};
const look=(e,to,dt)=>{e.yaw+=clamp(Math.atan2(Math.sin(to-e.yaw),Math.cos(to-e.yaw)),-dt*8,dt*8)};
const still=(e,solids,dt)=>{e.pace=1;tickActor(e,dt,solids,{x:0,z:0})};
export const canSic=(e,d,foe)=>rankOf(d)>=3&&d.with&&!down(e)&&!busy(e)&&!(e.mutt.cd>0)&&foe?.health>0&&foe.craft!=='mortar'&&!foe.afloat&&!foe.perch&&foe.y<1.6&&Math.hypot(foe.x-e.x,foe.z-e.z)<SEND+8;
export function sic(e,foe){Object.assign(e.mutt,{mode:'sic',foe,t:0,bit:0});e.ai.path=[];e.ai.nextPath=0}
// Sent round the far side of an animal so that it bolts towards the hunter.
export const canFlush=(e,d,a)=>rankOf(d)>=2&&d.with&&!down(e)&&!busy(e)&&!(e.mutt.cd>0)&&a?.state!=='dead'&&a.kind!=='yacare'&&Math.hypot(a.x-e.x,a.z-e.z)<52;
export function flush(e,a,p){const x=a.x-p.x,z=a.z-p.z,d=Math.hypot(x,z)||1,s=(e.x-p.x)*z-(e.z-p.z)*x>0?1:-1;Object.assign(e.mutt,{mode:'flush',prey:a,t:0,leg:0,round:[[a.x+s*z/d*6,a.z-s*x/d*6],[a.x+x/d*6,a.z+z/d*6]]});e.ai.path=[];e.ai.nextPath=0}
export function heel(e){if(down(e))return;Object.assign(e.mutt,{mode:'idle',foe:null,t:0});e.ai.path=[]}
export function mend(e){if(!down(e))return false;e.health=Math.round(e.maxHP*.6);e.mutt.mode='idle';e.mutt.tended=false;heel(e);return true}
// One step. "ctx": player, solids, foes, food on the ground, whether he sits,
// whether there is fighting. Returns a word when something happened.
export function tickMutt(e,d,{p,solids,dt,foes=[],food=null,loot=[],prey=[],scare=()=>{},hot=false,home=null,bite=()=>{},r=Math.random}){
 const m=e.mutt,n=rankOf(d),gap=Math.hypot(e.x-p.x,e.z-p.z);m.cd=Math.max(0,m.cd-dt);m.sniff=Math.max(0,m.sniff-dt);e.pose='';
 if(m.mode==='hurt'){e.health=1;e.pose='lie';still(e,solids,dt);if(!m.tended)m.t+=dt;return m.t>LIMP?'home':''}
 if(e.health<=0){Object.assign(m,{mode:'hurt',t:0,foe:null});e.health=1;return 'fell'}
 if(!hot)e.health=Math.min(e.maxHP,e.health+2*dt);
 // Sent at somebody: runs, bites and holds on for a moment.
 if(m.mode==='sic'){
  const f=m.foe;m.t+=dt;if(!f||f.health<=0||m.t>7||gap>45){heel(e);m.cd=4;return ''}
  go(e,[f.x,f.z],9.4,solids,dt,.7);if(Math.hypot(f.x-e.x,f.z-e.z)<1.25&&Math.abs(f.y-e.y)<1.1){m.mode='hold';m.t=0;m.bit=0;return 'grabbed'}return '';
 }
 if(m.mode==='hold'){
  const f=m.foe,hard=f?.chief||f?.hunter||f?.role==='boss'||f?.craft==='shield';m.t+=dt;if(!f||f.health<=0||m.t>(hard?.9:HOLD[n])||Math.hypot(f.x-e.x,f.z-e.z)>2.2){heel(e);m.cd=9;return 'loose'}
  look(e,direction(f.x-e.x,f.z-e.z),dt);if(!hard)f.stun=Math.max(f.stun||0,.25);if((m.bit-=dt)<=0){m.bit=.65;bite(e,f)}still(e,solids,dt);e.pose='tug';return '';
 }
 // Round the far side first, then straight at it; what is slow, he pins.
 if(m.mode==='flush'){
  const a=m.prey;m.t+=dt;if(!a||a.state==='dead'||m.t>11||gap>62||hot){heel(e);m.cd=6;return ''}const dist=Math.hypot(a.x-e.x,a.z-e.z);
  if(m.round.length){if(go(e,m.round[0],9.8,solids,dt,1.4)){m.round.shift();e.ai.path=[]}if(m.t>6.5||a.state==='flee')m.round=[];return ''}if(!m.leg)m.leg=1;
  if(m.leg===1){go(e,[a.x,a.z],9.8,solids,dt,.6);if(dist<8||m.t>7.5){m.leg=2;scare(a,e.x,e.z);return 'flushes'}return ''}
  go(e,[a.x,a.z],9.4,solids,dt,.6);if(dist<1.2&&n>=3&&(a.kind==='carpincho'||a.kind==='nandu')){a.pinned=HOLD[n];heel(e);m.cd=12;return 'pins'}if(m.t>9.5){heel(e);m.cd=6}return '';
 }
 // Food before anything, once whoever left it has stepped back.
 if(food&&!hot&&(n>=2||gap>0)){
  const room=n===0?6:n===1?2.4:0,far=Math.hypot(food.x-p.x,food.z-p.z),dist=Math.hypot(food.x-e.x,food.z-e.z);
  if(far>=room&&dist<30){m.mode='food';if(dist<.62){look(e,direction(food.x-e.x,food.z-e.z),dt);still(e,solids,dt);e.pose='eat';food.k=Math.min(1,(food.k||0)+dt/EAT);return food.k>=1&&!food.done?(food.done=true,'ate'):''}go(e,[food.x,food.z],n<1?1.7:3,solids,dt,.45);return ''}
 }
 if(!m.held)m.near=false;const keep=shy(d,p);
 if(keep&&gap<keep||m.mode==='away'&&n<2&&gap<keep+6){
  if(m.mode!=='away'||!m.goal||Math.hypot(m.goal[0]-e.x,m.goal[1]-e.z)<.8){m.mode='away';m.goal=null;const at=Math.atan2(e.z-p.z,e.x-p.x);for(const s of [0,.6,-.6,1.2,-1.2,1.9,-1.9]){const x=e.x+Math.cos(at+s)*6,z=e.z+Math.sin(at+s)*6;if(!blocked(solids,x,z,.12,.4)){m.goal=[x,z];break}}}
  go(e,m.goal,gap<keep?6.2:3.2,solids,dt);return '';
 }
 if(m.held){m.mode='idle';if(gap>.95&&!m.near){go(e,[p.x,p.z],1.5,solids,dt,.88);return ''}m.near=true;look(e,direction(p.x-e.x,p.z-e.z),dt);still(e,solids,dt);e.pose='sit';return ''}
 if(d.with){
  // The nose: people first, then whatever lies about.
  if(m.mode==='point'){m.t+=dt;look(e,direction(m.at[0]-e.x,m.at[1]-e.z),dt);still(e,solids,dt);if(m.t>2.4||hot||gap>12)m.mode='idle';return ''}
  if(m.mode==='find'){m.t+=dt;const c=m.loot;if(hot||m.t>16||!loot.includes(c)||Math.hypot(c.x-p.x,c.z-p.z)>38){m.mode='idle';m.loot=null}else{if(go(e,[c.x,c.z],4.6,solids,dt,1.1)){look(e,direction(c.x-e.x,c.z-e.z),dt);e.pose='sit'}if(gap<2.6&&Math.hypot(c.x-e.x,c.z-e.z)<1.6)m.mode='idle';return ''}}
  // A trail: he goes ahead, waits to be followed and stands still in front of it.
  m.nose=Math.max(0,(m.nose??25)-dt);
  if(m.mode==='track'){
   const a=m.prey,dist=Math.hypot(a.x-e.x,a.z-e.z);m.t+=dt;if(hot||m.t>70||a.state==='dead'||a.state==='flee'||gap>42){m.mode='idle';m.prey=null}
   else{if(dist<11.5){look(e,direction(a.x-e.x,a.z-e.z),dt);still(e,solids,dt);e.pose=gap>7?'sit':'';if(!m.marked){m.marked=true;m.t=30;return 'marks'}return ''}
    if(gap>11){look(e,direction(p.x-e.x,p.z-e.z),dt);still(e,solids,dt);return ''}go(e,[a.x,a.z],clamp(p.speed*1.15+.8,1.8,5),solids,dt,11);return ''}
  }
  if(!hot&&!m.nose&&n>=2&&p.speed<4.4&&!foes.some(f=>f.health>0&&Math.hypot(f.x-e.x,f.z-e.z)<40)){
   m.nose=8;const a=prey.filter(a=>a.state!=='dead'&&a.state!=='flee'&&a.kind!=='yacare'&&a.y>-.3&&Math.hypot(a.x-e.x,a.z-e.z)<SCENT[n]&&Math.hypot(a.x-e.x,a.z-e.z)>14).sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z))[0];
   if(a){m.nose=TRACK;Object.assign(m,{mode:'track',prey:a,t:0,marked:false});return 'tracks'}
  }
  if(!hot&&!m.sniff){
   m.sniff=.5;const near=foes.filter(f=>f.health>0&&f.craft!=='mortar'&&!f.afloat&&!(m.smelt??=new WeakSet()).has(f)&&Math.hypot(f.x-e.x,f.z-e.z)<(n>=3?34:24)).sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z));
   if(near.length){const all=near.filter(f=>Math.hypot(f.x-near[0].x,f.z-near[0].z)<16);for(const f of all)m.smelt.add(f);Object.assign(m,{mode:'point',t:0,at:[near[0].x,near[0].z],smells:all,sniff:6});return 'smells'}
   if(n>=4&&!(m.bored>0)&&p.speed<4){const c=loot.filter(c=>!(m.told??=new WeakSet()).has(c)&&Math.abs(c.y-e.y)<.6&&Math.hypot(c.x-p.x,c.z-p.z)>5&&Math.hypot(c.x-p.x,c.z-p.z)<24).sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z))[0];if(c){m.told.add(c);m.bored=90;Object.assign(m,{mode:'find',t:0,loot:c});return 'finds'}}
  }
  m.bored=Math.max(0,(m.bored||0)-dt);
  // Beside his left knee, on the move; sitting or lying down when he stops.
  if(p.speed>.8)m.heading=Math.atan2(p.vx,-p.vz);const h=m.heading??=p.yaw,to=[p.x+Math.sin(h-2.1)*1.7,p.z-Math.cos(h-2.1)*1.7],away=Math.hypot(to[0]-e.x,to[1]-e.z);
  if(away>(m.going?.5:1.5)){m.going=true;m.lie=0;m.mode='follow';go(e,to,clamp(1.2+away*1.7,1.6,hot?7:9.8),solids,dt,.4);return ''}
  m.going=false;m.mode='idle';m.lie+=dt;still(e,solids,dt);if(m.lie>2)e.pose=m.lie>16||p.seat||(p.low||0)>.5?'lie':'sit';return '';
 }
 // On his own: home if he has one, the bank if not.
 const at=home||m.home;m.t-=dt;if(m.mode!=='roam')m.mode='idle';
 if(m.mode==='idle'){m.lie+=dt;still(e,solids,dt);if(m.lie>1.5)e.pose=home?'lie':'sit';if(n<2&&gap<14)look(e,direction(p.x-e.x,p.z-e.z),dt);if(m.t<=0){const a=r()*6.283,q=home?1+r()*3:2+r()*7,g=[at[0]+Math.cos(a)*q,at[1]+Math.sin(a)*q];m.t=home?20+r()*25:6+r()*8;if(!blocked(solids,g[0],g[1],.12,.4)){m.mode='roam';m.goal=g;m.run=0}}}
 else{m.lie=0;m.run+=dt;if(go(e,m.goal,Math.hypot(at[0]-e.x,at[1]-e.z)>16?4:1.5,solids,dt)||m.run>14)m.mode='idle'}
 return '';
}
