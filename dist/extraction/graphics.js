// Quality changes rendering only; the simulation always runs at 60 Hz.
export const profiles={
 auto:{name:'Automático',actorNear:18,actorFar:22,dpr:1.45,min:.66,shadow:1024,dynamicShadow:false,target:60,peak:120,particles:true},
 performance:{name:'Fluido',actorNear:11,actorFar:14,dpr:1.15,min:.7,shadow:768,dynamicShadow:false,target:60,peak:120,particles:false},
 quality:{name:'Calidad',actorNear:25,actorFar:30,dpr:1.8,min:.72,shadow:1536,dynamicShadow:true,target:60,peak:120,particles:true},
 battery:{name:'Ahorro',actorNear:8,actorFar:10,dpr:1,min:.75,shadow:0,dynamicShadow:false,target:30,peak:30,particles:false}
};
export function profile(name){return profiles[name]||profiles.auto}
export function graphicsController(mode='auto'){
 let cfg=profile(mode),scale=1,avg=1000/cfg.target,samples=0,slow=0,fast=0;
 return {
  set(mode){cfg=profile(mode);scale=1;avg=1000/cfg.target;samples=slow=fast=0;return {cfg,scale}},
  sample(ms,allowIncrease=true){if(!Number.isFinite(ms)||ms<2||ms>150)return null;avg=avg*.93+ms*.07;samples++;if(samples<35)return null;
   samples=0;let old=scale,budget=1000/cfg.target;
   if(avg>budget*1.16){slow++;fast=0;if(slow>=1)scale=Math.max(cfg.min,scale-.08)}
   else if(avg<budget*1.03&&allowIncrease){fast++;slow=0;if(fast>=3){scale=Math.min(1,scale+.04);fast=0}}
   else slow=fast=0;
   return old!==scale?{cfg,scale}:null;
  },get scale(){return scale},get cfg(){return cfg},get fps(){return Math.round(1000/avg)}
 }
}

// Draw on every k-th display refresh, with k held constant. Mixing one and two
// refreshes per image is visible as a trembling body even at a high average
// rate, so k changes rarely: up as soon as draws keep missing their slot, down
// only after a calm period that doubles whenever the faster rate fails again.
export function framePacer(peak=120){
 let tick=null,draw=null,k=1,recent=[],period=1000/60,late=[],calm=0,wait=4000,triedAt=-Infinity;
 const slowest=()=>Math.max(floor(),Math.floor(34/period));
 const floor=()=>Math.max(1,Math.round(1000/peak/period));
 return {
  get divisor(){return k},get period(){return period},
  reset(){tick=draw=null;recent=[];late=[];calm=0},
  frame(now){
   if(tick===null){tick=draw=now;return 1000/Math.min(60,peak)}
   const dt=Math.max(0,now-tick);tick=now;
   if(dt>120){draw=now;late=[];return 1000/Math.min(60,peak)}
   // Skipped refreshes arrive as multiples, so a low quantile is the period.
   recent.push(dt);if(recent.length>=40){const v=[...recent].sort((a,b)=>a-b),q=(v[8]+v[14]+v[20])/3,near=v.filter(x=>x>q*.6&&x<q*1.4);period=Math.max(3,near.reduce((a,b)=>a+b,0)/near.length);recent=[]}
   k=Math.max(k,floor());
   const elapsed=now-draw;if(elapsed<(k-.5)*period)return 0;
   draw=now;late.push(elapsed>(k+.5)*period?1:0);if(late.length>30)late.shift();calm+=elapsed;
   const missed=late.reduce((a,b)=>a+b,0);
   if(late.length>=20&&missed>=(k===1?3:7)&&k<slowest()){
    if(now-triedAt<3000)wait=Math.min(60000,wait*2);
    k++;late=[];calm=0;
   }else if(missed>1)calm=0;
   else if(k>floor()&&calm>wait){k--;late=[];calm=0;triedAt=now}
   return elapsed;
  }
 }
}
