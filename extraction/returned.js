// Whoever was taken out of the cell has a life to go back to. He waits in the
// camp while his town is taken, goes home when it is free, remembers what was
// done for him, and shares what his trade gives. Rules only.
export const CAMP='campamento',AWAY=300,GAP=1500;
export const people={
 vicente:{name:'Vicente Vallejos',call:'¡Ey! ¿Te acordás de mí? Del sótano del Casco.',trade:'Pescador',home:'puerto',i:1,slim:false,knows:'nafta',gift:{fish:3},give:'Lo que saqué del espinel',
  first:'Mirá quién es. Conté lanchas tres semanas desde esa orilla y vos fuiste lo único bueno que vi pasar.',
  camp:['En Puerto Seco dejé la canoa y las redes. Cuando se pueda volver, vuelvo.','Acá el agua queda cerca. Con eso me arreglo.'],back:['Volví a mi muelle. La red estaba podrida, pero el río es el mismo.','A la tarde salgo con el espinel. Pasá, que siempre sobra algo.']},
 lidia:{name:'Lidia Cabral',call:'¡Vení un momento! Soy Lidia, la de la celda.',trade:'Enfermera',home:'barrio',i:2,slim:true,knows:'entierro',gift:{meds:2},give:'Vendas limpias',
  first:'¡Sos vos! Los dos pibes están bien, los tiene mi hermana. Quería que lo supieras.',
  camp:['Mi casa está en el Barrio Este, con esa gente adentro. Mientras tanto, curo acá.','Hervir trapos no es gran cosa, pero salva gente.'],back:['Volví a casa. Todavía hay marcas de botas en el piso, pero es mi casa.','Los pibes ya duermen de corrido. Yo, casi.']},
 tito:{name:'Tito Escalante',call:'¡Mirá quién vino! Acercate, que te guardé algo.',trade:'Camionero',home:'obraje',i:0,slim:false,knows:'convoy',gift:{metal:4,circuits:2},give:'Repuestos que fui juntando',
  first:'Vos sos el que me sacó de ese pozo. Yo no les manejé el camión, pero me fijé bien por dónde iba.',
  camp:['El Obraje era trabajo pesado, pero era nuestro. Ya voy a volver.','Si ves un camión parado, no lo quemes entero: algo siempre sirve.'],back:['Estoy de vuelta en El Obraje. Falta todo, menos ganas.','Arranqué el motor viejo. Tose, pero arranca.']}};
export const ids=Object.keys(people);
export const idOf=title=>ids.find(k=>people[k].name===title)||'';
const num=(v,hi,d=0)=>Number.isFinite(v)?Math.max(0,Math.min(hi,v)):d;
export function normalizeSaved(raw,clock,jailed=0){
 const o={},old=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:null;
 // Before this was written down, only the count was kept: those are out too.
 ids.forEach((id,i)=>{const s=old?old[id]:i<jailed?{}:null;if(!s||typeof s!=='object')return;const p=people[id];
  o[id]={since:num(s.since,clock),at:[CAMP,p.home].includes(s.at)?s.at:'',met:s.met===true,fell:s.fell===true,next:num(s.next,clock+GAP),n:Math.floor(num(s.n,999))}});
 return o;
}
export function free(w,title,fell=false){const id=idOf(title);if(!id||w.saved?.[id])return '';(w.saved??={})[id]={since:w.clock,at:'',met:false,fell:!!fell,next:0,n:0};return id}
export const goal=(w,id)=>w.places[people[id].home]?.free?people[id].home:CAMP;
// Where he can be found now; '' while he is still on his way.
export function where(w,id){const s=w.saved?.[id];return !s?.at?'':s.at===CAMP||w.places[s.at]?.free?s.at:CAMP}
// Somebody who should be elsewhere by now, or null.
export function due(w){for(const id of ids){const s=w.saved?.[id];if(s&&w.clock-s.since>=AWAY&&goal(w,id)!==s.at)return {id,to:goal(w,id)}}return null}
export function settle(w,{id,to}){const s=w.saved[id],from=s.at;s.at=to;s.since=w.clock;return from}
export function news(id,from,to,town=''){const p=people[id],n=p.name;return to===CAMP?from?`${n} se vino al campamento. Le tomaron el pueblo otra vez.`:`Llegó ${n}, a quien sacaste del Casco. Se queda en el campamento hasta que pueda volver a su casa.`:`${n} ya está en su casa, en ${TITLE(town)}. Dice que pases cuando quieras.`}
export const TITLE=s=>s.toLowerCase().replace(/(^|\s)(\p{L})(?=\p{L}{2})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/ (Del|De|La) /g,m=>m.toLowerCase());
export const ready=(w,id)=>w.clock>=w.saved[id].next;
export function greet(w,id){
 const s=w.saved[id],p=people[id];if(!s.met)return p.first+(s.fell?' Cuando caí, pensé que me dejabas. Volviste a levantarme. Eso no se olvida.':'');
 const list=where(w,id)===CAMP?p.camp:p.back;return list[s.n%list.length];
}
// The first time he had been keeping it: there is twice as much.
export const share=(w,id)=>Object.fromEntries(Object.entries(people[id].gift).map(([k,n])=>[k,w.saved[id].n?n:n*2]));
export function take(w,id){if(!ready(w,id))return null;const g=share(w,id),s=w.saved[id];s.n++;s.next=w.clock+GAP;return g}
const words={fish:n=>n+' mojarras',meds:n=>n+' vendas',metal:n=>n+' de metal',circuits:n=>n+' circuitos'};
export const list=g=>Object.entries(g).map(([k,n])=>words[k](n)).join(' y ');
