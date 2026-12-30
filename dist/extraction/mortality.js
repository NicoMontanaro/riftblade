// Being hurt, dying and waking up: what the player has to notice, and when.
// Pure rules here; the page only paints what these functions return.
import {worldHit} from './camera.js?v=150';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
// 0 while a person can still shake it off (above half), 1 at death's door.
export const woundOf=p=>p.health<=0?0:clamp((.5-p.health/(p.maxHP||100))/.35,0,1);
export const conditionOf=p=>{const h=p.health/(p.maxHP||100);return h<=.25?'grave':h<=.5?'herido':'entero'};
export const freshWounds=()=>({level:0,condition:'entero',news:'',beat:false,pulse:0,clock:0,marks:[],seen:null,walked:0,drip:false});
/** Advances what the player perceives. `news` and `beat` hold for one tick. */
export function tickWounds(w,p,dt){
 const want=woundOf(p),was=w.condition;w.level+=(want-w.level)*(1-Math.exp(-dt*(want>w.level?6:2.5)));w.condition=conditionOf(p);
 const rank={entero:0,herido:1,grave:2};w.news=rank[w.condition]>rank[was]?w.condition:'';
 // The heart is heard only when it is serious, and hurries as life runs out.
 w.beat=false;if(w.level>.12){w.clock+=dt;const every=mix(1.05,.64,w.level);if(w.clock>=every){w.clock-=every;w.beat=true;w.pulse=1}}else w.clock=.6;
 w.pulse*=Math.exp(-dt*5);
 // Where it came from: the way back along the push.
 const r=p.reaction;if(r&&r!==w.seen){w.seen=r;if(r.kind!=='block'){w.marks.push({angle:r.direction+Math.PI,life:1.6});if(w.marks.length>4)w.marks.shift()}}
 for(const m of w.marks)m.life-=dt;w.marks=w.marks.filter(m=>m.life>0);
 // Badly hurt, one leaves a trail.
 w.drip=false;if(w.condition==='grave'&&p.grounded){w.walked+=(p.speed||0)*dt;if(w.walked>1.9){w.walked=0;w.drip=true}}
 return w;
}
/** Who did it, in words. */
export function causeOf(source,p){
 if(!source)return 'Caíste en combate';
 if(source.kind==='yacare')return 'Te agarró un yacaré';if(source.kind==='chancho')return 'Te embistió un chancho del monte';
 if(source.enemy){const d=Math.round(Math.hypot(source.x-p.x,source.z-p.z));return 'Te abatió: '+(source.title||'Invasor')+(d>4?' · a '+d+' m':source.weapon==='katana'?' · cuerpo a cuerpo':'')}
 return 'Te alcanzó una explosión';
}
// The scene, in seconds of the person watching.
export const SCENE={title:1.5,detail:2.3,skip:1,fade:4.9,end:5.9};
// Time almost stops at the blow and comes back while the body settles.
export const deathPace=age=>mix(.40,.85,smooth((age-1.7)/1.2));
export const beginDeath=(p,camera)=>({age:0,from:camera?{eye:[...camera.eye],dir:[...camera.dir],fov:camera.fov}:null,cause:causeOf(p.hurtBy,p),angle:null});
export function sceneAt(age){return {title:smooth((age-SCENE.title)/.8),detail:smooth((age-SCENE.detail)/.8),dark:smooth((age-SCENE.fade)/(SCENE.end-SCENE.fade)),bars:smooth(age/.7),over:age>=SCENE.end}}
// The camera lets go of the shoulder, rises and circles the body slowly.
export function deathCamera(d,p,solids){
 const t=clamp((p.fallAge||0)/(p.deathProfile?.duration||1),0,1),way=p.deathProfile?.direction??0,reach=.62*smooth(t);
 const at=[p.x+Math.sin(way)*reach,p.y+mix(1.05,.35,smooth(t)),p.z-Math.cos(way)*reach],pivot=[at[0],p.y+1,at[2]];
 const from=d.from||{eye:[p.x-Math.sin(p.yaw)*2.6,p.y+1.7,p.z+Math.cos(p.yaw)*2.6],dir:[Math.sin(p.yaw),0,-Math.cos(p.yaw)],fov:53};
 const goal=(a,far,high)=>{const v=[Math.sin(a)*far,high-1,-Math.cos(a)*far],n=Math.hypot(...v),u=v.map(x=>x/n),free=worldHit(pivot,u,solids,n,.2);return {u,free:Math.min(n,free),n}};
 if(d.angle===null){
  // Start from where the player was looking, unless a wall is in the way.
  const a=Math.atan2(from.eye[0]-p.x,p.z-from.eye[2]);let best=-1;
  for(const k of [.35,-.35,.8,-.8,1.4,-1.4,2.2,-2.2,3.1]){const g=goal(a+k,4,2.6),free=g.free/g.n-Math.abs(k)*.04;if(free>best+.02){best=free;d.angle=a+k;d.turn=Math.sign(k)}}
 }
 const g=goal(d.angle+d.turn*d.age*.085,2.7+.26*Math.min(6,d.age),1.55+.30*Math.min(6,d.age)),far=Math.max(.9,g.free),end=pivot.map((v,i)=>v+g.u[i]*far);
 const k=smooth(d.age/1.5),eye=end.map((v,i)=>mix(from.eye[i],v,k));eye[1]=Math.max(eye[1],p.y+.35);
 const look=at.map((v,i)=>v-eye[i]),n=Math.hypot(...look)||1,w=smooth(d.age/1.1),dir=look.map((v,i)=>mix(from.dir[i],v/n,w)),m=Math.hypot(...dir)||1;
 return {actor:p,eye,dir:dir.map(v=>v/m),dist:2.6,shoulder:0,safe:1,pivotY:p.y+1,lift:1.65,fov:mix(from.fov,46,smooth(d.age/4))};
}
