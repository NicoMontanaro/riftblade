// Permanent weapon levels, stored per weapon. Up to +6 the work never fails.
// From +7 on it may: the materials are gone, the weapon and its level stay, and
// what the smith learnt raises the chance of the next try. Losing the last copy of a scarce weapon loses its level too.
import {marksOf} from './excellence.js?v=151';
import {level,thrift} from './skills.js?v=151';
import {gear} from './inventory.js?v=151';
export const MAX_PLUS=9;
export const upgradable=id=>['rifle','blade'].includes(gear[id]?.slot);
export const plusOf=(s,id)=>upgradable(id)?Math.max(0,Math.min(MAX_PLUS,Math.floor(Number(s?.plus?.[id])||0))):0;
export function normalizePlus(s){const out={};for(const id of Object.keys(gear)){const n=plusOf(s,id);if(n&&(gear[id].free||s.gear?.[id]>0||s.fielded?.includes(id)||[s.world?.pack,...s.world?.stash||[]].some(h=>h?.items?.some(i=>i.gear===id))))out[id]=n}s.plus=out;const t={};for(const id of Object.keys(out)){const n=Math.floor(Number(s.temper?.[id])||0);if(n>0)t[id]=Math.min(4,n)}s.temper=t;return s}
const odds={7:.80,8:.65,9:.50};
export const chanceOf=(s,id)=>Math.min(1,(odds[plusOf(s,id)+1]??1)+.15*(s?.temper?.[id]||0));
// The blow itself, once paid for.
export function strike(s,id,r=Math.random()){
 if(r<chanceOf(s,id)){s.plus={...s.plus,[id]:Math.min(MAX_PLUS,plusOf(s,id)+1)};s.temper={...s.temper};delete s.temper[id];return 'ok'}
 s.temper={...s.temper,[id]:Math.min(4,(s.temper?.[id]||0)+1)};return 'fail';
}
export const plusDamage=(damage,plus)=>Math.round(damage*(1+.06*plus));
export const workshopFor=next=>next>7?3:next>5?2:next>3?1:0;
export function plusPrice(s,id){
 const lv=plusOf(s,id);if(!upgradable(id)||lv>=MAX_PLUS)return null;
 const k=1-thrift(level(s||{},'herreria'));
 return {metal:Math.ceil((2+2*lv)*k),circuits:Math.ceil((1+Math.floor(lv*.75))*k),supplies:Math.ceil(Math.floor(lv/2)*k)};
}
export function canEnhance(s,id){
 const c=plusPrice(s,id);
 return !!c&&(gear[id].free||s.gear?.[id]>0)&&(s.levels?.workshop||0)>=workshopFor(plusOf(s,id)+1)&&Object.entries(c).every(([k,n])=>(s.stock[k]||0)>=n);
}
export function enhance(s,id,r){
 if(!canEnhance(s,id))return false;
 for(const [k,n] of Object.entries(plusPrice(s,id)))s.stock[k]-=n;
 return strike(s,id,r);
}
export function enhanced(s,id){
 const g=gear[id],n=plusOf(s,id);return {...g,id,plus:n,damage:plusDamage(g.damage,n),ex:marksOf(s,id),name:g.name+(n?' +'+n:'')+(marksOf(s,id).length?' '+'◆'.repeat(marksOf(s,id).length):'')};
}
// Call after a raid has been settled.
export function dropLost(s,run,success){
 if(success||!run)return;
 for(const id of Object.values(run.equipped))if(upgradable(id)&&!gear[id].free&&!s.gear[id]&&s.plus){delete s.plus[id];if(s.temper)delete s.temper[id]}
}
