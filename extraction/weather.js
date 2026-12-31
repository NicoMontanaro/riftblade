// The hour and the weather of the province. Everything comes from the world
// clock (territory.js), so nothing new has to be saved and it is always the
// same for the same moment. The sun crosses the north, as it does in Corrientes.
export const DAY=1800,SPELL=400;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
// Days are long and nights short: the dark lasts about eight minutes.
export function hourAt(clock){const f=((clock/DAY)%1+1)%1;return (f<.72?7+f/.72*13.5:20.5+(f-.72)/.28*10.5)%24}
export const hourText=h=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*6)*10).padStart(2,'0');
export const kinds={
 claro:{name:'DESPEJADO',cloud:.25,rain:0,fog:0,wind:.35,storm:0},nublado:{name:'NUBLADO',cloud:.85,rain:0,fog:.12,wind:.6,storm:0},
 lluvia:{name:'LLUVIA',cloud:1,rain:.6,fog:.28,wind:.65,storm:0},tormenta:{name:'TORMENTA',cloud:1,rain:1,fog:.35,wind:1,storm:1},niebla:{name:'NIEBLA',cloud:.6,rain:0,fog:1,wind:.12,storm:0}};
export function spell(i){if(i<=0)return 'claro';const r=hash(i);return r<.40?'claro':r<.62?'nublado':r<.80?'lluvia':r<.91?'tormenta':'niebla'}
const EVERY=11;
// Lightning strikes at fixed moments of the clock; its thunder takes a while.
export function boltAt(clock,storm=1){
 for(let i=Math.floor(clock/EVERY),k=0;k<2;k++,i--){if(hash(i*3.7+5)>.62*storm)continue;const age=clock-(i*EVERY+hash(i*1.3)*6);if(age>=0&&age<EVERY)return {id:i,age,delay:.5+hash(i*2.1)*2.6}}
 return null;
}
export function skyAt(clock,out={}){
 const hour=hourAt(clock),i=Math.floor(clock/SPELL),t=smooth((clock-i*SPELL)/45),a=kinds[spell(i-1)],kind=spell(i),b=kinds[kind];
 for(const k of ['cloud','rain','fog','wind','storm'])out[k]=lerp(a[k],b[k],t);
 out.hour=hour;out.kind=kind;out.name=b.name;
 const up=hour>5.5&&hour<20.5,part=up?(hour-5.5)/15:((hour+3.5)%24)/9,arc=Math.PI*part,el=Math.sin(arc)*(up?1.08:.95);
 const elevation=up?el:-Math.sin(arc)*.6;
 out.day=smooth((elevation+.02)/.30);out.dusk=up?smooth(elevation/.17)*(1-smooth((elevation-.12)/.34)):0;out.moonlit=up?0:smooth(Math.sin(arc)/.25);
 out.sun=[Math.cos(arc)*Math.cos(el),Math.sin(el),-Math.sin(arc)*Math.cos(el)];out.up=up;
 const bolt=out.storm>.4?boltAt(clock,out.storm):null;out.bolt=bolt;out.flash=bolt&&bolt.age<.5?Math.max(0,1-bolt.age/.12)+.7*Math.max(0,1-Math.abs(bolt.age-.26)/.10):0;
 out.thunder=!!bolt&&bolt.age>bolt.delay&&bolt.age<bolt.delay+2.4;return out;
}
// What the weather does to everybody's eyes and ears (the player's included).
// heat, smoke and bare are lent by the fires while there are any.
export const air={sight:1,ear:1,dark:0,lit:false,heat:null,smoke:null,bare:null};
export function senses(s,lit=false,out=air){
 out.dark=1-s.day;out.lit=lit;
 out.sight=Math.max(.42,(1-.47*out.dark)*(1-.20*s.rain)*(1-.40*s.fog));if(lit)out.sight=Math.max(out.sight,1-.25*s.fog);
 out.ear=(1-.36*s.rain)*(s.thunder?.4:1);return out;
}
// 'auto' lights up at night and goes out when crouching; 'on' stays lit until it is switched off.
export const torchOn=(p,dark,mode)=>p.health>0&&(mode==='on'?dark>.25:mode!=='off'&&dark>.55&&!(p.duck>.5));
// How well the night covers somebody who carries no light and has not just fired: 0 to 1.
export const shadeOf=(p,dark,lit)=>lit||p.reveal>0?0:Math.max(0,Math.min(1,(dark-.45)/.25));
// How far a pair of eyes makes him out in the dark. `off` is the angle from where
// they look: whoever walks into the beam of a torch is seen from much further.
export function nightReach(e,p,off,known=false){
 if(!(p.shade>0))return Infinity;const v=p.speed||0,own=(p.duck>.6?3.4:v>3.2?8.5:v>.6?6.2:4.8)*(known?1.6:1);
 return (carriesLight(e)&&Math.abs(off)<.42?Math.max(own,known?18:13):own)+(1-p.shade)*24;
}
export const carriesLight=e=>e.health>0&&!e.rest&&!e.perch&&!(e.low>.3)&&!e.down&&e.role!=='boss'&&(e.lamp||(e.ai?.index??0)%2===0);
