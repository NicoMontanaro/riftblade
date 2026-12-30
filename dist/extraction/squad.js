// What the troops do together. A few times per second this looks at everyone
// near the player and hands out jobs: who calls for help, who storms a house,
// who strikes with the machete and who waits, and where to look for someone who
// slipped away. It only uses places a soldier has seen, heard or been told.
import {blocked,floorAt,lineClear,norm} from './world.js?v=156';
import {burrow} from './burrow.js?v=156';
import {delve,storey,below,DOWN} from './under.js?v=156';
import {stairs,openings} from './buildings.js?v=156';
const BEAT=.2,direction=(dx,dz)=>Math.atan2(dx,-dz),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const STRIKERS=2,STORM=2,HUNT=26;
export const freshSquad=()=>({clock:0,talk:0,push:0,still:0,at:null,reloading:false,flank:0});

// ------------------------------------------------------------------ stairs
const within=(s,x,z,pad)=>x>s.box[0]-pad&&x<s.box[1]+pad&&z>s.box[2]-pad&&z<s.box[3]+pad;
export function stairTo(x,y,z){for(const s of stairs.values())if(Math.abs(s.y1-y)<1.2&&within(s,x,z,1.7))return s;return null}
// Next step towards another storey: [x, z] to walk to, and whether to go
// straight there instead of asking the ground map for a way.
export function climb(e,tx,ty,tz){
 const a=e.ai,c=a.climb,heavy=e.craft==='dog'||e.craft==='shield'||e.craft==='mortar';
 if(c){
  const s=c.s,[gx,gz]=c.up?[s.x,s.top]:[s.x,s.foot];
  if(c.up?e.y>s.y1-.12&&Math.abs(e.z-s.top)<.35:e.y<s.y0+.2&&Math.abs(e.z-s.foot)<.4){a.climb=null}
  else if((c.age=(c.age||0)+1)>540)a.climb=null;
  else return {to:[gx,gz],direct:true};
 }
 const dig=delve(e,tx,ty,tz);if(dig!==undefined)return dig;
 const up=ty>e.y+1.4,down=e.y>1.6&&ty<e.y-1.4;if(!up&&!down)return null;
 let best=null;
 if(up){let y=ty,s;for(let k=0;k<4&&(s=stairTo(tx,y,tz));k++){best=s;if(s.y0<=e.y+.6)break;y=s.y0}}
 else for(const s of stairs.values())if(Math.abs(s.y1-e.y)<.7&&within(s,e.x,e.z,1.7))best=s;
 if(!best||best.ladder&&heavy)return null;
 const to=[best.x,up?best.foot:best.top];
 // A ladder is taken from its own side: whoever comes from behind walks round
 // the legs of the tower first.
 if(best.ladder&&up){const side=Math.sign(best.foot-best.top),out=(e.z-best.foot)*side,wide=Math.abs(e.x-best.x);if(!(out>-.25&&out<2.2&&wide<.35+Math.max(0,out)*.8))return {to:[best.x,best.foot+side*1.1],direct:false}}
 if(Math.hypot(to[0]-e.x,to[1]-e.z)<.42){a.climb={s:best,up};return {to:[best.x,up?best.top:best.foot],direct:true}}
 // The foot of a stair is tighter than the ground map, and its nearest free
 // cell may be on the other side of the wall: come from the room and finish by hand.
 if(up&&Math.abs(best.y0-e.y)<.6&&(Math.hypot(to[0]-e.x,to[1]-e.z)>3.2||!within(best,e.x,e.z,-.1)))return {to:[best.x+Math.sign(best.box[0]+best.box[1]-2*best.x)*1.45,best.foot-.2],direct:false};
 return {to,direct:true};
}
// On an upper floor there is no map: head for the place and slide past things.
export function indoors(e,[tx,tz],solids){
 const [dx,dz]=norm(tx-e.x,tz-e.z),side=e.ai.strafe||1;
 for(const k of [0,.5,-.5,1,-1,1.5,-1.5]){
  const c=Math.cos(k*side),s=Math.sin(k*side),x=dx*c-dz*s,z=dx*s+dz*c;let free=true;
  for(const r of [.3,.65])if(blocked(solids,e.x+x*r,e.z+z*r,e.y+.12,.34)||Math.abs(floorAt(solids,e.x+x*r,e.z+z*r,e.y+.2)-e.y)>.45){free=false;break}
  if(free)return [x,z];
 }
 return [0,0];
}

// ------------------------------------------------------------------ search
// Places near the last contact where someone could be, the hidden ones and
// those along the way he was running first. Mates split them up.
export function sweep(e,foes,solids,nav){
 const f=below(e)?-DOWN:0,a=e.ai,[x,z]=a.last,[hx,hz]=a.heading||[0,0],found=[],taken=foes.filter(o=>o!==e&&o.ai?.hunt).flatMap(o=>o.ai.hunt.pts);
 for(const r of [2.5,5,8,11])for(let k=0;k<10;k++){
  const th=(k+r%1)*.6283,ux=Math.cos(th),uz=Math.sin(th),X=x+ux*r,Z=z+uz*r;
  if(!nav.inside(X,Z)||blocked(solids,X,Z,f+.12,f<0?.37:.46))continue;
  const hidden=!lineClear(solids,e.x,e.y+1.35,e.z,X,f+.9,Z);
  found.push({p:[X,Z],cost:r*.45-(ux*hx+uz*hz)*3-(hidden?3:0)+(taken.some(q=>Math.hypot(q[0]-X,q[1]-Z)<4)?7:0)});
 }
 found.sort((a,b)=>a.cost-b.cost);const pts=[];
 for(const f of found){if(pts.length>=4)break;if(pts.every(q=>Math.hypot(q[0]-f.p[0],q[1]-f.p[1])>3))pts.push(f.p)}
 let [cx,cz]=[e.x,e.z];const out=[];
 while(pts.length){pts.sort((p,q)=>Math.hypot(p[0]-cx,p[1]-cz)-Math.hypot(q[0]-cx,q[1]-cz));const p=pts.shift();out.push(p);[cx,cz]=p}
 return out;
}
export function hunting(e,dt){
 const a=e.ai,h=a.hunt;h.t-=dt;a.memory=Math.max(a.memory,.4);
 const p=h.pts[0];
 if(!p||h.t<=0){a.hunt=null;a.engaged=false;a.memory=0;return null}
 const d=Math.hypot(p[0]-e.x,p[1]-e.z);h.leg=(h.leg||0)+dt;
 if(d<.7||h.leg>9){
  h.look=(h.look||0)+dt;if(h.look>1.5){h.pts.shift();h.look=h.leg=0}
  return {goal:null,speed:0,face:(h.face??=e.yaw)+Math.sin(h.look*4.2)*1.25};
 }
 h.face=null;h.look=0;return {goal:p,speed:a.walk*1.45,face:direction(p[0]-e.x,p[1]-e.z)};
}

// ------------------------------------------------------------------ windows
// A window near his last known place that leads to it, for somebody who would
// otherwise have to go all the way round to the door.
export function breachPlan(team,p,solids,nav){
 const able=team.filter(e=>fighting(e)&&e.ai.last&&(!e.craft||e.craft==='breacher'&&!e.reload)&&!e.chief&&!e.ai.breach&&!e.ai.storm&&e.y<.8&&(e.ai.lastY||0)<1.4&&storey(e.ai.last[0],e.ai.lastY||0,e.ai.last[1])>=0&&e.health>e.maxHP*.4);if(!able.length)return null;
 const [tx,tz]=able[0].ai.last,gaze=[Math.sin(p.yaw),-Math.cos(p.yaw)],found=[];
 for(const [x,z,y,hor] of openings.values()){
  const far=Math.hypot(x-tx,z-tz);if(y>1.4||far>8||far<1)continue;
  const side=Math.sign(hor?tz-z:tx-x)||1,dir=hor?[0,side]:[side,0],inn=[x+dir[0]*.75,z+dir[1]*.75],out=[x-dir[0]*1.0,z-dir[1]*1.0];
  if(blocked(solids,...inn,.12,.32)||blocked(solids,...out,.12,.36)||!lineClear(solids,...[inn[0],1.2,inn[1]],tx,1,tz))continue;
  found.push({dir,out,cost:far*.4+((x-tx)*gaze[0]+(z-tz)*gaze[1])/far*4});
 }
 found.sort((a,b)=>a.cost-b.cost);let tries=0;
 for(const f of found)for(const e of [...able].sort((a,b)=>Math.hypot(a.x-f.out[0],a.z-f.out[1])-Math.hypot(b.x-f.out[0],b.z-f.out[1])).slice(0,2)){
  const walk=Math.hypot(e.x-f.out[0],e.z-f.out[1]);if(walk>18||nav.walkClear(solids,e.x,e.z,tx,tz))continue;if(tries++>=3)return null;
  const there=nav.walkClear(solids,e.x,e.z,...f.out)?walk:nav.route(solids,e.x,e.z,...f.out,6000).length;if(!there||there>30)continue;
  const door=nav.route(solids,e.x,e.z,tx,tz,12000).length;if(door&&door<there+5)continue;
  return {e,breach:{out:f.out,dir:f.dir,t:11}};
 }
 return null;
}
// ------------------------------------------------------------------ orders
const fighting=e=>e.ai.seen||e.ai.memory>0;
function tell(o,from,delay,y){
 Object.assign(o.ai,{memory:Math.max(o.ai.memory,4.5),last:[...from],lastY:y,heardOnly:false,engaged:true,hunt:null,flank:null,planned:false,path:[],nextPath:0,react:Math.max(o.ai.react,delay)});
}
// Whoever finds a body calls the others over.
export function discover(e,c,foes,rouse=()=>{},r=Math.random){
 c.found=true;rouse(e);tell(e,[c.x,c.z],.7,0);e.ai.planned=true;
 for(const o of foes)if(o!==e&&o.health>0&&o.ai&&!o.perch&&!['dog','sniper','mortar'].includes(o.craft)&&!fighting(o)&&Math.hypot(o.x-e.x,o.z-e.z)<11){rouse(o);tell(o,[c.x,c.z],1+r(),0)}
}
export function command(q,foes,p,dt,{solids,nav,fallen=[],say=()=>{},rouse=()=>{},r=Math.random}){
 q.talk-=dt;q.push-=dt;q.flank-=dt;if((q.clock-=dt)>0)return;q.clock+=BEAT;if(q.clock<=0)q.clock=BEAT;
 const speak=(e,text,wait=2.6)=>{if(q.talk>0||Math.hypot(e.x-p.x,e.z-p.z)>34)return;q.talk=wait;say(e,text)};
 const team=foes.filter(e=>e.health>0&&e.ai&&!e.perch&&!['dog','sniper','mortar'].includes(e.craft)),near=(e,o)=>Math.hypot(e.x-o.x,e.z-o.z);
 for(const e of team){
  const a=e.ai;a.squad=true;
  if(a.seen){a.engaged=true;a.hunt=null;const v=Math.hypot(p.vx||0,p.vz||0);a.heading=v>1?[p.vx/v,p.vz/v]:a.heading;a.contact=(a.contact||0)+(a.react<=0?BEAT:0)}
  else a.contact=0;
  if(!fighting(e)){a.called=false;a.storm=false;a.ring=false;a.order=null}
 }
 // Whoever keeps eyes on him for a moment calls it in. Stop him and nobody comes.
 for(const e of team){
  const a=e.ai;if(!a.seen||!a.last||a.contact<.9||a.called)continue;a.called=true;
  const reach=14+3*Math.min(5,e.level||1);let n=0;
  for(const o of team.filter(o=>o!==e&&!fighting(o)&&near(e,o)<reach).sort((x,y)=>near(e,x)-near(e,y))){if(n++>=4)break;rouse(o);tell(o,a.last,.6+r()*1.1,a.lastY||0)}
  if(n)speak(e,'¡Contacto! ¡Vengan para acá!');
 }
 // Mates in the fight hear where he is while anyone can see him.
 for(const e of team)if(!e.ai.seen&&e.ai.engaged&&e.ai.memory>0){
  const eyes=team.find(o=>o.ai.seen&&o.ai.last&&near(o,e)<20);if(eyes){e.ai.last=[...eyes.ai.last];e.ai.lastY=eyes.ai.lastY;e.ai.memory=Math.max(e.ai.memory,3);e.ai.hunt=null}
 }
 // A body on the ground is news.
 for(const c of fallen){
  if(c.found)continue;
  const e=team.find(e=>!fighting(e)&&e.rest!=='sleep'&&near(e,c)<(c.hidden?1.8:13)&&Math.abs(turn(e.yaw,direction(c.x-e.x,c.z-e.z)))<1.3&&lineClear(solids,e.x,e.y+1.35,e.z,c.x,(c.y||0)+.5,c.z));
  if(!e)continue;c.found=true;rouse(e);tell(e,[c.x,c.z],.7,0);e.ai.planned=true;
  for(const o of team)if(o!==e&&!fighting(o)&&near(o,e)<11){rouse(o);tell(o,[c.x,c.z],1+r(),0)}
  speak(e,'¡Hombre caído! ¡Revisen todo!');
 }
 // Contact lost: search the surroundings before going back to the post.
 for(const e of team){
  const a=e.ai;if(!a.engaged||a.seen||a.hunt||a.tac||!a.last||a.memory>.7||a.storm)continue;
  if(a.memory<=0){a.engaged=false;continue}
  const pts=sweep(e,team,solids,below(e)?burrow:nav);if(!pts.length){a.engaged=false;continue}
  a.hunt={pts,t:HUNT};a.flank=null;a.path=[];a.nextPath=0;speak(e,r()<.5?'No puede estar lejos. ¡Búsquenlo!':'Revisen atrás de esas paredes.');
 }
 const active=team.filter(fighting),guns=active.filter(e=>e.weapon==='rifle'&&e.ai.tac),blades=active.filter(e=>e.weapon==='katana'&&e.ai.seen);
 // Two strike, the rest close the circle.
 blades.sort((x,y)=>near(x,p)+Math.max(0,x.cd)*1.2-near(y,p)-Math.max(0,y.cd)*1.2).forEach((e,i)=>{
  e.ai.ring=i>=STRIKERS;e.ai.marked=Math.abs(turn(p.yaw,direction(e.x-p.x,e.z-p.z)))<.3});
 // Upstairs is not a refuge: somebody goes in after him.
 const above=active.filter(e=>(e.ai.lastY||0)>2&&stairTo(e.ai.last[0],e.ai.lastY,e.ai.last[1]));
 q.above=above.length?(q.above||0)+BEAT:0;
 if(q.above>2.5){
  let n=active.filter(e=>e.ai.storm).length;
  for(const e of above.filter(e=>e.weapon==='rifle'&&!e.ai.storm&&!e.aloft).sort((x,y)=>near(x,p)-near(y,p))){if(n++>=STORM)break;e.ai.storm=e.ai.engaged=true;e.ai.inside=16;q.talk=0;speak(e,'¡Está arriba! ¡Entro!')}
 }
 // He keeps at it for a while, even if all he had was a noise.
 for(const e of active)if(e.ai.storm){if(e.ai.seen)e.ai.inside=16;else if((e.ai.inside-=BEAT)<=0){e.ai.storm=false;q.above=0}else e.ai.memory=Math.max(e.ai.memory,1)}
 for(const e of active)if(e.ai.storm&&(e.ai.lastY||0)<1.5&&e.y<1.2&&!e.ai.climb)e.ai.storm=false;
 // Reloading within earshot is an invitation.
 const reload=p.reload>0;
 if(reload&&!q.reloading&&q.push<=0){
  const go=guns.filter(e=>e.ai.tac.state==='hide'&&!e.ai.storm&&!e.aloft&&near(e,p)<15&&e.health>e.maxHP*.4).slice(0,3);
  if(go.length){q.push=6;for(const e of go){e.ai.pressure=0;e.ai.tac.state='';e.ai.tac.cycles=3}speak(go[0],'¡Está recargando! ¡Avancen!')}
 }
 q.reloading=reload;
 // He holes up on the ground floor: somebody comes in through the window.
 q.breach=(q.breach??4)-BEAT;
 if(q.breach<=0&&active.length){q.breach=1.6;const plan=breachPlan(team,p,solids,nav);if(plan){q.breach=9;plan.e.ai.breach=plan.breach;q.talk=0;speak(plan.e,'¡Entro por la ventana!')}}
 // Someone who stays put gets company from the side.
 if(!active.length||!q.at||Math.hypot(p.x-q.at[0],p.z-q.at[1])>3){q.at=[p.x,p.z];q.still=0}else q.still+=BEAT*(p.cover?1.7:1);
 if(q.still>3.5&&q.flank<=0&&guns.length>1&&!guns.some(e=>e.ai.tac.state==='flank')){
  const e=guns.filter(e=>['hide','prone'].includes(e.ai.tac.state)&&!e.ai.storm&&!e.aloft&&!(e.ai.pressure>.5)&&e.health>e.maxHP*.45).sort((x,y)=>near(y,p)-near(x,p))[0];
  if(e){q.flank=7;e.ai.order='flank';e.ai.tac.flanked=false;e.ai.tac.state='';speak(e,'Cúbranme, voy por el costado.')}
 }
 // Whoever digs in, or is caught loading, gets the shotgun on top of him.
 if(q.still>2.2||reload)for(const e of active)if(e.ai.push?.state==='wait')e.ai.push.t=0;
 // Behind cover for too long: a grenade to get him out of there.
 q.flush=(q.flush??6)-BEAT;
 if(q.still>4.5&&q.flush<=0){
  const e=guns.filter(e=>e.ai.last&&['hide','peek'].includes(e.ai.tac.state)&&(e.nades??=e.ai.index%2||e.level>1?1:0)>0&&near(e,p)>7&&near(e,p)<16)[0];
  if(e){q.flush=12;e.ai.flush=4;e.ai.tac.state='hide';e.ai.tac.t=1.6;q.talk=0;speak(e,'¡Sáquenlo de ahí! ¡Granada!')}
 }
}
