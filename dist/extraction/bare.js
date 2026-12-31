// Nothing in the hands: the gun on the back or in the belt, the machete in its
// sheath. "bare" remembers what he put away and rules until he draws. No imports.
export const canStow=p=>!p.bare&&!p.holding&&!p.drag&&!p.deed&&!p.passing&&!p.ladder&&!p.boat&&!p.horse&&!p.seat&&!(p.swapTime>0)&&!p.attack&&!(p.dash>0)&&!p.down;
export function stow(p){
 if(!canStow(p))return false;p.bare=p.weapon==='katana'?'katana':'rifle';
 Object.assign(p,{weapon:'none',unarmed:true,aiming:false,reload:0,fireBuffer:0,combatLock:0,swapTime:.15});return true;
}
export function draw(p,to=p.bare){
 if(!p.bare)return false;p.weapon=to==='katana'?'katana':'rifle';p.bare='';p.unarmed=false;p.swapTime=.15;return true;
}
// Every step: whatever else sets a weapon, the hands stay empty. Astride or in
// the canoe the gun is already put away, and raising it there counts as drawing.
export function hold(p){
 if(!p.bare)return;const under=p.boat||p.horse;
 if(under){p.unarmed=false;if(under.gun>0||p.weapon==='katana')p.bare='';return}
 p.weapon='none';p.unarmed=true;p.aiming=false;p.reload=0;
}
// What asks for a weapon brings out the right one.
export function wants(p,queue,firing,raid){
 if(!p.bare||p.boat||p.horse)return '';
 if(['gun3','blade'].some(k=>queue.has(k))||raid&&['slash','guard'].some(k=>queue.has(k)))return 'katana';
 if(queue.has('gun1')||queue.has('gun2'))return 'gun';
 if(['swap','other'].some(k=>queue.has(k))||raid&&(firing||queue.has('fire'))||p.holding)return p.holding?'rifle':p.bare;
 return '';
}
// An empty arm swings from the shoulder, against the leg of its side. "beat"
// goes from −1 (arm back) to 1 (arm ahead). Walking it hangs almost straight;
// running the elbow closes to a right angle, drives back past the ribs and the
// fist comes up in front of the chest, a little towards the middle.
export function gaitArm(v,beat,duck=0){
 const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},run=ramp((v-2.1)/3.2),walk=ramp(v/1.2),b=Math.max(-1,Math.min(1,beat)),f=(b+1)/2,mix=(a,c)=>a+(c-a)*run;
 return {shoulder:mix(.02+.36*b*walk,-.24+(b>0?.62:.72)*b)+.12*duck,elbow:mix(.20+.24*f*walk,1.52+.30*f-.10*(1-f))+.25*duck*(1-run),out:mix(.10,.13-.05*f),inward:mix(.04,.12+.34*f)};
}
