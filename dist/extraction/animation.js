import {clips} from './combat-clips.js?v=157';
import {travelPose,DASH_TIME} from './mobility.js?v=157';
import {SLASH} from './timing.js?v=157';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=(x)=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
export const joints=['thighL','shinL','thighR','shinR','armL','foreL','armR','foreR'];
// Retargeted jog/sprint data has isolated large angular changes between
// 24 Hz source samples. Smooth the closed loop in quaternion space once,
// preserving a continuous seam and unit quaternions.
function cleanLoop(clip,radius){
 let source=clip.frames,n=source.length-1,frames=[];
 for(let i=0;i<n;i++){
  let out=source[i].slice();
  for(let k=0;k<8;k++){
   const base=k*4,center=source[i].slice(base,base+4),q=[0,0,0,0];
   for(let d=-radius;d<=radius;d++){
    let f=source[(i+d+n)%n],dot=center.reduce((sum,c,j)=>sum+c*f[base+j],0);
    let w=(radius+1-Math.abs(d))*(dot<0?-1:1);
    for(let j=0;j<4;j++)q[j]+=w*f[base+j];
   }
   let len=Math.hypot(...q)||1;for(let j=0;j<4;j++)out[base+j]=q[j]/len;
  }
  frames.push(out);
 }
 frames.push(frames[0].slice());return {...clip,frames};
}
const loops=Object.fromEntries([['Walk_Loop',1],['Jog_Fwd_Loop',3],['Sprint_Loop',3]].map(([name,radius])=>[name,cleanLoop(clips[name],radius)]));
function sample(name,fraction){
 let clip=loops[name]||clips[name],at=clamp(fraction,0,1)*(clip.frames.length-1),i=Math.floor(at);
 return {name,a:clip.frames[i],b:clip.frames[Math.min(i+1,clip.frames.length-1)],alpha:at-i};
}
const wrap=x=>((x%1)+1)%1;
// One continuous phase for every walk/run clip. Crossfade by speed instead of
// jumping between clips with different duration whenever a joystick changes.
export function strideCycleLength(speed){return lerp(lerp(1.25,2.20,smooth((speed-1.55)/1.75)),3.5,smooth((speed-3.7)/2.0))}
export function locomotion(p,state,dt,travel,blade){
 let speed=p.speed||0;
 state.gaitSpeed=lerp(state.gaitSpeed??speed,speed,1-Math.exp(-dt*9));
 let v=state.gaitSpeed,walk=smooth((v-.08)/1.15),jog=smooth((v-1.55)/1.75),sprint=smooth((v-3.7)/2.0);
 let cycle=strideCycleLength(v);
 let sign=travel.forward<-.35?-1:1;
 state.gaitDir=lerp(state.gaitDir??sign,sign,1-Math.exp(-dt*9));
 state.gaitPhase=wrap((state.gaitPhase??0)+speed*dt/cycle*state.gaitDir);
 state.idlePhase=wrap((state.idlePhase??0)+dt/2.5);
 let idle=blade?'Sword_Idle':p.unarmed||p.enemy&&!p.ai?.seen?'Idle_Loop':'Pistol_Idle_Loop';
 let phase=state.gaitPhase;
 let samples=[[idle,1-walk,state.idlePhase],['Walk_Loop',walk*(1-jog),phase],['Jog_Fwd_Loop',walk*jog*(1-sprint),phase],['Sprint_Loop',walk*jog*sprint,wrap(phase+.04)]].filter(s=>s[1]>.00001).map(([name,weight,t])=>({...sample(name,t),weight}));
 // Keep vertical movement subtle; larger root motion in the source clips
 // belongs to different body proportions and exaggerated this model's bounce.
 let bob=samples.reduce((sum,s)=>sum+lerp(s.a[32],s.b[32],s.alpha)*s.weight,0);
 bob=clamp(bob*.30,-.045,.023);
 let side=(state.gaitSide??0);state.gaitSide=lerp(side,travel.side*walk,1-Math.exp(-12*dt));
 return {samples,bob,phase,side:state.gaitSide,weight:walk};
}
export function animationPlan(p,state,dt){
 const speed=p.speed||0,blade=p.weapon==='katana'||p.attack==='slash'||p.guard||p.deed?.kind==='finish';
 let name='Idle_Loop',fraction=null;
 if(p.health<=0){name='Death01';fraction=clamp((p.fallAge??p.deathAge??0)/(p.deathProfile?.duration||.85),0,1)}
 else if(p.hit>.035){name='Hit_Chest';fraction=clamp(1-p.hit/.2,0,1)}
 else if(p.attack==='slash'){name='Sword_Attack';fraction=clamp(p.attackAge/SLASH.end,0,1)}
 else if(p.dash>0){name=p.dashGround?(p.evasion==='roll'?'Roll':'Sprint_Loop'):'Jump_Loop';fraction=p.dashGround?clamp(1-p.dash/(p.dashDuration||DASH_TIME),0,1):.55}
 else if(p.wall>0||p.kick>0){name='Jump_Loop';fraction=p.wall>0?.22:.62}
 else if(!p.grounded){name=p.vy>4?'Jump_Start':'Jump_Loop';fraction=p.vy>4?clamp((7.8-p.vy)/3.5*.32+.22,.18,.55):.44}
 else if(p.landing>.03){name='Jump_Land';fraction=clamp(1-p.landing/.2,0,.55)}
 else if(p.reload>0){name='Pistol_Reload';fraction=clamp(1-p.reload/(p.enemy?1.8:1.1),0,1)}
 else if(p.attack==='shot'){name='Pistol_Shoot';fraction=clamp(p.attackAge/.17,0,1)}
 else if(speed>.20)name=speed>4.5?'Sprint_Loop':speed>1.98?'Jog_Fwd_Loop':'Walk_Loop';
 else if(blade)name='Sword_Idle';
 else if(!p.unarmed&&(!p.enemy||p.ai?.seen))name='Pistol_Idle_Loop';
 let travel=travelPose(p,p.visualYaw??p.yaw),gait=locomotion(p,state,p.grounded&&!p.dash?dt:0,travel,blade);
 let groundMotion=p.health>0&&p.grounded&&!p.dash&&!p.wall&&!p.kick;
 let fullGait=fraction===null;
 if(fraction===null)fraction=name.endsWith('_Loop')&&speed>.2?gait.phase:state.idlePhase;
 return {...sample(name,fraction),blade,travel,gait,groundMotion,fullGait};
}

// Normalized signals from the retargeted Quaternius loops. Average mirrored
// half strides so equipment does not shift the neutral pose to one side.
function signal(name,channel){
 const frames=loops[name].frames.slice(0,-1),n=frames.length;
 const raw=frames.map((f,i)=>{
  const other=frames[(i+n/2)%n];
  return channel===16?(f[16]-f[24]-other[16]+other[24])/2:
   (Math.abs(f[4])+Math.abs(other[12]))/2;
 });
 const min=Math.min(...raw),span=Math.max(...raw)-min||1;
 const a=raw.map(v=>(v-min)/span);
 return phase=>{
  const u=wrap(phase)*n,i=Math.floor(u),t=u-i;
  const p=a[(i+n-1)%n],q=a[i],r=a[(i+1)%n],s=a[(i+2)%n];
  return clamp(q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*(q-r)+s-p))),0,1);
 };
}
const channels=['Walk_Loop','Jog_Fwd_Loop','Sprint_Loop'].map(name=>({
 swing:signal(name,16),knee:signal(name,4)
}));
export function strideSignal(speed,phase,channel){
 const jog=smooth((speed-1.55)/1.75),run=smooth((speed-3.7)/2);
 return lerp(lerp(channels[0][channel](phase),channels[1][channel](phase),jog),channels[2][channel](phase),run);
}
