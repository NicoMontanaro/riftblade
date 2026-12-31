// Whoever falls without a sound can be taken out of sight: take hold
// beside him and he comes along by the vest, feet trailing.
import {blocked,floorAt,lineClear} from './world.js?v=161';
import {beds} from './stealth.js?v=161';
export const TOW={near:1.35,span:1.25,slack:.85,lift:.50};
// Along the facing of the fallen, from his root: shoulders and feet.
export const LAID={fold:[1.55,.30],die:[-1.0,.25],fall_back:[-.36,.89],knock:[-.68,.57]};
const laid=e=>LAID[e.deathProfile?.clip];
const axis=e=>{const a=e.deathProfile.face;return [Math.sin(a),-Math.cos(a)]};
export const shouldersOf=e=>{const [x,z]=axis(e),s=laid(e)[0];return [e.x+x*s,e.z+z*s]};
export const movable=e=>!!(e.enemy&&laid(e)&&e.corpseGrounded&&e.fallAge>=e.deathProfile.duration&&!['dog','mortar'].includes(e.craft)&&e.role!=='boss'&&e.role!=='machine'&&!e.revived);
export function bodyNear(p,fallen,solids){
 if(p.enemy||p.health<=0||!p.grounded||p.drag||p.holding||p.deed||p.dash>0||p.stun>0)return null;let best=null,score=TOW.near;
 for(const e of fallen){
  if(!movable(e)||Math.abs(e.y-p.y)>.5)continue;const [x,z]=shouldersOf(e),d=Math.min(Math.hypot(x-p.x,z-p.z),Math.hypot((x+e.x)/2-p.x,(z+e.z)/2-p.z));
  if(d<score&&lineClear(solids,p.x,p.y+.6,p.z,x,e.y+.4,z)){score=d;best=e}
 }
 return best;
}
export function take(p,e){e.hidden=false;e.towed=true;p.drag={body:e,t:0,grip:null};p.attack='';p.guard=false;p.reload=0;p.aiming=false;p.crouched=true;p.peeking=p.prone=false}
export function leave(p,decor=[]){const e=p.drag?.body;p.drag=null;if(!e)return null;e.hidden=covered(e,decor);return e}
export const inThicket=(p,decor)=>decor.some(([key,x,,z])=>/^(Frontier_Shrub|Juncal|Reeds)/.test(key)&&Math.hypot(x-p.x,z-p.z)<1.1);
// Low enough and thick enough to swallow a man lying down.
export function covered(e,decor=[]){
 const [sx,sz]=shouldersOf(e),x=(e.x+sx)/2,z=(e.z+sz)/2;if(e.y>.6)return false;
 if(beds.some(([a,b,w,d])=>Math.abs(x-a)<=w&&Math.abs(z-b)<=d))return true;let tufts=0;
 for(const [key,a,,b] of decor){const d=Math.hypot(a-x,b-z);if(d>1.5)continue;if(d<1.05&&/^(Frontier_Shrub|Juncal)/.test(key))return true;if(key==='Pajonal'&&++tufts>2)return true}
 return false;
}
// The shoulders go to the hand; the feet keep to the trail.
export function tickDrag(p,dt,solids){
 const g=p.drag;if(!g)return null;const e=g.body;g.t+=dt;
 if(p.health<=0||!p.grounded||p.dash>0||p.hit>0||p.stun>0||e.revived)return 'lost';
 p.crouched=true;const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw),hx=p.x-fx*.20-Math.cos(p.yaw)*.30,hz=p.z-fz*.20-Math.sin(p.yaw)*.30;
 const [S,F]=laid(e),side=S>F?1:-1,[ax,az]=axis(e),feet=[e.x+ax*F,e.z+az*F];let [sx,sz]=shouldersOf(e);
 const k=1-Math.exp(-dt*10);sx+=(hx-sx)*k;sz+=(hz-sz)*k;
 let ux=sx-feet[0],uz=sz-feet[1],l=Math.hypot(ux,uz);if(l<.05){ux=ax*side;uz=az*side;l=1}ux/=l;uz/=l;
 const x=sx-ux*side*S,z=sz-uz*side*S,free=(a,b)=>!blocked(solids,a,b,e.y+.12,.16);
 if(free(sx,sz)&&free(sx-ux*.6,sz-uz*.6)){
  const face=Math.atan2(ux*side,-uz*side);e.x=x;e.z=z;Object.assign(e.deathProfile,{face,direction:Math.atan2(ux,-uz)});e.visualYaw=face;e.y=floorAt(solids,sx-ux*.6,sz-uz*.6,e.y+.2);
 }
 const [nx,nz]=shouldersOf(e);g.grip=[nx,e.y+.20+TOW.span*Math.sin(TOW.lift*(e.lift||0)),nz];
 return g.t>.6&&Math.hypot(nx-hx,nz-hz)>TOW.slack?'stuck':null;
}
export function settleBodies(p,fallen,dt){for(const e of fallen)if(e.towed){const want=p.drag?.body===e?1:0;e.lift=(e.lift||0)+(want-(e.lift||0))*(1-Math.exp(-dt*9));if(e.lift<.004)e.lift=0}}

// ---- Where a weapon ends up when its owner falls: on the ground beside his
// legs, never under him. `n` is 1 for the pistol of the other hand. Returns
// the offset from his root and the way it points, or null if nothing fits.
export const BESIDE=.60;
export function restSpot(e,n=0,clear=()=>true,first=1){
 const prof=e.deathProfile||{},[S,F]=LAID[prof.clip]||(e.low>.5?[.55,-.85]:[1.15,-.10]),a=LAID[prof.clip]?prof.face:e.low>.5?e.visualYaw??e.yaw??0:prof.direction??e.yaw??0;
 const fx=Math.sin(a),fz=-Math.cos(a),rx=Math.cos(a),rz=Math.sin(a),along=F+(S-F)*.40,up=S>F?1:-1,side=(n?-1:1)*(first<0?-1:1);
 for(const wide of [BESIDE,BESIDE*.78])for(const s of [side,-side]){
  const dx=fx*along+rx*s*wide,dz=fz*along+rz*s*wide;if(!clear(e.x+dx,e.z+dz))continue;
  // Along the body, the far end turned away from it.
  const t=.38,hx=fx*up*Math.cos(t)+rx*s*Math.sin(t),hz=fz*up*Math.cos(t)+rz*s*Math.sin(t);return {dx,dz,yaw:Math.atan2(hx,-hz),side:s};
 }
 return null;
}
