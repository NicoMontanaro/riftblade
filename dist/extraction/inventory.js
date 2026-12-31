// All gear is fictional, and scarce equipment is committed when a raid starts.
// State is deliberately local and compatible with the existing save format.
import {imprint} from './excellence.js?v=165';
export const gear={
 blade:{name:'Machete de campo',slot:'blade',rarity:'common',damage:43,desc:'Daño de hoja 43',free:true},
 ashblade:{name:'Machete Ceniza',slot:'blade',rarity:'rare',damage:57,desc:'Daño de hoja 57'},
 umbral:{name:'Machete de Umbral',slot:'blade',rarity:'epic',damage:72,desc:'Daño de hoja 72 · reliquia'},
 standard:{name:'Carabina M4A1',slot:'rifle',rarity:'common',mag:18,damage:22,desc:'18 cartuchos · daño 22',use:'La de todos los días: sirve a cualquier distancia.',free:true},
 smg:{name:'Subfusil Škorpion vz. 61',slot:'rifle',rarity:'common',gun:'smg',mag:32,damage:14,spread:.85,kick:.17,falloff:15,desc:'32 cartuchos · daño 14 · ráfaga rápida, corto alcance',use:'Para pelear adentro de las casas. De lejos no hace nada.',free:true},
 twins:{name:'Pistolas Walther P38',slot:'rifle',rarity:'common',gun:'twins',mag:26,damage:24,spread:1.15,kick:.22,falloff:12,agile:true,short:true,desc:'26 cartuchos · daño 24 · precisas en el aire',use:'Una en cada mano, para cuando se te vienen encima.',free:true},
 revolver:{name:'Revólver Colt Detective Special .38',slot:'rifle',rarity:'common',gun:'revolver',mag:6,damage:52,spread:.95,kick:.60,falloff:18,short:true,desc:'6 cartuchos · daño 52 · no lleva accesorios',use:'Seis tiros que pesan. Para el que apunta con calma.',free:true},
 carpincho:{name:'Escopeta IGA Coach Gun',slot:'rifle',rarity:'common',gun:'shotgun',mag:2,damage:16,pellets:9,cone:.034,spread:1.1,kick:.85,falloff:7,desc:'Doble caño, 2 cartuchos · 9 perdigones de 16 · demoledora de cerca · no lleva accesorios',use:'Dos tiros a quemarropa y a recargar.',free:true},
 yaguarete:{name:'Fusil Mosin-Nagant 7,62',slot:'rifle',rarity:'rare',gun:'bolt',mag:5,damage:98,spread:.55,kick:.80,optic:true,glass:'poste',desc:'5 cartuchos · daño 98 · cerrojo y mira telescópica 4×',use:'Un tiro, una baja, desde lejos. Lento para todo lo demás.'},
 vanguard:{name:'Carabina M4A1 SOPMOD',slot:'rifle',rarity:'rare',mag:24,damage:19,desc:'24 cartuchos · daño 19',use:'Como la M4A1 común, pero con más tiros y más rápida.'},
 sentinel:{name:'Fusil Mk 12 SPR',slot:'rifle',rarity:'epic',optic:true,glass:'mil',mag:12,damage:41,desc:'12 cartuchos · daño 41 · mira telescópica 5×',use:'Para voltear de lejos, tiro a tiro.'},
 // Carried by the chiefs of each zone; they cannot be crafted.
 foreman:{name:'Machete del Capataz',slot:'blade',rarity:'epic',damage:65,desc:'Daño de hoja 65 · del jefe de La Estancia'},
 duet:{name:'Pistolas Walther P38 del Casero',slot:'rifle',rarity:'epic',gun:'twins',mag:32,damage:28,spread:1,kick:.2,falloff:14,agile:true,short:true,desc:'32 cartuchos · daño 28 · precisas en el aire',use:'Las dos pistolas de El Casero, que manda en Barrio Este.'},
 dockhand:{name:'Subfusil Škorpion del Estibador',slot:'rifle',rarity:'epic',gun:'smg',mag:42,damage:14,spread:.75,kick:.15,falloff:17,desc:'42 cartuchos · daño 14 · ráfaga rápida',use:'El de El Estibador, jefe del puerto. Tira y tira sin recargar.'},
 bellringer:{name:'Fusil AKM del Campanero',rail:false,slot:'rifle',rarity:'epic',mag:10,damage:52,desc:'10 cartuchos · daño 52',use:'El de El Campanero, que vigilaba Pueblo Viejo desde la torre. Pocos tiros, muy fuertes.'},
 deed:{name:'Carabina M4A1 del Escribano',slot:'rifle',rarity:'epic',mag:22,damage:26,desc:'22 cartuchos · daño 26',use:'La de El Escribano, que se quedaba con los campos en la Colonia del Agua. Para pegar primero.'},
 heiress:{name:'Subfusil Škorpion de la Administradora',slot:'rifle',rarity:'epic',gun:'smg',mag:36,damage:17,spread:.7,kick:.15,falloff:18,desc:'36 cartuchos · daño 17',use:'El de La Administradora, dueña del Casco del Estero. Cuanto más acertás, más pega.'},
 ferryman:{name:'Machete del Lanchero',slot:'blade',rarity:'epic',damage:69,desc:'Daño de hoja 69 · del Destacamento Fluvial'},
 logger:{name:'Machetón del Obrajero',slot:'blade',rarity:'epic',damage:67,desc:'Daño de hoja 67 · del Obraje'},
 sower:{name:'Fusil AKM del Patrón',rail:false,slot:'rifle',rarity:'epic',mag:30,damage:22,desc:'30 cartuchos · daño 22',use:'El de El Patrón del arroz, de La Arrocera. Cargador largo, para cuando son muchos.'},
 caulker:{name:'Escopeta recortada del Astillero',slot:'rifle',rarity:'epic',gun:'shotgun',mag:2,damage:20,pellets:10,cone:.046,spread:1.2,kick:.90,falloff:6,desc:'Dos caños cortos · 10 perdigones de 20 · no lleva accesorios',use:'La de La Calafate, que arreglaba los barcos en el Astillero Viejo. Encima del otro, no perdona.'},
 garrison:{name:'Blindaje de guarnición',slot:'armor',rarity:'epic',armor:75,desc:'+75 armadura'},
 command:{name:'Mochila de mando',slot:'pack',rarity:'epic',capacity:18,desc:'18 espacios de carga'},
 fieldvest:{name:'Chaleco de campo',slot:'armor',rarity:'rare',armor:35,desc:'+35 armadura'},
 plated:{name:'Protección balística',slot:'armor',rarity:'epic',armor:60,desc:'+60 armadura'},
 poncho:{name:'Poncho del monte',slot:'armor',rarity:'rare',armor:15,desc:'+15 armadura'},
 coleto:{name:'Coleto de cuero',slot:'armor',rarity:'rare',armor:30,desc:'+30 armadura'},
 canana:{name:'Canana doble',slot:'armor',rarity:'rare',armor:20,desc:'+20 armadura'},
 morral:{name:'Morral liviano',slot:'pack',rarity:'rare',capacity:11,desc:'11 espacios de carga'},
 ranger:{name:'Mochila Ranger',slot:'pack',rarity:'rare',capacity:12,desc:'12 espacios de carga'},
 courier:{name:'Mochila Expedición',slot:'pack',rarity:'epic',capacity:15,desc:'15 espacios de carga'}
};
export const rarity={common:{label:'Común',hex:'#c4ceca',color:0xc4ceca},rare:{label:'Especial',hex:'#6dd4df',color:0x6dd4df},epic:{label:'Excepcional',hex:'#c6a3f7',color:0xc6a3f7},excel:{label:'Excelente',hex:'#7dffb0',color:0x1fae5a},intel:{label:'Objetivo',hex:'#f1c477',color:0xf1c477}};
// A gun is long, on the back, or short, at the belt: one of each and the machete.
export const slotOf=g=>g?.short?'side':g?.slot;
export const defaults={rifle:'standard',side:'twins',blade:'blade'};
export const slots={rifle:'Arma larga',side:'Arma corta',blade:'Machete',armor:'Protección',pack:'Mochila'};
// Before V138 both kinds shared one place.
export function sortGuns(o){if(gear[o.rifle]?.short){o.side=o.rifle;o.rifle='standard'}o.side??='twins';return o}
export const gunOf=(o,hand)=>o[hand==='side'?'side':'rifle'];
// Only the gun in use counts for what the equipment does.
export const inHand=(o,hand)=>({...o,rifle:gunOf(o,hand),side:null});
export const blank=()=>({metal:0,circuits:0,supplies:0});
export function upgradeSave(s,source=s.gear){
 const initial={vanguard:1,fieldvest:1,ranger:1};
 s.gear={};
 // Caller may pass the old gear object explicitly, so a completely empty stash
 // is never mistaken for a first run.
 let raw=source&&typeof source==='object'?source:initial;
 for(let [id,g] of Object.entries(gear))if(!g.free)s.gear[id]=Math.max(0,Math.min(99,Math.floor(Number(raw[id])||0)));
 s.loadout=sortGuns({rifle:'standard',blade:'blade',armor:null,pack:null,...s.loadout});
 for(let slot of Object.keys(slots)){let id=s.loadout[slot];if(!id||slotOf(gear[id])!==slot||(!gear[id].free&&!s.gear[id]))s.loadout[slot]=defaults[slot]||null}
 delete s.contract;delete s.contractsDone;s.losses=Math.max(0,Number(s.losses)||0);
 return s;
}
export function select(s,slot,id){if(!(slot in slots))return false;if(id===null&&!defaults[slot]){s.loadout[slot]=null;return true}if(slotOf(gear[id])!==slot||!gear[id].free&&!s.gear[id])return false;s.loadout[slot]=id;return true}
export function begin(s){
 let equipped={...s.loadout};
 for(let slot of Object.keys(slots)){let id=equipped[slot];if(!id||slotOf(gear[id])!==slot||(!gear[id].free&&!s.gear[id]))equipped[slot]=defaults[slot]||null;else if(!gear[id].free)s.gear[id]--}
 s.runs=(s.runs||0)+1;
 let rifle=gear[equipped.rifle]||gear.standard;
 return {equipped,capacity:gear[equipped.pack]?.capacity||8,armor:gear[equipped.armor]?.armor||0,rifle,blade:gear[equipped.blade]||gear.blade,cargo:[],got:[],kills:0,chiefs:[],closed:false};
}
// Loose materials share their space: a stack holds STACK units, whatever they
// are. Equipment keeps its own size. Ammunition never comes in here.
export const STACK=12;
const units=o=>['metal','circuits','supplies'].reduce((n,k)=>n+(o?.[k]||0),0),solid=c=>!!(c.gear||c.mod);
export const stacks=n=>Math.ceil(n/STACK);
export function used(run){if(!run)return 0;let n=0,loose=0;for(const c of run.cargo){loose+=units(c.loot);if(solid(c)||!units(c.loot))n+=c.size??1}return n+stacks(loose)}
export function totals(run){let r=blank();for(let item of run?.cargo||[])for(let k of Object.keys(r))r[k]+=item.loot?.[k]||0;return r}
export function room(run,item){return !!run&&!run.closed&&used({cargo:[...run.cargo,item]})<=run.capacity}
export function collect(run,item){
 if((run.got||=[]).includes(item.id)||!room(run,item)||run.cargo.some(c=>c.id===item.id))return false;run.got.push(item.id);if(run.got.length>200)run.got.shift();
 const n=units(item.loot);if(solid(item)||!n)run.cargo.push({...item,loot:blank()});
 if(n){let heap=run.cargo.find(c=>c.id==='materiales');if(!heap)run.cargo.push(heap={id:'materiales',name:'Materiales',size:1,rarity:'common',ammo:0,loot:blank()});for(const k of Object.keys(heap.loot))heap.loot[k]+=item.loot[k]||0;heap.size=stacks(units(heap.loot))}
 return true;
}
// Put on what was found, right there. What was worn takes its place in the pack.
export function equip(run,id){
 const i=run?.cargo.findIndex(c=>c.id===id)??-1,item=run?.cargo[i],g=gear[item?.gear];if(!g)return false;
 const place=slotOf(g),old=run.equipped[place],next=run.cargo.filter((c,j)=>j!==i);if(old&&gear[old]&&!gear[old].free)next.push({id:'usado-'+old+'-'+(run.swaps=(run.swaps||0)+1),name:gear[old].name,gear:old,size:2,rarity:gear[old].rarity,ammo:0,loot:blank()});
 const capacity=run.capacity+(g.slot==='pack'?g.capacity-(gear[old]?.capacity||8):0);if(used({cargo:next})>capacity)return false;
 run.cargo=next;run.equipped[place]=item.gear;run.capacity=capacity;return true;
}
export function drop(run,id){let i=run?.cargo.findIndex(c=>c.id===id)??-1;return i<0?null:run.cargo.splice(i,1)[0]}
// Whatever is paid or handed over leaves the pack first; the camp's store only
// covers the rest. The game links the outing in progress to the save.
const outings=new WeakMap(),kinds=Object.keys(blank());
export function link(s,current){outings.set(s,current)}
const outing=s=>{const r=outings.get(s)?.();return r&&!r.closed?r:null};
export function funds(s){const c=totals(outing(s)),r={};for(const k of kinds)r[k]=(s.stock?.[k]||0)+c[k];return r}
export function afford(s,cost){const f=funds(s);return Object.entries(cost).every(([k,n])=>(f[k]||0)>=n)}
export function spend(s,cost){
 if(!afford(s,cost))return false;const run=outing(s),left={...cost};
 if(run){
  const before=used(run);
  for(const c of run.cargo)for(const k of kinds){const n=Math.min(c.loot?.[k]||0,left[k]||0);if(n){c.loot={...c.loot,[k]:c.loot[k]-n};left[k]-=n;c.paid=true}}
  run.cargo=run.cargo.filter(c=>solid(c)||!c.paid||units(c.loot)>0);for(const c of run.cargo){delete c.paid;if(c.id==='materiales')c.size=stacks(units(c.loot))}
  run.sent=(run.sent||0)+before-used(run);
 }
 for(const [k,n] of Object.entries(left))if(n)s.stock[k]=(s.stock[k]||0)-n;return true;
}
// Hand the whole load to somebody trustworthy: it travels to the camp's store.
export function stow(s){
 // What was given to be delivered is not for the store.
 const run=outing(s),held=run?.cargo.filter(c=>c.errand)||[];if(run)run.cargo=run.cargo.filter(c=>!c.errand);const n=used(run);if(!n){if(run)run.cargo.push(...held);return 0}const loot=totals(run);
 for(const k of kinds)s.stock[k]=(s.stock[k]||0)+loot[k];
 for(const c of run.cargo){if(c.gear&&gear[c.gear]){if(!gear[c.gear].free)s.gear[c.gear]=Math.min(99,(s.gear[c.gear]||0)+1);if(c.ex)imprint(s,c.gear,gear[c.gear].slot,c.ex)}if(c.mod)s.mods={...s.mods,[c.mod]:true}}
 run.cargo=held;run.sent=(run.sent||0)+n;return n;
}
// Walking out and straight back is not a rewarded outing.
export const productive=r=>!!r&&(r.kills>0||r.used>0);
export function settle(s,run,success){
 if(!run||run.closed)return null;run.closed=true;
 let loot=totals(run),found=run.cargo.filter(c=>c.gear).map(c=>c.gear),equipped=Object.values(run.equipped).filter(id=>id&&!gear[id].free);
 if(success){for(let k of Object.keys(loot))s.stock[k]=(s.stock[k]||0)+loot[k];
  for(const c of run.cargo)if(c.gear&&c.ex&&gear[c.gear])imprint(s,c.gear,gear[c.gear].slot,c.ex);
  for(let id of [...found,...equipped])if(!gear[id]?.free)s.gear[id]=Math.min(99,(s.gear[id]||0)+1);
  // What he came back wearing is what he goes on wearing.
  for(const slot of Object.keys(slots)){const id=run.equipped[slot];if(gear[id]&&slotOf(gear[id])===slot&&(gear[id].free||s.gear[id]>0))s.loadout[slot]=id}
 if(run.kills>0||run.cargo.length||run.sent)s.extractions=(s.extractions||0)+1;
 }else{s.losses++;for(let slot of Object.keys(slots))if(s.loadout[slot]&&!gear[s.loadout[slot]]?.free&&!s.gear[s.loadout[slot]])s.loadout[slot]=defaults[slot]||null}
 return {success,camps:run.camps||0,missions:run.missions||0,chiefs:[...(run.chiefs||[])],style:run.bestRank||0,loot,found,equipped,kills:run.kills,used:used(run)+(run.sent||0)};
}
export function makeCaches(points,runNumber){
 const common=[
 ['Chatarra técnica',{metal:4,circuits:0,supplies:1}],['Componentes',{metal:1,circuits:3,supplies:0}],['Caja médica',{metal:0,circuits:0,supplies:4}],['Piezas de estación',{metal:5,circuits:1,supplies:0}]
 ];
 const special=['vanguard','fieldvest','ranger','ashblade','poncho','coleto','canana','morral'],epic=['sentinel','plated','courier'];
 return points.map(([x,z,y,,tier],i)=>{
  let b={id:'cache-'+i,x,z,y,size:1,ammo:6,rarity:'common'};
  if(i===7||i===3||i===17){let id=epic[(runNumber+i)%epic.length];return {...b,name:gear[id].name,gear:id,size:2,rarity:'epic',loot:blank(),ammo:0}}
  if(i===4||i===10||i===14||i===19){let id=special[(runNumber+i)%special.length];return {...b,name:gear[id].name,gear:id,size:2,rarity:'rare',loot:blank(),ammo:0}}
  // Upper floors of the outer territory carry an authored tier.
  if(tier){const pool=tier==='epic'?epic:special,id=pool[(runNumber+i)%pool.length];return {...b,name:gear[id].name,gear:id,size:2,rarity:tier,loot:blank(),ammo:0}}
  let [name,loot]=common[(runNumber+i)%common.length];return {...b,name,loot:{...loot}};
 });
}

// A compact crafting loop using the existing three resources, not a new currency.
export const recipes={
 vanguard:{cost:{metal:5,circuits:2},workshop:0},
 fieldvest:{cost:{metal:4,supplies:3},workshop:0},
 ashblade:{cost:{metal:6,circuits:1},workshop:0},
 ranger:{cost:{metal:3,supplies:4},workshop:0},
 poncho:{cost:{circuits:1,supplies:6},workshop:0},
 coleto:{cost:{metal:3,supplies:5},workshop:0},
 canana:{cost:{metal:5,supplies:3},workshop:0},
 morral:{cost:{metal:1,supplies:5},workshop:0},
 yaguarete:{cost:{metal:9,circuits:3,supplies:2},workshop:1},
 sentinel:{cost:{metal:10,circuits:5},workshop:1},
 plated:{cost:{metal:9,supplies:5},workshop:1},
 courier:{cost:{metal:6,supplies:7},workshop:1}
};
export function canCraft(s,id){let r=recipes[id];return !!r&&(s.levels?.workshop||0)>=r.workshop&&(s.gear?.[id]||0)<99&&Object.entries(r.cost).every(([k,n])=>(s.stock[k]||0)>=n)}
export function craft(s,id){if(!canCraft(s,id))return false;for(let [k,n] of Object.entries(recipes[id].cost))s.stock[k]-=n;s.gear[id]=(s.gear[id]||0)+1;return true}
