// One voice at a time. What the player just did is answered at once, next to
// the action button; news about the world waits its turn in a single banner;
// a warning goes first and pushes the rest back. Rules only.
export const NEWS=2.4,GAP=.35,STALE=38,ROOM=5;
export const freshVoice=()=>({now:null,queue:[],rest:0,echo:'',echoTime:0});
const same=(v,text)=>v.now?.text===text||v.queue.some(m=>m.text===text);
// Short messages answer a press; longer ones are news.
export function say(v,text,time=1.5,urgent=false){
 if(!urgent&&time<NEWS){v.echo=text;v.echoTime=time;return 'echo'}
 if(same(v,text))return '';
 const m={text,left:time,time,urgent,age:0};
 if(!urgent){v.queue.push(m);while(v.queue.length>ROOM)v.queue.splice(v.queue.findIndex(q=>!q.urgent),1);return 'queued'}
 // Half read is not read: the interrupted news comes back whole.
 if(v.now&&!v.now.urgent&&v.now.left>v.now.time*.4)v.queue.unshift({...v.now,left:v.now.time});
 v.now=m;return 'now';
}
// "busy" holds the news while there is a fight; "taken" while the radio talks.
export function tickVoice(v,dt,{busy=false,taken=false}={}){
 v.echoTime=Math.max(0,v.echoTime-dt);for(const m of v.queue)m.age+=dt;v.queue=v.queue.filter(m=>m.age<STALE);
 if(v.now){v.now.left-=dt;if(v.now.left>0)return v.now;v.now=null;v.rest=GAP}
 if((v.rest-=dt)>0||busy||taken||!v.queue.length)return null;
 return v.now=v.queue.shift();
}
// "PLACE · WHAT HAPPENED · WHAT TO DO" reads as a headline and a line below.
export function split(text){const i=text.indexOf(' · ');return i<0?[text,'']:[text.slice(0,i),text.slice(i+3)]}
