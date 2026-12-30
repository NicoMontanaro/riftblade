// What this outing is for. Three ways out, each with its own place, risk, pay
// and mark on the province. Optional: with no plan the gate opens just the
// same, and a plan waits until it is done, dropped, or the player falls.
import {places,placeOf,BACK} from './territory.js?v=156';
import {chiefs} from './chiefs.js?v=156';
import {campSites,openCamps} from './camps.js?v=156';
import {dangerAt} from './danger.js?v=156';
export const HEARD=4,NEAR=60,GUARDS=2;
export const kinds={
 silencio:{name:'Golpe silencioso',how:'Vaciá el campamento sin que te descubran más de 4 segundos.',risk:'Si te descubren, cobrás la mitad.',effect:'El campamento queda vacío el doble de tiempo.',pay:{metal:4,circuits:8,supplies:4},xp:90},
 asalto:{name:'Asalto',how:'Bajá al jefe y a su gente, e izá la bandera.',risk:'Salís con la alerta en patrullas, pero llevás una granada y un vendaje más.',effect:'Los vecinos quedan mejor preparados para defenderla.',pay:{metal:14,circuits:6,supplies:10},xp:160},
 caceria:{name:'Cacería',how:'Encontrá al jefe y derrotalo.',risk:'Está avisado: tiene dos escoltas más.',effect:'Su cuartel queda sin jefe el doble de tiempo.',pay:{metal:8,circuits:12,supplies:8},xp:130}
};
const nice=s=>s.toLowerCase().replace(/(^|\s)(\p{L})(?=\p{L}{2})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/ (Del|De|La|Las|Los|El) /g,m=>m.toLowerCase()).replace(/^./u,m=>m.toUpperCase());
const pay=(kind,danger)=>Object.fromEntries(Object.entries(kinds[kind].pay).map(([k,n])=>[k,Math.round(n*(.7+.1*danger))]));
const make=(kind,id,x,z,label)=>{const danger=dangerAt(x,z);return {kind,id,x,z,label,danger,pay:pay(kind,danger)}};
const campsOpen=w=>openCamps(Math.floor(w.clock/1800)).filter(c=>c.occupied&&!(w.camps[c.id]>w.clock)).map(c=>campSites.find(s=>s.id===c.id)).filter(s=>!s.water);
const chiefsUp=w=>chiefs.filter(c=>w.places[c.id]&&!w.places[c.id].free&&!(w.dead['j:'+c.id]>w.clock));
const target=(w,kind,id)=>kind==='silencio'?campsOpen(w).find(s=>s.id===id):kind==='asalto'?places.find(v=>v.id===id&&!w.places[id].free):chiefsUp(w).find(c=>c.id===id);
export const possible=(w,p)=>!!target(w,p.kind,p.id);
// One of each, the easiest first; "turn" moves on to others after every plan.
export function offers(save,from){
 const w=save.world,turn=save.plans?.turn||0,far=v=>Math.hypot(v.x-from.x,v.z-from.z),near=l=>l.slice(0,3)[turn%Math.min(3,l.length)],out=[];
 const c=campsOpen(w).sort((a,b)=>far(a)-far(b));if(c.length){const s=near(c);out.push(make('silencio',s.id,s.x,s.z,nice(s.name)))}
 const t=places.filter(v=>!w.places[v.id].free).sort((a,b)=>dangerAt(a.x,a.z)-dangerAt(b.x,b.z)||far(a)-far(b)),v=t.length&&near(t);if(v)out.push(make('asalto',v.id,v.x,v.z,nice(v.name)));
 const all=chiefsUp(w).sort((a,b)=>a.level-b.level),other=all.filter(j=>j.id!==v?.id),list=other.length?other:all;if(list.length){const j=near(list);out.push(make('caceria',j.id,j.x,j.z,j.title+', en '+nice(placeOf(j.id).name)))}
 return out;
}
export function choose(save,p){save.plan={...p,done:false,loud:false,heard:0};return save.plan}
export function drop(save){save.plan=null}
export function normalizePlan(save){
 const p=save.plan,t=Math.floor(Number(save.plans?.turn));save.plans={turn:Number.isFinite(t)&&t>0?t:0};
 const at=p&&typeof p==='object'&&Object.hasOwn(kinds,p.kind)?(p.kind==='silencio'?campSites:p.kind==='asalto'?places:chiefs).find(v=>v.id===p.id):null;
 if(!at){save.plan=null;return save}
 const label=p.kind==='caceria'?at.title+', en '+nice(placeOf(at.id).name):nice(at.name);
 save.plan={...make(p.kind,at.id,at.x,at.z,label),done:p.done===true,loud:p.loud===true,heard:Math.max(0,Math.min(HEARD,Number(p.heard)||0))};return save;
}
// One step outside. "loud" and "done" are told once.
export function tickPlan(save,dt,{alert=0,x=0,z=0,camps=[],fell=[]}={}){
 const p=save.plan,w=save.world;if(!p||p.done)return null;
 const ok=p.kind==='silencio'?camps.some(c=>c.id===p.id&&c.cleared):p.kind==='asalto'?w.places[p.id].free:fell.includes(p.id);
 if(ok){p.done=true;leave(w,p);return 'done'}
 if(p.kind==='silencio'&&!p.loud&&alert>=3&&Math.hypot(x-p.x,z-p.z)<NEAR&&(p.heard+=dt)>=HEARD){p.loud=true;return 'loud'}
 return null;
}
// What it leaves behind stays, even if the way back goes wrong.
function leave(w,p){
 if(p.kind==='silencio')w.camps[p.id]=w.clock+2*BACK.camp;
 if(p.kind==='asalto')w.places[p.id].guard=2;
 if(p.kind==='caceria')w.dead['j:'+p.id]=w.clock+2*BACK.chief;
}
export const wage=p=>p.loud?Object.fromEntries(Object.entries(p.pay).map(([k,n])=>[k,Math.ceil(n/2)])):{...p.pay};
// Paid on coming back alive; an unfinished plan waits for the next outing.
export function settlePlan(save,success){
 const p=save.plan;if(!p)return null;const base={name:kinds[p.kind].name,label:p.label,loud:p.loud,done:p.done};
 if(success&&!p.done)return {...base,open:true};
 save.plan=null;save.plans.turn++;if(!success)return {...base,lost:true};
 const got=wage(p),xp=Math.round(kinds[p.kind].xp*(p.loud?.5:1));for(const [k,n] of Object.entries(got))save.stock[k]=(save.stock[k]||0)+n;
 return {...base,got,xp,effect:kinds[p.kind].effect};
}
export const headline=p=>p.done?'Volvé a salvo para cobrar':p.kind==='silencio'?'Vaciar '+p.label+(p.loud?' · te descubrieron':''):p.kind==='asalto'?'Liberar '+p.label:p.label;
// The province before and after: what changed because somebody went out.
export const before=w=>({free:places.filter(v=>w.places[v.id].free).map(v=>v.id)});
export function changes(w,was,r){
 if(!was)return [];const out=[],now=before(w).free,name=id=>nice(placeOf(id).name);
 for(const id of now)if(!was.free.includes(id))out.push('⚑ '+name(id)+' es libre');
 for(const id of was.free)if(!now.includes(id))out.push('✕ Perdimos '+name(id));
 for(const id of r?.chiefs||[])if(!now.includes(id)&&placeOf(id))out.push(name(id)+' quedó sin jefe');
 if(r?.camps)out.push(r.camps>1?r.camps+' campamentos enemigos vacíos':'Un campamento enemigo vacío');
 if(r?.missions)out.push(r.missions>1?r.missions+' misiones cumplidas':'Una misión cumplida');
 return out;
}
