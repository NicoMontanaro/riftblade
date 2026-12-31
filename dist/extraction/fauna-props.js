// Moves the wild animals: walk, gallop, grazing, fright, and how they fall.
import * as T from 'three';
import {makeBeast} from './beasts.js?v=164';
import {poseLeg} from './hound.js?v=164';
const FUR=15;
export function faunaProps(scene){
 const live=new Map();let last=0;
 function make(a){const o=makeBeast(a.kind,a.male!==false);o.root.scale.setScalar(a.size);scene.add(o.root);return Object.assign(o,{yaw:-a.yaw,down:0,run:0,nod:0,walk:0,bite:0,w:0,off:(a.seed%17)*.37})}
 return (list,time,p)=>{
  const dt=Math.min(.05,Math.max(0,time-last));last=time;
  for(const a of list){
   let o=live.get(a);const far=Math.hypot(a.x-p.x,a.z-p.z),near=far<62&&!a.taken;if(!near){if(o)o.root.visible=false;continue}
   if(!o)live.set(a,o=make(a));o.root.visible=true;const e=n=>1-Math.exp(-dt*n);
   o.root.position.set(a.x,a.y,a.z);o.yaw+=Math.atan2(Math.sin(-a.yaw-o.yaw),Math.cos(-a.yaw-o.yaw))*e(12);o.root.rotation.y=o.yaw;for(const s of o.hair)s.visible=far<FUR;
   const d=a.state==='dead'?a.fall*a.fall*(3-2*a.fall):0,v=a.speed||0,k=1-d,t=time+o.off;o.walk+=(Math.min(1,v/1.1)-o.walk)*e(9);o.run+=((v>2.4?1:0)-o.run)*e(7);o.w+=v*dt*o.d.pace*(1-.42*o.run)/a.size;const w=o.w,R=o.run,W=o.walk*k,by=o.by;
   // Grazing: head down for a while, then up to look around.
   const eats=a.state==='graze'&&!a.pinned&&Math.sin(t*.33)>-.25?1:0;o.nod+=((d?0:eats)-o.nod)*e(2.2);const sway=Math.sin(t*2.3)*.012;
   if(o.d.croc){
    o.body.rotation.set(0,Math.sin(w)*.05*W,d*Math.PI);o.body.position.y=d*.36+Math.abs(Math.sin(w))*.012*W;o.bite+=((a.snap>0||a.state==='lunge'&&Math.sin(t*9)>0?1:a.state==='lunge'?.5:0)-o.bite)*e(18);
    by('neck').rotation.set(.16*o.bite*k,Math.sin(w+1.2)*.10*W+Math.sin(t*.4)*.10*(1-W)*k,0);by('jaw').rotation.x=-.50*o.bite*k-.12*d;['t1','t2','t3','t4'].forEach((n,i)=>by(n).rotation.set(0,Math.sin(w-.7*i-.6)*.20*W+Math.sin(t*.55-i*.6)*.07*(1-W)*k+.12*d,0));
    [[-1,-.3,0],[1,-.3,Math.PI],[-1,.3,Math.PI],[1,.3,0]].forEach(([s,z,q])=>{const l=by('p'+s+z);l.rotation.set(0,s*Math.sin(w+q)*.42*W,-s*Math.max(0,Math.cos(w+q))*.22*W-s*.3*d)});continue;
   }
   o.body.rotation.set((R*Math.sin(w)*(o.d.bird?.03:.075))*k,0,d*1.50);o.body.position.set(0,(R*Math.abs(Math.sin(w))*.055+sway*.3)*k+o.d.lie*d,0);
   const [n0,n1]=o.d.graze,chew=o.nod*Math.sin(t*7)*.03,look=Math.sin(t*.45)*.30*(1-o.nod)*(1-R)*k;by('neck').rotation.set(n0*o.nod+(R*.10*Math.sin(w+1)-.10*R)*k+.25*d,look*.5,0);by('head').rotation.set(n1*o.nod*-(o.d.bird?-.2:.35)+chew,look*.6,0);if(by('tail'))by('tail').rotation.set(R*-.7,Math.sin(t*(R?9:3.1))*.25*k,0);
   if(o.d.bird){
    by('neck2').rotation.x=(o.nod*-1.05+Math.sin(w*2)*.06*W)*k+.3*d;by('head').rotation.x=o.nod*.35*k+chew;
    for(const s of [-1,1]){const q=w+(s>0?Math.PI:0),sw=Math.sin(q),up=Math.max(0,Math.cos(q));by('l'+s).rotation.x=sw*(.36+.30*R)*W+.5*d;by('l2'+s).rotation.x=(up*(-.55-.5*R))*W-.7*d;by('l3'+s).rotation.x=up*(1.0+.6*R)*W+.9*d;by('l4'+s).rotation.x=-sw*.30*W-up*.55*W}continue;
   }
   // Fore and hind pairs gather at a gallop; otherwise diagonal pairs.
   o.legs.forEach((l,i)=>{const back=i>1,s=i===0||i===3?0:Math.PI;poseLeg(l,w+s*(1-R)+(back?2.5:0)*R+(i%2)*.35*R,W*(1+.1*R),R);l.hip.rotation.x+=d*(back?-.35:.35);l.knee.rotation.x-=d*.30});
  }
  for(const [a,o] of live)if(!list.includes(a)){scene.remove(o.root);live.delete(a)}
 };
}
