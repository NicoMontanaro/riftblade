// How hard a place is against how strong the operator has become. Danger
// belongs to the place and never follows the player: what is too much today
// is there to come back to.
import {marksOf} from './excellence.js?v=156';
import {zones,outside} from './expanse.js?v=156';
import {levelAt} from './progression.js?v=156';
import {total,skills} from './skills.js?v=156';
import {gear,rarity} from './inventory.js?v=156';
import {plusOf} from './upgrades.js?v=156';
export const zoneDanger={estancia:4,barrio:4,pueblo:7,puerto:7,casco:7,cuartel:10,colonia:10,fuerte:14,fluvial:14,obraje:6,arrocera:8,astillero:10};
export function dangerAt(x,z){
 const inside=zones.find(s=>x>=s.minX&&x<=s.maxX&&z>=s.minZ&&z<=s.maxZ);if(inside)return zoneDanger[inside.id];
 if(!outside(x,z))return z<-39?3:Math.abs(x)>24?2:1;
 // The open marsh gets worse on the way to a strong place.
 return Math.max(3,...zones.map(s=>Math.round(zoneDanger[s.id]-Math.hypot(Math.max(s.minX-x,0,x-s.maxX),Math.max(s.minZ-z,0,z-s.maxZ))/12)));
}
const worth={common:0,rare:1,epic:2},score=(s,id)=>gear[id]?(worth[gear[id].rarity]||0)+.5*plusOf(s,id)+.25*marksOf(s,id).length:0;
export function power(s,equipped=s.loadout||{}){
 const guns=[Math.max(score(s,equipped.rifle),score(s,equipped.side)),score(s,equipped.blade)];
 return Math.max(1,Math.round(1+.6*(levelAt(s.xp)-1)+.65*Math.max(...guns)+.35*Math.min(...guns)+(gear[equipped.armor]?.armor||0)/30+(total(s)-Object.keys(skills).length)/28));
}
// 0: at your height · 1: hard · 2: too much, for now.
export const verdict=(danger,strong)=>danger-strong>=5?2:danger-strong>=2?1:0;
export const words=['A TU ALTURA','DIFÍCIL','TE QUEDA GRANDE'],hues=['#a9d9a0','#ffd083','#ff7b66'];
// Two ranks of difference are forgiven; from there every blow tells.
export function gap(source,target){
 if(!source?.rank||!target?.rank||!source.enemy===!target.enemy)return 1;
 const g=(target.enemy?target.rank-source.rank:source.rank-target.rank)-2;if(g<=0)return 1;
 return target.enemy?Math.max(.5,1-.055*g):Math.min(1.8,1+.07*g);
}
const step={scout:0,patrol:0,elite:1,boss:4};
export const rankOf=(e,danger,extra=0)=>danger+(e.chief?3:step[e.role]||0)+extra;
// The garrison of a hard place is made of tougher people.
export function harden(e,danger,extra=0){
 e.rank=rankOf(e,danger,extra);const over=Math.max(0,danger-6);if(!over||e.role==='boss')return e;
 const k=1+.045*over;e.health=Math.round(e.health*k);e.maxHP=Math.round(e.maxHP*k);for(const v of ['bladeDamage','rifleDamage'])if(e[v])e[v]=Math.round(e[v]*(1+.03*over));if(e.ai)e.ai.oldHP=e.health;return e;
}
// And it guards better things.
export const plenty=danger=>1+.12*Math.max(0,danger-4);
const best=['sentinel','plated','courier'];
export function enrich(c,danger,roll=1){
 if(c.quest||c.mod||c.pack)return c;
 if(c.gear){if(danger<10||c.rarity!=='rare'||roll>.45)return c;const id=best[Math.floor(roll*100)%best.length];return {...c,gear:id,name:gear[id].name,rarity:'epic'}}
 const loot={};for(const [k,n] of Object.entries(c.loot||{}))loot[k]=Math.round(n*plenty(danger));return {...c,loot};
}
const spoils=['poncho','coleto','canana','morral','ashblade','vanguard','yaguarete','fieldvest','ranger'];
export const gearChance=danger=>danger>=14?.12:danger>=10?.07:danger>=7?.03:0;
export function spoil(danger,r=Math.random){if(r()>=gearChance(danger))return null;const id=spoils[Math.floor(r()*spoils.length)%spoils.length];return {gear:id,name:gear[id].name,rarity:gear[id].rarity,size:2,loot:{metal:0,circuits:0,supplies:0}}}
