import {cadenceFor} from './footwork.js?v=164';

// Animation contacts include small corrections while turning or crouching.
// Only travelled, grounded walking contacts are audible. Missed contacts are
// discarded instead of being replayed together after a long frame or pause.
export function footstepGate(){
 let last=null,lastSound=-Infinity,distance=0;
 return {
  reset(){last=null;lastSound=-Infinity;distance=0},
  sample(p,time,contacts=null){
   const previous=last;last={x:p.x,z:p.z,time};
   if(!previous)return null;
   const elapsed=time-previous.time,travel=Math.hypot(p.x-previous.x,p.z-previous.z);
   if(elapsed<=0||elapsed>.25||travel>1.2||!p.grounded||p.health<=0||p.speed<.32||p.dash||p.wall||p.kick){distance=0;return null}
   distance+=travel;
   const cadence=2*cadenceFor(p.speed)*(1+.16*(p.duck||0));
   const contact=contacts===null?time-lastSound>=1/Math.max(1,cadence):contacts>0;
   if(!contact||time-lastSound<.20||distance<Math.max(.12,p.speed*.08))return null;
   distance=0;lastSound=time;
   return {gain:(.52+.48*Math.min(1,p.speed/6.5))*(1-.60*(p.duck||0))};
  }
 };
}
