import {finishShape,throatShape} from './deeds.js?v=165';
import {SLASH} from './timing.js?v=165';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const unit=v=>{let n=Math.hypot(...v)||1;return v.map(x=>x/n)};
export function sweepAngle(age,side=1){
 const t=clamp((age-SLASH.windup)/(SLASH.activeEnd-SLASH.windup),0,1);
 return side*(-1.18+2.36*t);
}
// Hand, offhand and blade are defined together in the torso's local axes.
// The model's blade extends along +Z from the right hand.
function edge(side,t,plunge,rise=false){
 const a=side*(-1.18+2.36*t);
 if(rise)return unit([-Math.sin(a)*.45,-1.05+2.55*t,Math.cos(a*.6)]);
 return unit([-Math.sin(a),plunge?1.12-2.72*t:.28-.53*t,Math.cos(a)]);
}
// Where the edge is going at one moment of a cut: it always leads the blade.
function leading(side,t,plunge,rise){const a=edge(side,t-.03,plunge,rise),b=edge(side,t+.03,plunge,rise);return unit(b.map((v,i)=>v-a[i]))}
// One hand on the handle, the other free. At ease the arm hangs and the blade
// points at the ground ahead; running, the forearm pumps and the point rises
// and falls with it; near an enemy the fist comes up in front of the ribs and
// the free hand keeps the distance.
function stance(p,beat){
 const run=smooth(((p.speed||0)-1.5)/3.5),walk=smooth((p.speed||0)/1.3)*(1-run),ready=p.combatLock>0||p.aiming||p.enemy&&p.ai?.seen?1-.8*run:0,ahead=(beat+1)/2;
 const calm={hand:[-.285,.885+.012*Math.abs(beat)*walk,.085+.075*beat*walk],off:[.29,.86,.06-.15*beat*walk],dir:unit([-.10,-.80+.10*beat*walk,.60])};
 const fast={hand:[-.300+.055*ahead,.985+.115*ahead,.02+.235*ahead],off:[.255-.07*Math.max(0,-beat),1.145-.085*beat,.15-.19*beat],dir:unit([-.16+.10*ahead,-.72+.92*ahead,.72])};
 const guard={hand:[-.225,1.125,.305],off:[.175,1.205,.315],dir:unit([.20,.80,.56])};
 const m=(a,b,t)=>({hand:mix(a.hand,b.hand,t),off:mix(a.off,b.off,t),dir:unit(mix(a.dir,b.dir,t))});
 // Low, the arm cannot hang: the fist stays in front of the hip with the edge
 // forward, and the free forearm rests over the front knee.
 const low={hand:[-.265,1.045,.285],off:[.185,1.075,.330],dir:unit([.10,.34,.93])};
 return m(m(m(calm,fast,run),low,smooth(p.duck||0)*(1-run)),guard,ready);
}
export function swordPose(p,agent=false,beat=0){
 let run=smooth(((p.speed||0)-1)/4),swing=Math.sin((p.anim||0)*1.5)*run;
 const idle=agent?stance(p,beat):{hand:[-.34-.045*run,1.015+.092*run,.17-.23*run+.04*swing],off:[.32,1.015+.15*run,.10-.16*swing],dir:unit([-.28-.10*run,-.47-.08*run,.79-1.58*run])};
 // Finisher: the free hand takes the shoulder, the blade goes straight in.
 // Somebody on the ground gets it from above.
 if(p.deed?.throat){
  const s=throatShape(p.deed.t),mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const hand=mix(mix(mix(mix(idle.hand,[-.38,1.50,.34],s.grab),[-.17,1.57,.46],s.set),[-.45,1.50,.34],s.cut),[-.40,1.08,.26],s.lower),off=mix(mix(idle.off,[.05,1.70,.47],s.grab),[.10,1.08,.50],s.lower);
  const dir=mix(mix(mix(mix(idle.dir,[.60,.10,.79],s.grab),[.97,.02,-.10],s.set),[.72,.02,.66],s.cut),[-.10,-.45,.85],s.lower);
  return {hand:mix(hand,idle.hand,s.rest),off:mix(off,idle.off,s.rest),dir:unit(mix(dir,idle.dir,s.rest)),active:false};
 }
 if(p.deed?.kind==='finish'){
  const s=finishShape(p.deed.t),mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),low=p.deed.low;
  const wind=low?{hand:[-.14,1.72,.22],off:[.20,1.40,.34],dir:[.04,-.55,.83]}:{hand:[-.33,1.20,-.02],off:[.17,1.40,.50],dir:[.10,.02,.99]};
  const end=low?{hand:[-.10,1.00,.46],off:[.16,1.06,.42],dir:[.02,-.93,.36]}:{hand:[-.13,1.22,.50],off:[.19,1.41,.44],dir:[.06,.03,1]};
  const at=k=>mix(mix(mix(idle[k],wind[k],s.wind),end[k],s.thrust),idle[k],s.rest);
  return {hand:at('hand'),off:at('off'),dir:unit(at('dir')),active:false};
 }
 // Blade driven into the wall above the head; both hands over the head and down.
 if(p.hang>0)return {hand:[-.13,1.72,.36],off:[.24,1.36,.33],dir:unit([.02,.10,1]),active:false};
 if(p.slam||p.boss?.move?.id==='slam')return {hand:[-.14,1.80,.14],off:[.30,1.44,.30],dir:unit([.06,.55,-.80]),active:false};
 if(p.slamRest>.08||p.boss&&p.exposed>0)return {hand:[-.12,.98,.42],off:[.30,1.02,.16],dir:unit([.04,-.42,.90]),lead:[0,-1,0],turn:1,active:true};
 if(p.guard)return agent?{hand:[-.165,1.265,.385],off:[.205,1.225,.285],dir:unit([.70,.66,.26]),lead:[.1,.1,1],turn:.7,active:false}:{hand:[-.085,1.30,.385],off:[.015,1.385,.395],dir:unit([.76,.64,.12]),active:false};
 if(p.attack!=='slash')return {...idle,active:false};
 let age=p.attackAge||0,side=p.slashSide||1;
 let wind={hand:[side>0?.08:-.41,1.37,.22],off:[.33,1.18,.15],dir:unit([side*.91,.33,.20])};
 let end={hand:[side>0?-.405:.08,1.12,.34],off:[.34,1.10,.12],dir:unit([-side*.86,-.24,.32])};
 if(p.plunge){
  wind={hand:[side>0?.07:-.38,1.64,.27],off:[.36,1.25,.11],dir:unit([side*.72,.88,.20])};
  end={hand:[side>0?-.395:.055,1.08,.30],off:[.33,1.06,.15],dir:unit([-side*.68,-1.16,.28])};
 }
 if(p.rising){
  wind={hand:[side>0?-.05:-.36,.92,.20],off:[.33,1.12,.12],dir:null};end={hand:[side>0?-.36:-.05,1.74,.30],off:[.36,1.22,.05],dir:null};
 }
 wind.dir=edge(side,0,p.plunge,p.rising);end.dir=edge(side,1,p.plunge,p.rising);
 // Carry the blade on the finishing side when a second cut is queued.
 const carry=p.followThrough||0;
 if(age<SLASH.windup){
  const from=p.linkSlash||idle,t=smooth(age/SLASH.windup);
  return {hand:mix(from.hand,wind.hand,t),off:mix(from.off,wind.off,t),dir:unit(mix(from.dir,wind.dir,t)),lead:leading(side,0,p.plunge,p.rising),turn:t,active:false};
 }
 if(age<=SLASH.activeEnd){
  let t=clamp((age-SLASH.windup)/(SLASH.activeEnd-SLASH.windup),0,1);
  return {hand:mix(wind.hand,end.hand,t).map((v,i)=>i===2?v+.16*Math.sin(t*Math.PI):v),off:mix(wind.off,end.off,t),dir:edge(side,t,p.plunge,p.rising),lead:leading(side,t,p.plunge,p.rising),turn:1,active:true};
 }
 let t=smooth((age-SLASH.activeEnd)/(SLASH.end-SLASH.activeEnd));
 const to={hand:mix(idle.hand,[side<0?.06:-.35,1.24,.32],carry),
  off:mix(idle.off,[.32,1.14,.13],carry),dir:unit(mix(idle.dir,[-side*.86,.04,.51],carry))};
 return {hand:mix(end.hand,to.hand,t),off:mix(end.off,to.off,t),dir:unit(mix(end.dir,to.dir,t)),lead:leading(side,1,p.plunge,p.rising),turn:1-t,active:false};
}
// What the rest of the body does in a cut, measured on a real one: the chest winds
// up against the blow, opens past the front and the hips follow with half of it
// while the weight drops into the leading leg.
export function cutBody(p,out={}){
 out.twist=out.lean=out.drop=0;if(p.attack!=='slash')return out;
 const age=p.attackAge||0,side=p.slashSide||1,deep=p.plunge?1.35:1;let a,l,d;
 if(age<SLASH.windup){const t=smooth(age/SLASH.windup);a=.62*t;l=(p.rising?.34:.07)*t;d=(p.rising?.13:.04)*t}
 else if(age<=SLASH.activeEnd){const t=(age-SLASH.windup)/(SLASH.activeEnd-SLASH.windup);a=.62-1.42*t;l=p.rising?.34-.50*t:.07+.27*smooth(t);d=p.rising?.13*(1-t):.04+.075*smooth(t)}
 else{const t=smooth((age-SLASH.activeEnd)/(SLASH.end-SLASH.activeEnd))*(1-.55*(p.followThrough||0));a=-.80*(1-t);l=(p.rising?-.16:.34)*(1-t);d=(p.rising?0:.115)*(1-t)}
 out.twist=side*a*(p.rising?.6:1);out.lean=l*deep;out.drop=d;return out;
}
export function withinSweep(p,e,previous,now){
 const dx=e.x-p.x,dz=e.z-p.z,angle=Math.atan2(Math.sin(Math.atan2(dx,-dz)-p.yaw),Math.cos(Math.atan2(dx,-dz)-p.yaw));
 const a=sweepAngle(previous,p.slashSide||1),b=sweepAngle(now,p.slashSide||1),padding=Math.min(.68,.15+.40/Math.max(.5,Math.hypot(dx,dz)));
 return angle>=Math.min(a,b)-padding&&angle<=Math.max(a,b)+padding;
}
