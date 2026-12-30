// What grows between rider and horse, and what the horse carries. The bond
// belongs to that horse: losing him starts it over with the next. Pure rules.
import {stableOf} from './stables.js?v=150';
import {used,room,collect,blank,gear} from './inventory.js?v=150';
export const ranks=[{at:0,name:'ARISCO'},{at:60,name:'MANSO'},{at:180,name:'COMPAÑERO'},{at:400,name:'LEAL'}];
export const TOP=ranks.at(-1).at,METRES=45,REST=240,CARE={feed:{gain:14,time:2.2,heal:45},brush:{gain:8,time:2.6,heal:0},pat:{gain:0,time:1.3,heal:0}};
const num=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;
export const rankOf=o=>{const b=o?.bond||0;let n=0;while(ranks[n+1]&&b>=ranks[n+1].at)n++;return n};
export const rankName=o=>ranks[rankOf(o)].name;
export const toNext=o=>{const n=ranks[rankOf(o)+1];return n?Math.ceil(n.at-(o.bond||0)):0};
// Leather he worked himself goes on whichever horse he rides.
let tack=0;export const setTack=n=>{tack=n||0};
export const bagSize=o=>4+2*rankOf(o)+(stableOf(o.from)?.bags||0)+tack;
// Used to him, a horse lasts longer, breathes better and keeps his nerve.
export const gifts=(s,o)=>{const n=rankOf(o);return {life:Math.round(s.life*(1+.08*n)),lungs:Math.round(s.lungs*(1+.10*n)),nerve:Math.round(s.nerve*(1+.18*n)),call:1+.25*n,loyal:n>=2}};
export const freshBond=()=>({bond:0,fed:0,brushed:0,items:[]});
const clean=i=>i&&typeof i==='object'&&i.id&&(!i.gear||gear[i.gear]);
export const normalizeBond=(o,clock=Infinity)=>({bond:num(o.bond,0,TOP,0),fed:num(o.fed,0,clock+REST,0),brushed:num(o.brushed,0,clock+REST,0),items:(Array.isArray(o.items)?o.items:[]).filter(clean).slice(0,40)});
// True when he reaches the next step.
export function grow(o,n){const was=rankOf(o);o.bond=Math.min(TOP,(o.bond||0)+n);return rankOf(o)>was}
export const ride=(o,metres)=>grow(o,metres/METRES);
// ---- Care: food when hungry and there is some, then the brush, then a pat.
const larder=(...lists)=>lists.map(l=>l?.find(c=>c.loot?.supplies>0&&!c.gear&&!c.mod)).find(Boolean);
export const needs=(o,clock,run)=>o.fed<=clock&&larder(o.items,run?.cargo)?'feed':o.brushed<=clock?'brush':'pat';
export function care(o,kind,clock,run){
 if(kind==='feed'){const lists=[o.items,run?.cargo],c=larder(...lists);if(!c)return null;c.loot.supplies--;tidy(o.items);if(run)tidy(run.cargo);o.fed=clock+REST}else if(kind==='brush')o.brushed=clock+REST;
 return {...CARE[kind],up:grow(o,CARE[kind].gain)}}
// One ration out of whatever he carries, loose.
export function ration(list){const c=larder(list);if(!c)return false;c.loot.supplies--;tidy(list);return true}
export const hasRation=list=>!!larder(list);
const units=c=>Object.values(c.loot||{}).reduce((a,b)=>a+b,0);
function tidy(list){const i=list?.findIndex(c=>c.id==='materiales')??-1;if(i<0)return;if(!units(list[i]))list.splice(i,1);else list[i].size=Math.ceil(units(list[i])/12)}
// ---- Saddlebags, counted like the backpack
const asRun=(o,run)=>({cargo:o.items,capacity:bagSize(o),got:run?.got||[],closed:false});
export const bagUsed=o=>used({cargo:o.items});
export const bagRoom=(o,item)=>room(asRun(o),item);
export function bagIt(o,run,item){run.got||=[];return collect(asRun(o,run),item)}
// Everything from one list into another, loose materials in one heap.
export function pour(list,items){for(const i of items){const heap=i.id==='materiales'&&list.find(c=>c.id==='materiales');if(heap){for(const k in i.loot)heap.loot[k]=(heap.loot[k]||0)+i.loot[k];heap.size=Math.ceil(units(heap)/12)}else list.push(i)}return list}
// If he is lost, the bags stay where he was.
export function spill(w,at){const o=w.horse;if(!o?.items?.length)return null;const id='alforjas-'+Math.round(w.clock*60),s={id,x:at.x,y:at.y||0,z:at.z,items:o.items.map((c,n)=>({...c,id:c.id==='materiales'?c.id:id+'-'+n+'-'+String(c.id).slice(-12),loot:{...blank(),...c.loot}}))};o.items=[];w.stash.push(s);return s}
export const isBag=s=>String(s.id).startsWith('alforjas-');
