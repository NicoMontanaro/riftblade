// Animation targets in metres/radians, tuned for the existing 13-joint rig.
// These are game parameters, not universal human measurements. Research and
// validation limits are documented in art/LOCOMOTION.md.
const lerp=(a,b,t)=>a+(b-a)*t;
export const stanceProfiles={
 upright:{width:.131,stagger:0,reach:.355,reachSoft:.061,cadence:1,lift:1,roll:1,lean:0,drop:0,hipsBack:0},
 crouch:{width:.176,stagger:.075,reach:.225,reachSoft:.035,cadence:1.16,lift:.44,roll:.34,lean:.42,drop:.36,hipsBack:.075}
};
export const jointLimits={elbowMax:150*Math.PI/180,kneeMax:145*Math.PI/180};
export function stanceFor(p){
 const t=Math.max(0,Math.min(1,p.duck||0)),out={};
 for(const k in stanceProfiles.upright)out[k]=lerp(stanceProfiles.upright[k],stanceProfiles.crouch[k],t);
 return out;
}
export function minReach(upper,lower,maxFlexion){
 return Math.sqrt(upper*upper+lower*lower+2*upper*lower*Math.cos(maxFlexion));
}
