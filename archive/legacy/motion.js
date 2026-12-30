// Independent, deterministic controls and acrobatic motion helpers.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function radialInput(x,y,dead=.10,curve=1.35){
 const n=Math.hypot(x,y);
 if(n<=dead)return {x:0,y:0};
 const mag=Math.pow(clamp((n-dead)/(1-dead),0,1),curve);
 return {x:x/n*mag,y:y/n*mag};
}
export function worldInput(x,z,yaw){
 const n=Math.max(1,Math.hypot(x,z));x/=n;z/=n;
 return {x:Math.cos(yaw)*x+Math.sin(yaw)*z,z:-Math.sin(yaw)*x+Math.cos(yaw)*z};
}
export function wallNormal(x,z,y,blocked){
 let dx=0,dz=0;
 if(blocked(x+.76,z,.12,y))dx--;
 if(blocked(x-.76,z,.12,y))dx++;
 if(blocked(x,z+.76,.12,y))dz--;
 if(blocked(x,z-.76,.12,y))dz++;
 const n=Math.hypot(dx,dz);
 return n?{x:dx/n,z:dz/n}:null;
}
export function aimDelta(dx,dy,height,sensitivity,touch,assist=false){
 const s=sensitivity*(touch?clamp(Math.PI/(height*1.65),.0038,.0075):.0045)*(assist?.72:1);
 return {yaw:dx*s,pitch:-dy*s*.83};
}
