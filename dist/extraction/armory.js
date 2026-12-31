// The armoury of the camp: what he owns, where each piece hangs on the wall of
// the container, and what a weapon is worth with what it carries.
import {gear,slotOf} from './inventory.js?v=157';
import {arms} from './cadence.js?v=157';
import {fitWeapon,fitsOn,modIds,keyOf,wears} from './mods.js?v=157';
import {CAMP} from './safehouse.js?v=157';
import {plusOf} from './upgrades.js?v=157';
import {marksOf} from './excellence.js?v=157';
export const SLOTS=[['rifle','Largas'],['side','Cortas'],['blade','Machetes']];
export const has=(s,id)=>!!gear[id]&&(gear[id].free||s.gear?.[id]>0);
export const mine=(s,slot)=>Object.keys(gear).filter(id=>slotOf(gear[id])===slot&&has(s,id));
const card=(s,id)=>({id,slot:gear[id].slot,plus:plusOf(s,id),ex:marksOf(s,id).length>0,mods:gear[id].slot==='rifle'?keyOf(s,{...gear[id],id}):''});
export const viewOf=(s,id)=>has(s,id)?card(s,id):null;
// Everything that is neither on him nor on the bench hangs from the wall.
export function onWall(s,worn,eyed=''){
 const out=new Set([worn?.rifle,worn?.side,worn?.blade,eyed]);return SLOTS.flatMap(([slot])=>mine(s,slot)).filter(id=>!out.has(id)).map(id=>card(s,id));
}
// Two columns of long guns and one of short pieces. World coordinates of the
// middle of each, on the east side of the container.
export const WALL={x:CAMP.x-6.90,z:CAMP.z+.75,low:1.10,high:2.04,wide:3.5};
export const BENCH={x:CAMP.x-5.45,y:1.34,z:CAMP.z+.8};
export function places(list){
 const long=list.filter(v=>slotOf(gear[v.id])==='rifle'),short=list.filter(v=>slotOf(gear[v.id])!=='rifle'),out=new Map(),H=WALL.high-WALL.low;
 const rows=Math.max(6,Math.ceil(long.length/2));long.forEach((v,i)=>out.set(v.id,{x:WALL.x,y:WALL.high-Math.floor(i/2)*H/(rows-1),z:WALL.z+(i%2?-.10:1.10)}));
 const n=Math.max(6,short.length);short.forEach((v,i)=>out.set(v.id,{x:WALL.x,y:WALL.high-i*H/(n-1),z:WALL.z-1.18}));return out;
}
const spans={smg:.52,twins:.62,revolver:.26,shotgun:.92,bolt:1.16};
export const spanOf=id=>gear[id]?.slot==='blade'?.72:spans[gear[id]?.gun]||.90;
// The camera in front of the bench. `gap` is the free strip of the screen, from
// 0 to 1, between the buttons and the card: the whole weapon fits inside it.
export function benchView(id,aspect=1.78,gap=[.2,.66]){
 const room=Math.max(.24,gap[1]-gap[0]),view=2*Math.tan(Math.PI/10)*aspect,far=Math.max(.75,Math.min(4.1,spanOf(id)/(room*.82*view))),off=.5-(gap[0]+gap[1])/2;
 return {fitting:true,bench:true,actor:null,eye:[BENCH.x+far,BENCH.y+.10*far,BENCH.z-off*view*far],dir:[-1,-.10,0],fov:36};
}
const clamp=x=>Math.max(.04,Math.min(1,x));
export function worth(s,id,extra=null){
 const g=gear[id];if(!g)return [];
 if(g.slot==='blade'){const d=Math.round(g.damage*(1+.06*plusOf(s,id)));return [{name:'Daño',text:String(d),k:clamp(d/115)}]}
 const p={ammo:0,reserve:0},on=new Set(extra||modIds.filter(m=>wears(s,id,m)));fitWeapon(p,{...g,id,damage:Math.round(g.damage*(1+.06*plusOf(s,id)))},on);
 const a=arms[id]||arms.standard,all=p.rifleDamage*(p.pellets||1),far=p.glass?150:p.falloff||45,rest=1.2-(p.gunSpread*.34+p.gunKick*.72);
 return [{name:'Daño',text:p.rifleDamage+(p.pellets>1?' × '+p.pellets:''),k:clamp(Math.sqrt(all/200))},{name:'Cadencia',text:a.rpm+' tiros/min',k:clamp(Math.sqrt(a.rpm/900))},{name:'Alcance',text:Math.round(far)+' m',k:clamp(Math.sqrt(far/150))},{name:'Control',text:rest>.72?'firme':rest>.45?'medio':'bravo',k:clamp(rest)},{name:'Cartuchos',text:String(p.mag),k:clamp(Math.sqrt(p.mag/60))},{name:'Ruido',text:p.silenced?'7 m':'22 m',k:p.silenced?.32:1}];
}
export const whyNot=(g,id)=>g.gun==='revolver'||g.gun==='shotgun'?'Es de otra época: no tiene dónde enroscar ni encajar nada.':id==='scope'&&g.glass?'Trae su propia mira telescópica.':id==='scope'?'Se apunta con las dos manos: la mira no sirve.':id==='extmag'?'Se carga de a un cartucho: no usa cargador.':id==='grip'?'No tiene riel para la empuñadura.':'';
export {fitsOn};
