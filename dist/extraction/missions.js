// Field missions that show up during a raid, and the squads that keep it alive.
// Rules only: the game supplies spawning, sound and messages through "world".
import {depthAt} from './relief.js?v=150';
import {blocked,lineClear} from './world.js?v=150';
import {at as onMap} from './layout.js?v=150';
import {campSites} from './camps.js?v=150';
import {bounds} from './frontier.js?v=150';
import {sheltered} from './expanse.js?v=150';
import {threats,tickThreat,progressText,sites} from './chapels.js?v=150';
import {delivered} from './captive.js?v=150';
export const ESCORT=300,FIRST=75,PAUSE=150,LIMIT=420,SIGNAL_TIME=9,SIGNAL_RADIUS=3.2,MIN_FOES=12,NEARBY=75,MAX_FOES=28,SQUAD_EVERY=80,missionXP=50;
export const kinds={
 hunt:{title:'CAZA',text:'Eliminá al oficial. Tiene escolta'},
 supply:{title:'SUMINISTROS',text:'Robá la caja que custodian'},
 signal:{title:'SEÑAL',text:'Interceptá la transmisión: aguantá en la zona'},
 rescue:{title:'RESCATE',text:'Liberá al vecino y sacalo por un camino seguro'},
 camp:{title:'ASALTO',text:'Eliminá a todos en el campamento'}
};
// Nobody is sent on foot to an island.
const onFoot=campSites.filter(c=>!c.water);
export const places=[...onFoot.map(c=>({id:c.id,x:c.x,z:c.z})),{id:'camino',x:-43,z:14},{id:'ruinas',x:9,z:-63},{id:'valle',x:47,z:-9},{id:'bosque',x:-46,z:-22},{id:'norte',x:-8,z:-44},{id:'este',x:33,z:-20},
 {id:'plaza',x:0,z:-141},{id:'iglesia',x:0,z:-163},{id:'patio-cuartel',x:-97,z:-140},{id:'playa-puerto',x:92,z:-152},{id:'corral',x:-100,z:-25},{id:'manzana',x:95,z:-30},{id:'explanada',x:0,z:-206},{id:'colonia',x:-244,z:-90},{id:'casco',x:206,z:-48},{id:'fluvial',x:196,z:-168},{id:'terraplen',x:169,z:-88}].map((p,i)=>i<onFoot.length?p:onMap(p)).concat([{id:'playon',x:-140,z:110},{id:'silos',x:172,z:76},{id:'gradas',x:24,z:210},{id:'camino-sur',x:60,z:262},{id:'cruce-oeste',x:-111,z:236},{id:'cruce-este',x:111,z:132}]);
export function freeSpots(solids,x,z,count,radii=[1.4,2.4,3.4,4.6]){
 const out=[];for(const r of radii)for(let i=0;i<9&&out.length<count;i++){const a=i*2.399+r,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;
  if(X>bounds.minX+2&&X<bounds.maxX-2&&Z>bounds.minZ+2&&Z<bounds.maxZ-2&&!sheltered(X,Z)&&!blocked(solids,X,Z,.1,.5)&&!out.some(([u,v])=>Math.hypot(u-X,v-Z)<1.3))out.push([X,Z])}
 return out;
}
export const freshMissions=()=>({wait:FIRST,active:null,done:0,turn:0,squad:SQUAD_EVERY,used:[]});
function choose(m,p,camps,r){
 const taken=new Set(camps.filter(c=>c.occupied&&!c.cleared).map(c=>c.id)),far=q=>Math.hypot(q.x-p.x,q.z-p.z);
 const order=['hunt','supply','signal','camp','rescue'],kind=order[(m.turn+(m.offset??=Math.floor(r()*5)))%5];
 const pool=places.filter(q=>taken.has(q.id)===(kind==='camp')&&far(q)>18&&!m.used.includes(q.id)).sort((a,b)=>far(a)-far(b)).slice(0,3);
 if(!pool.length)return kind==='camp'?null:void(m.used=[]);
 return {kind,place:pool[Math.floor(r()*pool.length)]};
}
// Advance one step. Returns an event name when something worth telling happens.
export function tickMissions(m,p,solids,camps,world,dt,r=Math.random){
 const a=m.active;
 if(!a){
  if((m.wait-=dt)>0)return null;
  // Now and then it is a chapel or the shrine that needs him.
  const holy=world.threat?.(p);if(holy){m.active={kind:holy.harm,x:holy.x,z:holy.z,id:holy.id,time:LIMIT,progress:0,fire:0,crew:null,...threats[holy.harm]};return 'new'}
  const pick=choose(m,p,camps,r);m.turn++;if(!pick){m.wait=1;return null}
  const {kind,place}=pick,spots=freeSpots(solids,place.x,place.z,4);if(kind!=='camp'&&spots.length<3){m.used.push(place.id);m.wait=1;return null}
  const next={kind,x:place.x,z:place.z,id:place.id,time:LIMIT,progress:0,...kinds[kind]};
  if(kind==='hunt'){const crew=world.squad(spots.slice(0,3),['elite','patrol','scout'],'Oficial de ocupación');next.target=crew[0];next.x=crew[0].x;next.z=crew[0].z}
  if(kind==='supply'){world.squad(spots.slice(1,4),['patrol','patrol','scout']);next.item=world.crate(spots[0]);next.x=spots[0][0];next.z=spots[0][1]}
  if(kind==='signal'){[next.x,next.z]=spots[0]}
  if(kind==='rescue'){next.captive=world.captive(spots[0]);world.squad(spots.slice(1,4),['patrol','scout','patrol']);[next.x,next.z]=spots[0]}
  m.used.push(place.id);if(m.used.length>6)m.used.shift();m.active=next;return 'new';
 }
 if(a.kind==='hunt'&&a.target.health>0){a.x=a.target.x;a.z=a.target.z}
 let won=a.kind==='hunt'?a.target.health<=0:a.kind==='supply'?world.holds(a.item):a.kind==='camp'?!!camps.find(c=>c.id===a.id)?.cleared:false;
 let event=null;
 if(threats[a.kind]){
  event=tickThreat(a,p,dt,world.raiders);if(event==='won')won=true;else if(event==='lost'||(a.time-dt<=0&&!a.lit)){m.active=null;m.last=a;m.wait=PAUSE;return 'lost'}
  if(a.lit)a.time=Math.max(a.time,30);
 }
 if(a.kind==='signal'){
  const near=Math.hypot(p.x-a.x,p.z-a.z)<SIGNAL_RADIUS&&p.y<2,before=a.progress;a.progress=near?a.progress+dt:Math.max(0,a.progress-dt*.7);
  if(near&&!a.called){a.called=true;event='signal'}
  won=a.progress>=SIGNAL_TIME;if(near&&!before)a.time=Math.max(a.time,40);
 }
 if(a.kind==='rescue'){
  const c=a.captive,pads=world.pads();
  // Once freed, the mark moves to the pad nearest to him.
  if(c.freed){
   if(!a.told){a.told=true;a.time=Math.max(a.time,ESCORT);event='freed'}
   [a.x,a.z]=pads.reduce((q,v)=>Math.hypot(v[0]-c.x,v[1]-c.z)<Math.hypot(q[0]-c.x,q[1]-c.z)?v:q);won=!!delivered(c,pads);
  }
 }
 if(won){m.active=null;m.last=a;m.done++;m.wait=PAUSE;return 'done'}
 if((a.time-=dt)<=0){m.active=null;m.last=a;m.wait=PAUSE*.6;return 'expired'}
 return event;
}
export function missionLabel(m,p){
 const a=m?.active;if(!a)return '';const d=Math.round(Math.hypot(a.x-p.x,a.z-p.z)),t=Math.ceil(a.time);
 return (a.kind==='rescue'&&a.captive.freed?'ESCOLTA':a.title)+' · '+(a.kind==='signal'&&a.progress>0?Math.round(a.progress/SIGNAL_TIME*100)+' %':(threats[a.kind]?progressText(a)+' · ':'')+d+' m')+' · '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
}
// Fresh patrols walk in from out of sight, so a cleared area never stays empty.
export function squadEntry(m,p,foes,solids,dt,r=Math.random,plan=null){
 if((m.squad-=dt)>0)return null;m.squad=plan?.every??SQUAD_EVERY;
 if(foes.filter(e=>e.health>0&&Math.hypot(e.x-p.x,e.z-p.z)<NEARBY).length>=(plan?.crowd??MIN_FOES))return null;
 for(let i=0;i<24;i++){
  const a=r()*Math.PI*2,d=44+r()*14,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(x<bounds.minX+3||x>bounds.maxX-3||z<bounds.minZ+3||z>bounds.maxZ-3||sheltered(x,z))continue;
  if(blocked(solids,x,z,.1,.5)||lineClear(solids,p.x,p.y+1.4,p.z,x,1.3,z)&&d<54)continue;
  const spots=freeSpots(solids,x,z,3);if(spots.length<3||[[x,z],...spots].some(v=>depthAt(...v)>.5))continue;
  const b=r()*Math.PI*2;return {spots,goal:[p.x+Math.cos(b)*9,p.z+Math.sin(b)*9]};
 }
 m.squad=3;return null;
}
