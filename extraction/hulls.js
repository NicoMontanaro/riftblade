// The shape of the boats: one formula for the wood, for the water that gives
// way around it and for whoever measures it. t goes from stern (-1) to bow (1),
// a from the keel (0) to the rail (1). Lengths in metres; no three.js here.
export const shapes={
 Bote:{L:3.9,W:.56,H:.40,bottom:-.10,floor:.045,wall:.030,rise:.17,stern:.62,flare:.52},
 Lancha:{L:6.2,W:1.08,H:.85,bottom:-.16,floor:.20,wall:.045,rise:.24,stern:.80,flare:.60}
};
const pow=Math.pow,cl=v=>Math.max(0,Math.min(1,v));
export const beam=(s,t)=>s.W*(t>0?pow(cl(1-pow(t,2.5)),.72):1-(1-s.stern)*t*t);
export const keel=(s,t)=>s.bottom+(t>.45?(s.H-s.bottom)*.62*pow((t-.45)/.55,2.4):t<-.6?.10*pow((-t-.6)/.4,2):0);
export const rail=(s,t)=>s.H+s.rise*pow(cl((t+.1)/1.1),2.2)+.06*pow(cl(-t),3);
// Half width at a height: nearly flat below, round at the turn, then flared.
export function widthAt(s,t,y){const k=keel(s,t),v=(y-k)/(rail(s,t)-k);if(v<=0)return 0;const c=1-pow(cl(v),.62);return beam(s,t)*pow(Math.sqrt(1-c*c),s.flare)*(.86+.14*cl(v))}
// Cut of the hull by the water, sampled from stern to bow.
export const N=17;
export const waterline=(s,y)=>Array.from({length:N},(_,i)=>widthAt(s,-1+2*i/(N-1),y));
// Points of the skin: [x,y,z] for the right side; the bow looks to -z.
export function skin(s,t,a,inset=0){
 const k=Math.max(keel(s,t)+inset,inset?s.floor:-9),r=Math.max(k+.002,rail(s,t)),y=k+(r-k)*pow(a,1.7),x=Math.max(0,widthAt(s,t,inset&&a===0?k:y)*(inset?1:cl(a*6))-inset);return [x,y,-t*s.L/2]}
