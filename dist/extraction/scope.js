// Looking through a real scope: the eye goes to the glass, the world comes
// close, and the pulse shows. Standing still the breath is held and the mark
// settles for a few seconds.
export const lenses={poste:{fov:14,times:4,range:150},mil:{fov:10.5,times:5,range:150}};
export const lensOf=p=>p.weapon==='rifle'&&!p.enemy&&lenses[p.glass]||null;
// How the eyepiece sits on the screen, and where the eye is behind it.
export const RIM={r:.375,fov:30,back:.20,up:.02};
export const IN=.24,OUT=.13,BREATH={wait:.9,hold:5,pant:2.6};
// From here on the picture is the one inside the tube.
export const through=p=>(p.scope||0)>=.7&&!!lensOf(p);
export const reach=p=>lensOf(p)?.range||45;
const canPeer=p=>!!lensOf(p)&&!!p.aiming&&!(p.reload>0)&&p.health>0&&!p.down&&!p.dash&&!p.kick&&!p.wall&&!p.launched&&!(p.stun>.25)&&!p.ladder;
// How much the mark wanders, in radians.
export function tremble(p){
 const moving=Math.min(1,(p.speed||0)/3),rest=p.cover?.6:1,mount=p.horse?2.4:p.boat?1.5:1,t=p.still||0,c=t-BREATH.wait;
 const held=c>0&&c%(BREATH.hold+BREATH.pant)<BREATH.hold,air=c>0?held?.30:1.15:1;
 return .0034*(1-.35*(p.duck||0))*(1-.72*(p.low||0))*rest*mount*air*(p.steady||1)*(p.airHeld?.16:p.gasp>0?1.7:1)+.006*moving;
}
// The breath held on purpose: rock steady while the air lasts. Spend all of it
// and he has to pant before he can do it again.
export const AIR={hold:4.5,back:3.2,gasp:2.2};
export function breathe(p,dt){
 p.air??=1;p.gasp=Math.max(0,(p.gasp||0)-dt);const can=through(p)&&!!p.breath&&!(p.gasp>0)&&(p.speed||0)<2;
 p.airHeld=can&&p.air>0;p.air=p.airHeld?Math.max(0,p.air-dt/AIR.hold):Math.min(1,p.air+dt/AIR.back);
 if(p.airHeld&&p.air<=0){p.airHeld=false;p.gasp=AIR.gasp}
}
export function peer(p,dt){
 breathe(p,dt);
 p.scope=canPeer(p)?Math.min(1,(p.scope||0)+dt/IN):Math.max(0,(p.scope||0)-dt/OUT);
 if(!through(p)){p.still=0;p.sway=null;p.shake=0;p.scopeIn=0;return}
 p.scopeIn=Math.min(1,(p.scopeIn||0)+dt/.16);
 p.still=(p.speed||0)<.25&&!(p.recoil>.45)?(p.still||0)+dt:0;
 p.pulse=(p.pulse||0)+dt;p.shake=(p.shake??0)+(tremble(p)-(p.shake??0))*(1-Math.exp(-dt*(p.airHeld?9:3.2)));
 const t=p.pulse,a=p.shake;p.sway=[a*(Math.sin(t*1.07)+.45*Math.sin(t*2.31+1.3)),a*(.8*Math.sin(t*1.63+.6)+.40*Math.sin(t*3.07))];
}
// Soldiers far away stand still to save work, unless he is looking at them.
export function watched(p,e){
 if(!through(p))return false;const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);
 return d<lensOf(p).range&&(Math.sin(p.yaw)*dx-Math.cos(p.yaw)*dz)>d*.975;
}
export const turnRate=p=>{const l=through(p)&&lensOf(p);return l?.34*Math.tan(l.fov*Math.PI/360)/Math.tan(25*Math.PI/360):0};
// Shots fired from one place give it away little by little.
export function nestShots(p){const n=p.nest;if(n&&Math.hypot(n.x-p.x,n.z-p.z)<9){n.n++;return n.n}p.nest={x:p.x,z:p.z,n:1};return 1}
