// The living province: one clock that only runs while someone plays, a dozen
// places that change hands, and an occupier who never stops coming back.
// Freeing everything is not an ending: it raises the tide and brings a great
// offensive. Pure rules over the save; game.js spawns bodies from the events.
import {normalizeSaved} from './returned.js?v=165';
import {normalizeHabits} from './habits.js?v=165';
import {spend} from './inventory.js?v=165';
import {normalizeRoads,normalizeColumn} from './convoy.js?v=165';
import {zones} from './expanse.js?v=165';
import {normalizeStash,normalizeHunters} from './trail.js?v=165';
// Where the cloth is after hoisting for some seconds: the old one comes down
// during the first half and ours goes up during the second. Never past the top.
export function mastAt(time=0){const f=Math.max(0,Math.min(1,time/RAISE));return {height:1.4+5.9*Math.abs(1-f*2),ours:f>.5}}
export const RAISE=5,REACH=2.6,MAST=4.5,TOP=5;
import {spot} from './layout.js?v=165';
import {normalizeRumor} from './rumor.js?v=165';
import {normalizeStuds} from './stables.js?v=165';
import {normalizeHorse} from './horse.js?v=165';
import {normalizeBoats} from './canoe.js?v=165';
import {normalizeLaunch} from './launch.js?v=165';
export const posts=Object.fromEntries(Object.entries({pueblo:[0,-144],cuartel:[-99,-148],puerto:[103,-156],estancia:[-101,-32],barrio:[105,-40],fuerte:[0,-207],colonia:[-239,-96],casco:[198,-47],fluvial:[192,-153]}).map(([k,p])=>[k,spot(...p)]).concat([['obraje',[-135,97]],['arrocera',[156,86]],['astillero',[20,204]]]));
export const places=zones.filter(z=>posts[z.id]).map(z=>({id:z.id,name:z.name,level:z.level,x:posts[z.id][0],z:posts[z.id][1],zone:z}));
export const placeOf=id=>places.find(p=>p.id===id);
// Seconds of play before somebody takes a dead man's post, a box is refilled
// or a camp is occupied again.
export const BACK={foe:720,chief:1500,cache:900,camp:1080};
const num=(v,lo,hi,d=lo)=>Number.isFinite(+v)&&v!==null?Math.max(lo,Math.min(hi,+v)):d,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
export function normalizeWorld(save){
 const w=obj(save.world),clock=num(w.clock,0,1e9),timers=v=>Object.fromEntries(Object.entries(obj(v)).filter(([,t])=>Number.isFinite(t)&&t>clock&&t<clock+4000));
 const own=Object.fromEntries(places.map(({id})=>{const p=obj(obj(w.places)[id]);return [id,{free:p.free===true,level:Math.round(num(p.level,1,TOP)),grip:Math.round(num(p.grip,0,6)),guard:Math.round(num(p.guard,0,2)),store:num(p.store,0,1e4),held:Math.round(num(p.held,0,1e6))}]}));
 const a=obj(w.attack),attack=own[a.id]?.free&&Number.isFinite(a.until)?{id:a.id,until:Math.min(a.until,clock+700),great:!!a.great,...normalizeColumn(a)}:null;
 const pack=Array.isArray(w.pack?.items)&&[w.pack.x,w.pack.y,w.pack.z].every(Number.isFinite)?{x:w.pack.x,y:w.pack.y,z:w.pack.z,items:w.pack.items.filter(i=>i&&typeof i==='object'&&i.id).slice(0,60)}:null;
 const s=w.sortie,sortie=s&&[s.x,s.y,s.z,s.health].every(Number.isFinite)&&s.health>0&&s.run?.equipped&&Array.isArray(s.run.cargo)?s:null;
 // Saves from before the province grew keep their place next to each building.
 if(w.map!==2)for(const o of [pack,sortie])if(o)[o.x,o.z]=spot(o.x,o.z);
 save.world={map:2,clock,places:own,dead:timers(w.dead),taken:timers(w.taken),camps:timers(w.camps),under:timers(w.under),jailed:Math.round(num(w.jailed,0,99)),saved:normalizeSaved(w.saved,clock,Math.round(num(w.jailed,0,99))),attack,next:num(w.next,0,clock+1200,clock+420),queue:(Array.isArray(w.queue)?w.queue:[]).filter(id=>own[id]).slice(0,3),tide:Math.round(num(w.tide,0,20)),pack:pack?.items.length?pack:null,stash:normalizeStash(w.stash),hunters:normalizeHunters(w.hunters,clock),sortie,boats:normalizeBoats(w.boats),horse:normalizeHorse(w.horse,clock),studs:normalizeStuds(w.studs,clock),launch:normalizeLaunch(w.launch,clock),hearth:obj(w.hearth),fair:obj(w.fair)};save.world.road=normalizeRoads(w.road,save.world);save.world.habits=normalizeHabits(w.habits);save.world.rumor=normalizeRumor(w.rumor,save.world);return save;
}
export const freed=w=>places.filter(p=>w.places[p.id].free);
export const day=w=>1+Math.floor(w.clock/1800),epoch=w=>Math.floor(w.clock/1800);
export const strength=(w,id)=>w.tide+(w.places[id]?.grip||0);
export const absent=(w,key,zone)=>w.dead[key]>w.clock||!!w.places[zone]?.free;
// A place can be raised once its chief is down and most of the garrison too.
export function siege(w,id,foes,total){
 const alive=foes.filter(e=>e.health>0&&e.zone===id),chief=alive.some(e=>e.chief),left=Math.max(0,alive.length-Math.floor(total*.3));
 return {chief,left,ready:!w.places[id].free&&!chief&&!left};
}
export function liberate(w,id){
 const p=w.places[id];if(p.free)return null;Object.assign(p,{free:true,level:1,store:0});
 if(w.next<w.clock+240)w.next=w.clock+240;
 if(freed(w).length<places.length)return {type:'free',id};
 // All of them: the occupier throws everything he has, stronger than before.
 w.tide=Math.min(20,w.tide+1);w.queue=['fuerte',...places.map(p=>p.id).filter(v=>v!=='fuerte').sort((a,b)=>w.places[a].held-w.places[b].held).slice(0,2)];w.next=w.clock+180;
 return {type:'all',id};
}
function lose(w,id){const p=w.places[id];Object.assign(p,{free:false,store:0,guard:0,grip:Math.min(6,p.grip+1)});return {type:'lost',id}}
const pause=(w,r)=>Math.max(420,900-48*freed(w).length)+r()*240;
export const militia=(w,id)=>Math.max(.15,Math.min(.92,.48+.10*w.places[id].level+.09*(w.places[id].guard||0)-.03*Math.min(8,w.tide)));
export function settleAttack(w,won,r=Math.random){
 const a=w.attack;if(!a)return null;w.attack=null;w.next=w.clock+(w.queue.length?120:pause(w,r));
 if(!won)return lose(w,a.id);const p=w.places[a.id];p.held++;p.guard=Math.max(0,(p.guard||0)-1);return {type:'held',id:a.id};
}
// "fighting" stops the countdown: the outcome is then in the player's hands.
export function tickWorld(w,dt,{fighting=false,room=true,warning=240,r=Math.random}={}){
 w.clock+=dt;for(const p of Object.values(w.places))if(p.free)p.store=Math.min(8*p.level,p.store+dt/75*p.level**.5);
 if(w.attack){
  if(fighting){w.attack.until=Math.max(w.attack.until,w.clock+20);return null}
  if(w.clock<w.attack.until)return null;
  const home=settleAttack(w,r()<militia(w,w.attack.id),r);return {...home,away:true};
 }
 const own=freed(w);if(!own.length||w.clock<w.next||!room)return null;
 let id;while(w.queue.length&&!w.places[id]?.free)id=w.queue.shift();const great=!!w.places[id]?.free;
 if(!great)id=own[Math.floor(r()*own.length)%own.length].id;
 w.attack={id,until:w.clock+warning,great};return {type:'attack',id,great};
}
// What the neighbours put aside, and what it takes to rebuild further.
export function income(p){const n=Math.floor(p.store);return {metal:Math.ceil(n/2),circuits:Math.floor(n/4),supplies:Math.ceil(n/3)}}
export function collect(save,id){const p=save.world.places[id],got=income(p);if(!p.free||!Math.floor(p.store))return null;p.store-=Math.floor(p.store);for(const [k,n] of Object.entries(got))save.stock[k]=(save.stock[k]||0)+n;return got}
export const upkeep=p=>p.level>=TOP?null:{metal:4*p.level,circuits:p.level,supplies:5*p.level};
export function rebuild(save,id){const p=save.world.places[id],c=upkeep(p);if(!p.free||!c||!spend(save,c))return false;p.level++;return true}
export const deals=[{give:{metal:4},get:{circuits:2}},{give:{circuits:3},get:{metal:5}},{give:{supplies:4},get:{metal:4}},{give:{metal:4},get:{supplies:4}}];
export function trade(save,i){const d=deals[i];if(!d||!spend(save,d.give))return false;for(const [k,n] of Object.entries(d.get))save.stock[k]=(save.stock[k]||0)+n;return true}
// Falling leaves everything on the ground. One pack waits at a time.
export function leavePack(w,p,run,gear){
 const worn=Object.values(run.equipped||{}).filter(id=>id&&gear[id]&&!gear[id].free).map((id,i)=>({id:'worn-'+Math.round(w.clock)+'-'+i,name:gear[id].name,gear:id,size:2,rarity:gear[id].rarity,ammo:0,loot:{metal:0,circuits:0,supplies:0}}));
 const items=[...run.cargo.map((c,i)=>({...c,id:'pack-'+Math.round(w.clock)+'-'+i})),...worn];if(!items.length)return null;
 return w.pack={x:p.x,y:p.y,z:p.z,items};
}
export function takePack(w,run,room){let n=0;for(const i of [...w.pack.items])if(room(run,i)){run.cargo.push(i);w.pack.items.splice(w.pack.items.indexOf(i),1);n++}if(!w.pack.items.length)w.pack=null;return n}
export function snapshot(w,p,run,extra){w.sortie=JSON.parse(JSON.stringify({x:p.x,y:p.y,z:p.z,yaw:p.yaw,health:p.health,armor:p.armor,ammo:p.ammo,reserve:p.reserve,weapon:p.weapon,run,...extra}));return w.sortie}
