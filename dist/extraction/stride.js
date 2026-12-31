// Human stride for the player. Swing legs follow joint angles measured on
// people (gait-data.js); supporting feet stay fixed in the world and roll from
// heel to toe. Returns ankle targets that leg-ik.js solves, plus the motion of
// the pelvis. Simulation, speed and collision are never changed here.
import {gaitKeys} from './gait-data.js?v=161';
import {stanceFor} from './stance.js?v=161';
import {angleDelta} from './mobility.js?v=161';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},wrap=x=>((x%1)+1)%1,TAU=Math.PI*2;
export const leg={thigh:.470,shin:.432,ankle:.130,ball:.128,ballDrop:.096,heel:.060};
export const playerBody={...leg,hip:1.02,aside:.112,reach:.896,scale:1,sit:.005,jogSit:0};
// Proportions read from the skeleton on screen, so no body borrows the legs of
// another. "sit" lowers the hips while walking, so that a leg which is just
// long enough reaches both ends of the step without dragging the sole.
export function bodyOf(joints,hip){
 const thigh=joints.shinL.position.length(),shin=joints.footL.position.length();
 return {...leg,thigh,shin,hip,aside:Math.abs(joints.thighL.position.x),reach:thigh+shin-.006,scale:(thigh+shin)/(leg.thigh+leg.shin),sit:.025,jogSit:1};
}
function series(c,p){let v=c[0];for(let k=1,i=1;i<c.length;k++,i+=2)v+=c[i]*Math.cos(TAU*k*p)+c[i+1]*Math.sin(TAU*k*p);return v}
// Measured angles at any speed; above the last trial the trend continues.
export function measured(speed,phase){
 let i=0;while(i<gaitKeys.length-2&&speed>gaitKeys[i+1].speed)i++;
 const a=gaitKeys[i],b=gaitKeys[i+1],t=clamp((speed-a.speed)/(b.speed-a.speed),0,1.9),out={};
 for(const k of ['thigh','knee','foot','yaw','list'])out[k]=lerp(series(a[k],phase),series(b[k],phase),k==='yaw'||k==='list'?Math.min(1,t):t);
 out.duty=lerp(a.duty,b.duty,Math.min(1,t));return out;
}
// Strides per second: people lengthen the stride first and quicken it later.
export function strideRate(v){return v<2?lerp(.62,1.10,smooth(v/2)):lerp(1.30,1.72,clamp((v-2)/4.6,0,1.15))}
const runAt=v=>smooth((v-1.9)/.9);
export function timing(v,aside=0,back=0,scale=1){
 const rate=lerp(strideRate(Math.min(v,1.99)),strideRate(Math.max(v,2)),runAt(v))*(1+.42*aside*smooth(v/2)+.30*back*smooth(v/2)),run=runAt(v);
 // The length covered over a planted foot cannot exceed what the leg reaches.
 const reach=lerp(lerp(.86,.72,run),.86,smooth((v-2)/4))*(1-.36*aside)*(1-.22*back)*scale,duty=Math.min(lerp(.62,.36,run),reach*rate/Math.max(.2,v));
 return {rate,duty,run};
}
// Ankle relative to the hip, in the plane of travel.
function limb(m,B){const s=m.thigh-Math.max(.03,m.knee);return {x:B.thigh*Math.sin(m.thigh)+B.shin*Math.sin(s),y:-B.thigh*Math.cos(m.thigh)-B.shin*Math.cos(s)}}
// Displacement of the ankle when the foot tips over the ball (heel up) or
// over the heel (toe up). "tip" is positive with the heel off the ground.
export function rollover(tip){
 const c=Math.cos(tip),s=Math.sin(Math.abs(tip));
 return tip>=0?{x:leg.ball*(1-c)+leg.ballDrop*s,y:leg.ball*s-leg.ballDrop*(1-c)}:{x:leg.heel*(c-1)-leg.ankle*s,y:leg.ankle*(c-1)+leg.heel*s};
}
// Crouched: how low the hips sit. People stay deep only when still; to walk
// they rise until the knees clear the ground.
export const crouchDrop=(v,duck)=>duck*lerp(.385,.262,smooth(v/1.5));
// Still and low, a person with a weapon goes down on one knee: the front sole
// flat under its own knee, the other knee on the ground with the toes tucked.
const KNEEL={front:.37,rear:-.33,frontOut:.150,rearOut:.115,pad:.055,upright:.25};
// The trunk straightens to travel: folded over the thighs, the body would fall
// ahead of its own feet.
export const crouchLean=(v,duck)=>-duck*.13*smooth(v/1.5);
// How far the shin leans over the foot, solving the knee as leg-ik.js does.
function shinLean(B,hip,x,y,z,sx,sz){
 const a=(hip.x-x)*sx+(hip.z-z)*sz,h=hip.y-y,d=clamp(Math.hypot(a,h),.2,B.thigh+B.shin-.01);
 return Math.atan2(a,h)+Math.acos(clamp((B.shin**2+d*d-B.thigh**2)/(2*B.shin*d),-1,1));
}
// An ankle closes about 35 degrees. Past that the heel comes up and the foot
// pivots on the ball, which is what a crouching person does.
const ankleMax=.60;
function raiseHeel(B,s,hip,duck,planted,share=1){
 if(duck<.02)return s;
 const sx=Math.sin(s.yaw),sz=-Math.cos(s.yaw),a=s.pitch,r0=rollover(a),fx=s.x-sx*r0.x,fz=s.z-sz*r0.x,fy=s.y-r0.y,limit=lerp(1.6,ankleMax,duck);
 const at=t=>{const r=rollover(t);return {x:fx+sx*r.x,y:fy+r.y,z:fz+sz*r.x}},over=t=>{const q=at(t);return shinLean(B,hip,q.x,q.y,q.z,sx,sz)-t-limit};
 if(over(a)<=0)return s;
 let lo=a,hi=1.15;if(over(hi)>0)lo=hi;else for(let i=0;i<11;i++){const m=(lo+hi)/2;if(over(m)>0)lo=m;else hi=m}
 const tip=lerp(a,lo,share),q=at(tip);return {...s,...q,pitch:tip,toe:planted?Math.max(0,tip):s.toe};
}
// Limits that no person exceeds: how far the ankle can be from the hip and how
// fast a leg and a foot can move with respect to the body.
function humanLimits(B,p,f,hip,v,dt,yaw){
 const s=f.show,h=Math.max(.2,hip.y-s.y),R=Math.sqrt(Math.max(.02,B.reach**2-h*h)),q=Math.hypot(s.x-hip.x,s.z-hip.z);
 let x=s.x-hip.x,y=s.y-p.y,z=s.z-hip.z;const soft=f.planted?.018:.05,near=R-soft,far=q>near?near+soft*Math.tanh((q-near)/soft):q;if(q>near){x*=far/q;z*=far/q}
 // A leg may pass a little in front of the other, never wrap around it.
 const lx=Math.cos(yaw)*f.side,lz=Math.sin(yaw)*f.side,own=x*lx+z*lz+B.aside,least=-.04;
 if(own<least){const k=least-.07*Math.tanh((least-own)/.07)-own;x+=lx*k;z+=lz*k}
 const o=f.rel;
 if(o&&Math.hypot(x-o.x,z-o.z)<1.6){
  const d=Math.hypot(x-o.x,y-o.y,z-o.z),top=(4.2+2.2*v)*dt;if(d>top){const k=top/d;x=o.x+(x-o.x)*k;y=o.y+(y-o.y)*k;z=o.z+(z-o.z)*k}
  s.pitch=o.pitch+clamp(s.pitch-o.pitch,-24*dt,24*dt);s.yaw=o.yaw+clamp(angleDelta(o.yaw,s.yaw),-9*dt,9*dt);
 }
 f.rel={x,y,z,pitch:s.pitch,yaw:s.yaw};return f.show={...s,x:hip.x+x,y:p.y+y,z:hip.z+z};
}
const height=(p,x,z,floor)=>clamp(floor(x,z,p.y),p.y-.23,p.y+.32);
export function updateStride(p,state,dt,floor,blade=false,B=playerBody){
 const yaw=p.visualYaw??p.yaw,speed=p.speed||0,duck=p.duck||0,st=stanceFor(p);
 const fx=Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=Math.sin(yaw); // r: the character's right, the model's "L"
 if(!state.feet){
  state.feet=[0,1].map(i=>({side:i?-1:1,swing:false,yaw,tip:0,x:null}));state.speed=speed;state.vx=p.vx||0;state.vz=p.vz||0;state.moving=false;state.phase=state.contact===1?.52:.02;state.width=st.width;state.weight=0;
 }
 const k=1-Math.exp(-dt*13);state.speed=lerp(state.speed,speed,k);state.vx=lerp(state.vx,p.vx||0,k);state.vz=lerp(state.vz,p.vz||0,k);
 const v=state.speed,moving=state.moving?speed>.12:speed>.28,n=Math.hypot(state.vx,state.vz)||1,dx=state.vx/n,dz=state.vz/n,ex=-dz,ez=dx;
 const ahead=dx*fx+dz*fz,aside=Math.sqrt(Math.max(0,1-ahead*ahead)),facing=Math.sign(ahead)*Math.min(1,Math.abs(ahead)*1.15);
 const settle=!moving&&duck>.5,K0=state.kneel||0,K=state.kneel=clamp(K0+(settle?dt*3.4:-dt*7),0,1),kneel=smooth(K)*duck;
 st.drop=lerp((crouchDrop(v,duck)-duck*.014*Math.max(0,-ahead)*smooth(v/1.5))*B.scale,B.hip-.018-B.thigh-KNEEL.pad,kneel);st.stagger+=.05*duck;
 // A crouched person never runs: however fast, one foot is always down, it lands
 // ahead of the hips and the leg swings low, as in a walk.
 const pace=timing(v,aside,Math.max(0,-ahead),B.scale),run=pace.run*(1-duck),cad=pace.rate*(1+.24*duck),gaitV=lerp(v,Math.min(v,1.35),duck);
 const duty=lerp(pace.duty,Math.min(.60,.84*(1-.36*aside)*(1-.16*Math.max(0,-ahead))*B.scale*cad/Math.max(.2,v)),duck);
 // Feet close towards the midline as speed grows, as they do in people.
 const width=lerp(lerp(st.width,.082,smooth(v/1.2)),.040,run)*(1-duck)+lerp(st.width,.115,smooth(v/1.2))*duck+.05*aside*smooth(v);state.width=lerp(state.width,width,1-Math.exp(-dt*9));
 const travel=v*duty/cad,lead=travel*lerp(lerp(.405,lerp(.40,.5,Math.max(aside,-ahead)),run),.58,duck);
 const rest=f=>{if(settle){const front=f.side<0,out=f.side*(front?KNEEL.frontOut:KNEEL.rearOut),back=(front?KNEEL.front:KNEEL.rear)*B.scale-st.hipsBack;return {x:p.x+rx*out+fx*back,z:p.z+rz*out+fz*back,yaw:yaw+f.side*(front?.12:.03)}}
  const out=f.side*st.width,back=(blade?-f.side*.05:f.side*-.055)+f.side*st.stagger*-1;return {x:p.x+rx*out+fx*back,z:p.z+rz*out+fz*back,yaw:yaw+f.side*(blade?.14:.10)}};
 for(const f of state.feet)if(f.x===null){const q=rest(f),i=f.side>0?0:1,shift=speed>.45&&state.contact!==undefined?(state.contact===i?.14:-.16):0;f.x=q.x+dx*shift;f.z=q.z+dz*shift;f.y=height(p,f.x,f.z,floor);f.yaw=q.yaw;f.show={x:f.x,y:f.y+leg.ankle,z:f.z,yaw:f.yaw,pitch:0,toe:0}}
 if(moving&&!state.moving){const back=state.feet.map(f=>(f.show.x-p.x)*dx+(f.show.z-p.z)*dz);state.phase=wrap(duty-.02-(back[1]<back[0]?.5:0));for(const f of state.feet){f.swing=false;f.step=null}}
 if(moving)state.phase=wrap(state.phase+dt*cad);
 state.weight=lerp(state.weight,moving?smooth(v/1.1):0,1-Math.exp(-dt*11));
 const W=state.weight;let steps=0,walkSteps=0;const list=[];
 // Vertical travel of the body. Walking vaults over a straight leg and is
 // highest at mid-stance; running loads the leg and is highest in flight.
 const beat=Math.cos(2*TAU*(state.phase-duty/2)),bob=lerp(.016*beat,-lerp(.030,.040,smooth((v-2.5)/4))*beat,run)*smooth(v/1.1)*(1-.5*duck);
 const mid=lerp(-.015,lerp(-.036,-.043,smooth((v-3)/3.5))-.012*aside,run*W),base=lerp(-.018,mid,W)-B.sit*W*lerp(1,B.jogSit,run);
 // Angle of the sole at contact: heel first, or toe first when backing away.
 const touchTip=facing<-.3?.36*W:-lerp(.30,.16,run)*Math.max(0,facing)*W*(1-.6*duck);
 for(const f of state.feet){
  const i=f.side>0?0:1,ph=wrap(state.phase+i*.5),slot=f.side*state.width;
  if(!moving){
   if(state.moving){f.swing=false;f.step=null;f.free=f.show.y-leg.ankle>height(p,f.show.x,f.show.z,floor)+.015||Math.abs(f.show.pitch)>.12}
   if(f.flat&&!f.step&&!state.moving)f.show={...f.show,...f.flat};
   const q=rest(f),gy=height(p,q.x,q.z,floor),other=state.feet[1-i];
   if(!f.step&&(f.free||Math.hypot(f.show.x-q.x,f.show.z-q.z)>.085||Math.abs(angleDelta(f.show.yaw,q.yaw))>.40||Math.abs(f.show.y-leg.ankle-gy)>.07)&&(!other.step||f.free)){f.step={from:{...f.show,...f.seen},age:0};f.free=false}
   if(f.step){
    const a=f.step.from,t=clamp((f.step.age+=dt)/.27,0,1),w=smooth(t),far=Math.hypot(a.x-q.x,a.z-q.z);
    f.show={x:lerp(a.x,q.x,w),z:lerp(a.z,q.z,w),y:lerp(a.y,gy+leg.ankle,smooth(t*1.05))+(.030+.09*Math.min(.5,far))*Math.sin(Math.PI*t)**2,yaw:a.yaw+angleDelta(a.yaw,q.yaw)*w,pitch:lerp(a.pitch,0,smooth(t*1.6))+.22*Math.sin(Math.PI*Math.min(1,t*1.5))*(t<.667?1:0)*Math.min(1,far*4),toe:lerp(a.toe,0,smooth(t*2))};
    if(t>=1){f.step=null;steps++;Object.assign(f,{x:q.x,z:q.z,y:gy,yaw:q.yaw})}
   }else f.show={...f.show,y:gy===undefined?f.show.y:height(p,f.show.x,f.show.z,floor)+leg.ankle,pitch:0,toe:0};
   f.planted=!f.step;f.tip=0;list.push({...f.show,planted:f.planted});continue;
  }
  const swing=ph>=duty,data=measured(gaitV,0),phase=swing?data.duty+(ph-duty)/(1-duty)*(1-data.duty):ph/duty*data.duty;
  const m=measured(Math.max(.85,gaitV),ahead<-.3?wrap(data.duty-phase):phase);
  const hipX=p.x+rx*f.side*B.aside-fx*st.hipsBack,hipZ=p.z+rz*f.side*B.aside-fz*st.hipsBack,hipY=p.y+B.hip+base+bob-st.drop;
  if(!swing){
   if(f.swing||!f.planted){
    // Contact: fix the sole where the leg has arrived.
    const fresh=f.swing;f.swing=false;f.planted=true;
    f.yaw=yaw+f.side*.07;f.x=f.show.x;f.z=f.show.z;
    // The sole stays where it really touched, not where the plan expected it.
    if(fresh){const r=rollover(touchTip);f.x-=Math.sin(f.yaw)*r.x;f.z+=Math.cos(f.yaw)*r.x;steps++;walkSteps++}
    f.y=height(p,f.x,f.z,floor);f.error={y:f.show.y-f.y-leg.ankle,pitch:f.show.pitch,yaw:angleDelta(f.yaw,f.show.yaw)};f.since=0;
   }
   f.since+=dt;
   // The sole turns with the body only beyond a comfortable angle.
   const turn=angleDelta(yaw,f.yaw),limit=.42;if(Math.abs(turn)>limit)f.yaw=yaw+Math.sign(turn)*limit;
   const s=ph/duty,walkLift=lerp(.52,.92,run);
   f.tip=(walkLift*smooth((s-lerp(.50,.42,run))/lerp(.50,.58,run))**1.15*Math.abs(facing)+.30*smooth((s-.55)/.45)*(1-Math.abs(facing)))*W*(1-.5*duck)+(facing<-.3?0:touchTip)*(1-smooth(s/.20));
   if(facing<-.3)f.tip=(.36*(1-smooth(s/.35))-.14*smooth((s-.75)/.25))*W;
   const r=rollover(f.tip),sx=Math.sin(f.yaw),sz=-Math.cos(f.yaw),e=f.error,fade=e?Math.exp(-f.since*22):0;
   f.show={x:f.x+sx*r.x,z:f.z+sz*r.x,y:f.y+leg.ankle+r.y+(e?e.y*fade:0),yaw:f.yaw+(e?e.yaw*fade:0),pitch:f.tip+(e?(e.pitch-f.tip)*fade:0),toe:Math.max(0,f.tip)};
   if(Math.hypot(f.x-p.x,f.z-p.z)>1.25){f.x=p.x+rx*slot;f.z=p.z+rz*slot;f.error=null}
  }else{
   const L=limb(m,B),low=1-.80*aside*aside-.70*duck;
   if(!f.swing){f.swing=true;f.planted=false;f.t=0;const s=f.show;f.off={x:(s.x-hipX)*dx+(s.z-hipZ)*dz-L.x,n:(s.x-hipX)*ex+(s.z-hipZ)*ez,y:s.y-hipY-L.y,lift:s.y-hipY,pitch:s.pitch+m.foot,yaw:angleDelta(yaw,s.yaw),toe:s.toe}}
   const raw=clamp((ph-duty)/(1-duty),0,1),t=f.t=Math.min(f.t+dt*cad/(1-duty)*1.35,Math.max(f.t,raw)),w=smooth(t),end=limb(measured(Math.max(.85,gaitV),ahead<-.3?data.duty:1),B);
   // Meet the ground exactly where the next support begins.
   const lx=p.x+rx*slot+dx*(lead+v*(1-t)*(1-duty)/cad),lz=p.z+rz*slot+dz*(lead+v*(1-t)*(1-duty)/cad),land=height(p,lx,lz,floor),touch=rollover(touchTip);
   const in_=f.side*(state.width-B.aside),goalX=in_*(rx*dx+rz*dz)+lead+touch.x*facing,goalY=land+leg.ankle+touch.y-hipY;
   const out=1-smooth(t/.55),in2=smooth((t-.45)/.55),along=L.x+f.off.x*out+(goalX-end.x)*in2,up=L.y+f.off.y*out+(goalY-end.y)*in2,across=lerp(f.off.n,in_*(rx*ex+rz*ez),w)+f.side*(rx*ex+rz*ez)*.018*Math.sin(Math.PI*t)*run;
   const line=height(p,hipX+dx*along,hipZ+dz*along,floor)+leg.ankle,free=hipY+up,flat=hipY+lerp(f.off.lift,goalY,w)+.055*Math.sin(Math.PI*t)**2;
   const y=lerp(flat,free,clamp(low,.12,1));
   const pitch=(-m.foot*Math.abs(facing)*(1-.4*duck)+f.off.pitch*(1-smooth(t/.45))),aim=lerp(pitch,touchTip,smooth((t-.72)/.28));
   const sole=Math.max(0,leg.ball*Math.sin(Math.max(0,aim))-leg.ballDrop*(1-Math.cos(aim)),leg.heel*Math.sin(Math.max(0,-aim)));
   f.show={x:hipX+dx*along+ex*across,z:hipZ+dz*along+ez*across,y:Math.max(y,line+sole*.96+.010*Math.sin(Math.PI*t)),yaw:yaw+lerp(f.off.yaw,f.side*.07,w),pitch:aim,toe:f.off.toe*(1-smooth(t/.30))-.16*Math.sin(Math.PI*t)};
   f.tip=0;
  }
  list.push({...f.show,planted:!swing});
 }
 for(const [i,f] of state.feet.entries()){
  const hip={x:p.x+rx*f.side*B.aside-fx*st.hipsBack,y:p.y+B.hip+base+bob-st.drop,z:p.z+rz*f.side*B.aside-fz*st.hipsBack};
  // Standing still, the sole keeps its own spot while the heel moves.
  f.flat=!moving&&!f.step?{x:f.show.x,y:f.show.y,z:f.show.z,pitch:f.show.pitch,toe:f.show.toe}:null;
  f.show=raiseHeel(B,f.show,hip,duck,list[i].planted,f.step?smooth(f.step.age/.27):1);
  list[i]={...humanLimits(B,p,f,hip,v,dt,yaw),planted:list[i].planted};
  f.seen={x:f.show.x,y:f.show.y,z:f.show.z,pitch:f.show.pitch,toe:f.show.toe};
 }
 for(const f of state.feet)f.display=f.show;
 state.moving=moving;
 let terrain=0;for(const f of state.feet)if(f.planted)terrain=Math.min(terrain,f.show.y-p.y-leg.ankle);
 const a=measured(Math.max(.85,Math.min(gaitV,4.5)),state.phase),sway=Math.sin(TAU*(state.phase-duty/2+.25));
 return {points:list,pelvis:base+Math.max(-.045,Math.min(0,terrain)),bob,yaw:a.yaw*W*facing*(1-.5*duck),list:a.list*W*(1-.4*duck),sway:lerp(.018,.007,run)*W*sway,steps,walkSteps,moving,run:run*W,beat,drop:st.drop,lean:crouchLean(v,duck)-KNEEL.upright*kneel,kneel};
}
