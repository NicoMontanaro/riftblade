// What was asked of the player, as points on the map. The first one is being
// followed: the radio order while it lasts, then the last favour accepted, then
// the nearest thing pending.
import {goal as raidGoal} from './raids.js?v=164';
import {folk,status,questOf,taskText} from './folk.js?v=164';
import {places,placeOf} from './territory.js?v=164';
import {campSites} from './camps.js?v=164';
import {points} from './errands.js?v=164';
import {goal as heistGoal} from './heist.js?v=164';
import {goal as rivalGoal} from './rival.js?v=164';
import {points as asked} from './asks.js?v=164';
import {headline} from './plan.js?v=164';
import {refugeGate} from './safehouse.js?v=164';
const gap=(a,p)=>Math.hypot(a.x-p.x,a.z-p.z),nearest=(list,p)=>list.slice().sort((a,b)=>gap(a,p)-gap(b,p))[0]||null;
export function questPoint(save,id,p,{at,camps=[],foes=[]}){
 const q=questOf(save,id),s=status(save,id);if(s==='ready'){const v=at(id);return v&&{x:v[0],z:v[1],label:'Volvé a hablarle'}}
 if(s!=='active')return null;
 // A place is only worth pointing at while somebody is left in it.
 const alive=foes.filter(e=>e.health>0&&e.ai),lived=v=>!alive.length||alive.some(e=>Math.hypot(e.x-v.x,e.z-v.z)<45);const taken=()=>{const v=nearest(places.filter(v=>!save.world.places[v.id].free),p);return v&&{x:v.x,z:v.z,place:v}},put=(v,label)=>v&&{x:v.x,z:v.z,label};
 if(q.kind==='find')return {x:q.x,z:q.z,label:q.item};if(q.kind==='free'){const v=placeOf(q.place);return put(v,'Liberar '+v.name)}
 if(q.kind==='all'){const v=taken();return put(v,'Liberar '+v?.place.name)}
 if(q.kind==='camp'){const open=camps.filter(c=>c.occupied&&!c.cleared).map(c=>campSites.find(v=>v.id===c.id)).filter(v=>v&&!v.water);const v=nearest(open,p);return put(v,'Despejar '+v?.name)}
 if(q.kind==='chief'){const v=nearest(foes.filter(e=>e.chief&&!e.rival&&e.health>0).map(e=>({x:e.ai?.home?.[0]??e.x,z:e.ai?.home?.[1]??e.z,name:e.title||'jefe'})),p);return put(v,'Jefe: '+v?.name)}
 if(q.kind==='kill'||q.kind==='silent'){const open=camps.filter(c=>c.occupied&&!c.cleared).map(c=>campSites.find(v=>v.id===c.id)).filter(v=>v&&!v.water),v=nearest([...open,...places.filter(v=>!save.world.places[v.id].free)].filter(lived),p);if(v)return put(v,'Enemigos en '+v.name);const e=nearest(alive.filter(e=>!e.afloat),p);return put(e,'Enemigos')}
 return null;
}
export function assignments(save,state,p,at){
 const out=[],m=state.missions?.active,camp=save.camp?.raid?raidGoal(save):null;if(camp)out.push(camp);if(state.cans)out.unshift({id:'cans',who:'LATAS',label:'Cortan el alambre',x:state.cans.x,z:state.cans.z,color:'#ffd083',text:''});if(m)out.push({id:'radio',who:'RADIO',label:m.title,x:m.x,z:m.z,color:'#ffd083',text:m.text||''});
 const u=save.world.rumor?.active,wait=u?.kind==='convoy'?Math.max(0,Math.ceil((save.world.road?.next||0)-save.world.clock)):0,late=wait?' · sale en '+Math.floor(wait/60)+':'+String(wait%60).padStart(2,'0'):'';if(u)out.push({id:'rumor',who:'RUMOR',label:u.label+late,x:u.x,z:u.z,color:'#e3a6ff',text:u.kind==='jefe'?'Buscalo y abatilo: su cuartel queda sin jefe.':''});
 const own=folk.map(f=>{const g=questPoint(save,f.id,p,{at,camps:state.camps,foes:state.foes});return g&&{id:f.id,who:f.name,color:'#8fe0c0',text:taskText(save,f.id),...g}}).filter(Boolean).concat(points(save,p),save.asks?asked(save,p,{rods:state.rods||[],fauna:state.fauna||[],caches:state.caches||[],afford:state.afford}):[]).sort((a,b)=>(b.id===save.follow)-(a.id===save.follow)||gap(a,p)-gap(b,p));
 out.push(...own);if(u&&save.follow&&save.follow!=='rumor'&&own[0]?.id===save.follow){out.splice(out.findIndex(o=>o.id==='rumor'),1);out.splice(m?2:1,0,{id:'rumor',who:'RUMOR',label:u.label+late,x:u.x,z:u.z,color:'#e3a6ff',text:u.kind==='jefe'?'Buscalo y abatilo: su cuartel queda sin jefe.':''})}
 const fort=placeOf('fuerte'),back=nearest([refugeGate,...places.filter(v=>save.world.places[v.id].free&&gap(v,fort)>110)],p),big=heistGoal(save,{found:state.toolSpots,from:p,home:back});if(big)out.push(big);const enemy=rivalGoal(save);if(enemy)out.push(enemy);
 const met=state.scene?.aim;if(met)out.unshift({id:'scene',color:'#ffffff',text:'',...met});
 const plan=save.plan;if(plan){
  const home=nearest([refugeGate,...places.filter(v=>save.world.places[v.id].free)],p),at=plan.done?home:plan;
  out.splice(save.follow&&out.length?1:0,0,{id:'plan',who:'PLAN',label:headline(plan),x:at.x,z:at.z,color:'#8fd0f5',text:''});
 }
 const depot=state.caches?.find(c=>c.intel&&/^cache-/.test(c.id));if(depot)out.push({id:'deposito',who:'RADIO',label:'Depósito escondido',x:depot.x,z:depot.z,color:'#ffd083',text:'Lo nombraron por la radio'});
 for(const g of state.opGoals||[])out.push({id:g.id,who:'OPERACIÓN',label:g.label,x:g.x,z:g.z,color:'#ffe9b0',text:''});return front(save,out);
}
// Only one is followed, and it stays until it ends or the player picks another:
// whatever is asked meanwhile joins the list behind it.
export function front(save,list){const i=save.follow?list.findIndex(o=>o.id===save.follow):-1;return i>0?[list[i],...list.slice(0,i),...list.slice(i+1)]:list}
export function pick(save,id){save.follow=id;save.loose=false}
// Something new was accepted. True when it becomes the one being followed.
export function add(save,id,list=[]){
 if(save.follow&&save.follow!==id&&!save.loose&&list.some(o=>o.id===save.follow))return false;pick(save,id);return true;
}
// With nothing chosen, one is taken for him and kept, but gives way to a choice.
export function settle(save,list){
 if(!save.follow||!list.some(o=>o.id===save.follow)){
  if(save.follow&&!save.loose&&folk.some(f=>f.id===save.follow)&&status(save,save.follow)==='active')return list;
  const o=list.find(o=>!['cans','camp'].includes(o.id));save.follow=o?.id||'';save.loose=true}
 // An attack on the camp leads, unless he chose to go somewhere else.
 const hot=save.loose?list.filter(o=>['cans','camp'].includes(o.id)):[],l=front(save,list);return hot.length?[...hot,...l.filter(o=>!hot.includes(o))]:l;
}
export const line=(t,p)=>t.who.toUpperCase()+' · '+t.label.toUpperCase()+(/^\d+ de /.test(t.text)?' · '+t.text.toUpperCase():'')+' · '+Math.round(gap(t,p))+' m';
// The way to a point, relative to where the player looks: an arrow of eight.
export function arrow(t,p){const a=Math.atan2(t.x-p.x,-(t.z-p.z))-p.yaw;return ['↑','↗','→','↘','↓','↙','←','↖'][((Math.round(a/(Math.PI/4))%8)+8)%8]}
