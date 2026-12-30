// The horse: "Arabian Horse" by Grab3D (CC0), made light by art/horse. One skin
// over bones, planted hooves solved each frame, ten coats, the saddle of the
// country laid on the real shape of the back, and reins.
import * as T from 'three';
import {gait,post} from './horse.js?v=156';
const lerp3=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},step=lerp3;
const file=n=>new URL(n+'?v=125',import.meta.url).href;
let model=null,asked=false;const paints=new Map();
// Header, then plain arrays: position, uv, normal, bones, weights, triangles.
function unpack(b){
 const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;const take=(C,k)=>{const a=new C(b,o,k);o+=a.byteLength;return a},c=h.count,g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(take(Float32Array,c*3),3));g.setAttribute('uv',new T.BufferAttribute(take(Float32Array,c*2),2));g.setAttribute('normal',new T.BufferAttribute(take(Int8Array,c*4),4,true));g.setAttribute('skinIndex',new T.BufferAttribute(take(Uint8Array,c*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(take(Uint8Array,c*4),4,true));g.setIndex(new T.BufferAttribute(take(Uint16Array,h.index),1));
 return {geometry:g,bones:h.bones,back:profile(g)}}
export function loadHorse(){if(asked)return asked;return asked=fetch(file('horse.bin')).then(r=>{if(!r.ok)throw Error('horse');return r.arrayBuffer()}).then(b=>{model=unpack(b)}).catch(()=>{asked=false})}
export const horseReady=()=>!!model;
function paint(coat){
 if(paints.has(coat))return paints.get(coat);const L=new T.TextureLoader(),tex=(n,c)=>{const t=L.load(file(n));t.flipY=false;t.anisotropy=4;if(c)t.colorSpace=T.SRGBColorSpace;return t};
 const m=new T.MeshStandardMaterial({map:tex('horse-'+coat+'.jpg',true),normalMap:paint.normal||=tex('horse-normal.jpg'),roughness:.66,side:T.DoubleSide});paints.set(coat,m);return m}
// How far the body reaches from its axis, by angle and length: what the
// blanket, the sheepskin and the girth are laid on.
const AXIS=1.12,Z0=-.24,ZN=16,DZ=.055,AN=48;
function profile(g){
 const p=g.attributes.position,ix=g.index,R=new Float32Array(ZN*AN);
 for(let t=0;t<ix.count;t+=3){const v=[0,1,2].map(k=>ix.getX(t+k)).map(i=>[p.getX(i),p.getY(i)-AXIS,p.getZ(i)]),lo=Math.min(v[0][2],v[1][2],v[2][2]),hi=Math.max(v[0][2],v[1][2],v[2][2]);
  for(let i=Math.max(0,Math.ceil((lo-Z0)/DZ));i<ZN&&Z0+i*DZ<=hi;i++){const z=Z0+i*DZ,q=[];for(let k=0;k<3;k++){const a=v[k],b=v[(k+1)%3];if((a[2]-z)*(b[2]-z)<0){const f=(z-a[2])/(b[2]-a[2]);q.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}}if(q.length<2)continue;
   for(let f=0;f<=4;f++){const x=q[0][0]+(q[1][0]-q[0][0])*f/4,y=q[0][1]+(q[1][1]-q[0][1])*f/4,a=Math.atan2(y,x),r=Math.hypot(x,y);if(r>.42)continue;const c=((Math.round(a/(2*Math.PI)*AN)%AN)+AN)%AN;R[i*AN+c]=Math.max(R[i*AN+c],r)}}}
 // The mane falls over the withers: there the shape just behind them is kept.
 const calm=3;for(let i=0;i<calm;i++)for(let a=0;a<AN;a++)R[i*AN+a]=Math.min(R[i*AN+a]||9,R[calm*AN+a]*1.06);for(let i=0;i<ZN;i++)for(let a=0;a<AN;a++)if(!R[i*AN+a])R[i*AN+a]=.28;return R}
function reach(a,z){const u=((a/(2*Math.PI)*AN)%AN+AN)%AN,v=Math.max(0,Math.min(ZN-1.001,(z-Z0)/DZ)),i=Math.floor(v),j=Math.floor(u),f=v-i,g=u-j,R=model.back,at=(m,n)=>R[Math.min(ZN-1,m)*AN+n%AN];let s=0,w=0;for(const [d,k] of [[-1,.25],[0,.5],[1,.25]]){const jj=j+d+AN;s+=k*((at(i,jj)*(1-g)+at(i,jj+1)*g)*(1-f)+(at(i+1,jj)*(1-g)+at(i+1,jj+1)*g)*f);w+=k}return s/w}
let mats=null;
function materials(){
 if(mats)return mats;const mat=(color,roughness=.85,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o});
 return mats={leather:mat(0x4e2f1b,.6),dark:mat(0x2c1c12,.7),wool:mat(0xc9bda4,1),blanket:mat(0x7a2f26,1,0,{side:T.DoubleSide}),band:mat(0x2a2320,1,0,{side:T.DoubleSide}),iron:mat(0x8d8f8c,.4,.7),wood:mat(0x6b5038,.95)};
}
// A sheet laid over the back, following its shape.
function sheet(z0,z1,out,drop,ridge=0){
 const n=26,m=9,pos=[],idx=[];for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){const t=i/m,z=z0+(z1-z0)*t,a=-drop+(Math.PI+2*drop)*j/n,r=reach(a,z)+out+ridge*Math.sin(t*Math.PI)*Math.max(0,Math.sin(a));pos.push(Math.cos(a)*r,AXIS+Math.sin(a)*r,z)}
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;idx.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
// Leather bags behind the seat, tied over the blanket; they swell with the load.
function saddlebags(m){
 const g=new T.Group(),Z=.375;g.userData.sides=[];const put=(p,geo,mt)=>{const q=new T.Mesh(geo,mt);q.castShadow=q.receiveShadow=true;p.add(q);return q};
 put(g,sheet(Z-.07,Z+.07,.026,.05),m.dark);
 for(const s of [-1,1]){
  const b=new T.Group(),r=reach(s>0?-.05:Math.PI+.05,Z);b.position.set(s*(r+.028),AXIS+.03,Z);b.rotation.z=s*.07;g.add(b);g.userData.sides.push(b);
  // Outline with round lower corners, given some thickness.
  const w=.125,h=.27,c=.055,o=new T.Shape();o.moveTo(-w,0);o.lineTo(w,0);o.lineTo(w*1.06,-h+c);o.quadraticCurveTo(w*1.06,-h,w-c,-h);o.lineTo(-w+c,-h);o.quadraticCurveTo(-w*1.06,-h,-w*1.06,-h+c);o.lineTo(-w,0);
  const body=new T.ExtrudeGeometry(o,{depth:.060,bevelEnabled:true,bevelSize:.016,bevelThickness:.018,bevelSegments:4,curveSegments:8});body.rotateY(s*Math.PI/2);put(b,body,m.leather);
  const f=new T.Shape();f.moveTo(-w-.012,.012);f.lineTo(w+.012,.012);f.lineTo(w+.012,-.085);f.quadraticCurveTo(0,-.165,-w-.012,-.085);const flap=new T.ExtrudeGeometry(f,{depth:.007,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:14});flap.rotateY(s*Math.PI/2);flap.translate(s*.079,0,0);put(b,flap,m.dark);
  for(const z of [-.062,.062]){const t=new T.BoxGeometry(.006,.150,.020);t.translate(s*.094,-.105,z);put(b,t,m.blanketStrap||m.leather);const k=new T.TorusGeometry(.014,.003,5,12);k.rotateY(Math.PI/2);k.translate(s*.099,-.150,z);put(b,k,m.iron)}
 }
 return g}
function tack(m){
 const g=new T.Group(),add=(geo,mt)=>{const q=new T.Mesh(geo,mt);q.castShadow=q.receiveShadow=true;g.add(q);return q};
 g.add(g.userData.bags=saddlebags(m));add(sheet(-.16,.46,.012,.12),m.blanket);for(const z of [-.145,.40])add(sheet(z,z+.045,.017,.12),m.band);
 // Two pads under a sheepskin: the seat of a country saddle.
 for(const s of [-1,1]){const p=new T.CapsuleGeometry(.044,.34,6,12);p.rotateX(Math.PI/2);p.translate(s*.090,AXIS+reach(Math.PI/2,.10)-.002,.10);add(p,m.leather)}
 const w=sheet(-.10,.32,.060,-.42,.012),p=w.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*(1+.03*Math.sin(i*5.1)),p.getY(i)+.006*Math.sin(i*7.7),p.getZ(i)+.012*Math.sin(i*3.3));w.computeVertexNormals();add(w,m.wool);
 const loop=[];for(let i=0;i<30;i++){const a=i/30*Math.PI*2,r=reach(a,-.06)+.012;loop.push(new T.Vector3(Math.cos(a)*r,AXIS+Math.sin(a)*r,-.06))}const girth=new T.TubeGeometry(new T.CatmullRomCurve3(loop,true),60,.011,6,true);girth.translate(0,0,.06);girth.scale(1,1,2.4);girth.translate(0,0,-.06);add(girth,m.dark);
 for(const s of [-1,1]){const t=new T.CylinderGeometry(.010,.010,.48,6);t.rotateZ(s*.10);t.translate(s*.335,1.09,.01);add(t,m.dark);const r=new T.TorusGeometry(.062,.009,6,18);r.rotateY(Math.PI/2);r.translate(s*.365,.80,.0);add(r,m.iron)}
 return g}
// The saddle lies a little behind the middle; the body moves up to the rider.
const SEAT=.11;
const MOUTH=[1.575,-1.075];
// Straps follow the skin: each point asks how wide the head is there.
function bridle(m,at){
 const g=new T.Group(),p=model.geometry.attributes.position,side=(y,z,pad=.005)=>{let x=0;for(let i=0;i<p.count;i++){const a=p.getY(i)-y,b=p.getZ(i)-z;if(a*a+b*b<.00075)x=Math.max(x,p.getX(i))}return x+pad},strap=(pts,r=.0060)=>{const c=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x-at[0],y-at[1],z-at[2]))),o=new T.Mesh(new T.TubeGeometry(c,26,r,6),m.dark);o.castShadow=true;g.add(o)};
 const cheek=[[1.965,-.795],[1.90,-.835],[1.80,-.875],[1.70,-.945],[1.63,-1.020],MOUTH],nose=[[1.700,-1.075],[1.665,-1.045],[1.625,-1.015],[1.585,-.985],[1.555,-.965]];
 for(const s of [-1,1]){strap([[0,1.985,-.785],...cheek.map(([y,z])=>[s*side(y,z),y,z])]);strap([[0,1.722,-1.092],...nose.map(([y,z])=>[s*side(y,z),y,z]),[0,1.535,-.955]]);const r=new T.Mesh(new T.TorusGeometry(.021,.005,6,16),m.iron);r.rotation.y=Math.PI/2;r.position.set(s*side(...MOUTH,.010)-at[0],MOUTH[0]-.012-at[1],MOUTH[1]-at[2]);g.add(r)}
 return g}
const NECKS=['neck_01','neck_02','neck1','neck_04','neck2','neck_06'],LOW=[.56,.24,.12,.08,0,0],BEND=[.27,.22,.18,.14,.11,.08],TAILS=['tail_01','tail1','tail_03','tail2','tail3','tail_06','tail4','tail_08'],DROOP=[.62,.28,.10,-.30,-.42,-.16,0,0];
const LEGS=[['fL','front','L'],['fR','front','R'],['hL','rear','L'],['hR','rear','R']];
export function makeHorse(coat='bay'){
 const m=materials(),root=new T.Group(),body=new T.Bone(),bones=model.bones.map(b=>{const o=new T.Bone();o.name=b.name;return o}),by=n=>bones[model.bones.findIndex(b=>b.name===n)],rest=n=>model.bones.find(b=>b.name===n).at;
 model.bones.forEach((b,i)=>{const q=b.parent<0?[0,0,0]:model.bones[b.parent].at;bones[i].position.set(b.at[0]-q[0],b.at[1]-q[1],b.at[2]-q[2]);(b.parent<0?body:bones[b.parent]).add(bones[i])});
 const s=new T.SkinnedMesh(model.geometry,paint(coat));s.castShadow=s.receiveShadow=true;s.frustumCulled=false;s.add(body);root.add(s);root.updateMatrixWorld(true);s.bind(new T.Skeleton(bones));
 const gearOn=tack(m),bags=gearOn.userData.bags;body.add(gearOn);const at=rest('head');by('head').add(bridle(m,at));const reins=[-1,1].flatMap(q=>[0,1].map(i=>{const r=new T.Mesh(new T.CylinderGeometry(.006,.006,1,6),m.dark);r.castShadow=true;root.add(r);return {r,q,i}}));
 const twist=()=>({rotation:new T.Euler()});
 return {root,body,bags,neck:twist(),head:twist(),tail:twist(),chain:{neck:NECKS.map(by),head:by('head'),tail:TAILS.map(by)},bit:[MOUTH[0]-at[1],MOUTH[1]-at[2]],legs:LEGS.map(([n,k,S])=>{const l=k==='front'?['frontUpr.','frontLwr.','frontLeg.@_04','frontHorselink.']:['rearUpr.','rearLwr.','rearHorselink.','rearLeg.@_04'],names=l.map(v=>v.includes('@')?v.replace('@',S):v+S);return {b:names.map(by),rest:names.map(v=>[rest(v)[1],rest(v)[2]]),back:k==='rear',x:S==='L'?-.18:.18}}),reins};
}
// One bend shared out along the neck and the tail.
function spread(o){const {neck,head,tail}=o.chain,n=o.neck.rotation,t=o.tail.rotation;neck.forEach((b,i)=>b.rotation.set(n.x*(BEND[i]+(LOW[i]-BEND[i])*(o.graze||0)),n.y*BEND[i],n.z*BEND[i]));head.rotation.copy(o.head.rotation);tail.forEach((b,i)=>b.rotation.set(DROOP[i]*(1-.75*(o.flag||0))+(i<3?-t.x*.3:0),0,t.z*(.12+.05*i)))}
const ang=(y,z)=>Math.atan2(-z,-y),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),lp=(a,b,k)=>a+(b-a)*k;
const tmpA=new T.Vector3(),tmpB=new T.Vector3(),tmpC=new T.Vector3(),UP=new T.Vector3(0,1,0);
const V3=(x,y,z)=>new T.Vector3(x,y,z);
// Legs from the ground up: where each hoof is, then the joints that reach it.
export function poseHorse(o,h,time,dt,{hands=null,calm=true}={}){
 const g=gait(h),air=o.air=lp(o.air||0,h.air?1:0,1-Math.exp(-dt*14)),still=1-g.go;
 o.body.position.y=g.bob+.004*Math.sin(time*1.6)*still;o.body.rotation.x=g.pitch;o.body.rotation.z=-(h.w||0)*Math.min(1,(h.speed||0)/9)*.075;
 const c=Math.cos(g.pitch),s=Math.sin(g.pitch),by=o.body.position.y;
 o.legs.forEach((l,i)=>{
  const R=l.rest,ph=(h.phase-g.off[i]+2)%1,stance=ph<g.duty,u=stance?ph/g.duty:(ph-g.duty)/(1-g.duty),e=u*u*(3-2*u);
  let z=stance?lp(-g.half,g.half,u):lp(g.half,-g.half,e),y=stance?0:g.lift*(l.back?.72:1)*Math.sin(Math.PI*Math.min(1,u*1.08))**.9,toe=stance?-.55*step(.78,1,u)*g.go:-(.55+.65*Math.sin(Math.PI*u))*(1-step(.65,1,u))*g.go;
  // Over a jump the forelegs fold and the hind ones trail.
  z=lp(z,l.back?.42:-.10,air);y=lp(y,l.back?.20:.44,air);toe=lp(toe,l.back?-1.0:-1.35,air);
  // Resting on three legs now and then.
  if(l.back&&still>.9&&calm){const k=o.rest=lp(o.rest||0,Math.sin(time*.11+(l.x>0?0:3.1))>.72?1:0,1-Math.exp(-dt*1.2));y+=.05*k*(l.x>0?1:0);toe-=.35*k*(l.x>0?1:0);z-=.10*k*(l.x>0?1:0)}
  const T=[R[3][0]+y+(toe<0?-toe*.02:0),R[3][1]+z],first=(-z*.52-.0*still)*(l.back?.80:.72),S=[R[0][0]*c-R[0][1]*s+by,R[0][0]*s+R[0][1]*c],turnBy=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)],d0=[R[1][0]-R[0][0],R[1][1]-R[0][1]];
  const p0=g.pitch,a0=first,J=turnBy(d0,p0+a0);J[0]+=S[0];J[1]+=S[1];
  const A=len(R[1],R[2]),B=len(R[2],R[3]),dx=[T[0]-J[0],T[1]-J[1]],D=Math.max(Math.abs(A-B)+.02,Math.min((A+B)*.9995,Math.hypot(...dx))),al=Math.acos(Math.max(-1,Math.min(1,(A*A+D*D-B*B)/(2*A*D)))),be=Math.acos(Math.max(-1,Math.min(1,(B*B+D*D-A*A)/(2*B*D)))),way=l.back?-1:1,base=ang(...dx),t1=base+way*al,t2=base-way*be;
  const r1=ang(R[2][0]-R[1][0],R[2][1]-R[1][1]),r2=ang(R[3][0]-R[2][0],R[3][1]-R[2][1]);
  l.b[0].rotation.x=a0;l.b[1].rotation.x=t1-r1-p0-a0;l.b[2].rotation.x=t2-r2-(t1-r1);l.b[3].rotation.x=toe-(t2-r2);
 });
 // Head: nods with the walk, stretches at a gallop, goes down to graze.
 const graze=o.graze=lp(o.graze||0,calm&&still>.95&&Math.sin(time*.23+1)>.1?1:0,1-Math.exp(-dt*1.1)),nod=Math.sin(g.ph*(g.g>.5?1:2)+.6)*g.go;
 o.neck.rotation.set(-1.22*graze-.16*g.g+.045*nod+.18*(h.fear>20?1:0)-air*.10,-(h.w||0)*.06+.25*Math.sin(time*.37)*still*(1-graze),0);o.head.rotation.set(.62*graze+.30*g.g-.05*nod+.02*Math.sin(time*3)*graze,.10*Math.sin(time*.61)*still,0);
 o.tail.rotation.set(-.12-.55*g.g-.20*air+.04*nod,0,(.10+.18*Math.max(0,Math.sin(time*.9)))*Math.sin(time*2.1)*still+.05*nod);
 o.flag=lp(o.flag||0,g.g,1-Math.exp(-dt*3));spread(o);
 // Reins from the bit to the pommel, or to the hands that hold them.
 o.root.updateMatrixWorld(true);for(const {r,q,i} of o.reins){
  const bit=o.root.worldToLocal(o.chain.head.localToWorld(tmpA.set(q*.055,o.bit[0]-.012,o.bit[1]))).clone(),end=hands?o.root.worldToLocal(tmpB.copy(hands[q<0?0:1])).clone():V3(q*.05,1.47,-.10).applyEuler(o.body.rotation).add(o.body.position),mid=bit.clone().lerp(end,.55);mid.x=q*.155;mid.y-=.09+.05*still;
  if(graze>.3&&!hands){mid.y=Math.min(mid.y,1.45)}const a=i?mid:bit,b=i?end:mid,v=tmpC.copy(b).sub(a),L=v.length();r.position.copy(a).addScaledVector(v,.5);r.scale.set(1,L,1);r.quaternion.setFromUnitVectors(UP,v.normalize())}
}
export function fillBags(o,on,load=0){o.bags.visible=on;if(on)for(const b of o.bags.userData.sides)b.scale.set(.80+.42*Math.min(1,load),1,1+.05*Math.min(1,load))}
export function horseProps(scene){
 const pool=new Map();let rail=null;loadHorse();
 return (h,p,time,dt,hands=null,others=[])=>{
  if(!rail){const m=materials();rail=new T.Group();for(const q of [-1,1]){const c=new T.Mesh(new T.CylinderGeometry(.055,.065,1.25,9),m.wood);c.position.set(post.x+1.55,.6,post.z+q*1.05);rail.add(c)}const b=new T.Mesh(new T.CylinderGeometry(.045,.05,2.5,9),m.wood);b.rotation.x=Math.PI/2;b.position.set(post.x+1.55,1.10,post.z);rail.add(b);rail.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=true});scene.add(rail)}
  rail.visible=Math.hypot(post.x-p.x,post.z-p.z)<80;const all=h?[h,...others]:others;
  if(!model){loadHorse();return}
  // One body per horse in sight; whoever leaves lends it to the next.
  for(const [k,o] of pool)if(!all.includes(k)){o.root.visible=false;if(!o.spare)o.spare=true}
  for(const k of all){
   const near=Math.hypot(k.x-p.x,k.z-p.z)<(k.stall?95:150);let o=pool.get(k);if(!near){if(o)o.root.visible=false;continue}
   if(!o){for(const [old,v] of pool)if(v.spare&&v.coat===k.coat){pool.delete(old);o=v;break}if(!o){o=makeHorse(k.coat);o.coat=k.coat;scene.add(o.root)}o.spare=false;pool.set(k,o)}
   const d=k.drawn||k,r=o.root;r.visible=true;r.rotation.set(0,-d.yaw,0,'YXZ');r.scale.set(k.wide||1,1,1);r.position.set(d.x+Math.sin(d.yaw)*SEAT,d.y??k.y,d.z-Math.cos(d.yaw)*SEAT);
   poseHorse(o,k,time+(k.from?.length||0)*7.3,Math.min(.05,dt),{hands:p.horse===k?hands:null,calm:k.mode==='idle'&&!k.tended});fillBags(o,k===h,k.load);
   if(k.mode==='dead'){const f=k.fall*k.fall*(3-2*k.fall);r.rotation.z=k.side*1.50*f;r.position.y+=.27*f;o.neck.rotation.set(.55*f,0,0);o.head.rotation.set(.25*f,0,0);spread(o)}
  }
 };
}
