import {stanceFor} from './stance.js?v=151';
import {strideSignal} from './animation.js?v=151';
// Local foot articulation is driven by a lightweight world-space step planner.
// Contact points stay fixed while the opposite foot swings, independently
// of the graphics FPS. Collision and movement remain authoritative in world.js.
import {angleDelta} from './mobility.js?v=151';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
const wrap=x=>((x%1)+1)%1;
const ankle=.13;
const neutral=(p,yaw,side,blade)=>{
 const stance=stanceFor(p);
 let x=side*stance.width,z=(blade?side*.058:0)-side*stance.stagger,theta=Math.PI-yaw;
 return {x:p.x+Math.cos(theta)*x+Math.sin(theta)*z,z:p.z-Math.sin(theta)*x+Math.cos(theta)*z};
};
function ground(p,x,z,floor){
 // No stretching over a cliff or climbing a wall: only reachable treads.
 return clamp(floor(x,z,p.y),p.y-.23,p.y+.32)+ankle;
}
function point(p,yaw,side,blade,floor){
 let q=neutral(p,yaw,side,blade);
 return {...q,y:ground(p,q.x,q.z,floor),yaw,pitch:0,planted:true};
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const blendYaw=(a,b,t)=>a+angleDelta(a,b)*t;
export const cadenceFor=speed=>clamp(.76+speed*.167,.76,1.86)*smooth(speed/.9);
// Keep a planted foot in world space until the turn would cross the
// midline or twist the ankle. Ease into the limit in the body frame.
// The contact planner retains its original anchors for the next step.
function softLimit(x,free,extra){
 const excess=Math.abs(x)-free;
 return excess<=0?x:Math.sign(x)*(free+extra*Math.tanh(excess/extra));
}
function pivotStep(p,yaw,foot,side,track,dt){
 const c=Math.cos(yaw),s=Math.sin(yaw),dx=foot.x-p.x,dz=foot.z-p.z;
 const width=-side*(c*dx+s*dz);
 const stance=stanceFor(p);
 const lateral=side*(stance.width+softLimit(width-stance.width,.038,width<stance.width?.043:.115));
 // Keep some bend in the supporting knee at the end of the stride.
 const desired=softLimit(s*dx-c*dz,stance.reach,stance.reachSoft);
 // During reversals the predicted contact can move to the other side of
 // the hip. Limit the recovery in hip space without easing planted feet.
 const travel=dt*6.65;
 const forward=track.zLocal===undefined||foot.planted?desired:
  track.zLocal+clamp(desired-track.zLocal,-travel,travel);
 track.zLocal=forward;
 const turn=softLimit(angleDelta(yaw,foot.yaw),.15,.31);
 // Bound lateral movement even if velocity reverses during a swing.
 const x=track.xLocal===undefined?lateral:track.xLocal+clamp(lateral-track.xLocal,-dt*1.32,dt*1.32);
 track.xLocal=x;
 return {...foot,x:p.x-c*x+s*forward,z:p.z-s*x-c*forward,yaw:yaw+turn};
}
export function updateFootwork(p,state,dt,floor,blade=false){
 let yaw=p.visualYaw??p.yaw,speed=p.speed||0;
 if(!state.feet){
  state.feet=[{p:point(p,yaw,-1,blade,floor),swing:false},{p:point(p,yaw,1,blade,floor),swing:false}];
  if(state.contact!==undefined&&speed>.45){
   const lead=state.contact;
   for(let i=0;i<2;i++){
    const q=state.feet[i].p,factor=(lead===i?.14:-.16)/Math.max(2.3,speed);
    q.x+=factor*p.vx;q.z+=factor*p.vz;
    q.y=ground(p,q.x,q.z,floor);
   }
  }
  state.phase=.36;state.speed=speed;state.vx=p.vx||0;state.vz=p.vz||0;state.moving=false;
 }
 const k=1-Math.exp(-dt*14);
 state.speed=lerp(state.speed,speed,k);state.vx=lerp(state.vx,p.vx||0,k);state.vz=lerp(state.vz,p.vz||0,k);
 const stance=stanceFor(p);
 let v=state.speed,moving=state.moving?(speed>.12):(speed>.28),cadence=Math.max(.72,cadenceFor(v))*stance.cadence,run=smooth((v-2)/4.3),duty=Math.min(.60,lerp(.56,.70,run)*cadence/Math.max(.15,v));
 if(moving&&!state.moving){
  // Start with whichever foot is farther behind, avoiding the same abrupt
  // leading-foot choice after every release or change of direction.
  const projection=state.feet.map(f=>(f.p.x-p.x)*state.vx+(f.p.z-p.z)*state.vz);
  state.phase=wrap(duty-.015+(projection[1]<projection[0]?.5:0));
  for(let f of state.feet){f.swing=false;f.settle=null}
 }
 if(moving)state.phase=wrap(state.phase+dt*cadence);
 // At release use the lower foot as support. Start from the pose actually
 // displayed after pivot limits, not the stale predicted landing point.
 if(!moving&&state.moving){
  for(const f of state.feet){
   f.p={...f.display};f.swing=false;f.settle=null;
  }
  const [left,right]=state.feet;
  const support=left.p.y<=right.p.y?left:right;
  support.p.y=ground(p,support.p.x,support.p.z,floor);
  support.p.planted=true;
  support.p.pitch=0;
  const free=support===left?right:left;
  free.settle={from:{...free.p},age:0};
 }
 let points=[],steps=0,walkSteps=0;
 for(let i=0;i<2;i++){
  let side=i===0?-1:1,f=state.feet[i],q=point(p,yaw,side,blade,floor);
  // Walk turns in place or settle naturally at the end of a stride.
  if(!moving){
   let needs=dist(f.p,q)>.068||Math.abs(angleDelta(f.p.yaw,yaw))>.38||Math.abs(f.p.y-q.y)>.085;
   if(!f.settle&&needs&&!state.feet[1-i].settle){f.settle={from:{...f.p},age:0}}
   if(f.settle){
    let st=f.settle,t=clamp((st.age+=dt)/.16,0,1),w=smooth(t);
    f.p={x:lerp(st.from.x,q.x,w),z:lerp(st.from.z,q.z,w),y:lerp(st.from.y,q.y,w)+Math.max(0,.036-(st.from.y-q.y))*Math.sin(Math.PI*t)**2,yaw:blendYaw(st.from.yaw,yaw,w),pitch:.13*Math.sin(Math.PI*2*t),planted:t>=1};
    if(t>=1){f.settle=null;steps++}
   }else {f.p.pitch=0;f.p.planted=true}
   points.push(f.p);continue;
  }
  let ph=wrap(state.phase+i*.5),swing=ph>=duty;
  if(swing&&!f.swing){f.swing=true;f.from={...f.p};f.progress=0;f.target=null}
  if(swing){
   // Do not jump ahead when acceleration abruptly shortens the stance.
   const progress=clamp((ph-duty)/(1-duty),0,1);
   let t=Math.min(f.progress+dt*(4.1+1.9*progress),Math.max(f.progress,progress));f.progress=t;
   // Predict where the hip will be at contact, plus half the stance.
   let ahead=((1-t)*(1-duty)+duty*.5)/cadence;
   let tx=q.x+state.vx*ahead,tz=q.z+state.vz*ahead;
   let dest={x:tx,z:tz,y:ground(p,tx,tz,floor),yaw,pitch:0};
   if(!f.target)f.target=dest;else {let a=1-Math.exp(-dt*24);for(let key of ['x','y','z'])f.target[key]=lerp(f.target[key],dest[key],a);f.target.yaw=blendYaw(f.target.yaw,yaw,a)}
   // The old cubic overshot leg reach and stalled against the IK limit.
   // Follow the moving hip sooner at running speeds. Ease height to zero
   // at both contacts while the knee drives an earlier heel recovery.
   const jog=smooth((v-1.55)/1.75);
   const arc=Math.sin(Math.PI*t),w=smooth(t)+(.32*jog+.31*run)*t*(1-t)*(1-2*t);
   const flex=strideSignal(v,lerp(.53,.40,jog)+t*lerp(.50,.60,jog),'knee');
   const lift=stance.lift*lerp(.067,.224,run)*smooth(v/.8)*arc*arc*(.28+.76*flex)*(1+(.45+.55*run)*(.5-t));
   // Lift the heel through recovery, then present the heel at contact.
   const facing=(state.vx*Math.sin(yaw)-state.vz*Math.cos(yaw))/Math.max(.2,v);
   const roll=stance.roll*arc*arc*(.68+.88*run)*(1.36-2.25*t)*clamp(facing,-1,1);
   const sole=Math.max(0,.165*Math.sin(roll)+.13*(Math.cos(roll)-1),-.09*Math.sin(roll));
   const clearance=Math.max(sole,lift);
   f.p={x:lerp(f.from.x,f.target.x,w),z:lerp(f.from.z,f.target.z,w),y:lerp(f.from.y,f.target.y,w)+clearance,yaw:blendYaw(f.from.yaw,f.target.yaw,w),pitch:roll,planted:false};
  } else if(f.swing){
   // Finish the tiny remaining arc on contact, then hold this exact world point.
   let t=f.target||q;
   f.p={...t,y:ground(p,t.x,t.z,floor),pitch:0,planted:true};f.swing=false;steps++;walkSteps++;
  }else{
   f.p.planted=true;f.p.pitch=0;
   // A discontinuous external relocation should not drag an old contact point.
   if(dist(f.p,q)>1.35)f.p={...q};
  }
  points.push(f.p);
 }
 state.moving=moving;
 // On flat terrain the stance length alone sets hip height. An airborne
 // ankle must never pull the pelvis down as it passes the supporting leg.
 const strideHalf=v*duty/(2*cadence);
 const drop=.83-Math.sqrt(Math.max(.46,.816**2-strideHalf**2));
 let terrain=0;
 for(const f of points)if(f.planted)terrain=Math.min(terrain,f.y-p.y-ankle);
 // Small vertical compression as each sole accepts weight.
 // Loading at mid-stance and extension at push-off are shared by the
 // entire body. Keep the camera independent of the support cycle.
 const compression=(.0055+.0025*run)*Math.cos(4*Math.PI*(state.phase-duty*.5))*smooth(v/1.1);
 const pelvis=-clamp(drop,.048,.15)+Math.max(-.045,terrain)-compression;
 for(let i=0;i<2;i++)points[i]=state.feet[i].display=pivotStep(p,yaw,points[i],i?1:-1,state.feet[i],dt);
 return {points,pelvis,shift:0,steps,walkSteps,moving};
}
