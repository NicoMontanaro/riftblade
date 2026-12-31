// A big job, prepared without hurry. Each thing found beforehand opens another
// way in; one is enough. Rules only: game.js moves the player and the world.
import {places,freed} from './territory.js?v=165';
import {campSites} from './camps.js?v=165';
const nice=t=>t.split(' ').map((w,i)=>i&&/^(DEL?|LA|EL)$/.test(w)?w.toLowerCase():w[0]+w.slice(1).toLowerCase()).join(' ');
export const FORT='fuerte',TELL=600,NEAR=46,FAR=95,GUARD=30,WAVES=2,BLAST=35;
export const spots={reja:{x:21.6,z:-258,out:23.2},muro:{x:-20.9,z:-248,out:-22.9},armas:{x:3.2,z:-252.6}};
export const work={reja:4.5,muro:3.5,armas:6};
export const tools={
 cizalla:{name:'Cizalla de estibador',at:'puerto',where:'En el puerto, entre las herramientas de los estibadores.',way:'Por el desagüe',how:'Cortás la reja que da al bajo, del lado este. Entrás sin que te vean.',fact:'El desagüe sale detrás de las bolsas de arena. A esa pared no la mira nadie.'},
 uniforme:{name:'Uniforme de la guardia',at:'cumbre',where:'En el Vivac de la Cumbre, donde duerme la guardia del fuerte.',way:'Por la puerta grande',how:'Entrás caminando, vestido como ellos. No corras, no apuntes y no te arrimes a los oficiales ni a los perros.',fact:'El que duerme acá entra al fuerte cuando quiere. Nadie le pregunta el nombre.'},
 plano:{name:'Plano del túnel',at:'pueblo',spot:[-11.6,-122.2,-1.9],where:'En un sótano de Pueblo Viejo: se baja por atrás de la primera casa.',way:'Por el túnel viejo',how:'La boca está al oeste, tapada con tablas entre las ruinas de un rancho. Sale adentro del patio. Abajo hay dos durmiendo la guardia.',fact:'Los contrabandistas pasaban yerba y tabaco por abajo del muro. Alguien dibujó por dónde.'},
 carga:{name:'Carga de dinamita',at:'obraje',where:'En el obraje: con eso sacan los tocones.',way:'Por el muro flojo',how:'Volás el pedazo de muro remendado del lado oeste. Los que estén cerca quedan en el piso, pero se entera todo el fuerte.',fact:'El muro oeste está remendado con piedra suelta. Se nota desde afuera.'}
};
export const placeAt=k=>{const s=tools[k].spot;if(s)return {x:s[0],z:s[1],name:'Pueblo Viejo'};const v=places.find(p=>p.id===tools[k].at)||campSites.find(c=>c.id===tools[k].at);return {x:v.x,z:v.z,name:nice(v.name)}};
export const fresh=()=>({known:false,stage:'prep',have:[],aim:'',way:'',choice:'',clean:true,done:0});
export function normalizeHeist(save){
 const o=save.heist&&typeof save.heist==='object'?save.heist:{},have=(Array.isArray(o.have)?o.have:[]).filter((k,i,l)=>Object.hasOwn(tools,k)&&l.indexOf(k)===i);
 // Whoever leaves in the middle starts the way in again, with what he had.
 save.heist={...fresh(),known:o.known===true,stage:o.stage==='done'?'done':'prep',have,aim:Object.hasOwn(tools,o.aim)&&!have.includes(o.aim)?o.aim:have.length?FORT:'',done:Number.isFinite(o.done)?o.done:0};return save;
}
export const open=save=>save.heist?.known&&save.heist.stage!=='done'&&!save.world.places[FORT].free;
export const due=save=>!save.heist.known&&save.heist.stage!=='done'&&!save.world.places[FORT].free&&freed(save.world).length>0&&save.world.clock>=TELL;
export const aimAt=(save,k)=>{save.heist.aim=k};
export function find(save,k){const h=save.heist;if(!tools[k]||h.have.includes(k))return false;h.have.push(k);h.aim=FORT;return true}
export const lose=(save,k)=>{const h=save.heist;h.have=h.have.filter(v=>v!==k);if(!h.have.length&&h.aim===FORT)h.aim=k};
// Each way in is marked where it is opened, never at the mast of the fort.
export const doors={
 uniforme:{x:0,z:-236.5,label:'Entrá al fuerte caminando, con el uniforme puesto'},
 cizalla:{x:24.2,z:spots.reja.z,label:'Cortá la reja del fuerte, en el desagüe'},
 plano:{x:-51,z:-256.6,label:'Corré las tablas del rancho en ruinas y bajá al túnel'},
 carga:{x:-24.4,z:spots.muro.z,label:'Poné la carga en el muro flojo del fuerte'}
};
// "found": where each tool really lies; "from": the player; "home": a place of
// ours to go back to. A mark always stands on something that is there.
export function goal(save,{found=null,from=null,home=null}={}){
 const h=save.heist;if(!open(save))return null;const base={id:'golpe',who:'EL ARSENAL',color:'#ffc46b',text:''};
 if(h.stage==='out')return {...base,label:'Alejate del fuerte y volvé con lo tuyo',x:home?.x??0,z:home?.z??-150};
 // From the yard the mark is the way into the keep; the store is marked only
 // once inside, where it can be seen.
 if(h.stage==='in'){if(!from||inKeep(from.x,from.z))return {...base,label:'Abrí el depósito: los cajones de fusiles, contra la ventana',x:spots.armas.x,z:spots.armas.z};
  const k=keepDoors.map(q=>[Math.hypot(q.x-from.x,q.z-from.z),q]).sort((a,b)=>a[0]-b[0])[0][1];return {...base,label:'Entrá al torreón: el depósito de armas está adentro',x:k.x,z:k.z}}
 if(tools[h.aim]&&!h.have.includes(h.aim)){const v=found?.[h.aim]?{x:found[h.aim][0],z:found[h.aim][1]}:placeAt(h.aim);return {...base,label:tools[h.aim].name,x:v.x,z:v.z}}
 if(h.aim===FORT&&h.have.length){const far=k=>from?Math.hypot(doors[k].x-from.x,doors[k].z-from.z):0,k=h.have.slice().sort((a,b)=>far(a)-far(b))[0];return {...base,...doors[k]}}return null;
}
// The keep in the middle of the yard, and its three ways in.
export const inKeep=(x,z)=>x>-5.4&&x<5.4&&z>-260.9&&z<-251.1;
export const keepDoors=[{x:0,z:-250.3},{x:0,z:-261.7},{x:6.2,z:-256}];
export const inside=(x,z)=>x>-20&&x<20&&z>-266&&z<-241;
export function enter(save,way){const h=save.heist;if(h.stage!=='prep'||!open(save))return false;Object.assign(h,{stage:'in',way,clean:true,choice:''});return true}
export const choices={
 vecinos:{name:'Repartirlas entre los vecinos',text:'Cada pueblo libre queda con toda la guardia que puede tener, y el próximo ataque tarda más.',label:'REPARTIR'},
 mejores:{name:'Quedarte con lo mejor',text:'Una carabina liviana excelente y un montón de material para el campamento.',label:'QUEDARTE'},
 volar:{name:'Volar el depósito',text:'Usás la carga acá adentro. Tenés medio minuto para salir. La ocupación entera se queda corta de balas.',label:'VOLARLO'}
};
export function choose(save,k){const h=save.heist;if(h.stage!=='in'||!choices[k]||k==='volar'&&!h.have.includes('carga'))return false;h.choice=k;h.stage='out';if(k==='volar')lose(save,'carga');return true}
// Falling, or leaving with nothing: everything can be tried again.
export function fail(save){const h=save.heist;if(h.stage==='prep'||h.stage==='done')return false;Object.assign(h,{stage:'prep',way:'',choice:'',clean:true,aim:h.have.length?FORT:''});return true}
export const pay={vecinos:{metal:10,circuits:8,supplies:14},mejores:{metal:26,circuits:20,supplies:16},volar:{metal:8,circuits:10,supplies:6}};
export function finish(save){
 const h=save.heist,w=save.world;if(h.stage!=='out')return null;const own=freed(w),xp=300+(h.clean?120:0),got=pay[h.choice];
 for(const [k,n] of Object.entries(got))save.stock[k]=(save.stock[k]||0)+n;save.xp=(save.xp||0)+xp;
 if(h.choice==='vecinos'){for(const p of own)w.places[p.id].guard=2;w.next=Math.max(w.next||0,w.clock+1500)}
 if(h.choice==='mejores')save.gear.vanguard=Math.min(99,(save.gear.vanguard||0)+1);
 if(h.choice==='volar'){w.tide=Math.max(0,(w.tide||0)-2);w.next=Math.max(w.next||0,w.clock+2400);if(save.camp?.raid)save.camp.raid.next=Math.max(save.camp.raid.next||0,w.clock+2400)}
 const out={choice:h.choice,xp,got,clean:h.clean,way:h.way};Object.assign(h,{stage:'done',done:w.clock,aim:''});return out;
}
export const after={vecinos:'Repartimos todo. Hoy en cada pueblo hay alguien despierto con un fusil.',mejores:'Buen fusil ese. El resto ya está en el container. No sabés la cara de la gente.',volar:'Se vio desde acá. Se quedaron sin balas para medio estero.'};
