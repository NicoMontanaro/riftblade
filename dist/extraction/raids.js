// The camp can be found. The bigger it gets the more smoke and tracks it leaves:
// now and then a patrol comes up the trail. Losing costs stores, never the place.
import {CAMP,refugeGate} from './safehouse.js?v=156';
import {size} from './community.js?v=156';
import {trail,toDock} from './monte.js?v=156';
import {blocked} from './world.js?v=156';
export const ID='campamento',NEAR=75,FIRST=900,CALM=45,CAP=15;
export const place={id:ID,name:'EL CAMPAMENTO',x:CAMP.x,z:CAMP.z};
const lv=(s,id)=>Math.max(0,Math.min(3,s.levels?.[id]||0)),num=(v,lo,hi,or=lo)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):or;
export function normalizeRaids(s){
 const c=s.camp.raid&&typeof s.camp.raid==='object'?s.camp.raid:{},now=s.world.clock;
 s.camp.raid={next:num(c.next,0,now+3000,now+FIRST),until:c.until>0?num(c.until,now+12,now+400):0,held:Math.floor(num(c.held,0,999)),lost:Math.floor(num(c.lost,0,999))};return s;
}
// A tent and a fire go unnoticed. People, a garden and a tower do not.
export const visible=s=>s.camp.people>0&&size(s)>=5;
export const warning=s=>120+60*lv(s,'mangrullo');
export const waves=s=>size(s)>=12?2:1;
export const crew=(s,wave)=>Math.min(6,4+(size(s)>=22?1:0)+(wave>1?1:0));
export const level=s=>Math.min(5,1+Math.floor(size(s)/11)+Math.floor(Math.min(8,s.world.tide||0)/4)+Math.floor(Math.min(6,s.camp.raid.held)/3));
export const odds=s=>Math.max(.15,Math.min(.9,.3+.06*s.camp.people+.09*lv(s,'bunker')+.05*lv(s,'mangrullo')+.03*(lv(s,'parapetos')+lv(s,'tranquera')+lv(s,'latas'))-.03*Math.min(8,s.world.tide||0)));
export const left=s=>s.camp.raid.until?Math.max(0,s.camp.raid.until-s.world.clock):0;
// Coming home with half the garrison behind shows them the way.
export function followed(s){const r=s.camp.raid;if(!visible(s)||r.until||r.next-s.world.clock<240)return false;r.next=Math.max(s.world.clock+240,r.next-600);return true}
// "home" is the time spent inside the camp, where the world's clock stands still.
export function tickRaids(s,dt,{busy=false,near=false,home=false}={}){
 const r=s.camp.raid,w=s.world;
 if(!r.until){if(home||w.clock<r.next)return null;if(busy||!visible(s)){r.next=w.clock+(busy?120:300);return null}r.until=w.clock+warning(s);return 'spotted'}
 if(home)r.until-=dt*(r.until-w.clock>25?3:1);
 if(w.clock<r.until)return null;
 if(near||home){r.until=w.clock+20;return 'arrive'}return 'away';
}
// The fight stops the countdown; what happens next is up to whoever is there.
export const hold=s=>{s.camp.raid.until=s.world.clock+20};
export function settleRaid(s,won,r=Math.random){
 const c=s.camp.raid,n=waves(s);c.until=0;c.next=s.world.clock+1500+r()*900;const out={won,got:{},lost:{},xp:0};
 if(won){c.held++;out.got={metal:3+2*n,circuits:1+n,supplies:3+n};out.xp=60+50*n;for(const [k,v] of Object.entries(out.got))s.stock[k]=(s.stock[k]||0)+v;s.xp=(s.xp||0)+out.xp}
 else{c.lost++;s.camp.store=0;for(const k of ['metal','circuits','supplies']){const v=Math.min(CAP,Math.floor((s.stock[k]||0)*.25));if(v){s.stock[k]-=v;out.lost[k]=v}}}
 return out;
}
// First up the trail; the second lot comes round by the dock path.
export const approach=wave=>wave>1?toDock[5]:trail[2];
// Everybody else is kept out of these woods, so the patrol picks its own ground:
// loose along the path, never on top of the player.
export function arrivals(solids,wave,n,p){
 const [x,z]=approach(wave),out=[];
 for(const r of [0,1.8,3.2,4.6,6,8,10])for(let i=0;i<(r?9:1)&&out.length<n;i++){const a=i*2.399+r,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;
  if(!blocked(solids,X,Z,.1,.55)&&Math.hypot(X-p.x,Z-p.z)>14&&!out.some(([u,v])=>Math.hypot(u-X,v-Z)<1.6))out.push([X,Z])}
 return out;
}
// What they came for: each goes through a different corner of the camp.
export const spoils=[[-8.2,-3.4],[-3.9,-1.0],[2.4,-4.6],[7.4,3.4],[-5.4,3.8],[7.4,-2.2]].map(([x,z])=>[CAMP.x+x,CAMP.z+z]);
export const IDLE=3.2;
// Whoever loses sight of everybody does not wait behind a post for ever.
// With the camp shut, whoever has no job covers the others from here.
export const cover=[[-7,-12],[6,-13],[-2,-16],[9,-9],[-11,-8]].map(([x,z])=>[refugeGate.x+x,refugeGate.z+z]);
export function press(e,i,dt,shut=false){
 const a=e.ai;if(!a||e.aloft||e.health<=0||e.down||e.launched||e.held)return false;
 if(a.seen||e.attack||e.reload||a.flinch>0){e.idle=0;return false}
 if((e.idle=(e.idle||0)+dt)<IDLE)return false;
 const n=e.search=(e.search??i-1)+1,list=shut?cover:spoils,to=list[n%list.length];
 Object.assign(a,{tac:null,last:[...to],lastY:0,home:[...to],memory:7,heardOnly:false,planned:true,flank:null,hunt:null,coverGoal:null,coverTimer:0,wait:0,rest:0,path:[],nextPath:0});e.idle=Math.hypot(e.x-to[0],e.z-to[1])>9?-4:-1.5;return true;
}
// Bodies are searched before life goes back to normal: nothing is left lying.
export const fallback={x:refugeGate.x,z:refugeGate.z-3.2};
export const goal=s=>s.camp.raid.until?{id:'camp',who:'CAMPAMENTO',label:'Defendelo',x:refugeGate.x,z:refugeGate.z,color:'#ff8a6b',text:''}:null;
export const voices={spotted:'Se ve gente armada subiendo por el sendero. Vienen para acá.',blind:'Los perros están raros y se oyen voces en el monte. Creo que nos encontraron.',won:'Se fueron los que pudieron. Acá estamos todos.',lost:'Entraron y se llevaron lo que pudieron cargar. La gente está bien.'};
