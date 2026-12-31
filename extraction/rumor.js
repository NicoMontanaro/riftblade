// What people tell each other over a mate. Every rumour is true: it is made
// from what the province holds at that moment, and it changes something real.
// One at a time; the next one takes a while.
import {places,placeOf} from './territory.js?v=165';
import {chiefs} from './chiefs.js?v=165';
import {JAIL,FUEL,held,fuelOut} from './cellars.js?v=165';
import {campSites} from './camps.js?v=165';
export const LAST={entierro:1500,jefe:1200,convoy:260,preso:1500,nafta:1800},PAUSE=480,LEAD=110,kinds=Object.keys(LAST);
const dirs=['al norte','al noreste','al este','al sudeste','al sur','al sudoeste','al oeste','al noroeste'];
export const toward=(a,b)=>dirs[(Math.round(Math.atan2(b.x-a.x,a.z-b.z)/(Math.PI/4))+8)%8];
const pick=(list,r)=>list[Math.floor(r()*list.length)%list.length];
const nice=s=>s.toLowerCase().replace(/(^|\s)(\p{L})(?=\p{L}{2})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/ (Del|De|La|Las|Los|El) /g,m=>m.toLowerCase());
export function normalizeRumor(raw,w){
 const r=raw&&typeof raw==='object'?raw:{},a=r.active,ok=a&&kinds.includes(a.kind)&&[a.x,a.z,a.until].every(Number.isFinite)&&a.until>w.clock&&typeof a.label==='string'&&(a.kind!=='jefe'||chiefs.some(c=>c.id===a.id));
 return {active:ok?{kind:a.kind,id:String(a.id||''),x:a.x,z:a.z,until:Math.min(a.until,w.clock+LAST[a.kind]),label:a.label.slice(0,60),who:String(a.who||'').slice(0,30)}:null,next:Number.isFinite(r.next)?Math.max(0,Math.min(r.next,w.clock+PAUSE)):0,turn:Number.isFinite(r.turn)?Math.max(0,Math.floor(r.turn))%kinds.length:0};
}
const makers={
 // Boxes the neighbours hid by the water when all this began.
 entierro(w,{shores=[],from,r}){
  const free=shores.filter(s=>Math.hypot(s.x-from.x,s.z-from.z)>45&&!places.some(p=>!w.places[p.id].free&&Math.hypot(p.x-s.x,p.z-s.z)<34));if(!free.length)return null;
  // The nearest few: worth the walk, not a journey across the province.
  const s=pick(free.sort((a,b)=>Math.hypot(a.x-from.x,a.z-from.z)-Math.hypot(b.x-from.x,b.z-from.z)).slice(0,6),r);
  return {id:'rumor',x:s.x,z:s.z,label:'Caja enterrada',say:`Cuando entró esta gente, los de la costa enterraron una caja junto a una caña de pescar. Queda ${toward(from,s)}. Te la marco.`};
 },
 // A chief away from his walls: whoever gets him there opens the place.
 jefe(w,{camps=[],from,r,spot=(x,z)=>[x,z]}){
  const sites=camps.filter(c=>c.occupied&&!c.cleared&&!(w.camps[c.id]>w.clock)).map(c=>campSites.find(s=>s.id===c.id)).filter(s=>s&&!s.water),away=chiefs.filter(c=>w.places[c.id]&&!w.places[c.id].free&&!(w.dead['j:'+c.id]>w.clock));
  if(!sites.length||!away.length)return null;const near=away.sort((a,b)=>a.level-b.level).slice(0,3),c=pick(near,r),s=pick(sites,r),at=spot(s.x,s.z);if(!at)return null;
  return {id:c.id,x:at[0],z:at[1],label:c.title+' fuera de su cuartel',say:`${c.title} no está en ${nice(placeOf(c.id).name)}. Lo vieron en ${nice(s.name)}, ${toward(from,s)}, con poca gente. Si cae ahí, su cuartel queda sin jefe.`};
 },
 // A truck that has not left yet: time to choose where to wait for it.
 convoy(w,{route,r}){
  if(w.road?.convoy||w.road?.plan)return null;const taken=places.filter(p=>!w.places[p.id].free);
  for(let i=0;i<10&&taken.length>1;i++){const a=pick(taken,r),b=pick(taken,r);if(a===b)continue;const v=route(a.id,b.id);if(!v)continue;
   return {id:a.id+'>'+b.id,plan:{from:a.id,to:b.id},x:v.x,z:v.z,label:'Paso del convoy',say:`Están cargando un camión en ${nice(a.name)} para ${nice(b.name)}. Te marco por dónde pasa: llegá antes y esperalo.`};}
  return null;
 },
 // Two that lead below the ground: somebody locked up, and what feeds the launch.
 preso(w,{from}){return held(w)?{id:'preso',x:226,z:-40.8,label:'Preso en el sótano del casco',say:`Se llevaron a uno de los nuestros. Lo tienen en un sótano, abajo del galpón del Casco, ${toward(from,JAIL)}. La llave la lleva el carcelero.`}:null},
 nafta(w,{from}){return fuelOut(w)?null:{id:'nafta',x:6,z:175,label:'Nafta de la lancha',say:`La nafta de la lancha la guardan en la bodega del Astillero, ${toward(from,FUEL)}. Sin nafta no patrulla nadie el río.`}}
};
// Told by somebody who has seen it, in place of whatever was being said.
export function reveal(w,who,kind,ctx){const m=makers[kind](w,{...ctx,r:Math.random});if(!m)return null;const {say,plan,...rest}=m;w.rumor.active={kind,...rest,who,until:w.clock+LAST[kind]};if(plan){w.road.plan=plan;w.road.next=w.clock+LEAD}return {...w.rumor.active,say}}
export const ready=w=>!w.rumor.active&&w.clock>=w.rumor.next;
export function tell(w,who,ctx){
 if(!ready(w))return null;const r=ctx.r||Math.random;
 for(let i=0;i<kinds.length;i++){
  const at=(w.rumor.turn+i)%kinds.length,kind=kinds[at],m=makers[kind](w,{...ctx,r});if(!m)continue;
  const {say,plan,...rest}=m;w.rumor.active={kind,...rest,who,until:w.clock+LAST[kind]};w.rumor.turn=(at+1)%kinds.length;
  if(plan){w.road.plan=plan;w.road.next=w.clock+LEAD}
  return {...w.rumor.active,say};
 }
 return null;
}
export function settle(w){const a=w.rumor.active;w.rumor.active=null;w.rumor.next=w.clock+PAUSE-60*(w.watch||0);return a}
export const expire=w=>w.rumor.active&&w.clock>=w.rumor.active.until?settle(w):null;
// Where a chief is instead of at home, if somebody saw him.
export const chiefAway=(w,id)=>{const a=w.rumor?.active;return a?.kind==='jefe'&&a.id===id?a:null};
export const box=a=>a?.kind==='entierro'?{id:'rumor',name:'Caja enterrada',x:a.x,y:0,z:a.z,size:2,rarity:'epic',loot:{metal:8,circuits:6,supplies:5},ammo:36,grenades:2}:null;
// A mark is a promise: whoever it names has to be there. Called once a second.
// out of sight he is simply there; with somebody watching the spot he comes in
// on foot; seen at home, the mark goes to him. Returns what was done.
export const NEAR=75,HIDE=40;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function bring(w,foes,p,{make,way,free=()=>true,seen=()=>false}={}){
 const a=w.rumor.active;if(a?.kind!=='jefe')return '';
 if(w.places[a.id]?.free)return 'free';if(w.dead['j:'+a.id]>w.clock)return 'dead';
 const tag=a.id+'|'+a.until;let e=foes.find(e=>e.chief===a.id&&e.health>0);
 if(e?.told===tag){if(e.arrive&&gap(e,p)>110&&gap(e.arrive.home,p)>NEAR){put(e,e.arrive.home,e.arrive.home)}if(e.arrive||gap(e,a)>9){a.x=e.x;a.z=e.z}return ''}
 const spot={x:a.x,z:a.z},there=e&&gap(e,spot)<12,close=e&&!there&&gap(e,p)<HIDE;
 if(close){e.told=tag;a.x=e.x;a.z=e.z;return 'home'}
 // Far from everything, or already waiting there and not on top of him.
 if(gap(p,spot)>=(there?14:NEAR)||there&&!e.fresh){e??=make?.();if(!e)return '';put(e,spot,spot);e.told=tag;return 'there'}
 let best=null;for(let ring=48;ring<=66&&!best;ring+=9)for(let i=0;i<12;i++){const t=i*Math.PI/6,q={x:p.x+Math.cos(t)*ring,z:p.z+Math.sin(t)*ring};if(!free(q.x,q.z)||seen(q.x,q.z))continue;const v=way(q,spot);if(v&&v.len<150&&(!best||v.len<best.v.len))best={q,v}}
 if(!best)return '';e??=make?.();if(!e)return '';put(e,best.q,spot);e.told=tag;e.arrive={way:best.v,s:0,home:spot};e.marching='llega';a.x=e.x;a.z=e.z;return 'comes';
}
function put(e,at,home){Object.assign(e,{x:at.x,z:at.z,y:0,vx:0,vz:0,fresh:false,trail:null,arrive:null,marching:'',stroll:0});if(e.ai)Object.assign(e.ai,{home:[home.x,home.z],path:[],nextPath:0,last:null,memory:0,seen:false,post:null})}
// His walk in, frame by frame. A fight ends it: from there on he thinks for himself.
export function walkIn(foes,dt,along){
 for(const e of foes){const t=e.arrive;if(!t)continue;
  if(e.health<=0||e.ai.seen||e.ai.memory>0||t.s>=t.way.len-1.2){e.arrive=e.trail=null;e.marching='';e.stroll=0;if(e.health>0&&(e.ai.seen||e.ai.memory>0))e.ai.home=[e.x,e.z];continue}
  const [x,z]=along(t.way,t.s);if(Math.hypot(x-e.x,z-e.z)<3.2)t.s+=dt*1.9;e.trail=along(t.way,t.s+2.4);e.stroll=.5}
}
