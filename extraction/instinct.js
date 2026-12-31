// A few seconds of clear reading: who is behind the walls and where he looks.
// It hides nobody, and once the shooting starts the world no longer slows down.
export const INSTINCT={time:6.5,rest:24,range:42,pace:.72,least:.35};
export const freshInstinct=()=>({on:false,charge:1,shown:0});
// Pressed: on, or off again keeping what is left. Returns what happened.
export function press(s){
 if(s.on){s.on=false;return 'off'}
 if(s.charge<INSTINCT.least)return 'empty';
 s.on=true;return 'on';
}
export function tickInstinct(s,dt){
 s.charge=Math.max(0,Math.min(1,s.charge+(s.on?-dt/INSTINCT.time:dt/INSTINCT.rest)));
 s.shown+=((s.on?1:0)-s.shown)*(1-Math.exp(-dt*(s.on?9:6)));if(s.shown<.01&&!s.on)s.shown=0;
 if(s.on&&!s.charge){s.on=false;return 'spent'}
 return null;
}
export const worldPace=(s,alert)=>s?.on&&alert<3?INSTINCT.pace:1;
// Crouch: tapped it goes down or up; held, it goes to the ground (or stands).
export const PRONE={hold:.32,down:2.3,up:2.6,wade:.22};
export const stanceOf=p=>p.prone?'prone':p.crouched?'crouch':'stand';
export function stancePress(p){const was=stanceOf(p);return {t:0,was,now:was==='stand'?'crouch':null}}
export function stanceHold(s,dt,down){
 s.t+=dt;
 if(!down)return s.was==='crouch'?'stand':s.was==='prone'?'crouch':'keep';
 return s.t>=PRONE.hold?s.was==='prone'?'stand':'prone':null;
}
