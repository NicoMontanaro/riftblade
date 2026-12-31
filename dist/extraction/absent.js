// A guard who is not at his post is missed. After a while a mate goes to look
// for him: a body in plain sight raises the alarm, a hidden one leaves a man
// alone, away from the others, who shrugs and walks back. Rules only.
import {lineClear} from './world.js?v=164';
import {unaware} from './stealth.js?v=164';
import {rouse} from './enemies.js?v=164';
export const MISS={wait:[24,36],near:34,look:4.6,give:34,eyes:10,most:2};
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),apart=(a,b)=>Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)));
const man=e=>e.enemy&&!['dog','mortar'].includes(e.craft)&&e.role!=='machine';
export const mate=e=>man(e)&&e.health>0&&!!e.ai&&!e.perch&&!e.held&&!e.down&&!e.chief&&!e.siege&&!e.march&&!e.marching&&!e.trail&&!e.afloat&&e.craft!=='sniper'&&e.rest!=='sleep'&&unaware(e);
// Somebody fell without a sound: will he be missed, and where from?
export function miss(list,c,foes,r=Math.random){
 if(!c.quiet||!man(c)||c.perch||c.afloat||list.length>=MISS.most)return null;
 const q=c.missedAt||c.ai?.post||{x:c.x,z:c.z},at=gap(q,c)<MISS.near?q:c;if(!foes.some(e=>e!==c&&mate(e)&&gap(e,at)<MISS.near))return null;
 const m={body:c,x:at.x,z:at.z,t:MISS.wait[0]+(MISS.wait[1]-MISS.wait[0])*r(),phase:'wait',who:null};list.push(m);return m;
}
const spots=(e,c,solids)=>{const d=gap(e,c);return d<(c.hidden?1.6:MISS.eyes)&&apart(e.yaw,Math.atan2(c.x-e.x,-(c.z-e.z)))<1.45&&lineClear(solids,e.x,e.y+1.35,e.z,c.x,(c.y||0)+.5,c.z)};
// One step. Returns what happened: [kind, who, search].
export function tickAbsent(list,foes,dt,{solids=[],alert=0,fallen=[]}={}){
 const out=[];
 for(let i=list.length-1;i>=0;i--){
  const m=list[i],c=m.body,e=m.who,end=()=>list.splice(i,1);
  if(c.found||alert>=2||!fallen.includes(c)){end();continue}
  if(m.phase==='wait'){
   if(c.towed&&c.lift>.4)continue;
   if((m.t-=dt)>0)continue;
   const who=foes.filter(o=>mate(o)&&!list.some(v=>v.who===o)&&gap(o,m)<MISS.near).sort((a,b)=>gap(a,m)-gap(b,m))[0];if(!who){end();continue}
   m.who=who;m.phase='go';m.t=0;rouse(who);Object.assign(who.ai,{heardOnly:true,planned:true,flank:null,hunt:null,wait:.3,path:[],nextPath:0,last:[m.x,m.z],lastY:0,memory:3});out.push(['goes',who,m]);continue;
  }
  if(!foes.includes(e)||e.health<=0||e.held||e.ai.seen||e.down){end();continue}
  if(spots(e,c,solids)){c.found=true;end();out.push(['finds',e,m]);continue}
  m.t+=dt;
  if(m.phase==='go'){
   // Something else caught his ear: he goes there first.
   if(e.ai.last?.[0]!==m.x||e.ai.last?.[1]!==m.z){end();continue}
   e.ai.heardOnly=true;e.ai.memory=Math.max(e.ai.memory,2);
   if(gap(e,m)<2.3||m.t>MISS.give){m.phase='look';m.t=0;e.ai.memory=MISS.look+.4;out.push(['doubts',e,m])}
  }else if(m.t>=MISS.look){e.ai.memory=0;end();out.push(['gives',e,m])}
 }
 return out;
}
