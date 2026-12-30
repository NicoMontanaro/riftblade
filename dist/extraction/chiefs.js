// One named chief per zone. Each guards a piece of equipment found nowhere else
// and calls for help once when badly hurt.
import {at as onMap} from './layout.js?v=151';
export const chiefs=[
 {id:'estancia',x:-101,z:-20,title:'El Capataz',level:4,hp:295,armor:65,weapon:'katana',bladeDamage:30,run:4.4,gear:'foreman'},
 {id:'barrio',x:97,z:-29,title:'El Casero',level:4,hp:195,armor:35,weapon:'rifle',gun:'smg',rifleDamage:12,run:2.9,gear:'duet'},
 {id:'pueblo',x:0,z:-157,title:'El Campanero',level:5,hp:230,armor:40,weapon:'rifle',gun:'carbine',rifleDamage:16,run:2.7,gear:'bellringer'},
 {id:'puerto',x:101,z:-160.8,title:'El Estibador',level:5,hp:230,armor:50,weapon:'rifle',gun:'smg',rifleDamage:14,run:2.6,gear:'dockhand'},
 {id:'cuartel',x:-97,z:-137,title:'Capitán de guarnición',level:6,hp:250,armor:65,weapon:'rifle',gun:'carbine',rifleDamage:10,run:2.8,nades:1,gear:'garrison'},
 {id:'fuerte',x:0,z:-223,title:'Comandante del fuerte',level:7,hp:310,armor:90,weapon:'rifle',gun:'carbine',rifleDamage:16,run:2.8,nades:2,gear:'command'},
 {id:'colonia',x:-238,z:-94,title:'El Escribano',level:6,hp:245,armor:55,weapon:'rifle',gun:'carbine',rifleDamage:14,run:2.8,nades:1,gear:'deed'},
 {id:'casco',x:199,z:-47,title:'La Administradora',level:5,hp:240,armor:50,weapon:'rifle',gun:'smg',rifleDamage:12,run:3.0,gear:'heiress'},
 {id:'fluvial',x:193,z:-157,title:'Jefe de lanchas',level:6,hp:330,armor:75,weapon:'katana',bladeDamage:31,run:4.5,gear:'ferryman'}
].map(onMap).concat([
 {id:'obraje',x:-134.5,z:99.5,title:'El Obrajero',level:5,hp:315,armor:60,weapon:'katana',bladeDamage:30,run:4.4,gear:'logger'},
 {id:'arrocera',x:160,z:97,title:'El Patrón del arroz',level:5,hp:245,armor:55,weapon:'rifle',gun:'carbine',rifleDamage:14,run:2.8,gear:'sower'},
 {id:'astillero',x:20,z:195,title:'La Calafate',level:6,hp:290,armor:70,weapon:'rifle',gun:'smg',rifleDamage:13,run:3.0,nades:1,gear:'caulker'}
]);
export function crown(e,c){
 Object.assign(e,{chief:c.id,role:'elite',title:c.title,level:c.level,health:c.hp,maxHP:c.hp,armor:c.armor,weapon:c.weapon,gun:c.gun||'carbine',bladeDamage:c.bladeDamage||20,rifleDamage:c.rifleDamage||9,outfit:'regular'});
 e.combo3=c.weapon==='katana';if(c.nades)e.nades=c.nades;if(e.ai)Object.assign(e.ai,{run:c.run,walk:1.25,oldHP:c.hp,home:[c.x,c.z]});return e;
}
// A chief with a blade deflects most of each round while he closes in, then
// lowers it: that pause, and every attack, is when he can be hurt.
export function bladeGuard(e,d,dt){
 if(e.weapon!=='katana')return;
 e.guardTime=(e.guardTime||0)+dt;const cycle=e.guardTime%3.1;if(!e.ai.seen)e.guardTime=0;
 e.energy=Math.min(100,(e.energy??100)+dt*12);
 const up=e.ai.seen&&d>3&&cycle<2.1&&!e.attack&&e.grounded&&e.health>0;
 if(up&&!e.guard)e.guardAge=0;e.guard=up;
}
// He also lunges: a clear stop with the blade low, then a short straight rush
// along the line fixed at that moment. A step to the side avoids it.
export const LUNGE={wait:3.4,warn:.5,time:.62,speed:11};
export function lunge(e,p,d,dt,clear=true){
 if(e.weapon!=='katana'||e.health<=0)return null;
 const l=e.lunge??={wait:1.2,warn:0,time:0,dir:[0,0]};l.wait=Math.max(0,l.wait-dt);
 if(l.time>0){l.time-=dt;if(d<2.3){l.time=0;return {dir:l.dir,speed:LUNGE.speed*.5,strike:true}}if(l.time>0)return {dir:l.dir,speed:LUNGE.speed}}
 if(l.warn>0){
  e.guard=false;l.warn-=dt;
  if(l.warn<=.14&&!l.locked){l.locked=true;const n=Math.max(.01,d);l.dir=[(p.x-e.x)/n,(p.z-e.z)/n]}
  if(l.warn<=0){l.locked=false;l.time=LUNGE.time;
   // In the last act some of them string three rushes together.
   l.chain=e.rage===3&&e.combo3?((l.chain||0)+1)%3:0;l.wait=l.chain?LUNGE.time+.12:LUNGE.wait}
  return {dir:l.locked?l.dir:[Math.sin(e.yaw),-Math.cos(e.yaw)],speed:0};
 }
 if(!l.wait&&e.ai.seen&&clear&&d>3.4&&d<8.5&&!e.attack&&e.grounded)l.warn=LUNGE.warn;
 return null;
}
export const chiefReward=(e,id,gear)=>{const c=chiefs.find(v=>v.id===e.chief),g=gear[c.gear];return {id,name:g.name,gear:c.gear,size:2,rarity:'epic',ammo:18,grenades:1,loot:{metal:5,circuits:4,supplies:3}}};
export const chiefXP=80;
