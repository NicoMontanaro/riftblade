// The guard posts mean something: whoever watches from up there raises the
// alarm if he keeps his eyes on you, and once he is gone the height is yours.
// Pure rules; game.js puts in the words and the sounds.
import {ladders} from './ladders.js?v=157';
import {lineClear} from './world.js?v=157';
import {hearAt} from './enemies.js?v=157';
export const WATCH={call:2.6,rest:45,ear:39,look:1.7,range:64,keep:120,again:25,sweep:.35,held:40};
// How far the camp's own tower reaches during an attack, by level.
export const reach=level=>48+16*Math.max(1,Math.min(3,level||1));
// Can he be made out from up there?
const seen=(p,e,range,solids)=>e.health>0&&!(e.role==='machine'&&!e.craft)&&Math.hypot(e.x-p.x,e.z-p.z)<=range&&lineClear(solids,p.x,p.y+1.55,p.z,e.x,e.y+(e.rest==='sleep'?.4:1.2),e.z);
export const towers=()=>[...ladders.values()].map(l=>({id:'t'+Math.round(l.x)+'_'+Math.round(l.z),x:l.x,z:l.z-l.dir*1.8,y:l.y1,l}));
const on=(t,a,pad=1.75)=>Math.abs(a.x-t.x)<pad&&Math.abs(a.z-t.z)<pad&&Math.abs(a.y-t.y)<.35;
export const deckOf=a=>a.ladder?null:towers().find(t=>on(t,a))||null;
export const lookout=(t,foes)=>foes.find(e=>e.perch&&e.health>0&&!e.afloat&&on(t,e))||null;
// The men who get the call come for him and search, instead of just turning round.
export function alarm(e,p,foes){
 const n=hearAt(foes.filter(o=>o!==e&&!o.perch&&o.craft!=='mortar'),p.x,p.z,WATCH.ear);
 for(const o of foes)if(o!==e&&!o.perch&&o.health>0&&o.ai?.heardOnly&&o.ai.memory===4.5)Object.assign(o.ai,{memory:13,engaged:true,hunt:null});
 return n;
}
// One step. Returns what happened: [kind, who or where, how many].
export function tickWatch(s,foes,p,dt,time,solids,siege=0){
 const out=[];
 for(const e of foes)if(e.tagged>0)e.tagged=e.health>0?Math.max(0,e.tagged-dt):0;
 for(const e of foes){
  if(!e.perch||e.afloat||e.health<=0||e.y<3.5||!deckOf(e))continue;
  if(e.held||e.stun>.12||e.down){e.call=0;continue}
  if(!e.ai?.seen||time<(e.callAt||0)){e.call=Math.max(0,(e.call||0)-dt*.6);continue}
  const was=e.call||0;e.call=was+dt;if(was<=.25&&e.call>.25)out.push(['sees',e]);
  if(e.call>=WATCH.call){e.call=0;e.callAt=time+WATCH.rest;out.push(['alarm',e,alarm(e,p,foes)])}
 }
 // Looking out: still, on the deck, with nobody left up there.
 const t=p.health>0?deckOf(p):null;if(!t||lookout(t,foes)){s.at='';s.t=0;return out}
 // Under attack nobody has to stand still: from the camp's tower whoever comes
 // into view is marked at once, also while aiming or shooting.
 if(siege&&t.l.camp){
  s.at='';s.t=0;if((s.sweep=(s.sweep||0)-dt)>0)return out;s.sweep=WATCH.sweep;let n=0;
  for(const e of foes)if(e.siege&&seen(p,e,reach(siege),solids)){if(!(e.tagged>0))n++;e.tagged=Math.max(e.tagged||0,WATCH.held)}
  if(n)out.push(['spots',t,n]);return out;
 }
 if(s.at!==t.id){s.at=t.id;s.t=0;s.told=false}
 if(!s.told&&!(s.next?.[t.id]>time)){s.told=true;out.push(['ready',t])}
 s.next??={};if(p.speed>.35||p.attack||p.aiming||s.next[t.id]>time){s.t=0;return out}
 if((s.t+=dt)<WATCH.look)return out;
 s.t=0;s.next[t.id]=time+WATCH.again;let n=0;
 for(const e of foes)if(seen(p,e,WATCH.range,solids)){e.tagged=WATCH.keep;n++}
 out.push(['survey',t,n]);return out;
}
