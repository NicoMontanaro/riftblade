// What the specialists wear and carry, and the body of the tracking dog.
import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {builder} from './marsh-assets.js?v=164';
import {makeHound,poseLeg} from './hound.js?v=164';
import {raised} from './shield.js?v=164';
const mat=(color,roughness=.95,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o});let M=null,cache={};
const mats=()=>M??={sheet:mat(0x8a8474,.62,.12),steel:mat(0x3b4240,.55,.5,{side:T.DoubleSide}),edge:mat(0x8d918c,.4,.65),rust:mat(0x6e2a20,.75,.2,{side:T.DoubleSide}),leather:mat(0x5a4028),cloth:mat(0xdcd8c8),canvas:mat(0x77704f),green:mat(0x3f7a52),straw:mat(0xa39a5c),reed:mat(0x5f7038),
 fur:mat(0x6b563c),dark:mat(0x2a231d),tan:mat(0x8a7454),nose:mat(0x0f0c0a,.4),red:mat(0x8a3a34),shell:mat(0x9c2a22,.6),brass:mat(0xb08a3e,.4,.7)};
const once=(k,f)=>{const src=cache[k]??=(()=>{const b=builder();f(b);return b.done()})();const g=src.clone();g.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});return g};
function plate(){
 const m=mats(),g=new T.Group(),arc=(mt,r,h,y,t=1.30)=>{const s=new T.Mesh(new T.CylinderGeometry(r,r,h,14,1,true,-t/2,t),mt);s.position.set(0,y,-r+.13);s.castShadow=true;g.add(s)};
 arc(m.steel,.50,1.06,0);// Never stripes of blue and white here: at a distance they read as our flag.
 arc(m.rust,.509,.13,-.30);for(const y of [-.215,-.385])arc(m.edge,.510,.012,y);
 for(const y of [-.46,.46])for(const q of [-.5,-.17,.17,.5]){const r=new T.Mesh(new T.SphereGeometry(.016,7,5),m.edge);r.position.set(Math.sin(q)*.505,y,-.37+Math.cos(q)*.505);g.add(r)}
 arc(m.edge,.510,.022,.525);arc(m.edge,.510,.022,-.525);const slot=new T.Mesh(softBox(.24,.055,.03),m.dark);slot.position.set(0,.38,.125);g.add(slot);
 const grip=new T.Mesh(new T.CylinderGeometry(.016,.016,.20,8),m.leather);grip.rotation.z=Math.PI/2;grip.position.set(0,.14,.03);g.add(grip);return g;
}
const satchel=()=>once('medic',b=>{const m=mats();b.lump(m.canvas,.33,.40,.20,0,1.20,-.24,1,.04,2);b.box(m.canvas,.26,.30,.13,0,1.19,-.25);b.box(m.canvas,.27,.05,.15,0,1.33,-.255);b.box(m.cloth,.264,.045,.136,0,1.21,-.25);b.box(m.green,.266,.016,.138,0,1.21,-.25);b.rod(m.cloth,[-.15,1.40,-.25],[.15,1.40,-.25],.042,.042,9);b.box(m.canvas,.10,.16,.18,.24,.93,.02);b.box(m.cloth,.104,.035,.184,.24,.95,.02);b.rod(m.leather,[-.16,1.42,-.20],[.24,1.02,.08],.012,.012,5)});
const reeds=()=>once('sniper',b=>{const m=mats();for(let i=0;i<26;i++){const a=(i/26)*Math.PI*1.3-Math.PI*.15+Math.PI,x=Math.cos(a+Math.PI)*.20,z=-.13-.12*Math.abs(Math.sin(a)),y=1.02+(i%5)*.11;b.rod(i%3?m.reed:m.straw,[x,y,z],[x*1.35+.03*Math.sin(i*3),y+.34+.05*(i%3),z-.05-.03*(i%2)],.011,.003,4)}});
// Shells across the chest: red, so that he is told apart from afar.
const shells=()=>once('breacher',b=>{const m=mats(),front=[[-.18,1.47,.12],[-.12,1.40,.215],[.02,1.24,.245],[.17,1.08,.215]];
 for(let i=0;i<3;i++)b.rod(m.leather,front[i],front[i+1],.027,.027,8);b.rod(m.leather,front[0],[-.13,1.40,-.17],.026,.026,8);b.rod(m.leather,[-.13,1.40,-.17],[.20,1.08,-.16],.026,.026,8);b.rod(m.leather,[.20,1.08,-.16],front[3],.026,.026,8);
 for(let i=0;i<8;i++){const q=.1+i*.36,k=Math.min(2,Math.floor(q)),t=q-k,a=front[k],c=front[k+1],[x,y,z]=a.map((v,n)=>v+(c[n]-v)*t);b.rod(m.shell,[x-.022,y-.024,z+.027],[x+.024,y+.028,z+.027],.0135,.0135,8);b.rod(m.brass,[x-.030,y-.033,z+.027],[x-.021,y-.023,z+.027],.0145,.0145,8)}});
// What they put on once they know how the player fights: a steel face plate
// with a slit for the eyes, and a guard along the forearm that goes in front.
const facePlate=()=>once('visor',b=>{const m=mats();for(let i=-3;i<=3;i++){const a=i*.30,x=Math.sin(a)*.134,z=.022+Math.cos(a)*.142;b.box(m.sheet,.045,.125,.012,x,.092,z,0,a);b.box(m.sheet,.045,.040,.012,x,.193,z,0,a);b.box(m.dark,.044,.012,.006,x,.163,z,0,a)}for(const x of [-.05,.05])b.box(m.dark,.022,.006,.008,x,.070,.166)});
const bracer=()=>once('bracer',b=>{const m=mats();b.rod(m.sheet,[0,-.045,.004],[0,-.225,.010],.060,.050,10);for(const y of [-.07,-.20])b.rod(m.leather,[0,y,.005],[0,y-.022,.006],.064,.062,10)});
export function fitAnswers(o,p){
 if(p.visor&&!o.visor&&o.joints.head){o.visor=facePlate();o.joints.head.add(o.visor)}if(o.visor)o.visor.visible=!!p.visor;
 if(p.bracer&&!o.bracer&&o.joints.foreR){o.bracer=bracer();o.joints.foreR.add(o.bracer)}if(o.bracer)o.bracer.visible=!!p.bracer;
}
// Called after the body has been posed.
export function fitCraft(o,p){
 if(!p.craft&&!o.extra)return;const body=o.joints.body||o.torso;
 if(!o.extra){o.extra=p.craft==='shield'?plate():p.craft==='medic'?satchel():p.craft==='breacher'?shells():p.craft==='sniper'?reeds():new T.Group();(p.craft==='shield'?o.torso:body).add(o.extra)}
 if(p.craft!=='shield')return;
 o.extra.visible=p.plate>0;const up=raised(p)||p.health<=0&&!(p.open>0)?1:0,k=o.guardUp=(o.guardUp??up)+(up-(o.guardUp??up))*.16,busy=p.attack==='slash'?.10:0;
 o.extra.position.set(.34-.28*k+busy,.78+.16*k,.20+.07*k);o.extra.rotation.set(.05*k,(1-k)*1.15,(1-k)*-.5);
}
// Sitting, lying down, eating and pulling: over whatever the legs were doing.
function settle(o,e,dt,time){
 const q=e.pose||'',f=1-Math.exp(-dt*7),s=o.set??={sit:0,lie:0,eat:0,tug:0};for(const k in s)s[k]+=((q===k?1:0)-s[k])*f;const {sit,lie,eat,tug}=s,on=Math.min(1,sit+lie);
 o.body.rotation.x+=sit*.62;o.body.position.y+=-.075*sit-.375*lie+Math.sin(time*1.9)*.004*on;o.body.position.z+=.10*sit;
 o.legs.forEach((l,i)=>{const put=(j,x)=>{if(j)j.rotation.x+=(x-j.rotation.x)*on},w=on?1/on:0,a=(u,v)=>(u*sit+v*lie)*w;
  if(l.back){put(l.hip,a(.98,1.30));put(l.knee,a(-2.05,-2.45));put(l.hock,a(1.55,2.15));put(l.paw,a(-1.05,-1.0))}else{put(l.hip,a(-.60,1.42));put(l.knee,a(-.02,.10));put(l.paw,a(0,-1.35))}});
 o.head.rotation.x+=-.50*sit-1.02*eat+.25*tug+(eat?Math.sin(time*9)*.06*eat:0);o.head.rotation.z=tug*Math.sin(time*16)*.22;o.body.position.y-=.06*eat;o.body.rotation.x-=.10*eat;
}
// An enamel dish with leftovers that go down as he eats.
export function bowlProps(scene){
 const g=new T.Group(),dish=new T.Mesh(new T.LatheGeometry([[0,.012],[.085,.012],[.115,.058],[.128,.062],[.122,.05],[.09,.0],[0,0]].map(p=>new T.Vector2(...p)),28),new T.MeshStandardMaterial({color:0xd9dcd6,roughness:.4,metalness:.15,side:T.DoubleSide})),meat=new T.MeshStandardMaterial({color:0x7a4a30,roughness:.8}),food=new T.Group();
 for(let i=0;i<13;i++){const a=i*2.4,q=.075*Math.sqrt(i/13),m=new T.Mesh(new T.SphereGeometry(.024,10,8),meat);m.scale.set(1.2,.8,.9);m.rotation.y=a;m.position.set(Math.cos(a)*q,.034+.014*(1-q/.075),Math.sin(a)*q);food.add(m)}
 g.add(dish,food);for(const m of [dish,...food.children])m.castShadow=m.receiveShadow=true;scene.add(g);
 return b=>{g.visible=!!b;if(!b)return;g.position.set(b.x,b.y+.01,b.z);const n=Math.ceil(13*(1-(b.k||0)));food.children.forEach((m,i)=>m.visible=i<n)};
}
export function dogProps(scene){
 const live=new Map(),make=e=>{const o=makeHound(e.coat);scene.add(o.root);return {...o,gait:0,run:0,x:null}};
 return (list,time,viewer,see,dt)=>{
  for(const e of list){
   let o=live.get(e);if(Math.hypot(e.x-viewer.x,e.z-viewer.z)>58){if(o)o.root.visible=false;continue}if(!o)live.set(e,o=make(e));if(o.collar&&e.mine)o.collar.visible=!!e.collar;
   const p=see(e),a=e.ai||{},k=1-Math.exp(-dt*10),v=e.health>0?p.speed||0:0;o.root.visible=true;o.root.position.set(p.x,p.y,p.z);const yaw=-e.yaw;o.yaw=(o.yaw??yaw)+Math.atan2(Math.sin(yaw-(o.yaw??yaw)),Math.cos(yaw-(o.yaw??yaw)))*(1-Math.exp(-dt*16));o.root.rotation.y=o.yaw;
   o.run+=((v>3.4?1:0)-o.run)*k;o.gait+=v*dt*(v>3.4?3.1:5.6);const w=o.gait,walk=Math.min(1,v/1.2),R=o.run,leap=a.leap&&!a.leap.warn?1:0,coil=a.leap?.warn?1:0,dead=e.health<=0?Math.min(1,(e.fallAge||0)/.5):e.down?Math.min(1,e.down.age/.25)*Math.max(0,Math.min(1,(1.7-e.down.age)/.4)):0;
   o.leap=(o.leap||0)+(leap-(o.leap||0))*(1-Math.exp(-dt*22));o.coil=(o.coil||0)+(coil-(o.coil||0))*(1-Math.exp(-dt*18));
   o.body.rotation.set((R*Math.sin(w)*.11-o.leap*.20+o.coil*.06)*(1-dead),0,1.5*dead);o.body.position.set(0,(-.10*o.coil+.24*o.leap+R*Math.abs(Math.sin(w))*.06)*(1-dead)+.10*dead,.10*o.coil);
   // Walk: diagonal pairs. Gallop: fore and hind limbs gather and stretch.
   o.legs.forEach((l,i)=>{const back=i>1,s=i===0||i===3?0:Math.PI,free=(1-dead)*(1-o.leap);
    poseLeg(l,w+(s+(back?2.5:0)*R-s*R)+(i%2)*.35*R,walk*free*(1+.15*R),R);
    l.hip.rotation.x+=o.leap*(back?-.95:1.0)+o.coil*(back?.55:-.30)+dead*(back?-.25:.3);l.knee.rotation.x+=o.coil*(back?-.85:.35)+o.leap*(back?.25:-.35)-dead*.25;if(back)l.hock.rotation.x+=o.coil*.5+dead*.2;
   });
   const low=a.mode==='trail'?.62:0;o.nod=(o.nod||0)+(low-(o.nod||0))*k*.5;o.head.rotation.set(-o.nod+R*.12*Math.sin(w+1)+.12*o.leap-(v<.3&&!dead?.03*Math.sin(time*1.7):0),a.mode==='trail'?Math.sin(time*3)*.22:0,0);
   if(e.mine)settle(o,e,dt,time);
   o.tail.rotation.set(R*.35-(a.scared>0?-.8:0),Math.sin(time*(v>.5?11:4))*(a.scared>0?0:.28)*(1-dead),0);
  }
  for(const [e,o] of live)if(!list.includes(e)){scene.remove(o.root);live.delete(e)}
 };
}
