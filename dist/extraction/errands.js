// Work that keeps coming: three neighbours of the south ask for something of
// their own trade, again and again. Pure rules over the save.
import {folkOf,bond,whereIs} from './folk.js?v=151';
import {freed,placeOf} from './territory.js?v=151';
import {towers} from './watch.js?v=151';
export const REST=600,SACK=4,NEAR=4.5,LINE=2.8;
export const trades={
 isidro:{kind:'watch',title:'Ojos en el monte',ask:'Tienen un vigía en una atalaya. Sacalo, subí y mirá con calma. Lo que veas de ahí, yo lo sigo.',thanks:'YA SÉ POR DÓNDE ANDAN',pay:{metal:6,circuits:5}},
 norma:{kind:'haul',title:'La bolsa que falta',ask:'Hay gente que hace días no cocina. Llevales esta bolsa. Pesa: si tenés caballo, mejor.',thanks:'HOY COMEN TODOS',pay:{metal:6,circuits:3}},
 ceferino:{kind:'lines',title:'Los espineles',ask:'Dejé tres espineles tirados en el riacho. Andá en canoa, despacio, y levantalos antes que la lancha.',thanks:'BUENA PESCA',pay:{supplies:12}}
};
// Where the lines may lie: deep water, away from the bars. [x, z]
export const sets=[[-92,189],[-52,167],[-15,143],[26,138],[62,156],[92,175],[-138,184],[150,183],[190,182]];
const fresh=()=>({n:0,next:0,job:null});
export function normalizeErrands(save){
 const old=save.errands&&typeof save.errands==='object'?save.errands:{},out={},now=save.world?.clock||0;
 for(const id of Object.keys(trades)){
  const v=old[id]&&typeof old[id]==='object'?old[id]:{},o=out[id]=fresh();o.n=Math.max(0,Math.min(9999,Math.floor(Number(v.n)||0)));o.next=Number.isFinite(v.next)?Math.min(v.next,now+REST):0;const j=v.job;
  if(!j||typeof j!=='object'||j.kind!==trades[id].kind)continue;
  if(j.kind==='watch'&&towers().some(t=>t.id===j.tower))o.job={kind:'watch',tower:j.tower};
  if(j.kind==='haul'&&placeOf(j.to))o.job={kind:'haul',to:j.to,sack:String(j.sack||'')};
  if(j.kind==='lines'&&Array.isArray(j.left)){const left=j.left.filter(i=>sets[i]);if(left.length)o.job={kind:'lines',left,of:3}}
 }
 save.errands=out;return save;
}
const from=(id,l)=>l.slice().sort((a,b)=>Math.hypot(a.x-from[id].x,a.z-from[id].z)-Math.hypot(b.x-from[id].x,b.z-from[id].z));
for(const id of Object.keys(trades))from[id]=placeOf(folkOf(id).home);
// What he would ask for now, or null with nothing to do.
export function next(save,id){
 const n=save.errands[id].n;
 if(id==='isidro'){const l=from(id,towers().filter(t=>!t.l.camp));return {kind:'watch',tower:l[n%l.length].id}}
 if(id==='norma'){const l=from(id,freed(save.world).filter(p=>p.id!=='arrocera'));return l.length?{kind:'haul',to:l[n%l.length].id,sack:'arroz-'+n+'-'+Math.floor(save.world.clock)}:null}
 return {kind:'lines',left:[0,1,2].map(i=>(n*3+2+i)%sets.length),of:3};
}
export function status(save,id){
 const v=save.errands?.[id];if(!v||!bond(save,id)||!whereIs(save,id))return 'none';
 return v.job?'active':v.next>save.world.clock?'rest':next(save,id)?'offer':'empty';
}
export const sackOf=job=>({id:job.sack,errand:job.sack,name:'Bolsa de arroz',size:SACK,rarity:'common',ammo:0,loot:{metal:0,circuits:0,supplies:0}});
export function accept(save,id){if(status(save,id)!=='offer')return null;return save.errands[id].job=next(save,id)}
export const lost=(save,id)=>{const v=save.errands[id];v.job=null;v.next=0};
export function finish(save,id){
 const v=save.errands[id],t=trades[id],xp=45+5*Math.min(9,v.n);if(!v.job)return null;const job=v.job;
 for(const [k,n] of Object.entries(t.pay))save.stock[k]=(save.stock[k]||0)+n;save.xp=(save.xp||0)+xp;v.n++;v.job=null;v.next=save.world.clock+REST;
 // Each trade leaves something behind besides the pay.
 if(id==='isidro')save.help.lookout=Math.max(save.help.lookout||0,save.world.clock+600);
 if(id==='norma'){const p=save.world.places[job.to];p.guard=Math.min(2,(p.guard||0)+1)}
 return {xp,pay:t.pay,job};
}
export function point(save,id,p){
 const j=save.errands?.[id]?.job;if(!j)return null;
 if(j.kind==='watch'){const t=towers().find(t=>t.id===j.tower);return {x:t.x,z:t.z,label:'Mirá desde la atalaya'}}
 if(j.kind==='haul'){const v=placeOf(j.to);return {x:v.x,z:v.z,label:'Llevá el arroz a '+v.name}}
 const i=j.left.slice().sort((a,b)=>Math.hypot(sets[a][0]-p.x,sets[a][1]-p.z)-Math.hypot(sets[b][0]-p.x,sets[b][1]-p.z))[0];return {x:sets[i][0],z:sets[i][1],label:'Espinel '+(j.of-j.left.length+1)+' de '+j.of};
}
export const points=(save,p)=>Object.keys(trades).map(id=>{const g=point(save,id,p);return g&&{id:'e-'+id,who:folkOf(id).name,color:'#8fe0c0',text:'',...g}}).filter(Boolean);
export const buoys=save=>(save.errands?.ceferino?.job?.left||[]).map(i=>({x:sets[i][0],z:sets[i][1]}));
// One step out there. "has" tells whether a sack still exists and is at hand.
export function tick(save,s,p,dt,{survey=null,has=()=>true}={}){
 const e=save.errands,out=[];if(!e)return out;
 if(survey&&e.isidro.job?.tower===survey)out.push(['done','isidro']);
 const h=e.norma.job;if(h){const at=has(h.sack),v=placeOf(h.to);if(!at)out.push(['lost','norma']);else if(at==='here'&&Math.hypot(p.x-v.x,p.z-v.z)<NEAR&&save.world.places[h.to].free)out.push(['done','norma'])}
 const l=e.ceferino.job;if(l){const i=p.boat?l.left.find(i=>Math.hypot(sets[i][0]-p.boat.x,sets[i][1]-p.boat.z)<LINE):undefined;
  if(i===undefined||Math.abs(p.boat.v||0)>1.3)s.line=0;
  else if((s.line=(s.line||0)+dt)>1.1){s.line=0;l.left=l.left.filter(k=>k!==i);out.push(l.left.length?['line','ceferino',l.of-l.left.length]:['done','ceferino'])}
  if(i!==undefined&&s.near!==i){s.near=i;out.push(['slow','ceferino'])}else if(i===undefined)s.near=-1}
 return out;
}
