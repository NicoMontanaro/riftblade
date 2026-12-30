// Fixed simulation remains authoritative. Visual positions interpolate across
// adjacent simulation ticks; camera and skinned mesh share the same sample.
const previous=new WeakMap(),visuals=new WeakMap();
const clocks=['attackAge','dash','landing','wall','kick','reload'];
const fields=['duck','x','y','z','vx','vz','vy','speed'];
export function rememberPose(p){
 let snap=previous.get(p);if(!snap)previous.set(p,snap={});
 for(let k of fields)snap[k]=p[k];
 for(let k of clocks)snap[k]=p[k];
}
export function visualPose(p,alpha=1){
 let prior=previous.get(p),v=visuals.get(p);
 if(!v){v=Object.create(p);v.actor=p;visuals.set(p,v)}
 alpha=Math.max(0,Math.min(1,alpha));
 // Never ease across a relocation/respawn; use actual position in that case.
 let near=prior&&Math.hypot(p.x-prior.x,p.y-prior.y,p.z-prior.z)<1.5;
 for(let k of fields)v[k]=near?prior[k]+(p[k]-prior[k])*alpha:p[k];
 for(let k of clocks){
  const now=p[k],old=prior?.[k];
  const same=near&&now>0&&old>0&&Math.abs(now-old)<.04&&(k==='attackAge'?now>=old:now<=old);
  v[k]=same?old+(now-old)*alpha:now;
 }
 return v;
}
export function resetPose(p){previous.delete(p)}
// Snap to the shadow camera's light-space texels, not world axes.
export function stableShadowCenter(x,z,res,[dx,dy,dz]=[-18,25,12]){
 const l=Math.hypot(dx,dy,dz),h=Math.hypot(dx,dz)||1e-6,rx=dz/h,rz=-dx/h,ux=-dy*dx/(l*h),uz=-dy*dz/(l*h),det=rx*uz-rz*ux;
 const step=44/res;
 const a=Math.round((rx*x+rz*z)/step)*step,b=Math.round((ux*x+uz*z)/step)*step;
 return [(a*uz-rz*b)/det,(rx*b-a*ux)/det];
}
