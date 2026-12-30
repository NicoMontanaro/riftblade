// Small, bounded physical reactions driven by the simulation (not render FPS).
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
export function registerImpact(p,source,{melee=false,health=0,armor=0,blocked=false}={}){
 if(health<=0&&armor<=0&&!blocked)return;
 let x=p.x-source.x,z=p.z-source.z,d=Math.hypot(x,z);
 let direction=d>.001?Math.atan2(x,-z):(p.yaw||0)+Math.PI;
 let kind=blocked?'block':melee&&health>0?'blade':health>0?'bullet':'armor';
 let power=kind==='blade'?clamp(.60+health/100,.65,1):kind==='bullet'?clamp(.30+health/110,.34,.65):kind==='block'?.27:.38;
 let duration=kind==='blade'?.46:kind==='bullet'?.31:.22;
 p.reaction={direction,kind,power,duration,age:0,side:source.slashSide||1};
 if(!blocked){p.hitDirection=direction;p.hitStrength=power}
 // A light, short displacement on enemies only. Player control stays responsive.
 if(p.enemy&&p.health>0&&kind==='blade'){
  p.impactVX=(p.impactVX||0)*.35+Math.sin(direction)*2.4*power;
  p.impactVZ=(p.impactVZ||0)*.35-Math.cos(direction)*2.4*power;
  p.stun=Math.max(p.stun||0,.18);
  p.attack='';p.reload=0;p.guard=false;
 }
}
// Where the round landed, from the height above the feet of a standing body.
export function hitPart(p,height,side=1){
 const r=p.reaction;if(!r||r.age>0||r.kind==='block')return '';
 r.part=height>1.48?'head':height<.78?'leg':Math.abs(side)>.17?'arm':'';if(r.part==='arm')r.side=Math.sign(side);
 if(p.enemy&&p.health>0&&r.part==='leg'&&r.kind==='bullet')p.stun=Math.max(p.stun||0,.22);
 return r.part;
}
export function tickReaction(p,dt){
 if(p.reaction){p.reaction.age=Math.min(p.reaction.duration,p.reaction.age+dt);if(p.reaction.age>=p.reaction.duration)p.reaction=null}
 const k=Math.exp(-dt*9);
 p.impactVX=(p.impactVX||0)*k;p.impactVZ=(p.impactVZ||0)*k;
}
export function reactionPose(p){
 let r=p.reaction;if(!r)return {pitch:0,roll:0,twist:0,compression:0,weapon:0,head:0};
 let t=clamp(r.age/r.duration,0,1),peak=smooth(t/.16)*(1-smooth((t-.16)/.62))-.16*Math.sin(Math.PI*clamp((t-.70)/.30,0,1));
 let weight=r.power*peak*(p.enemy?1:.52);
 let phi=r.direction-(p.visualYaw??p.yaw??0);
 let blade=r.kind==='blade',block=r.kind==='block';
 return {pitch:Math.cos(phi)*weight*(blade?.46:.27),roll:Math.sin(phi)*weight*(blade?.355:.27),
  twist:(blade?r.side*.46:Math.sin(phi)*.12+(r.part==='arm'?r.side*.55:0))*weight,compression:weight*(r.part==='leg'?.26:blade?.13:.06),head:r.part==='head'?Math.cos(phi)*weight*1.5:0,
  weapon:weight*(block?.12:blade?.26:.13)};
}
