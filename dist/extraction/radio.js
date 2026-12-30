// The set on the vest. Neighbours say what they see on the roads; one voice at
// a time, never twice the same, and nothing old: news goes stale.
export const SHOW=6.2,GAP=5,STALE=25;
export const freshRadio=()=>({queue:[],now:null,rest:0,last:''});
export function say(q,who,text,{urgent=false}={}){
 if(q.last===text||q.now?.text===text||q.queue.some(m=>m.text===text))return false;
 const m={who,text,urgent,age:0};if(urgent)q.queue.unshift(m);else q.queue.push(m);if(q.queue.length>3)q.queue.length=3;return true;
}
export function tickRadio(q,dt,quiet=false){
 for(const m of q.queue)m.age+=dt;q.queue=q.queue.filter(m=>m.age<STALE);
 if(q.now){q.now.left-=dt;if(q.now.left<=0){q.now=null;q.rest=GAP}return null}
 if((q.rest-=dt)>0||!q.queue.length||quiet&&!q.queue[0].urgent)return null;
 const m=q.queue.shift();q.now={...m,left:SHOW};q.last=m.text;return q.now;
}
const small=new Set(['DEL','DE','LA','EL']);
export const nice=name=>name.split(' ').map((w,i)=>i&&small.has(w)?w.toLowerCase():w[0]+w.slice(1).toLowerCase()).join(' ');
export const lines={
 depart:(a,b)=>`Salió un camión cargado desde ${a} hacia ${b}. Te lo marco en el mapa.`,
 arrive:(a,b)=>`El camión llegó a ${b}. Ahora van a estar mejor armados.`,
 seized:(a,b)=>`¡Bien ahí! Esa carga no llega más a ${b}.`,
 turned:(a,b)=>`El camión que iba a ${b} pegó la vuelta: ya no es de ellos.`,
 muster:(a,b)=>`Sale gente armada ${a?'desde '+a:'por el camino de afuera'} hacia ${b}. Podés cruzarla antes de que llegue.`,
 close:(a,b)=>`Ya se los ve venir, están cerca de ${b}.`,
 over:(a,b)=>`La columna no llegó a ${b}. ¡Te debemos una!`,
 thinned:(a,b)=>`Cayó la vanguardia, pero viene más gente hacia ${b}.`,
 held:(a,b)=>`Aguantamos en ${b}. Seguimos acá.`,
 lost:(a,b)=>`Nos sacaron de ${b}. Hay que volver por ella.`
};
