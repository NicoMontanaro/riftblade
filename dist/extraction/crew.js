// Neighbours who come along, and only because he walked up and asked them.
// They are people, not soldiers: old guns, slow hands. Rules only, so that it
// can be tested without the game.
import {tickActor,lineClear,clamp} from './world.js?v=153';
import {steer} from './enemies.js?v=153';
export const MOST=3,DOWN=75,REST=900,LIFT=2.6,REACH=2.1,SAVE={reach:20,rest:600,time:3.4};
export const guns={
 bolt:{name:'fusil de monte',damage:30,gap:2.7,mag:5,load:3.4,range:34,aim:.80},
 shotgun:{name:'escopeta vieja',damage:38,gap:1.5,mag:2,load:3.0,range:15,aim:.86},
 revolver:{name:'revólver',damage:17,gap:1.15,mag:6,load:2.8,range:20,aim:.72}
};
export const orders={
 seguir:{name:'Seguime',text:'Va a tu lado, se agacha si te agachás y no tira hasta que empiecen.',said:'Voy con vos.'},
 esperar:{name:'Esperá acá',text:'Se queda en este lugar hasta que le digas otra cosa o le silbes.',said:'Acá me quedo.'},
 cubrir:{name:'Cubrime',text:'Se planta agachado donde está: apunta mejor y tira de más lejos.',said:'Te cuido la espalda.'}
};
const men=['Hilario','Nazareno','Evaristo','Fermín','Lisandro','Ceferino','Gumersindo','Isidro'],women=['Delfina','Gregoria','Zulma','Ester','Catalina','Rosa','Petrona','Elvira'];
const seed=t=>[...t].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
export const keyOf=(from,i)=>from+':'+i;
export function person(from,i,slim){const n=seed(from),l=slim?women:men;return {from,i,slim:!!slim,name:l[(n+(i>>1)*3)%l.length],gun:Object.keys(guns)[(n+i)%3]}}
const words=o=>o&&typeof o==='object'?Object.fromEntries(Object.entries(o).filter(([k,v])=>/^[a-zA-Z]{1,20}$/.test(k)&&typeof v==='string'&&v.length<30)):{};
export function normalizeCrew(save){
 const c=save.crew&&typeof save.crew==='object'?save.crew:{},seen=new Set(),num=v=>Number.isFinite(v)?v:0;
 save.crew={with:(Array.isArray(c.with)?c.with:[]).filter(m=>m&&typeof m.from==='string'&&Number.isInteger(m.i)&&m.i>=0&&m.i<20&&!seen.has(keyOf(m.from,m.i))&&seen.add(keyOf(m.from,m.i))).slice(0,MOST).map(m=>({...person(m.from,m.i,m.slim),look:words(m.look),order:orders[m.order]?m.order:'seguir'})),
  rest:Object.fromEntries(Object.entries(c.rest&&typeof c.rest==='object'?c.rest:{}).filter(([,v])=>Number.isFinite(v))),saved:num(c.saved)};return save;
}
export const has=(save,from,i)=>save.crew.with.some(m=>m.from===from&&m.i===i);
export const room=save=>MOST-save.crew.with.length;
// What he answers when asked; empty when he can come.
export function refusal(save,from,i){
 if(has(save,from,i))return '';if(room(save)<=0)return 'Ya llevás bastante gente. Alguien tiene que quedarse con las casas.';
 if(save.world.attack?.id===from)return 'Ahora no puedo. Están por caernos encima y acá hago falta.';
 if(save.crew.rest[keyOf(from,i)]>save.world.clock)return 'Todavía estoy molido de la última. Dejame descansar.';return '';
}
export function ask(save,who,look){if(has(save,who.from,who.i)||refusal(save,who.from,who.i))return null;const m={...person(who.from,who.i,who.slim),look:{...look},order:'seguir'};save.crew.with.push(m);return m}
export function leave(save,m,tired=false){save.crew.with=save.crew.with.filter(o=>!(o.from===m.from&&o.i===m.i));if(tired)save.crew.rest[keyOf(m.from,m.i)]=save.world.clock+REST}
export function join(e,m,level=1){
 const g=guns[m.gun],life=100+12*level;
 return Object.assign(e,{crew:m,villager:'crew',settler:0,captive:false,freed:true,title:m.name,slim:m.slim,rest:'',act:'',goal:null,unarmed:false,armed:true,tool:'',weapon:'rifle',gun:m.gun,mag:g.mag,ammo:g.mag,reserve:9999,maxHP:life,health:life,hurt:0,down:null,cd:1,calm:0,spot:null,foe:null,look:{...e.look,...m.look}});
}
export const standing=e=>!!e.crew&&e.health>0&&!(e.hurt>0)&&!e.leaving;
export function order(e,k){if(!orders[k]||!e.crew)return false;e.crew.order=k;e.spot=k==='seguir'?null:[e.x,e.z];e.foe=null;return true}
export function drop(e){Object.assign(e,{health:1,hurt:DOWN,lifted:false,down:{age:0},crouched:false,aiming:false,foe:null,attack:'',reload:0,vx:0,vz:0})}
export function lift(e){if(!(e.hurt>1)||e.lifted)return false;e.lifted=true;e.hurt=1;return true}
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// Beside him, a little behind: neither in his line of fire nor in the picture.
export function place(n,heading,p){const [a,r]=[[1.95,2.7],[-1.95,2.7],[2.75,5]][n%3];return [p.x+Math.sin(heading+a)*r,p.z-Math.cos(heading+a)*r]}
export const inWay=(e,p)=>{const x=e.x-p.x,z=e.z-p.z,f=x*Math.sin(p.yaw)-z*Math.cos(p.yaw);return f>0&&f<6&&Math.abs(x*Math.cos(p.yaw)+z*Math.sin(p.yaw))<.7};
export function chance(e,d,foe){const g=guns[e.gun],still=e.speed<.4;return clamp((g.aim-(d/g.range)*.42)*(still?1:.6)*(e.crew.order==='cubrir'?1.18:1)*(foe.crouched?.75:1),.08,.92)}
export const reachOf=e=>guns[e.gun].range*(e.crew.order==='cubrir'?1.25:1);
// One step. "hot" is whether the shooting has started: before that nobody of
// his gives him away. Returns a word when something happened.
export function tickMate(e,{p,foes,solids,dt,hot,n=0,mates=[],fire,r=Math.random}){
 if(e.health<=0&&!(e.hurt>0)){drop(e);return 'fell'}
 if(e.hurt>0){
  e.hurt-=dt;e.down.age=e.hurt>1?Math.min(1.1,e.down.age+dt):e.down.age+dt;tickActor(e,dt,solids,{});if(e.hurt>0)return '';
  e.hurt=0;e.down=null;e.health=Math.round(e.maxHP*(e.lifted?.55:.3));return e.lifted?'up':'home';
 }
 const g=guns[e.gun],k=e.crew.order;e.calm=hot?0:(e.calm||0)+dt;if(e.calm>10)e.health=Math.min(e.maxHP,e.health+2.5*dt);
 e.cd=Math.max(0,(e.cd||0)-dt);
 if(!hot)e.foe=null;else if(!e.foe||!(e.foe.health>0)||(e.pick=(e.pick||0)-dt)<=0){
  e.pick=.5;let best=null,near=reachOf(e);for(const f of foes){if(!(f.health>0)||f.craft==='mortar'||f.lurk||f.held)continue;const d=Math.hypot(f.x-e.x,f.z-e.z);if(d<near&&lineClear(solids,e.x,e.y+1.35,e.z,f.x,f.y+1.1,f.z)){near=d;best=f}}
  if(best!==e.foe){e.foe=best;e.cd=Math.max(e.cd,.45+r()*.5)}
 }
 if(!e.reload&&(!e.ammo||!hot&&e.ammo<e.mag)){e.reload=e.reloadSpan=g.load}
 // Where to be.
 const gap=Math.hypot(e.x-p.x,e.z-p.z);let to=e.spot,ease=.6;
 if(k==='seguir'){if(p.speed>.8)e.heading=Math.atan2(p.vx,-p.vz);else if(inWay(e,p))e.heading=p.yaw;e.heading??=p.yaw;to=place(n,e.heading,p);ease=gap>7?.5:e.walking?.5:1.5}
 else to=e.spot??=[e.x,e.z];
 const d=Math.hypot(to[0]-e.x,to[1]-e.z);e.walking=d>ease&&!(e.foe&&gap<11&&k==='seguir');let input={x:0,z:0},face=e.yaw;
 if(e.walking){const [x,z]=steer(e,to,solids,dt),pace=clamp(.22+d*.17,.3,1);if(x||z){input={x:x*pace,z:z*pace};face=Math.atan2(x,-z)}}
 e.crouched=k==='cubrir'&&!e.walking||k==='seguir'&&(p.duck||0)>.5&&gap<14||!!e.foe&&!e.walking&&(n+Math.floor(e.ammo/2))%2===0;
 if(e.foe){const f=e.foe,X=f.x-e.x,Z=f.z-e.z,q=Math.hypot(X,Z);face=Math.atan2(X,-Z);e.pitch=Math.atan2(f.y-e.y,q);e.aiming=!e.reload;
  if(!e.cd&&!e.reload&&e.ammo>0&&Math.abs(angle(e.yaw,face))<.12&&q<=reachOf(e)+2){e.ammo--;e.cd=g.gap*(.9+r()*.35);e.attack='shot';e.attackAge=0;e.hitDone=true;e.combatLock=.5;fire(e,f,r()<chance(e,q,f)?Math.round(g.damage*(q>g.range*.7?.75:1)):0)}
 }else{e.aiming=false;e.pitch=0;if(!e.walking&&k!=='seguir')face=e.watch??=e.yaw;else e.watch=undefined}
 for(const o of [...mates,p]){if(o===e||!(o.health>0))continue;const x=e.x-o.x,z=e.z-o.z,q=Math.hypot(x,z)||.01;if(q<1){input.x+=x/q*(1-q);input.z+=z/q*(1-q)}}
 e.yaw+=clamp(angle(e.yaw,face),-dt*7,dt*7);tickActor(e,dt,solids,input);return '';
}
// Once in a while the one beside him gets him back on his feet.
export function rescuer(save,list,p){if(save.crew.saved>save.world.clock||p.boat||p.wet>.8)return null;return list.filter(e=>standing(e)&&!e.horse&&Math.hypot(e.x-p.x,e.z-p.z)<SAVE.reach&&Math.abs(e.y-p.y)<2).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]||null}
export function spend(save){save.crew.saved=save.world.clock+SAVE.rest}
// Riding behind: a saddle place that moves with the horse.
export function pillion(e,h){
 e.horse=Object.create(h,Object.fromEntries(Object.entries({k:0,gun:0,ready:0,double:true,seat:{k:0,top:0,yaw:h.yaw,mate:0,up:false}}).map(([k,value])=>[k,{value,writable:true,enumerable:true}])));
 Object.assign(e,{rest:'ride',crouched:false,duck:0,low:0,aiming:false,foe:null,reload:0,vx:0,vz:0,speed:0,attack:''});return e;
}
export function carry(e,h,dt){const r=e.horse;r.k=Math.min(1,r.k+dt/.7);r.seat.k=r.k;r.seat.yaw=h.yaw;const s=Math.sin(h.yaw),c=-Math.cos(h.yaw);Object.assign(e,{x:h.x-s*.40,z:h.z-c*.40,y:h.y+.66*r.k,yaw:h.yaw,vx:0,vz:0,speed:0,grounded:true});e.hit=Math.max(0,(e.hit||0)-dt)}
export function getOff(e,spot){e.horse=null;e.rest='';if(spot)Object.assign(e,{x:spot.x,z:spot.z,y:spot.y,vx:0,vy:0,vz:0,grounded:true})}
