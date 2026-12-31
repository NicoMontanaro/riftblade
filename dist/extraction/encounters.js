// Authored risk gradient: tougher enemies in remote regions, not player-level scaling.
import {zoneAt,outside} from './expanse.js?v=164';
export const bossPoint=[3,-72];
const outer={2:['scout','Explorador hostil',84,8,10],3:['elite','Guardia de zona',108,24,11],4:['elite','Soldado del cuartel',128,36,12],5:['elite','Guardia del fuerte',148,48,14]};
export function encounterAt(x,z,i){
 if(x===bossPoint[0]&&z===bossPoint[1])return {role:'boss',title:'Guardián de las ruinas',level:5,hp:260,armor:60,weapon:'katana',bladeDamage:32,run:2.5,walk:1.15};
 if(outside(x,z)){
  const chief=x===0&&z===-263,level=zoneAt(x,z)?.level||2,[role,title,hp,armor,rifleDamage]=outer[level];
  if(chief)return {role:'elite',title:'Comandante del fuerte',level:6,hp:270,armor:75,weapon:'rifle',bladeDamage:26,rifleDamage:15,run:2.7,walk:1.2};
  return {role,title,level,hp,armor,weapon:i%4===3?'katana':'rifle',bladeDamage:18+level*2,rifleDamage,run:2.8,walk:1.3};
 }
 if(z<-39)return {role:'elite',title:'Centinela de las ruinas',level:3,hp:112,armor:26,weapon:i%2?'katana':'rifle',bladeDamage:24,rifleDamage:11,run:2.7,walk:1.35};
 if(Math.abs(x)>24)return {role:'scout',title:'Explorador hostil',level:2,hp:84,armor:8,weapon:i%2?'katana':'rifle',bladeDamage:21,rifleDamage:10,run:2.8,walk:1.3};
 return {role:'patrol',title:'Patrulla',level:1,hp:72,armor:0,weapon:i%2?'katana':'rifle',bladeDamage:19,rifleDamage:9,run:2.8,walk:1.3};
}
// Camp crews have an authored role; troops that retake a camp are tougher.
const crews={
 patrol:{title:'Ocupante',level:1,hp:72,armor:0,bladeDamage:19,rifleDamage:9,run:2.8,walk:1.3},
 scout:{title:'Rastreador',level:2,hp:84,armor:8,bladeDamage:21,rifleDamage:10,run:2.9,walk:1.35},
 elite:{title:'Veterano de ocupación',level:3,hp:116,armor:28,bladeDamage:24,rifleDamage:12,run:2.7,walk:1.3}
};
export function applyCrew(e,c,i){
 const v=crews[c.role]||crews.patrol,k=1+.18*Math.min(5,c.level||0),hp=Math.round(v.hp*k*(c.title?1.5:1));
 return Object.assign(e,{role:c.role,title:c.title||v.title,level:v.level+(c.level||0),health:hp,maxHP:hp,armor:v.armor+(c.level||0)*6,weapon:c.weapon,gun:c.gun,bladeDamage:v.bladeDamage,rifleDamage:v.rifleDamage,camp:c.camp,outfit:c.role==='scout'||c.role==='patrol'&&i%2?'irregular':'regular'});
}
export function paceCrew(e){const v=crews[e.role]||crews.patrol;e.ai.run=v.run;e.ai.walk=v.walk;return e}
export function applyEncounter(e,i){let v=encounterAt(e.x,e.z,i);Object.assign(e,{role:v.role,title:v.title,level:v.level,health:v.hp,maxHP:v.hp,armor:v.armor,weapon:v.weapon,bladeDamage:v.bladeDamage,rifleDamage:v.rifleDamage??7,
 // Two looks for one fictional faction: uniformed regulars and irregulars in
 // civilian clothes. Plain fabrics only, without insignia of any kind.
 outfit:v.role==='scout'||v.role==='patrol'&&i%4>1?'irregular':'regular',gun:i%8===2||i%8===4?'smg':'carbine'});return e}
export function paceEncounter(e){let v=encounterAt(...e.ai.home,e.ai.index);e.ai.run=v.run;e.ai.walk=v.walk;return e}
export function rewardFor(e,id){if(e.role==='boss')return {id,name:'Filo de Umbral',gear:'umbral',size:2,rarity:'epic',loot:{metal:5,circuits:3,supplies:2},ammo:0};if(e.role==='elite')return {id,name:'Botín de centinela',size:1,rarity:'rare',loot:{metal:4,circuits:2,supplies:2},ammo:12};return {id,name:'Suministros de patrulla',size:1,rarity:'common',ammo:8,loot:{metal:2,circuits:1,supplies:1}}}
