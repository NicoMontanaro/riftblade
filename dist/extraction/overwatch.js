// Whoever holds the camp's lookout is worth stopping: once they work out where
// the marks and the shots come from, some of the attackers stay back and shoot
// at the deck while the rest get on with it. The rail hides whoever ducks.
// Pure rules; game.js puts in the words.
import {lineClear} from './world.js?v=153';
import {nightReach} from './weather.js?v=153';
import {deckOf} from './watch.js?v=153';
// lift: over the rail they aim at the head and shoulders, not at the belt.
export const ALOFT={reach:46,lift:.35,notice:2.2,shot:1.3,forget:9,least:14};
export const freshOverwatch=()=>({known:0,lost:0,on:false,scan:0,crew:[]});
const liftOf=p=>ALOFT.lift*(1-Math.min(1,p.duck||0));
export const exposed=(p,e,solids)=>lineClear(solids,e.x,e.y+1.35,e.z,p.x,p.y+1.15+liftOf(p)-.48*(p.duck||0)-.54*(p.low||0),p.z);
// By night, with the torch off, only a man close by makes him out.
const sees=(e,p,solids)=>{const d=Math.hypot(e.x-p.x,e.z-p.z);return d<Math.min(ALOFT.reach,nightReach(e,p,0,true))&&exposed(p,e,solids)};
const able=e=>e.siege&&e.health>0&&e.ai&&e.weapon==='rifle'&&!e.craft&&!e.chief&&!e.down&&!e.launched&&e.y<1.5&&!e.ai.storm;
function release(e){if(!e.aloft)return;e.aloft=false;e.range=e.oldRange;if(e.ai)e.ai.tac=null}
// Never all of them: at least two keep coming.
export const share=n=>Math.max(0,Math.min(3,n-2,Math.ceil(n/2)));
export function tickOverwatch(s,foes,p,solids,dt,active){
 const up=active&&p.health>0&&!!deckOf(p)?.l.camp;p.aloft=up?liftOf(p):0;
 if(!active){for(const e of s.crew)release(e);Object.assign(s,freshOverwatch());return null}
 if((s.scan-=dt)<=0){
  s.scan=.2;s.eyes=up&&foes.some(e=>e.siege&&e.health>0&&e.ai&&!e.down&&sees(e,p,solids));
  if(s.eyes)s.known+=.2;else s.known=Math.max(0,s.known-.1);
 }
 // A shot from up there gives the place away, unless it is a quiet one.
 const fired=up&&p.attack==='shot'&&!p.silenced;if(fired&&!s.fired&&s.eyes)s.known+=ALOFT.shot;s.fired=fired;
 s.lost=s.eyes?0:s.lost+dt;
 let said=null;
 if(!s.on&&s.known>=ALOFT.notice){s.on=true;said='seen'}
 if(s.on&&(s.lost>ALOFT.forget||!up&&s.lost>2)){s.on=false;s.known=0;said=up?'lost':null}
 const left=foes.filter(e=>e.siege&&e.health>0).length,want=s.on?share(left):0;
 s.crew=s.crew.filter(e=>{if(want&&able(e))return true;release(e);return false});
 while(s.crew.length>want)release(s.crew.pop());
 if(s.crew.length<want)for(const e of foes.filter(e=>able(e)&&!e.aloft).sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z))){
  if(s.crew.length>=want)break;s.crew.push(e);
  Object.assign(e,{aloft:true,oldRange:e.range,range:ALOFT.reach+4,job:null,quarry:null});
  Object.assign(e.ai,{tac:null,last:[p.x,p.z],lastY:p.y+ALOFT.lift,memory:7,heardOnly:false,engaged:true,planned:false,hunt:null,flank:null,scan:0,path:[],nextPath:0});
 }
 return said&&[said,s.crew[0]||null];
}
