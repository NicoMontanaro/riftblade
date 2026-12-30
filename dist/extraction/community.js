// The camp fills up. Whoever is set free may stay if there is a roof for them;
// they work the garden, mend and carry, and the place stops being a hideout.
import {CAMP,modules} from './safehouse.js?v=150';
export const WAITING=4,DAY=1800,YIELD=4,ROOF=2;
export const freshCamp=()=>({people:0,waiting:0,store:0});
const int=(v,hi)=>Math.max(0,Math.min(hi,Math.floor(Number(v)||0)));
const lv=(s,id)=>int(s.levels?.[id],3);
export const roofs=s=>2+ROOF*lv(s,'ranchos');
export function normalizeCamp(s){
 // Older saves: some of the people of the places already freed came along.
 const c=s.camp&&typeof s.camp==='object'?s.camp:{people:Math.min(2,Object.values(s.world?.places||{}).filter(p=>p.free).length)};
 s.camp={people:int(c.people,roofs(s)),waiting:int(c.waiting,WAITING),store:Math.max(0,Math.min(99,Number(c.store)||0)),...(c.raid?{raid:c.raid}:{})};return settleIn(s),s;
}
// Those who waited come as soon as there is room. Returns how many.
export function settleIn(s){const n=Math.min(s.camp.waiting,Math.max(0,roofs(s)-s.camp.people));s.camp.people+=n;s.camp.waiting-=n;return n}
export function join(s){if(s.camp.people<roofs(s)){s.camp.people++;return 'in'}if(s.camp.waiting<WAITING){s.camp.waiting++;return 'wait'}return 'full'}
export const hands=s=>Math.min(lv(s,'huerta'),s.camp.people);
export const daily=s=>YIELD*hands(s);
// The garden grows while the player is out; it is gathered on the way back.
export function grow(s,dt){const n=hands(s);if(n)s.camp.store=Math.min(2*YIELD*n,s.camp.store+dt*YIELD*n/DAY)}
export function harvest(s){const n=Math.floor(s.camp.store);if(n>0){s.camp.store-=n;s.stock.supplies=(s.stock.supplies||0)+n}return n}
const names=[[0,'REFUGIO'],[5,'CAMPAMENTO'],[12,'PARAJE'],[22,'COMUNIDAD']];
export const size=s=>s.camp.people+Object.entries(s.levels||{}).reduce((n,[k,v])=>n+(modules[k]?.defence?0:int(v,3)),0);
export const stage=s=>names.findLast(([n])=>size(s)>=n)[1];
export const summary=s=>{const c=s.camp;return c.people+' de '+roofs(s)+' vecinos'+(c.waiting?' · '+c.waiting+' esperando techo: hacé ranchos':'')+(lv(s,'huerta')?' · La huerta da '+daily(s)+' suministros por día'+(hands(s)<lv(s,'huerta')?' (faltan manos)':''):'')};
// Where each one spends the day: [x, z, yaw, chore, needs].
const E=Math.PI/2,posts=[[-5.0,-7.55,0,'plant','huerta'],[3.0,-7.3,E,'talk_loop'],[-9.9,-5.5,-2.3,'fix'],[4.4,-7.3,-E,'talk_loop'],[-7.5,-7.55,0,'harvest','huerta'],[-7.2,7.5,-E,'fix'],[8.0,-8.6,Math.PI,'arms_loop'],[-4.6,11.6,Math.PI,'harvest']];
export const SEEN=posts.length;
export function post(i,levels={}){const [x,z,yaw,chore,need]=posts[i];return {x:CAMP.x+x,z:CAMP.z+z,yaw,chore:need&&!levels[need]?'wait_loop':chore}}
export const words=['Acá se duerme sin botas. Hacía meses que no.','Hoy hay olla. No preguntes de qué.','Mi hermana también quería venir. ¿La buscás?','La tierra es buena. Faltaba quien la trabaje sin que le apunten.','Si escuchás un silbido de noche, soy yo. No tires.','Le puse una silla a la entrada. Ya es una casa.'];
