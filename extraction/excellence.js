// Excellent weapons. Chiefs sometimes carry one: the same weapon with a
// property of its own. Bringing it home engraves that property on every weapon
// of its kind that you own, up to three. Nothing is ever written over by itself.
export const TOP=3,TINT=0x14d862;
export const options={
 fuerza:{name:'Golpe fuerte',text:'+10 % de daño',power:.10},
 certera:{name:'Golpe certero',text:'1 de cada 10 golpes pega el doble',crit:.10},
 perfora:{name:'Punta de acero',text:'Atraviesa caretas, brazales y media armadura',pierce:1},
 aire:{name:'Segundo aire',text:'Cada derrota cura 5 de vida',heal:5},
 codicia:{name:'Codicia',text:'+40 % de materiales de quien derrotes',greed:.4},
 manos:{name:'Manos rápidas',text:'Recarga un 20 % más rápido',reload:.2,slot:'rifle'},
 previsor:{name:'Cargador previsor',text:'Cada derrota devuelve 3 balas al cargador',load:3,slot:'rifle'},
 aliento:{name:'Aliento',text:'Cada corte devuelve 4 de energía',breath:4,slot:'blade'},
 quite:{name:'Quite',text:'La parada perfecta devuelve 15 más de energía',parry:15,slot:'blade'}
};
export const fits=(k,slot)=>!!options[k]&&(!options[k].slot||options[k].slot===slot)&&(slot==='rifle'||slot==='blade');
const clean=(list,slot)=>[...new Set(Array.isArray(list)?list:[])].filter(k=>fits(k,slot)).slice(0,TOP);
export const marksOf=(s,id)=>s?.marks?.[id]||[];
// What a new piece brings: mostly one property, seldom three.
export function roll(slot,danger=4,r=Math.random){
 const x=r()-(danger>=10?.12:0),n=x<.06?3:x<.32?2:1,pool=Object.keys(options).filter(k=>fits(k,slot)),out=[];
 while(out.length<n)out.push(...pool.splice(Math.min(pool.length-1,Math.floor(r()*pool.length)),1));return out;
}
// Chiefs: four in ten, and every time without one brings the next closer.
export const chance=s=>Math.min(1,.4+.2*(s?.exLuck||0));
export function fromChief(s,slot,danger,r=Math.random){if(r()>=chance(s)){s.exLuck=(s.exLuck||0)+1;return null}s.exLuck=0;return roll(slot,danger,r)}
export const HUNTER=.5,STRAY=.04;
// An item of the ground turned into an excellent one.
export const bless=(item,ex)=>ex?.length?{...item,ex,rarity:'excel',name:item.name+' · Excelente'}:item;
// Engraves what a piece brings. Returns {added, full}: full are the ones that found no room.
export function imprint(s,id,slot,ex){
 const have=marksOf(s,id),fresh=clean(ex,slot).filter(k=>!have.includes(k)),added=fresh.slice(0,TOP-have.length);
 if(added.length)s.marks={...s.marks,[id]:[...have,...added]};return {added,full:fresh.slice(added.length)};
}
export function erase(s,id,k){const left=marksOf(s,id).filter(v=>v!==k);s.marks={...s.marks,[id]:left};if(!left.length)delete s.marks[id];return left}
export function normalizeMarks(s,gear){
 const w=s.world||{},items=[w.pack,...w.stash||[],...w.boats||[]].flatMap(h=>Array.isArray(h?.items)?h.items:[]).concat(Array.isArray(w.sortie?.run?.cargo)?w.sortie.run.cargo:[]),out={};
 const kept=id=>gear[id].free||s.gear?.[id]>0||s.fielded?.includes?.(id)||Object.values(w.sortie?.run?.equipped||{}).includes(id)||items.some(i=>i?.gear===id);
 for(const id of Object.keys(gear)){const l=clean(s.marks?.[id],gear[id].slot);if(l.length&&kept(id))out[id]=l}
 s.marks=out;s.exLuck=Math.max(0,Math.min(3,Math.floor(Number(s.exLuck)||0)));return s;
}
// Falling with the only one: the properties stay with the weapon on the ground.
export function letGo(s,items,gear){for(const i of items||[]){if(!String(i.id).startsWith('worn-')||s.gear?.[i.gear]>0||gear[i.gear]?.free)continue;const l=marksOf(s,i.gear);if(l.length){Object.assign(i,bless(i,l));delete s.marks[i.gear]}}}
const sums=['power','crit','pierce','heal','greed','reload','load','breath','parry'];
export function effect(list){const e=Object.fromEntries(sums.map(k=>[k,0]));for(const id of list||[])for(const k of sums)e[k]+=options[id]?.[k]||0;return e}
export const text=list=>(list||[]).map(k=>options[k].name+': '+options[k].text).join(' · ');
