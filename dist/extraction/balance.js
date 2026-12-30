// Momentum-based visual weight transfer. Control and hit collision do not
// depend on these offsets. Inputs are bounded and damped to avoid oscillation.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function balancePose(p,state,dt){
 let vx=p.vx||0,vz=p.vz||0,yaw=p.visualYaw??p.yaw;
 let a=clamp((vx-(state.lastVX??vx))/Math.max(.008,dt),-18,18),b=clamp((vz-(state.lastVZ??vz))/Math.max(.008,dt),-18,18);
 state.lastVX=vx;state.lastVZ=vz;
 let f=a*Math.sin(yaw)-b*Math.cos(yaw),s=a*Math.cos(yaw)+b*Math.sin(yaw);
 let k=1-Math.exp(-dt*10);
 state.forward=(state.forward||0)+(clamp(f*.007,-.105,.105)-(state.forward||0))*k;
 state.side=(state.side||0)+(clamp(s*.007,-.105,.105)-(state.side||0))*k;
 // Starting and stopping, from recorded runs: pushing off leans the body in;
 // a hard stop sinks the hips and folds the chest over them, then stands up.
 let go=vx*Math.sin(yaw)-vz*Math.cos(yaw);state.pace=(state.pace??go)+(go-(state.pace??go))*(1-Math.exp(-dt*5.5));
 const change=clamp((Math.abs(go)-Math.abs(state.pace))/7,-1,1),want=change>0?change*.07:-change*.30,sink=change>0?change*.045:-change*.085;
 state.fold=(state.fold||0)+(want-(state.fold||0))*(1-Math.exp(-dt*9));state.sink=(state.sink||0)+(sink-(state.sink||0))*(1-Math.exp(-dt*9));
 return {forward:state.forward,side:state.side,fold:state.fold,sink:state.sink};
}
export const CORPSE_TIME=11,QUIET_TIME=90;
// Whoever fell unnoticed stays where he is: he may yet be found, or hidden.
export const corpseLife=e=>e.quiet?QUIET_TIME:CORPSE_TIME;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export function beginFall(p,collision=null){
 if(p.deathProfile)return;
 let direction=p.hitDirection??((p.yaw||0)+Math.PI);
 // A corpse needs room for its torso and head, not just its foot pivot.
 if(collision){let clear=a=>[.45,.85,1.24].every(d=>!collision(p.x+Math.sin(a)*d,p.z-Math.cos(a)*d,p.y+.04,.18));
  if(!clear(direction)){for(let offset of [Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,Math.PI])if(clear(direction+offset)){direction+=offset;break}}
 }
 let phi=direction-(p.yaw||0);
 let variant=Math.abs(Math.sin(phi))>.65?'side':Math.cos(phi)>0?'forward':'back';
 let momentum=clamp(Math.hypot(p.vx||0,p.vz||0)/6,0,1);
 p.deathProfile={variant,duration:variant==='side'?.82:variant==='forward'?.91:.96,force:clamp(p.hitStrength||.55,.3,1),momentum,direction};
 let impulse=p.eased?.10:(p.reaction?.kind==='blade'?1.35:.45)*p.deathProfile.force;
 Object.assign(p.deathProfile,scene(p,phi,direction,!collision||[1.5,1.95].every(d=>!collision(p.x+Math.sin(direction)*d,p.z-Math.cos(direction)*d,p.y+.04,.18))));
 p.corpseVX=clamp((p.vx||0)*.50+Math.sin(direction)*impulse,-2.2,2.2);p.corpseVZ=clamp((p.vz||0)*.50-Math.cos(direction)*impulse,-2.2,2.2);
 p.deathAge=0;p.fallAge=0;p.corpseGrounded=false;
 p.guard=false;p.dash=0;p.wall=0;p.kick=0;p.attack='';p.reload=0;
}
// Which performance suits this death, and where the body has to face so that it
// falls the way it was pushed: backwards from a blow in front, folding on the
// knees from one behind. `from`/`to` are seconds of the clip.
export const deaths={fall:{clip:'fall_back',from:0,to:1.13,time:.98},drop:{clip:'die',from:.16,to:1.95,time:1.18},blast:{clip:'knock',from:.12,to:.83,time:.84},fold:{clip:'fold',from:0,to:1.26,time:1.16}};
function scene(p,phi,direction,room){
 if(p.down)return {clip:'die',from:1.75,to:1.95,duration:.40,face:p.visualYaw??p.yaw};
 if(p.low>.5)return {};
 const ahead=room&&Math.cos(phi)>.3,hard=p.launched||(p.reaction?.kind==='blade'&&p.deathProfile.force>.93);
 const kind=p.eased||ahead?'fold':hard?'blast':Math.sin((p.phase||0)*97)>0?'fall':'drop',d=deaths[kind];
 // Seated or crouched, half of the way down is already done.
 const skip=p.rest?.55:p.duck>.5?.3:0,from=d.from+(d.to-d.from)*skip;
 return {clip:d.clip,from,to:d.to,duration:d.time*(1-skip*.5),face:p.eased?p.yaw:direction+(ahead?0:Math.PI)};
}
export function fallPose(p){
 let prof=p.deathProfile||{variant:'side',duration:.84,force:.55,momentum:0};
 let t=clamp((p.fallAge??p.deathAge??0)/prof.duration,0,1);
 let buckle=smooth(t/.27),fall=smooth((t-.09)/.91),settle=smooth((t-.78)/.22);
 // Shot while lying down: he only slumps onto his chest where he is.
 if(p.low>.5)return {angle:1.48,axis:[1,0,0],hipY:.21,shift:0,phi:0,progress:Math.max(t,.02),variant:'flat',settled:t===1};
 let phi=(prof.direction??p.hitDirection??((p.yaw||0)+Math.PI))-(p.visualYaw??p.yaw??0);
 let angle=1.48*fall,hipY=.84-.23*buckle-(p.deathProfile&&prof.variant==='side'?.32:.40)*fall+.009*Math.sin(settle*Math.PI);
 let shift=(.17+prof.force*.13+prof.momentum*.14)*fall;
 return {angle,axis:[Math.cos(phi),0,Math.sin(phi)],hipY,shift,phi,progress:t,variant:prof.variant,settled:t===1};
}
// The corpse follows gravity before completing the ground collapse. Keep the
// last pose frozen; a fixed budget is applied by the game loop.
export function tickCorpse(p,dt,floor,collision=()=>false){
 if(!p.deathProfile)beginFall(p,collision);
 p.deathAge=(p.deathAge||0)+dt;
 p.speed=p.vx=p.vz=0;
 let vx=p.corpseVX||0,vz=p.corpseVZ||0;
 if((p.fallAge||0)<p.deathProfile.duration*.80){
  let nx=p.x+vx*dt,nz=p.z+vz*dt,a=p.deathProfile.direction??0;
  let clear=(x,z)=>!collision(x,z,p.y+.04,.25)&&[.60,1.07].every(d=>!collision(x+Math.sin(a)*d,z-Math.cos(a)*d,p.y+.04,.16));
  if(clear(nx,p.z))p.x=nx;else vx=0;
  if(clear(p.x,nz))p.z=nz;else vz=0;
 }else vx=vz=0;
 let drag=Math.exp(-dt*(p.corpseGrounded?6.2:2.4));p.corpseVX=vx*drag;p.corpseVZ=vz*drag;
 let y=floor(p.x,p.z,p.y);
 if(p.y<=y+.002){p.y=y;p.vy=0;p.corpseGrounded=true}
 else{p.vy=(p.vy||0)-20*dt;p.y+=p.vy*dt;if(p.y<=y){p.y=y;p.vy=0;p.corpseGrounded=true}}
 p.fallAge=p.corpseGrounded?Math.min(p.deathProfile.duration,(p.fallAge||0)+dt):Math.min(.22,(p.fallAge||0)+dt*.55);
}
