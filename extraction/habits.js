// What the occupation has learnt about the way the player fights. Only what a
// survivor saw counts, new habits push out old ones, and whoever arrives next
// comes equipped for them. Every answer can be seen and has its own way round.
export const kinds={
 cabeza:{name:'Tirás a la cabeza',gear:'caretas de acero',say:'Ojo: andan repartiendo caretas de acero. El primer tiro a la cabeza se lo va a comer la careta.'},
 machete:{name:'Peleás con machete',gear:'brazales',say:'Se están poniendo brazales para atajar el machete. Entrales por la espalda o de abajo hacia arriba.'},
 sigilo:{name:'Atacás sin que te vean',gear:'guardias más atentos',say:'Los guardias ya no se duermen y miran más a los costados. Saben que andás escondido.'},
 noche:{name:'Andás a oscuras',gear:'linternas para todos',say:'Mandaron linternas para todas las patrullas. De noche ya no vas a estar tan tapado.'},
 lejos:{name:'Tirás de lejos',gear:'tiradores',say:'Trajeron más tiradores: alguien contó que los volteás de lejos.'}
};
const ids=Object.keys(kinds),RATE=.045,UP=[.28,.52],SLACK=.07,SHARE=[0,.38,.72];
export const freshHabits=()=>({v:Object.fromEntries(ids.map(k=>[k,0])),level:Object.fromEntries(ids.map(k=>[k,0]))});
export function normalizeHabits(raw){
 const h=freshHabits();for(const k of ids){const v=raw?.v?.[k],l=raw?.level?.[k];if(Number.isFinite(v))h.v[k]=Math.max(0,Math.min(1,v));if([0,1,2].includes(l))h.level[k]=l}return h;
}
const settle=(h,k)=>{const v=h.v[k],was=h.level[k];let l=v>=UP[1]?2:v>=UP[0]?1:0;if(l<was&&v>=UP[was-1]-SLACK)l=was;h.level[k]=l;return l-was};
// One more man down in front of somebody who can tell. Returns what changed.
export function learn(h,seen){
 const news=[];for(const k of ids){h.v[k]+=((seen[k]?1:0)-h.v[k])*RATE;const d=settle(h,k);if(d)news.push({kind:k,up:d>0,level:h.level[k]})}return news;
}
// Without their chief the reports get lost.
export function forget(h,keep=.6){const news=[];for(const k of ids){h.v[k]*=keep;const d=settle(h,k);if(d)news.push({kind:k,up:false,level:h.level[k]})}return news}
const roll=(key,k)=>{let n=2166136261;for(const c of key+k){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}n^=n>>>15;return (n>>>0)%1000/1000};
export const answers=(h,key)=>ids.filter(k=>roll(String(key),k)<SHARE[h.level[k]]*(k==='lejos'?.32:1));
// Dresses one man. Chiefs, dogs and machines keep their own rules.
export function equip(e,h,key){
 if(!e||e.chief||e.hunter||e.role==='boss'||e.perch||e.craft==='dog'||e.craft==='mortar')return [];
 const got=answers(h,key);
 if(got.includes('cabeza'))e.visor=true;if(got.includes('machete')&&e.craft!=='shield')e.bracer=true;if(got.includes('noche'))e.lamp=true;
 if(got.includes('sigilo')){e.wary=true;if(e.rest==='sleep'){e.rest='';if(e.ai?.post)e.ai.post.act='guard'}}
 return got;
}
// The guard on the forearm stops one cut that comes from the front.
export function parries(e,source){
 if(!e.bracer||source.pierce||e.stun>0||e.launched||e.down||source.rising||source.plunge)return false;
 const x=source.x-e.x,z=source.z-e.z,d=Math.hypot(x,z)||1;return (Math.sin(e.yaw)*x-Math.cos(e.yaw)*z)/d>.2;
}
export const known=h=>ids.filter(k=>h.level[k]).sort((a,b)=>h.v[b]-h.v[a]).map(k=>({kind:k,level:h.level[k],...kinds[k]}));
