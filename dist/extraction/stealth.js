// Same footprints drive the rendered reeds, map and concealment checks.
import {air} from './weather.js?v=161';
import {crops} from './expanse.js?v=161';
export const beds=[[-48,-3,1.18,11],[-52,-13,5,1.25],[-56,-9,1.15,4.2],[-58,-5.6,2.4,1.17],[-59.5,-3,1.4,2.7],[40,-6,1.3,15],[49,-15,1.15,9],[52,-19,3.1,1.22],...crops];
export function plantBeds(decor,list=beds){
 for(const [x,z,w,d] of list){
  const along=d>w,n=Math.ceil(Math.max(w,d)/.85);
  for(let i=0;i<n;i++){
   const s=((i+.5)*2/n-1)*Math.max(w,d);
   decor.push(['Reeds',x+(along?0:s),.015,z+(along?s:0),along?0:Math.PI/2,
    Math.min(w,d),.96+.07*Math.cos(i*3.8),Math.max(w,d)/n]);
  }
 }
}
export function concealed(p){
 if(p.horse)return false;
 if(p.boat)return !!p.boat.reeds&&p.boat.speed<2.3&&!p.reveal;
 // Down to the neck among the water plants.
 if(p.grounded&&p.wet>.30&&p.duck>.78&&!p.peeking&&!p.dash&&!p.reveal)return true;
 // Burnt straw hides nobody.
 if(air.bare?.(p.x,p.z))return false;
 if(p.low>.8&&p.inBush&&!p.reveal)return true;
 return !!(p.grounded&&p.y<.35&&p.duck>.78&&!p.peeking&&!p.dash&&!p.reveal&&
 beds.some(([x,z,w,d])=>Math.abs(p.x-x)<=w&&Math.abs(p.z-z)<=d));
}
export function updateNoise(p,dt){
 p.reveal=Math.max(0,(p.reveal||0)-dt);
 p.soundCD=Math.max(0,(p.soundCD||0)-dt);
 let radius=0;p.shotAge=p.attack==='shot'&&p.attackAge<.025?0:Math.min(99,(p.shotAge??99)+dt);
 if(p.attack==='shot'&&p.attackAge<.025){radius=p.silenced?7:22;p.reveal=p.silenced?.35:1.25}
 else if(p.attack==='slash'&&p.attackAge<.025){radius=5;p.reveal=.6}
 else if(p.landing>.19&&p.landingVelocity>6)radius=8;
 else if(!p.soundCD){
  // Hand over hand makes no noise; sliding down does.
  if(p.ladder)radius=p.ladder.slide&&p.ladder.v<-2?9:0;
  else if(p.boat||p.horse)radius=(p.boat||p.horse).noise||0;
  else if(p.dash)radius=9;
  else if(p.grounded&&p.speed>.6&&p.duck<.75)radius=p.wet>.12?(p.speed>2.6?10:5):p.speed>4?7:3;
 }
 if(radius){p.soundCD=.43;radius*=p.quietStep||1}
 p.noise=radius;p.hiddenInGrass=concealed(p);
}
// Neither watching nor searching: open to a silent takedown.
// Heard something but has seen nobody and is not in a fight: his back is still
// open to whoever is already behind him.
export const offGuard=e=>unaware(e)||!!(e.enemy&&e.ai&&e.health>0&&!e.ai.seen&&e.ai.heardOnly&&!e.ai.engaged);
export const unaware=e=>!!(e.enemy&&e.ai&&e.health>0&&!e.ai.seen&&!(e.ai.memory>0));
export function alertLevel(p,foes){
 let level=0;
 for(const e of foes){
  if(e.health<=0||!e.ai||e.craft==='mortar')continue;
  const a=e.ai;
  if(a.seen)return 3;
  if(a.memory>0)level=Math.max(level,a.heardOnly?1:2);
 }
 return level;
}
