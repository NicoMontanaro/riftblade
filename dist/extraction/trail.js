// The way back. What the operator carries is worth something to others, his
// boots leave tracks, and somebody knows how to read them. Water wipes the
// tracks out, and a load can be hidden in the bush to come back for it.
import {isBag} from './bond.js?v=153';
import {gear,blank,STACK} from './inventory.js?v=153';
const units=l=>Object.values(l||{}).reduce((n,v)=>n+v,0),price={common:4,rare:14,epic:28};
export const worth=run=>(run?.cargo||[]).reduce((n,c)=>n+units(c.loot)+(c.gear?price[gear[c.gear]?.rarity]||4:0)+(c.mod?16:0),0);
export const tiers=[0,24,55,95],names=['LIVIANA','TENTADORA','VALIOSA','UN TESORO'];
export const tierOf=n=>tiers.findLastIndex(v=>n>=v);
export const haulXP=tier=>40*tier;
// ---- Tracks
export const STEP=5,LIFE=170;
export const freshTrail=()=>({marks:[],serial:0,wait:55,ambush:75,tier:0,lost:0,hush:0});
export function layTracks(t,p,dt,{rain=0,tracks=1}={}){
 const life=LIFE*tracks*(1-.45*rain);for(const m of t.marks)m.age+=dt/life;while(t.marks.length&&t.marks[0].age>=1)t.marks.shift();
 if(p.wet>.18){t.wet=true;return}
 if(!p.grounded||p.y>1.2)return;const last=t.marks.at(-1);if(last&&!t.wet&&Math.hypot(p.x-last.x,p.z-last.z)<STEP)return;
 t.marks.push({x:p.x,z:p.z,id:++t.serial,age:0,cut:!!t.wet&&!!last});t.wet=false;
}
// Where a tracker goes next: from one mark to the following one. An ordinary
// patrol gives up at the water; a real tracker looks for the way out of it.
export function follow(t,e,dt){
 const f=e.tracking;if(!f)return null;
 if(e.ai.seen||e.ai.memory>0){f.met=true;f.stuck=0;e.trail=null;return null}
 // After contact, or once the track has faded, take up the freshest nearby.
 if(f.met||!t.marks.some(m=>m.id===f.at)){
  const near=t.marks.filter(m=>m.id>=f.at&&Math.hypot(m.x-e.x,m.z-e.z)<(f.good?26:15)).at(-1);f.met=false;
  if(near){f.at=near.id;f.stuck=0}
 }
 const i=t.marks.findIndex(m=>m.id===f.at),m=t.marks[i];
 if(m&&Math.hypot(m.x-e.x,m.z-e.z)>1.9){f.stuck=(f.stuck||0)+dt;if(f.stuck>25)return lose(e);e.trail=[m.x,m.z];return e.trail}
 const next=m&&t.marks[i+1];e.trail=null;
 if(next&&!next.cut){f.at=next.id;f.stuck=0;f.search=0;return e.trail=[next.x,next.z]}
 if(m&&!next&&!t.wet){f.search=0;return null}
 f.search=(f.search||0)+dt;
 if(next&&f.good&&f.search>7&&Math.hypot(next.x-m.x,next.z-m.z)<38){f.at=next.id;f.search=0;return e.trail=[next.x,next.z]}
 return f.search>(f.good?24:11)?lose(e):null;
}
function lose(e){e.tracking=null;e.trail=null;e.march=false;e.ai.home=[e.x,e.z];return null}
export const chasing=foes=>foes.filter(e=>e.health>0&&e.tracking);
// ---- Who comes, and when
const pause=[1e9,130,95,68];
export function pursuitDue(t,tier,dt,{safe=false,busy=false}={}){
 t.tier=tier;if(!tier||safe)return false;t.wait-=dt*(tier>2?1.25:1);
 if(t.wait>0||busy)return false;t.wait=pause[tier];return true;
}
// They step onto the track some way behind, never in sight.
export function trackEntry(t,p,spotsAt,seen){
 for(let i=t.marks.length-1;i>=0;i--){const m=t.marks[i],d=Math.hypot(m.x-p.x,m.z-p.z);if(d<44||d>82||seen(m.x,m.z)&&d<60)continue;const spots=spotsAt(m.x,m.z);if(spots.length>=3)return {spots,at:m.id}}
 return null;
}
export const party=tier=>tier>2?['elite','scout','elite','patrol']:tier>1?['elite','scout','patrol']:['patrol','scout','patrol'];
// Between the operator and home, close enough to fall into it.
export function ambushAt(p,home,{spotsAt,seen,dry},r=Math.random){
 const dx=home[0]-p.x,dz=home[1]-p.z,far=Math.hypot(dx,dz);if(far<95)return null;
 for(let i=0;i<14;i++){
  const d=46+r()*16,side=(r()-.5)*26,x=p.x+dx/far*d-dz/far*side,z=p.z+dz/far*d+dx/far*side;
  if(!dry(x,z)||seen(x,z))continue;const spots=spotsAt(x,z);if(spots.length>=3&&spots.every(([a,b])=>dry(a,b)&&Math.hypot(a-p.x,b-p.z)>32))return {x,z,spots};
 }
 return null;
}
// ---- Trackers with a name. They remember.
export const hunters=[
 {id:'corvo',title:'Corvo, el rastreador',weapon:'rifle',gun:'carbine',gear:'poncho',line:'CORVO ENCONTRÓ TUS HUELLAS'},
 {id:'dosdedos',title:'Dos Dedos',weapon:'katana',gear:'coleto',line:'DOS DEDOS ANDA ATRÁS TUYO'},
 {id:'sombra',title:'La Sombra',weapon:'rifle',gun:'smg',gear:'canana',line:'LA SOMBRA TE PISA LOS TALONES'},
 {id:'zurdo',title:'El Zurdo Brandt',weapon:'rifle',gun:'carbine',gear:'morral',line:'EL ZURDO BRANDT LEYÓ TU RASTRO'}
];
export const hunterOf=id=>hunters.find(h=>h.id===id);
export const TOP=5;
export function normalizeHunters(raw,clock){
 const out={};for(const {id} of hunters){const v=raw&&typeof raw==='object'?raw[id]:null,n=k=>Number.isFinite(v?.[k])?v[k]:0;out[id]={grudge:Math.max(0,Math.min(TOP,Math.floor(n('grudge')))),until:Math.max(0,Math.min(clock+7200,n('until')))}}return out;
}
// The one with the greatest score to settle comes first.
export function nextHunter(w){const free=hunters.filter(h=>w.hunters[h.id].until<=w.clock);return free.sort((a,b)=>w.hunters[b.id].grudge-w.hunters[a.id].grudge)[0]||null}
export function arm(e,h,grudge){
 const hp=205+34*grudge;return Object.assign(e,{hunter:h.id,role:'elite',title:h.title,level:4+Math.min(2,grudge),health:hp,maxHP:hp,armor:40+8*grudge,weapon:h.weapon,gun:h.gun||'carbine',bladeDamage:24+2*grudge,rifleDamage:11+grudge,rank:6+2*grudge,outfit:'irregular'});
}
export const settleHunter=(w,id,won)=>{const v=w.hunters[id];if(won){v.until=w.clock+5400;v.grudge=Math.max(0,v.grudge-1)}else{v.until=w.clock+900;v.grudge=Math.min(TOP,v.grudge+1)}return v};
export const hunterReward=(e,id)=>{const g=hunterOf(e.hunter).gear;return {id,name:gear[g].name,gear:g,size:2,rarity:gear[g].rarity,ammo:18,grenades:1,loot:{metal:5,circuits:4,supplies:4}}};
// ---- Hidden loads
export const HOLES=3;
const clean=i=>i&&typeof i==='object'&&i.id&&(!i.gear||gear[i.gear]);
export const normalizeStash=raw=>(Array.isArray(raw)?raw:[]).filter(s=>s&&[s.x,s.y,s.z].every(Number.isFinite)&&Array.isArray(s.items)).map(s=>({id:String(s.id),x:s.x,y:s.y,z:s.z,items:s.items.filter(clean).slice(0,60)})).filter(s=>s.items.length).filter((s,i,l)=>l.filter(v=>isBag(v)===isBag(s)).indexOf(s)<(isBag(s)?4:HOLES));
export const holes=w=>w.stash.filter(s=>!isBag(s)).length;
export function whyNot(w,p,{alert=0,taken=false,camp=false}={}){
 if(alert>1)return 'TE ESTÁN BUSCANDO · PRIMERO PERDELOS';if(taken||camp)return 'ACÁ LA ENCUENTRAN · BUSCÁ EL MONTE';if(p.wet>.12||!p.grounded||p.y>.9)return 'HACE FALTA TIERRA FIRME';
 if(holes(w)>=HOLES&&!holeNear(w,p))return 'YA TENÉS '+HOLES+' ESCONDITES';return '';
}
const holeNear=(w,p)=>w.stash.find(s=>!isBag(s)&&Math.hypot(s.x-p.x,s.z-p.z)<3);
export function hide(w,p,run,id=null){
 const items=run.cargo.filter(c=>!id||c.id===id);if(!items.length)return null;
 let s=holeNear(w,p);if(!s){if(holes(w)>=HOLES)return null;s={id:'zulo-'+Math.round(w.clock*60),x:p.x,y:p.y,z:p.z,items:[]};w.stash.push(s)}
 for(const c of items){const heap=s.items.find(i=>i.id==='materiales');if(c.id==='materiales'&&heap){for(const k in c.loot)heap.loot[k]=(heap.loot[k]||0)+c.loot[k];heap.size=Math.ceil(units(heap.loot)/STACK)}else s.items.push({...c,id:c.id==='materiales'?c.id:s.id+'-'+s.items.length+'-'+c.id.slice(-12),loot:{...blank(),...c.loot}})}
 run.cargo=run.cargo.filter(c=>!items.includes(c));return s;
}
// Takes what fits; loose materials can come in parts.
export function unhide(w,id,run,room){
 const s=w.stash.find(v=>v.id===id);if(!s)return null;let n=0;
 for(const i of [...s.items]){
  if(!i.gear&&!i.mod&&units(i.loot)){
   let heap=run.cargo.find(c=>c.id==='materiales');
   for(const k in i.loot)while(i.loot[k]>0&&room(run,{id:'x',size:1,loot:{[k]:1}})){if(!heap)run.cargo.push(heap={id:'materiales',name:'Materiales',size:1,rarity:'common',ammo:0,loot:blank()});heap.loot[k]++;i.loot[k]--;n++}
   if(heap)heap.size=Math.ceil(units(heap.loot)/STACK);if(!units(i.loot))s.items.splice(s.items.indexOf(i),1);else i.size=Math.ceil(units(i.loot)/STACK);
  }else if(room(run,i)){run.cargo.push(i);s.items.splice(s.items.indexOf(i),1);n++}
 }
 const left=s.items.length;if(!left)w.stash.splice(w.stash.indexOf(s),1);return {n,left};
}
