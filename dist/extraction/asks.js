// Small favours for each place of ours and for the camp: fish for the pot, a
// letter, a box of medicine. Pure rules over the save.
import {places,placeOf} from './territory.js?v=157';
import {fish,game,portions} from './skills.js?v=157';
import {CAMP} from './safehouse.js?v=157';
export const REST=780,MOST=4,CAMPO='campamento';
export const askers={
 campamento:{name:'Mirta Ojeda',trade:'La de la olla',slim:true},estancia:{name:'Ofelia Báez',trade:'Cocinera',slim:true},barrio:{name:'Lito Cardozo',trade:'Almacenero'},pueblo:{name:'Rosa Miño',trade:'Panadera',slim:true},
 puerto:{name:'Beto Sandoval',trade:'Estibador'},cuartel:{name:'Hugo Leiva',trade:'Sereno'},colonia:{name:'Nora Insaurralde',trade:'Partera',slim:true},casco:{name:'Delfina Roa',trade:'Bibliotecaria',slim:true},fluvial:{name:'Chiche Molina',trade:'Pescador'},fuerte:{name:'Amparo Ruiz',trade:'Puestera',slim:true}
};
const spare=[['Teresa Luque','Vecina'],['Omar Pintos','Peón'],['Alicia Vera','Vecina'],['Raúl Escobar','Puestero']];
export const askerOf=id=>askers[id]||(()=>{const i=Math.max(0,places.findIndex(p=>p.id===id))%spare.length,[name,trade]=spare[i];return {name,trade,slim:i%2===0}})();
export const kinds={
 fish:{title:'Pescado para la olla',ask:['Somos muchos y la olla es una. Traenos pescado, del que sea.','Hoy no hay carne. Con unos pescados hago un chupín que los levanta a todos.'],thanks:'Hoy come todo el mundo. Quedate, que sobra un plato.',pay:n=>({metal:3+n,supplies:2})},
 letter:{title:'Una carta',ask:['Hace un año que no sé nada de mi gente. ¿Le llevás esto a %s, en mano?','Por radio nos escuchan. Esto va en papel: es para %s.'],thanks:'Es la letra de ella. Esperá que me siento.',pay:()=>({circuits:3,supplies:3})},
 fry:{title:'Algo caliente',ask:['Los que hacen guardia comen frío hace días. ¿Nos asás algo en tu fogón?'],thanks:'Todavía está tibio. No sabés lo que vale eso.',pay:n=>({metal:2+n,circuits:3})},
 box:{title:'Los remedios',ask:['Acá sobran vendas y a %s le faltan. Llevales esta caja, que no pesa.'],thanks:'Justo. Anoche usamos la última.',pay:()=>({metal:5,circuits:2})},
 meat:{title:'Carne del estero',ask:['Un carpincho, un ñandú, lo que se cruce. Hay chicos que no saben lo que es un asado.'],thanks:'Esto lo aso despacio. Se va a oler hasta la ruta.',pay:n=>({circuits:2+n,supplies:4})},
 metal:{title:'Chapas para el techo',ask:['Llueve adentro igual que afuera. Con un poco de metal cierro el techo antes de la próxima.'],thanks:'Que llueva nomás.',pay:()=>({supplies:9}),cost:6}
};
const order=['fish','letter','meat','box','fry','metal'];
export const ours=(save,id)=>id===CAMPO||!!save.world.places[id]?.free;
export const where=id=>id===CAMPO?{x:CAMP.x,z:CAMP.z,name:'EL CAMPAMENTO'}:placeOf(id);
export const all=[CAMPO,...places.map(p=>p.id)];
const fresh=()=>({n:0,next:0,job:null}),clean=v=>Math.max(0,Math.min(9999,Math.floor(Number(v)||0)));
export function normalizeAsks(save){
 const old=save.asks&&typeof save.asks==='object'?save.asks:{},now=save.world?.clock||0,out={};
 for(const id of all){const v=old[id]&&typeof old[id]==='object'?old[id]:{},o=out[id]=fresh();o.n=clean(v.n);o.next=Number.isFinite(v.next)?Math.max(0,Math.min(v.next,now+REST)):0;const j=v.job;
  if(j&&kinds[j.kind]&&(!['letter','box'].includes(j.kind)||all.includes(j.to)&&j.to!==id))o.job={kind:j.kind,n:Math.max(1,Math.min(9,clean(j.n))),to:j.to||'',text:clean(j.text)}}
 save.asks=out;return save;
}
export const count=(save,kind)=>['fish','meat'].includes(kind)?(kind==='fish'?fish:game).reduce((n,f)=>n+(save.larder?.raw?.[f.id]||0),0):kind==='fry'?portions(save):0;
// Takes the humblest pieces first: the good ones stay with whoever got them.
export function take(save,kind,n){
 const shelf=save.larder[kind==='fry'?'cooked':'raw'],list=(kind==='fish'?fish:kind==='meat'?game:[...fish,...game]).slice().sort((a,b)=>a.heal-b.heal);if(count(save,kind)<n)return false;
 for(const f of list){const k=Math.min(n,shelf[f.id]||0);shelf[f.id]-=k;n-=k}return true;
}
export function next(save,id){
 const v=save.asks[id],at=id===CAMPO?0:1+places.findIndex(p=>p.id===id);
 for(let i=0;i<order.length;i++){
  const kind=order[(v.n+at*2+i)%order.length],text=v.n%kinds[kind].ask.length;
  if(kind==='letter'||kind==='box'){const l=all.filter(o=>o!==id&&ours(save,o));if(!l.length)continue;return {kind,n:1,to:l[(v.n+at)%l.length],text}}
  return {kind,n:kind==='fish'?3+Math.min(3,v.n>>1):kind==='metal'?1:2+Math.min(2,v.n>>2),to:'',text};
 }
 return null;
}
export const active=save=>all.filter(id=>save.asks?.[id]?.job);
export function status(save,id,afford=()=>false){
 const v=save.asks?.[id];if(!v||!ours(save,id))return 'none';if(v.job){const j=v.job;return j.to?'active':(j.kind==='metal'?afford({metal:kinds.metal.cost}):count(save,j.kind)>=j.n)?'ready':'active'}
 return v.next>save.world.clock?'rest':active(save).length>=MOST?'full':'offer';
}
export const words=(save,id,j)=>kinds[j.kind].ask[j.text%kinds[j.kind].ask.length].replace('%s',j.to?askerOf(j.to).name+', de '+nice(where(j.to).name):'');
export const nice=t=>t.split(' ').map((w,i)=>i&&/^(DEL?|LA|EL)$/.test(w)?w.toLowerCase():w[0]+w.slice(1).toLowerCase()).join(' ');
export const need=j=>({fish:j.n+' pescados crudos',meat:j.n+' piezas de carne',fry:j.n+' porciones asadas',metal:kinds.metal.cost+' de metal'})[j.kind]||'';
export const xpOf=(save,id)=>35+5*Math.min(8,save.asks[id].n);
export function accept(save,id){if(status(save,id)!=='offer')return null;return save.asks[id].job=next(save,id)}
// Letters and boxes addressed to somebody of this place.
export const incoming=(save,id)=>all.filter(o=>save.asks?.[o]?.job?.to===id);
export function finish(save,id,spend=()=>false){
 const v=save.asks[id],j=v?.job;if(!j)return null;const k=kinds[j.kind];
 if(j.kind==='metal'?!spend({metal:k.cost}):!j.to&&!take(save,j.kind,j.n))return null;
 const pay=k.pay(j.n),xp=xpOf(save,id);for(const [r,n] of Object.entries(pay))save.stock[r]=(save.stock[r]||0)+n;save.xp=(save.xp||0)+xp;v.n++;v.job=null;v.next=save.world.clock+REST;
 // Every third favour the place gets better at looking after itself.
 const p=save.world.places[j.to&&j.to!==CAMPO?j.to:id];let guard=false;if(p&&v.n%3===0&&(p.guard||0)<2){p.guard=(p.guard||0)+1;guard=true}
 return {pay,xp,thanks:k.thanks,job:j,guard};
}
// What can no longer be done, because the place fell. Returns whose it was.
export function drop(save){const out=[];for(const id of active(save))if(!ours(save,id)||save.asks[id].job.to&&!ours(save,save.asks[id].job.to)){Object.assign(save.asks[id],{job:null,next:0});out.push(id)}return out}
export function points(save,p,{rods=[],fauna=[],caches=[],afford=()=>false}={}){
 const near=l=>l.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
 return active(save).map(id=>{const j=save.asks[id].job,who=askerOf(id).name,back=status(save,id,afford)==='ready',have=count(save,j.kind),part=Math.min(have,j.n)+' de '+j.n;let at=where(j.to||id),label=j.to?(j.kind==='letter'?'Carta para ':'Remedios para ')+askerOf(j.to).name:back?'Entregá lo que te pidieron':'';
  if(!j.to&&!back){if(j.kind==='fish'){at=near(rods)||at;label='Pescado · '+part}if(j.kind==='meat'){at=near(fauna.filter(a=>a.health===undefined?a.hp>0:a.health>0))||at;label='Carne · '+part}if(j.kind==='fry'){at=where(CAMPO);label='Asado en tu fogón · '+part}if(j.kind==='metal'){at=near(caches.filter(c=>c.loot?.metal>0&&!c.stash&&!c.pack))||at;label='Juntá '+kinds.metal.cost+' de metal'}}
  return {id:'p-'+id,who,label,x:at.x,z:at.z,color:'#f3c98b',text:''}});
}
