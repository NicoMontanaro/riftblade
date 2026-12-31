// The neighbour taken out of the cell is wanted. Somebody has to see him first;
// then a few go after him while the rest keep to their posts, and whoever is
// shot at turns on the shooter: that is what covering him means. Rules only.
import {lineClear,lowerBy} from './world.js?v=164';
import {rouse,findCover,steer} from './enemies.js?v=164';
export const CHASE={sight:20,low:10,cone:.30,most:3,call:36,calm:13,pull:4.5,down:45,again:9,life:110};
export const fresh=()=>({on:false,calm:0,call:0,beat:0});
export const wanted=j=>j?.who&&j.loose&&!j.off&&j.who.health>0&&!(j.who.hurt>0)?j.who:null;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),up=e=>e.health>0&&e.ai&&!e.held&&!e.down&&!e.lurk;
// Can run after him: not the lookouts, nor who has another task.
export const runs=e=>up(e)&&!e.perch&&!e.aloft&&!e.afloat&&!e.job&&!e.chief&&e.rest!=='sleep'&&!['sniper','mortar'].includes(e.craft);
export function sees(e,c,solids,dim=0){
 const d=gap(e,c);if(!up(e)||e.rest==='sleep'||d>(c.hiddenInGrass?2.2:c.crouched?CHASE.low:CHASE.sight)*(1-.45*dim))return false;
 if(d>2.4&&((c.x-e.x)*Math.sin(e.yaw)-(c.z-e.z)*Math.cos(e.yaw))/(d||1)<CHASE.cone)return false;
 return lineClear(solids,e.x,e.y+1.55-lowerBy(e),e.z,c.x,c.y+1.3-lowerBy(c),c.z);
}
export function send(e,c){rouse(e);e.after=c;e.quarry=c;e.quarryAt=0;Object.assign(e.ai,{last:[c.x,c.z],lastY:c.y,memory:7,heardOnly:false,planned:true,hunt:null,flank:null,wait:0,path:[],nextPath:0})}
export function stop(foes,c){for(const e of foes)if(e.after===c||e.quarry===c){e.after=null;e.quarry=null;e.quarryAt=0;if(e.ai)e.ai.seen=false}}
// Returns what happened: ['seen',enemy], ['more',enemy] or ['lost'].
export function tick(h,c,foes,solids,dt,dim=0){
 if((h.beat-=dt)>0)return [];const step=.25;h.beat+=step;const out=[],near=foes.filter(e=>up(e)&&gap(e,c)<46);let eyes=null;
 for(const e of near){
  if(sees(e,c,solids,dim)){eyes??=e;e.hint=(e.hint||0)+step*(h.on?4:2.2-gap(e,c)/CHASE.sight);if(e.after===c&&e.ai.memory<3)send(e,c)}else e.hint=Math.max(0,(e.hint||0)-step*.6);
 }
 const sure=near.find(e=>e.hint>=1);
 if(!h.on){if(!sure)return out;h.on=true;h.calm=0;h.call=0;out.push(['seen',sure])}
 h.calm=eyes?0:h.calm+step;h.call-=step;
 // One or two at first, and one more only after a while: never all at once.
 const after=near.filter(e=>e.after===c);
 if(eyes&&h.call<=0&&after.length<CHASE.most){
  const n=out.length?2:1,list=near.filter(e=>runs(e)&&e.after!==c&&gap(e,c)<CHASE.call).sort((a,b)=>gap(a,c)-gap(b,c)).slice(0,Math.min(n,CHASE.most-after.length));
  for(const e of list)send(e,c);if(list.length&&!out.length)out.push(['more',list[0]]);h.call=CHASE.again;
 }
 if(h.calm>CHASE.calm){h.on=false;stop(foes,c);for(const e of near)e.hint=0;out.push(['lost'])}
 return out;
}
// Whether the one after him keeps at it: a round from the player, or the player
// on top of him, comes first.
export function keeps(e,p,dt){
 if(e.health<(e.was??e.health)&&e.hurtFrom===p)e.turned=5;e.was=e.health;e.turned=Math.max(0,(e.turned||0)-dt);
 return !(e.turned>0)&&!(p.health>0&&gap(e,p)<CHASE.pull&&Math.abs(e.y-p.y)<1.5);
}
// While the player stands and fights, he gets behind something; as soon as the
// player moves on, he runs along again.
export function refuge(h,c,p,foes,solids,dt){
 if(c.y<-.2||c.stair||Math.abs(p.y-c.y)>1.2||(p.speed||0)>1.6||gap(c,p)>11){h.den=null;h.look=0;return null}
 if((h.look=(h.look||0)-dt)>0)return h.den;h.look=1.4;
 const f=foes.filter(e=>e.after===c&&up(e)).sort((a,b)=>gap(a,c)-gap(b,c))[0];if(!f)return h.den=null;
 const hid=q=>!lineClear(solids,f.x,f.y+1.3,f.z,q[0],.75,q[1]);
 if(h.den&&hid(h.den))return h.den;if(hid([c.x,c.z]))return h.den=[c.x,c.z];
 const at=findCover(c,f,solids);return h.den=at?[at.x??at[0],at.z??at[1]]:null;
}
export function toDen(c,at,solids,dt){return Math.hypot(at[0]-c.x,at[1]-c.z)<.35?null:steer(c,at,solids,dt)}
