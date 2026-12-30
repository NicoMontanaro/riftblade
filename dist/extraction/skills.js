// Skills that grow by doing. Nothing to buy or assign: every shot that lands,
// every cut, every fish leaves a little practice, and it is never lost.
export const TOP=50;
export const skills={
 punteria:{name:'Puntería',how:'Acertar y derrotar con armas de fuego',gain:l=>'+'+Math.round(aim(l)*100)+' % de daño · −'+Math.round((1-steady(l))*100)+' % de dispersión'},
 machete:{name:'Machete',how:'Cortar y derrotar con el machete',gain:l=>'+'+Math.round(edge(l)*100)+' % de daño'},
 sigilo:{name:'Sigilo',how:'Derrotar sin que den la alarma',gain:l=>'−'+Math.round((1-quiet(l))*100)+' % de ruido'},
 rebusque:{name:'Rebusque',how:'Juntar botín',gain:l=>Math.round(luck(l)*100)+' % de encontrar material de más'},
 curacion:{name:'Curación',how:'Usar vendajes',gain:l=>'Cada vendaje cura '+bandage(l)},
 herreria:{name:'Herrería',how:'Mejorar armas',gain:l=>'−'+Math.round(thrift(l)*100)+' % de materiales al mejorar'},
 pesca:{name:'Pesca',how:'Pescar en las cañas de la orilla',gain:l=>{const n=fish.find(f=>f.level>l);return n?'Próximo: '+n.name.toLowerCase()+', nivel '+n.level:'Pescás de todo'}},
 caza:{name:'Caza',how:'Cazar y faenar animales del estero',gain:l=>Math.round(extra(l)*100)+' % de sacar una porción de más'},
 cocina:{name:'Cocina',how:'Asar pescado y carne en el fogón',gain:l=>'Quemás '+Math.round(burn(l,fish[2])*100)+' de cada 100 bogas'}
};
const step=l=>(l-1)/(TOP-1);
export const aim=l=>.20*step(l),steady=l=>1-.28*step(l),edge=l=>.25*step(l),quiet=l=>1-.40*step(l),luck=l=>.05+.55*step(l),bandage=l=>35+Math.round(30*step(l)),thrift=l=>.25*step(l),extra=l=>.10+.70*step(l);
// Practice needed to reach a level: quick at first, a long road at the end.
export const need=l=>12*(l-1)*(l+4);
export function levelFor(xp){let l=1;while(l<TOP&&xp>=need(l+1))l++;return l}
export const level=(save,id)=>levelFor(save.skills?.[id]||0);
export const total=save=>Object.keys(skills).reduce((n,k)=>n+level(save,k),0);
export function progress(save,id){const xp=save.skills?.[id]||0,l=levelFor(xp);return l>=TOP?1:(xp-need(l))/(need(l+1)-need(l))}
// Returns the new level when this practice raised it, otherwise 0.
export function practise(save,id,n){
 if(!Object.hasOwn(skills,id)||!(n>0))return 0;save.skills??={};const before=level(save,id);save.skills[id]=Math.min(need(TOP),(save.skills[id]||0)+n);const now=level(save,id);return now>before?now:0;
}
// ---- Fish of the Paraná and the lagoons
export const fish=[
 {id:'mojarra',name:'Mojarra',level:1,heal:15,xp:14},{id:'bagre',name:'Bagre',level:5,heal:22,xp:20},{id:'boga',name:'Boga',level:12,heal:30,xp:30},
 {id:'pacu',name:'Pacú',level:20,heal:38,xp:42},{id:'surubi',name:'Surubí',level:30,heal:48,xp:60},{id:'dorado',name:'Dorado',level:42,heal:60,xp:85}];
// ---- Meat of the animals of the marshes
export const game=[
 {id:'carpincho',name:'Carne de carpincho',level:3,heal:28,xp:24},{id:'nandu',name:'Picana de ñandú',level:10,heal:36,xp:34},{id:'yacare',name:'Cola de yacaré',level:18,heal:46,xp:48},
 {id:'chancho',name:'Costillar de chancho',level:7,heal:34,xp:30},{id:'ciervo',name:'Lomo de ciervo',level:14,heal:42,xp:42}];
export const foods=[...fish,...game];
export const fishOf=id=>foods.find(f=>f.id===id);
export function carve(save,id,rng=Math.random){const n=1+(rng()<extra(level(save,'caza'))?1:0);let kept=0;for(let i=0;i<n;i++)if(store(save,'raw',id))kept++;return kept}
export const STOCK=99;
export function normalizeSkills(save){
 const old=save.skills&&typeof save.skills==='object'?save.skills:{},out={};for(const k of Object.keys(skills)){const v=Number(old[k]);out[k]=Number.isFinite(v)?Math.max(0,Math.min(need(TOP),Math.floor(v))):0}save.skills=out;
 const L=save.larder&&typeof save.larder==='object'?save.larder:{},shelf=o=>Object.fromEntries(foods.map(f=>[f.id,Math.max(0,Math.min(STOCK,Math.floor(Number(o?.[f.id])||0)))]));save.larder={raw:shelf(L.raw),cooked:shelf(L.cooked)};return save;
}
export const portions=(save,kind='cooked')=>foods.reduce((n,f)=>n+(save.larder?.[kind]?.[f.id]||0),0);
// The better the hand, the bigger the catch, though small fish never stop biting.
export function bite(l,rng=Math.random){const can=fish.filter(f=>f.level<=l);let i=can.length-1;while(i>0&&rng()<.45)i--;return can[i]}
export function store(save,kind,id){const shelf=save.larder[kind];if(shelf[id]>=STOCK)return false;shelf[id]++;return true}
export const burn=(l,f)=>Math.max(0,Math.min(.6,.35+(f.level-l)*.02-(l-1)*.004));
export function cook(save,id,rng=Math.random){
 const f=fishOf(id);if(!f||!(save.larder.raw[id]>0))return null;const l=level(save,'cocina');save.larder.raw[id]--;
 const burnt=rng()<burn(l,f)||!store(save,'cooked',id);return {fish:f,burnt,up:practise(save,'cocina',burnt?Math.ceil(f.xp*.25):f.xp)};
}
// Eating on the go closes wounds. The smallest that is enough goes first.
export function eat(save,missing){
 const have=foods.filter(f=>save.larder.cooked[f.id]>0).sort((a,b)=>a.heal-b.heal);if(!have.length||!(missing>0))return null;const f=have.find(v=>v.heal>=missing)||have.at(-1);save.larder.cooked[f.id]--;return f;
}
// A proper meal by the fire: more health for a while, like Anahí's stew.
export function feast(save,id){
 const f=fishOf(id);if(!f||!(save.larder.cooked[id]>0))return 0;save.larder.cooked[id]--;const n=Math.round(f.heal/2),now=save.world.clock,h=save.help;
 h.meal=Math.max(n,h.mealUntil>now?h.meal:0);h.mealUntil=now+1200;return n;
}
