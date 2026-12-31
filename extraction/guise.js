// Dressed as one of them. It holds while he behaves like one: walking, hands
// down, and not too close to whoever knows every face. No imports.
export const LOOKS=1.6;
export function closest(e,p){
 if(p.attack||p.deed||p.aiming||p.holding||p.drag)return 24;
 const near=e.craft==='dog'?8:e.chief||e.rival||e.hunter||e.role==='boss'?8:e.role==='elite'?3.4:2.4;
 return near*((p.speed||0)>4?2.4:1)*(p.bare&&!p.boat&&!p.horse?.6:1)*(p.prone||(p.duck||0)>.5?2:1);
}
export const passes=(e,p,d)=>!!p.guise&&d>closest(e,p);
// Inside that distance he gets a second look before the shout.
export function study(e,p,d,dt){
 const a=e.ai;if(passes(e,p,d)){a.guess=Math.max(0,(a.guess||0)-dt*.5);return true}
 a.guess=(a.guess||0)+dt*(d<closest(e,p)*.45?2:1);return a.guess<LOOKS;
}
