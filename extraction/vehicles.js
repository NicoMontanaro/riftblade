// Cars, a pickup and the army lorry. A side outline with real wheel arches is
// extruded across, rounded and pinched; glass, pillars and trim go on top.
// Original geometry: no maker's shape or badge is copied. Front looks to -z.
import * as T from 'three';
import {mergeGeometries,toCreasedNormals} from '../vendor/BufferGeometryUtils.js';
import {makeCar,models,reflect} from './bodywork.js?v=165';
export function kit(){
 let sink=null;const parts=new Map(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
 const o={
  add(m,g){if(!m){g.dispose();return o}if(g.index){const n=g.toNonIndexed();g.dispose();g=n}if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);return o},
  box(m,w,h,d,x,y,z,rx=0,ry=0,rz=0){const g=new T.BoxGeometry(w,h,d);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return o.add(m,g)},
  rod(m,a,b,r=.02,r2=r,n=8){const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p),g=new T.CylinderGeometry(r2,r,v.length(),n);g.applyQuaternion(q.setFromUnitVectors(up,v.clone().normalize()));g.translate(...p.addScaledVector(v,.5).toArray());return o.add(m,g)},
  lump(m,w,h,d,x,y,z,seed=0){const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),f=1+.18*Math.sin(a*7+b*4+seed)+.12*Math.cos(c*9-a*5-seed*2);p.setXYZ(i,a*f*w/2,b*f*h/2,c*f*d/2)}g.computeVertexNormals();g.translate(x,y,z);return o.add(m,g)},
  // Round lamp, cap or tank: a cylinder lying along "axis".
  disc(m,r,h,x,y,z,axis='z',n=16){const g=new T.CylinderGeometry(r,r,h,n);if(axis==='z')g.rotateX(Math.PI/2);if(axis==='x')g.rotateZ(Math.PI/2);g.translate(x,y,z);return o.add(m,g)},
  // Flat bar between two points, "w" along the car and "t" thick.
  bar(m,a,b,w,t){const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p),g=new T.BoxGeometry(t,v.length(),w);const y=v.clone().normalize(),z=new T.Vector3(0,0,1).addScaledVector(y,-y.z).normalize(),x=y.clone().cross(z);g.applyMatrix4(new T.Matrix4().makeBasis(x,y,z));g.translate(...p.addScaledVector(v,.5).toArray());return o.add(m,g)},
  quad(m,a,b,c,d){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();return o.add(m,g)},
  // "draw" traces the outline in (z,y); "pinch" narrows it by height and length.
  slab(m,draw,width,{bevel=.05,pinch=null,crease=.62,seg=3,curve=5,at=0}={}){
   const s=new T.Shape();draw(s);let g=new T.ExtrudeGeometry(s,{depth:width-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:seg,bevelOffset:-bevel,curveSegments:curve,steps:1}),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i),x=-(p.getZ(i)-(width-2*bevel)/2);p.setXYZ(i,at+x*(pinch?pinch(y,z):1),y,z)}
   const u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getZ(i)/4.6+.5+.13*p.getX(i),p.getY(i)/1.7);
   g=toCreasedNormals(g,crease);return o.add(m,g)},
  // Everything drawn so far and after settles by this much.
  settle(y,tilt=0){sink=[y,tilt];return o},
  done(){const group=new T.Group();for(const [m,l] of parts){const g=mergeGeometries(l);l.forEach(x=>x.dispose());if(!g)continue;if(sink){g.rotateZ(sink[1]);g.translate(0,sink[0],0)}group.add(new T.Mesh(g,m))}return group}
 };return o;
}
const arch=(s,z,y,r)=>s.absarc(z,y,r,Math.PI,0,true);
const poly=(s,...pts)=>pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));
let M=null;
function materials(){
 if(M)return M;const mat=(color,roughness,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o});
 // Road dust from the sills up, streaks and a few chips down to the primer.
 let map=null;if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');let s=77;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
 g.fillStyle='#f2f0ea';g.fillRect(0,0,512,256);const d=g.createLinearGradient(0,256,0,120);d.addColorStop(0,'rgba(128,88,56,.85)');d.addColorStop(.45,'rgba(150,112,78,.38)');d.addColorStop(1,'rgba(150,112,78,0)');g.fillStyle=d;g.fillRect(0,0,512,256);
 for(let i=0;i<900;i++){g.fillStyle=r()>.5?'rgba(120,86,58,.10)':'rgba(255,255,250,.10)';g.fillRect(r()*512,r()*256,2+r()*14,1+r()*3)}
 for(let i=0;i<46;i++){const x=r()*512,y=150+r()*96,q=1+r()*r()*7;g.fillStyle='rgba(112,58,32,.8)';g.beginPath();g.ellipse(x,y,q*1.5,q,r()*3,0,7);g.fill();g.fillStyle='rgba(112,58,32,.18)';g.fillRect(x-1,y,2,10+r()*22)}
 map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4}
 return M={army:reflect(mat(0x767c5a,.74,.12,{map}),.35),black:mat(0x17191a,.8),rubber:mat(0x1c1c1c,.96),chrome:reflect(mat(0x9b9c96,.30,.92),.7),steel:mat(0x7c7f7b,.55,.55),glass:reflect(mat(0x1d282b,.08,.35,{side:T.DoubleSide}),.8),lamp:reflect(mat(0xe6e2d0,.14,.1),.7),tail:mat(0x8e2a20,.35),amber:mat(0xb8752a,.4),plate:mat(0xc9c6b8,.7),dirt:mat(0x4b3d30,1),wood:mat(0x7a6143,.95),canvas:mat(0x716c4e,1,0,{side:T.DoubleSide}),rope:mat(0xa4926d,1)};
}
// What a fire leaves: bare rusted sheet, soot, no glass.
let W=null;
function wreckage(){
 if(W)return W;const n=(color,roughness=.96)=>new T.MeshStandardMaterial({color,roughness,metalness:.12}),burnt=n(0x55443a),rust=n(0x654634),soot=n(0x211f1d,1);
 return W={burnt,rust,soot,black:soot,rubber:soot,chrome:rust,steel:rust,glass:null,lamp:soot,tail:null,amber:null,plate:null,dirt:soot,wood:rust,soot,canvas:null,rope:null};
}
// Tyre with shoulders and a dished rim. "side" is +1 on the right.
function wheel(k,x,y,z,r,w,side,{rim,lug=false,holes=6,m=materials()}={}){
 const h=w/2,pts=[[r*.60,-h*.86],[r*.80,-h],[r*.95,-h*.92],[r,-h*.62],[r,h*.62],[r*.95,h*.92],[r*.80,h],[r*.60,h*.86]].map(p=>new T.Vector2(...p));
 let g=toCreasedNormals(new T.LatheGeometry(pts,24),.55);g.rotateZ(-Math.PI/2);g.translate(x,y,z);k.add(m.rubber,g);
 if(lug)for(let i=0;i<20;i++){const a=i/20*Math.PI*2;for(const q of [-1,1]){const b=new T.BoxGeometry(h*.86,r*.07,r*.13);b.rotateY(q*.35);b.translate(q*h*.5,r*1.005,0);b.rotateX(a+(q>0?.157:0));b.translate(x,y,z);k.add(m.rubber,b)}}
 g=toCreasedNormals(new T.LatheGeometry([[r*.66,h*.84],[r*.60,h*.80],[r*.50,h*.45],[r*.42,h*.10],[r*.20,h*.12],[r*.17,h*.34],[0,h*.36]].map(p=>new T.Vector2(...p)),24),.6);g.rotateZ(-side*Math.PI/2);g.translate(x,y,z);k.add(rim,g);
 for(let i=0;i<holes;i++){const a=i/holes*Math.PI*2;k.disc(m.black,r*.055,.012,x+side*h*.13,y+Math.sin(a)*r*.33,z+Math.cos(a)*r*.33,'x',8)}
 k.disc(m.black,r*.70,w*.5,x-side*h*.45,y,z,'x',18);
}
// Six wheels, bonnet, open bed. "burnt" replaces every material and lets it sink.
export function lorry(k,{wreck=false,cover=false}={}){
 const m=wreck?wreckage():materials(),dead=wreck,P=wreck?m.burnt:m.army,D=m.black,S=m.steel,G=dead?null:m.glass,R=.50,y0=R;
 for(const q of [-1,1]){k.box(D,.10,.20,6.1,q*.38,.80,.12);for(const [z,x] of [[-2.15,.94],[1.25,.90],[2.38,.90]])wheel(k,q*x,y0,z,R,z<0?.27:.40,q,{rim:dead?S:P,lug:!dead,holes:8,m})}
 for(const z of [-2.15,1.25,2.38]){k.rod(D,[-.8,y0,z],[.8,y0,z],.07);k.disc(D,.17,.26,0,y0,z,'x',10)}
 // Bonnet, grille behind a guard, lamps, bumper with hooks.
 k.slab(P,s=>{s.moveTo(-3.16,.80);s.lineTo(-1.72,.80);s.lineTo(-1.72,1.50);s.lineTo(-2.95,1.39);s.quadraticCurveTo(-3.16,1.36,-3.16,1.20);s.closePath()},1.26,{bevel:.06,pinch:(y,z)=>1-.12*Math.max(0,(-z-1.72)/1.44)});
 k.box(D,.86,.46,.03,0,1.06,-3.165);for(let i=0;i<9;i++)k.box(P,.035,.46,.05,-.40+i*.10,1.06,-3.18);k.box(D,.012,.02,1.2,0,1.475,-2.3,-.09);for(const q of [-1,1])for(let i=0;i<5;i++)k.box(D,.012,.16,.035,q*.606,1.13,-2.65+i*.12,0,q*.04);
 for(const q of [-1,1]){
  // Fender: a rolled sheet over the wheel, with a running board behind it.
  k.slab(P,s=>{s.moveTo(-3.0,.86);s.lineTo(-2.96,1.0);s.quadraticCurveTo(-2.80,1.20,-2.45,1.22);s.lineTo(-1.95,1.22);s.quadraticCurveTo(-1.62,1.18,-1.50,.82);s.lineTo(-1.42,.62);s.lineTo(-1.34,.62);s.lineTo(-1.44,.90);s.quadraticCurveTo(-1.60,1.25,-1.95,1.28);s.lineTo(-2.47,1.28);s.quadraticCurveTo(-2.88,1.26,-3.03,1.02);s.closePath()},.50,{bevel:.015,seg:1,at:q*.86});
 }
 k.box(P,2.16,.20,.12,0,.76,-3.27);for(const q of [-1,1]){k.box(D,.06,.10,.12,q*.55,.76,-3.36);k.rod(P,[q*.46,.84,-3.28],[q*.46,1.34,-3.24],.022);if(!dead){k.disc(m.black,.135,.10,q*.80,1.10,-3.10);k.disc(m.lamp,.112,.03,q*.80,1.10,-3.16);k.box(m.amber,.09,.06,.05,q*.80,1.31,-2.95)}}for(const y of [1.0,1.18,1.34])k.rod(P,[-.46,y,-3.265],[.46,y,-3.265],.016);
 // Cab: lower shell, posts, split windscreen, roof with a visor.
 k.slab(P,s=>{s.moveTo(-1.78,.74);s.lineTo(-.98,.74);s.lineTo(-.98,1.56);s.lineTo(-1.78,1.56);s.closePath()},2.06,{bevel:.05});k.box(P,1.90,.10,.12,0,1.52,-1.80,.3);
 const w=.97,t=.92;for(const q of [-1,1]){k.bar(P,[q*w,1.54,-1.80],[q*t,2.18,-1.68],.07,.06);k.bar(P,[q*w,1.54,-1.02],[q*t,2.18,-1.02],.10,.06);if(G){k.quad(G,...(q>0?[[w,1.55,-1.05],[w,1.55,-1.78],[t,2.17,-1.67],[t,2.17,-1.05]]:[[-w,1.55,-1.78],[-w,1.55,-1.05],[-t,2.17,-1.05],[-t,2.17,-1.67]]));k.bar(m.black,[q*(w+.01),1.55,-1.60],[q*(t+.01),2.17,-1.55],.022,.02)}
  k.box(D,.012,.76,.010,q*1.032,1.16,-1.70);k.box(D,.012,.76,.010,q*1.032,1.16,-1.03);k.box(S,.03,.03,.15,q*1.04,1.40,-1.15);k.box(D,.34,.05,.92,q*.98,.60,-1.32);
  if(!dead){k.rod(m.black,[q*1.02,1.60,-1.76],[q*1.22,1.90,-1.86],.012);k.box(m.black,.17,.27,.035,q*1.24,1.90,-1.86,0,q*.2);k.box(m.glass,.145,.24,.01,q*1.24,1.90,-1.838,0,q*.2)}}
 if(G){k.quad(G,[-w,1.55,-1.80],[-.03,1.55,-1.84],[-.03,2.17,-1.72],[-t,2.17,-1.68]);k.quad(G,[.03,1.55,-1.84],[w,1.55,-1.80],[t,2.17,-1.68],[.03,2.17,-1.72]);k.quad(G,[.5,1.62,-.97],[-.5,1.62,-.97],[-.5,2.08,-.97],[.5,2.08,-.97]);for(const x of [-.55,.40])k.rod(m.black,[x,1.57,-1.86],[x+.32,1.90,-1.79],.009)}
 k.bar(P,[0,1.54,-1.83],[0,2.18,-1.71],.04,.05);k.box(P,1.95,.68,.05,0,1.86,-1.0);
 k.slab(P,s=>{s.moveTo(-1.90,2.15);s.lineTo(-.94,2.15);s.lineTo(-.94,2.22);s.quadraticCurveTo(-1.3,2.30,-1.70,2.255);s.closePath()},2.02,{bevel:.025});
 // Between cab and bed: tank, exhaust, spare wheel. Then the bed itself.
 k.disc(P,.24,.86,.86,.74,-.30,'z',14);for(const z of [-.58,-.02])k.disc(D,.248,.03,.86,.74,z,'z',14);k.box(P,.42,.40,.70,-.86,.74,-.30);k.box(D,.012,.03,.12,-1.075,.80,-.30);k.rod(S,[1.0,.80,-.86],[1.0,2.42,-.86],.045);k.rod(D,[1.0,1.35,-.86],[1.0,2.0,-.86],.075);
 for(let i=0;i<7;i++)k.box(D,2.18,.09,.08,0,.93,-.55+i*.60);k.box(dead?S:m.wood,2.26,.06,3.98,0,1.0,1.18);
 for(const q of [-1,1]){k.box(P,.05,.12,4.0,q*1.13,1.0,1.18);for(let i=0;i<3;i++)if(!dead||i<2)k.box(dead?S:m.wood,.035,.145,3.94,q*1.125,1.17+i*.175,1.18);for(let i=0;i<6;i++)k.box(P,.055,.62,.07,q*1.155,1.28,-.72+i*.76);k.box(D,.42,.34,.02,q*.90,.55,2.98);if(!dead){k.box(m.tail,.13,.10,.04,q*.95,.90,3.19);k.box(m.amber,.07,.10,.042,q*.83,.90,3.19)}}
 k.box(P,2.22,.52,.05,0,1.28,-.80);k.box(P,2.22,.50,.05,0,1.27,3.17);for(const x of [-.7,0,.7])k.box(D,.06,.50,.02,x,1.27,3.205);k.box(D,1.9,.12,.10,0,.72,3.12);if(!dead)k.box(m.plate,.36,.13,.012,.45,.72,3.176);
 if(cover){
  // Canvas pulled over five hoops: it sags between them and is roped down.
  const n=30,seg=16,pos=[],idx=[],uv=[],H=(u,a)=>{const s=Math.abs(Math.sin(u*Math.PI*4)),c=Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.55,q=Math.abs(Math.sin(a))**.62;return [c*(1.17-.018*s),1.62+q*(.92-.055*s)+.012*Math.sin(u*37+a*5),-.74+u*3.86]};
  for(let i=0;i<=n;i++)for(let j=0;j<=seg+2;j++){const a=Math.PI*Math.max(0,Math.min(1,(j-1)/seg)),p=H(i/n,a);if(j===0||j===seg+2){p[1]=1.30+.03*Math.sin(i*2.1);p[0]=Math.sign(p[0])*1.185}pos.push(...p);uv.push(i/n*3,j/seg*2)}
  const L=seg+3;for(let i=0;i<n;i++)for(let j=0;j<seg+2;j++){const a=i*L+j;idx.push(a,a+L,a+1,a+1,a+L,a+L+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();k.add(m.canvas,g);
  {const s=new T.Shape();for(let j=0;j<=seg;j++){const p=H(0,Math.PI*j/seg);j?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1])}s.lineTo(-1.17,1.3);s.lineTo(1.17,1.3);const f=new T.ShapeGeometry(s);f.translate(0,0,-.73);k.add(m.canvas,f)}
  for(let i=0;i<5;i++)for(const q of [-1,1]){const z=-.5+i*.9;k.rod(m.rope,[q*1.195,1.36,z],[q*1.19,1.05,z+.12],.009,.009,5)}
  for(const q of [-1,1]){const f=new T.PlaneGeometry(.42,1.0,3,3),p=f.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.05*Math.sin(p.getX(i)*16));f.computeVertexNormals();f.translate(q*.93,1.93,3.10);k.add(m.canvas,f)}
  for(let i=0;i<5;i++)k.box(m.wood,.60,.42+.10*(i%2),.60,-.72+(i%3)*.72,1.28+(i>2?.48:0),2.55-(i>2?.2:0),0,.08*i);
 }
 if(dead)k.settle(-.09,-.02);
 return k;
}
// Eight-wheeled carrier, knocked out where it stood: scorched aft, one tyre gone,
// hatches open. Sloped plates, welded seams and stowage, and no emblem.
export function carrier(){
 const m=materials(),w=wreckage(),k=kit(),R=.47,Z=[-1.86,-.66,.66,1.86],P=m.army,
  lower=(y,z)=>.80+.20*Math.min(1,Math.max(0,(y-.42)/.45)),upper=(y,z)=>1-.27*Math.max(0,(y-.98)/.66)-.10*Math.max(0,(-z-1.7)/.95);
 k.slab(P,s=>{poly(s,[-2.62,.88],[-2.15,.50],[2.45,.50],[2.62,.98],[-2.62,.98]);s.closePath()},2.02,{bevel:.03,pinch:lower,seg:1});
 k.slab(P,s=>{poly(s,[-2.66,.97],[-1.72,1.50],[-1.30,1.64],[2.42,1.64],[2.64,.97]);s.closePath()},2.46,{bevel:.035,pinch:upper,seg:2});
 Z.forEach((z,i)=>{for(const q of [-1,1]){const gone=i===2&&q===1;if(gone){k.disc(w.rust,.30,.20,q*1.05,.36,z,'x',16);k.disc(w.soot,.12,.24,q*1.07,.36,z,'x',12)}else wheel(k,q*1.06,R,z,R,.34,q,{rim:P,lug:true,holes:8});k.rod(m.dirt,[q*.4,.5,z],[q*.95,R,z],.07)}});
 for(const q of [-1,1]){
  // Mudguard, tool boxes, side door seam, firing ports and grab rails.
  k.box(P,.30,.035,4.7,q*1.12,1.0,.10);k.box(P,.02,.10,4.7,q*1.265,.965,.10);
  const at=(y,o=.0)=>q*(1.23*(1-.27*(y-.98)/.66)+o),a=q*.46;for(const z of [-.30,.75,1.6]){k.disc(m.black,.062,.03,at(1.36,.008),1.36,z,'x',14);k.disc(P,.085,.02,at(1.36,.002),1.36,z,'x',14)}
  k.box(m.black,.012,.52,.014,at(1.31,.012),1.31,-.72,0,0,a);k.box(m.black,.012,.52,.014,at(1.31,.012),1.31,.12,0,0,a);k.rod(m.steel,[at(1.52,.05),1.52,-.62],[at(1.52,.05),1.52,.02],.012);
  k.box(m.wood,.05,.05,1.25,at(1.10,.05),1.10,1.45);k.box(m.steel,.03,.17,.20,at(1.10,.05),1.10,2.12);
  k.disc(m.black,.095,.09,q*.78,1.12,-2.50);if(q<0)k.disc(m.lamp,.078,.03,q*.78,1.12,-2.56);k.box(m.amber,.09,.05,.05,q*.78,1.28,-2.28,-.5);k.box(q<0?m.tail:m.black,.12,.09,.03,q*.80,1.10,2.66);
  k.rod(m.steel,[q*.62,.72,-2.60],[q*.62,.72,-2.72],.03);k.disc(m.steel,.055,.03,q*.62,.70,-2.72,'x',12);
  // Vision blocks of the two in front.
  k.box(m.glass,.30,.11,.03,q*.42,1.445,-1.90,-1.04);k.box(P,.36,.03,.10,q*.42,1.52,-1.86,-.5);
  for(let i=0;i<3;i++)k.disc(P,.040,.20,q*(.60+.09*i),2.0,-.22+.04*i,'z',10);
 }
 k.box(P,1.5,.05,.62,0,1.17,-2.42,1.05);for(let i=0;i<5;i++)k.box(m.black,.9,.012,.03,0,1.655,1.25+i*.14);k.box(P,1.05,.05,.86,0,1.665,1.53);
 // Turret: cast ring, sloped sides and the gun drooping; the hatch stands open.
 let g=toCreasedNormals(new T.LatheGeometry([[0,.60],[.40,.60],[.52,.56],[.70,.10],[.72,0]].map(p=>new T.Vector2(...p)).reverse(),28),.5);g.scale(1,1,1.12);g.translate(0,1.65,.10);k.add(P,g);k.disc(m.black,.76,.03,0,1.655,.10,'y',28);
 k.box(P,.34,.26,.34,-.16,1.93,-.62,-.1,.25);k.rod(m.steel,[-.20,1.94,-.72],[-.62,1.80,-2.05],.042,.034,12);k.rod(m.steel,[-.60,1.807,-1.98],[-.655,1.788,-2.16],.055,.055,12);k.rod(m.black,[.02,1.95,-.72],[-.12,1.90,-1.18],.018);
 k.disc(w.soot,.25,.02,.16,2.255,.24,'y',20);{const h=new T.CylinderGeometry(.27,.27,.045,20);h.rotateX(1.25);h.translate(.16,2.40,.53);k.add(P,h)}k.box(P,.16,.14,.16,-.24,2.31,-.10);k.box(m.glass,.11,.06,.01,-.24,2.32,-.185);k.rod(m.steel,[-.42,2.18,.42],[-.52,3.15,.66],.010,.004);
 // Burnt aft plates and what the fire left on the deck.
 k.box(w.soot,1.35,.012,1.05,.10,1.70,1.55);k.box(w.burnt,1.50,.52,.02,0,1.28,2.60,.33);for(let i=0;i<6;i++)k.lump(w.soot,.22+.05*(i%3),.07,.24,-.45+.2*i,1.71,1.30+.13*(i%4),i);
 k.settle(-.02,-.028);return k.done();
}
export const vehicleAssets=()=>Object.fromEntries(Object.keys(models).map(n=>[n,makeCar(n,{kit,wheel,m:materials()})]));
export const burntCar=()=>makeCar('Urban_Car',{kit,wheel,m:materials(),burnt:wreckage()});
