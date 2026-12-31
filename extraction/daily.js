// The day of the people in a freed place. Each has a trade and goes about it
// with what is really there: the pot, the well, the workbench, the nets. They
// carry things from one place to the next, stop to chat, rest after noon, come
// back to the mast when it gets dark, and get under a roof if there is shooting.
import {tickActor,blocked} from './world.js?v=165';
import {steer,route} from './enemies.js?v=165';
import {built} from './buildings.js?v=165';
import {spots,handAt,settle} from './chores.js?v=165';
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const REACH=32,HOME=13;
// What the occupiers brought is not touched.
const martial=/^(municion|canon|armero|mapas|radio)$/;
export const crafts=[/^(cocina|horno|aljibe|mesada|fogon|lavatorio)$/,/^(lenera|carro|bolsas|parva_bolsas|tolva|aljibe)$/,/^(taller|motor|banco_motor|maquina|bote|banco_sierra)$/,/^(mostrador|estante|estanteria|pallet|requisa|archivo)$/,/^(redes|bote|aljibe|lenera)$/,/^(costura|lavatorio|botiquin|cocina|mesada)$/];
// What he takes along when he leaves a place.
export const loads={aljibe:'balde',lenera:'lena',bolsas:'canasta',estante:'canasta',mostrador:'canasta',redes:'canasta',horno:'canasta',pallet:'caja',estanteria:'caja',requisa:'caja',taller:'herramientas',banco_motor:'herramientas',motor:'herramientas',maquina:'herramientas'};
export const words=['Traé el balde, que el aljibe todavía da agua buena.','Me falta una bolsa de harina. Seguro se la llevó el Mando.','Con este calor, después de comer no trabaja ni el perro.','Esta noche prendemos el fogón. Avisale a los de la otra cuadra.','Hay que juntar leña antes de que llueva.','Mi hermano sigue del otro lado del río. Ya va a volver.','La red está hecha un desastre, pero aguanta otra semana.','Desde que sacaron la bandera, se duerme mejor.','Arreglé la puerta. Ahora cierra, y de adentro.','Dejá eso ahí, que lo termino yo. Vos descansá un rato.'];
export const phase=h=>h<6||h>=22.5?'night':h>=18.3?'evening':h>=13&&h<15.3?'rest':'day';
const cache=new WeakMap();
export function around(data,place){
 let m=cache.get(data.solids);if(!m)cache.set(data.solids,m=new Map());if(m.has(place.id))return m.get(place.id);
 const list=spots(data).filter(o=>o.zone===place.id&&o.act!=='guard'&&!martial.test(o.kind)&&far(o,place)<REACH).map(o=>({...o,inside:built.some(b=>Math.abs(o.x-b.x)<b.w/2&&Math.abs(o.z-b.z)<b.d/2)}));
 m.set(place.id,list);return list;
}
const heldBy=(mates,e)=>new Set(mates.filter(o=>o!==e&&o.daily?.to).map(o=>o.daily.to.i));
// The next thing to do, by his trade, the hour and the weather.
export function choose(e,place,data,mates,{hour=10,rain=0}={}){
 const d=e.daily,when=phase(hour),held=heldBy(mates,e),craft=crafts[(e.num||0)%crafts.length],sit=when==='rest'||when==='night'||d.n%4===2,under=rain>.45||when==='night';
 const list=around(data,place).filter(o=>!held.has(o.i)&&o.i!==d.last&&(!under||o.inside)).map(o=>[far(o,e)*.35+(o.act==='sit'?sit?-9:14:sit?9:0)+(craft.test(o.kind)?-7:0)+(d.kinds.includes(o.kind)?9:0)+(o.i*3.7+d.n*2.3)%4,o]).sort((a,b)=>a[0]-b[0]);
 let tries=0;for(const [,o] of list){if(tries++>3)break;if(!blocked(data.solids,o.x,o.z,.14,.27)&&(far(o,e)<1.5||route(data.solids,e.x,e.z,o.x,o.z,9000).length))return o}return null;
}
// Now and then he goes over to somebody at work and they talk.
function visit(e,mates,data){
 for(const o of mates){const q=o.daily;if(o===e||!q?.on||q.to?.act!=='work'||q.with||o.crew||o.armed||far(o,e)>22)continue;
  for(const k of [1.25,-1.25,1.9,-1.9,2.5]){const x=o.x+Math.sin(o.yaw+k)*1.15,z=o.z-Math.cos(o.yaw+k)*1.15;if(blocked(data.solids,x,z,.14,.32)||mates.some(m=>m!==e&&m!==o&&Math.hypot(m.x-x,m.z-z)<.8)||!route(data.solids,e.x,e.z,x,z,9000).length)continue;return {i:'c'+o.num,x,z,y:0,yaw:Math.atan2(o.x-x,z-o.z),act:'chat',kind:'charla',who:o}}}
 return null;
}
const leave=e=>{const d=e.daily;if(e.rest){e.rest='';e.rising=.55}e.tend=null;if(d.to?.who?.daily?.with===e)d.to.who.daily.with=null;d.on=false};
// Everything he had in hand is put down: danger, a call, or a companion's life.
export function drop(e){const d=e.daily;if(!d)return;leave(e);if(d.with){d.with=null}e.load=null;e.daily=null;e.act=''}
function begin(e,o){const d=e.daily;d.to=o;d.walk=0;d.at=0;d.on=false;d.stay=o.act==='chat'?15:o.act==='sit'?48+(o.i*7)%30:30+(o.i*5+(e.num||0)*9)%28;e.goal=null;e.act=''}
function step(e,to,k,data,dt){const [x,z]=steer(e,to,data.solids,dt),f=x||z?Math.atan2(x,-z):e.yaw;e.yaw+=Math.max(-dt*5,Math.min(dt*5,turn(e.yaw,f)));tickActor(e,dt,data.solids,{x:x*k,z:z*k})}
const stand=(e,data,dt,face)=>{e.yaw+=Math.max(-dt*4,Math.min(dt*4,turn(e.yaw,face)));e.actAt=(e.actAt||0)+dt;tickActor(e,dt,data.solids,{x:0,z:0})};
// Under a roof and away from the windows, at a run; there he stays low.
function hide(e,place,data,mates,dt){
 const d=e.daily;if(d.to||d.on){leave(e);d.to=null}e.load=null;e.act='';e.rising=Math.max(0,(e.rising||0)-dt);
 if(d.safe===undefined){const held=new Set(mates.filter(o=>o!==e&&o.daily?.safe).map(o=>o.daily.safe.i));d.safe=around(data,place).filter(o=>o.inside&&!held.has(o.i)&&far(o,e)<24).sort((a,b)=>far(a,e)-far(b,e)).slice(0,3).find(o=>far(o,e)<1.5||route(data.solids,e.x,e.z,o.x,o.z,9000).length)||null;d.run=0}
 if(!d.safe||(d.run+=dt)>20||far(d.safe,e)<.6){e.crouched=true;stand(e,data,dt,e.yaw);return}
 e.crouched=false;if(e.rising>0)stand(e,data,dt,e.yaw);else step(e,[d.safe.x,d.safe.z],.72,data,dt);
}
// Returns false when he has nothing of his own to do and just strolls.
export function tick(e,place,data,mates,dt,env={}){
 if(e.armed||e.hurt>0||e.crew||e.guest)return false;const d=e.daily??={n:e.num||0,to:null,kinds:[],wait:0};
 if(env.danger){hide(e,place,data,mates,dt);return true}
 if(d.safe!==undefined){d.safe=undefined;d.wait=4+(e.num||0)*1.7}e.crouched=false;e.rising=Math.max(0,(e.rising||0)-dt);
 if(phase(env.hour??10)==='evening'){
  if(d.to){leave(e);d.to=null;e.load=null}if(far(e,place)>HOME&&!(d.back>40)){d.back=(d.back||0)+dt;e.act='';if(e.rising>0)stand(e,data,dt,e.yaw);else step(e,[place.x+Math.sin((e.num||0)*1.9)*5,place.z+Math.cos((e.num||0)*1.9)*5],.3,data,dt);return true}return false;
 }
 d.back=0;
 if(!d.to){
  if((d.wait-=dt)>0)return false;const o=d.n%5===4&&visit(e,mates,data)||choose(e,place,data,mates,env);d.n++;if(!o){d.wait=12;return false}
  // Out of the player's sight he is already there.
  const p=env.p;begin(e,o);if(d.n===(e.num||0)+1&&o.act!=='chat'&&p&&far(e,p)>30&&far(o,p)>30)Object.assign(e,{x:o.x,z:o.z,y:0,yaw:o.yaw,vx:0,vz:0});
 }
 const o=d.to;
 if(e.rising>0){stand(e,data,dt,e.yaw);return true}
 if(!d.on){
  const gap=far(o,e);if(gap>.34){if((d.walk+=dt)>55||o.who&&(!o.who.daily?.on||o.who.daily.with&&o.who.daily.with!==e)){d.to=null;d.wait=1;e.load=null;return true}
   // Never through somebody: whoever is close in front goes first.
   step(e,[o.x,o.z],e.load?.26:.3,data,dt);return true}
  if(Math.abs(turn(e.yaw,o.yaw))>.15){stand(e,data,dt,o.yaw);return true}
  d.on=true;d.at=0;d.last=o.i;d.kinds=[o.kind,...d.kinds].slice(0,3);if(e.load)e.load={kind:e.load.kind,down:[o.x+Math.cos(o.yaw)*.52,o.z+Math.sin(o.yaw)*.52]};if(o.who)o.who.daily.with=e;
 }
 // He is being spoken to, or somebody is waiting to be.
 const p=env.p,friend=d.with,asked=p&&p.health>0&&far(e,p)<2.5&&Math.abs(e.y-p.y)<1&&(p.speed||0)<.6&&(d.heed=(d.heed||0)+dt)<14;if(p&&far(e,p)>4)d.heed=0;
 if((asked||friend)&&o.act==='work'){const q=asked?p:friend;e.tend=null;const act=friend&&!asked&&Math.floor(e.actAt/4+.5)%2?'talk_loop':'wait_loop';e.act=act;stand(e,data,dt,Math.atan2(q.x-e.x,e.z-q.z));return true}
 d.at+=dt;
 if(d.at>d.stay||o.who&&d.with===undefined&&!o.who.daily?.on){
  leave(e);e.act='';d.to=null;d.wait=.8;const kind=loads[o.kind];e.load=o.act==='work'&&kind?{kind}:null;return true;
 }
 settle(e,o,dt);
 if(o.act==='sit'){e.act='';e.rest='sit'}
 else if(o.act==='chat'){e.act=Math.floor(d.at/4)%2?'wait_loop':'talk_loop'}
 else{e.act='';e.tend=d.at>.35?handAt(o,d.at):null}
 stand(e,data,dt,o.yaw);return true;
}
