// A hidden camp made with what was at hand: a shipping container, a tarp, a
// tent, a radio mast and a wire fence. Geometry is original and batched by
// material; no external requests.
import {LOOK} from './safehouse.js?v=164';import {RUNG} from './ladders.js?v=164';
import * as T from 'three';
import {softBox,edgeOf} from './forms.js?v=164';
// The camp is drawn whole and close by: only what has some body is rounded.
let least=.078;const bevel=(w,h,d)=>Math.min(w,h,d)>=least?edgeOf(w,h,d):0;
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
export function refugeAssets(){
 least=.078;
 const mat=(c,roughness=.86,metalness=.06,extra={})=>new T.MeshStandardMaterial({color:c,roughness,metalness,...extra});
 let seed=819;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 function texture(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t}
 const fabric=mat(0xe4dfc7,.99,0,{side:T.DoubleSide,map:texture(256,256,(g,w,h)=>{
  g.fillStyle='#696e50';g.fillRect(0,0,w,h);
  for(let i=0;i<4500;i++){g.fillStyle=rand()>.5?'rgba(220,213,175,.09)':'rgba(14,28,22,.13)';g.fillRect(rand()*w,rand()*h,1+rand()*4,1+rand()*3)}
  for(let i=0;i<8;i++){let x=i*32;g.fillStyle='#343e3425';g.fillRect(x,0,2,h);g.fillStyle='#ddd9af23';g.fillRect(x+2,0,1,h)}
 })});
 const frame=mat(0x474e42,.72,.48),caseMat=mat(0x757b5b,.88,.16),edge=mat(0x232b26,.85,.25),worn=mat(0x9a8969,.84,.12),paper=mat(0xbcb59b),brass=mat(0x9c8756,.72,.24),green=mat(0x64715a),screen=mat(0x97c6af,.5,0,{emissive:0x426b57,emissiveIntensity:.4,map:texture(256,160,(g,w,h)=>{
  g.fillStyle='#112b28';g.fillRect(0,0,w,h);g.strokeStyle='#3d6157';g.lineWidth=1;
  for(let x=14;x<w;x+=20){g.beginPath();g.moveTo(x,25);g.lineTo(x,h-12);g.stroke()}
  for(let y=25;y<h;y+=20){g.beginPath();g.moveTo(12,y);g.lineTo(w-12,y);g.stroke()}
  g.fillStyle='#a6cab3';g.font='bold 13px monospace';g.fillText('ORI / OPERACIONES',10,17);g.strokeStyle='#8eb69e';g.lineWidth=2;
  g.beginPath();[[22,112],[65,82],[102,93],[147,46],[205,70],[240,49]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  for(let [x,y] of [[65,82],[147,46],[205,70]]){g.fillStyle='#d4bd7c';g.fillRect(x-3,y-3,6,6)}
  g.font='10px monospace';g.fillStyle='#c1d8c0';g.fillText('ENLACE ACTIVO',10,151);
 })});
 const rubber=mat(0x303833,.95,0,{map:texture(128,128,(g,w,h)=>{g.fillStyle='#62675b';g.fillRect(0,0,w,h);g.fillStyle='#424740';for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){g.beginPath();g.arc(x+8,y+8,4,0,7);g.fill()}for(let i=0;i<1000;i++){g.fillStyle=rand()>.5?'#111a1922':'#c3bc9622';g.fillRect(rand()*w,rand()*h,1,1)}})});
 const groups={},dull=mat(0xffffff,.92,0,{vertexColors:true}),iron=mat(0xffffff,.76,.34,{vertexColors:true});
 function builder(){let parts=new Map();return {
  add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);if(g.index){let n=g.toNonIndexed();g.dispose();g=n}if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);return this},
  box(m,w,h,d,x,y,z,rx=0,ry=0,rz=0){return this.add(softBox(w,h,d,bevel(w,h,d)),m,x,y,z,rx,ry,rz)},
  rod(m,a,b,r=.025){let v=new T.Vector3(...b).sub(new T.Vector3(...a)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),g=new T.CylinderGeometry(r,r,v.length(),8);g.applyQuaternion(q);let p=new T.Vector3(...a).addScaledVector(v,.5);return this.add(g,m,p.x,p.y,p.z)},
  // Plain colours share two materials: the paint travels in the vertices.
  done(){let group=new T.Group();const flat=new Map();for(let [m,arr] of parts){if(m.map||m.side===T.DoubleSide)flat.set(m,[...(flat.get(m)||[]),...arr]);else{const to=m.metalness>.15?iron:dull;for(const g of arr){const n=g.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++)m.color.toArray(c,i*3);g.setAttribute('color',new T.BufferAttribute(c,3))}flat.set(to,[...(flat.get(to)||[]),...arr])}}
  for(let [m,arr] of flat){let geo=mergeGeometries(arr);arr.forEach(g=>g.dispose());if(geo)group.add(new T.Mesh(geo,m))}return group}
 }}
 function crate(b,x,y,z,w=.62,h=.30,d=.45){b.box(caseMat,w,h,d,x,y+h*.5,z);b.box(edge,w+.02,.045,d+.02,x,y+h-.03,z);b.box(caseMat,w+.025,.055,d+.025,x,y+h,z);
 for(let s of [-1,1]){b.box(edge,.065,.09,.027,x+s*w*.29,y+h-.09,z+d*.5+.016);b.box(frame,.023,h*.72,d+.018,x+s*w*.45,y+h*.45,z);b.box(frame,w*.16,.026,d*.87,x+s*w*.30,y+h+.035,z)}
 b.box(edge,.16,.06,.025,x,y+h*.45,z+d*.5+.026);b.box(worn,.13,.045,.027,x,y+h*.45,z+d*.5+.04);}
 const wall=mat(0x5d6a4d,.82,.35),rust=mat(0x7d4a30,.95,.2),deck=mat(0x6b5136,.95,0),log=mat(0x6a5038,.97,0),rope=mat(0xb7a77e,.98,0),wire=mat(0x9a9d94,.6,.7),red=mat(0x9c3b2c,.8,.1),cloth=mat(0xb9b7a6,.96,0,{side:T.DoubleSide});
 // Cloth hung between points: a grid that sags towards the middle.
 function sheet(b,m,[a,c,d,e],sag,nx=12,nz=8){
  const pos=[],uv=[],idx=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/nz,p=[0,1,2].map(k=>(a[k]*(1-u)+c[k]*u)*(1-v)+(e[k]*(1-u)+d[k]*u)*v);p[1]-=sag*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+.02*Math.sin(u*31+v*9);pos.push(...p);uv.push(u*1.6,v*1.6)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;idx.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();b.add(g,m);
 }
 const table=(b,x,z,w,d,h=.82)=>{for(const s of [-1,1])for(const t of [-1,1])b.rod(log,[x+s*(w/2-.1),0,z+t*(d/2-.09)],[x+s*(w/2-.13),h,z+t*(d/2-.12)],.035);for(let i=0;i<4;i++)b.box(deck,w,.045,d/4-.015,x,h+.02,z-d/2+d/8+i*d/4)};
 const can=(b,x,y,z,m=red)=>{b.box(m,.17,.34,.32,x,y+.17,z);b.box(edge,.05,.05,.2,x,y+.365,z)};
 // Container: 6.06 m along z, open to the north (-z), doors swung out.
 let c=builder();const L=6.06,W=2.44,H=2.59;
 for(const s of [-1,1]){b2(c,s);c.box(wall,.10,.16,L,s*(W/2-.05),.10,0);c.box(wall,.10,.14,L,s*(W/2-.05),H-.07,0);for(const z of [-L/2+.06,L/2-.06])c.box(wall,.13,H,.13,s*(W/2-.065),H/2,z);
  // Door leaf with its locking bars, folded back along the outside.
  c.box(wall,1.17,2.3,.05,s*(W/2+.60),1.29,-L/2-.10,0,s*.22);for(const k of [.25,.85])c.rod(frame,[s*(W/2+k),.2,-L/2-.16-s*0+.0-.22*(k-.6)*0],[s*(W/2+k),2.4,-L/2-.16],.017)}
 function b2(b,s){for(let i=0;i<20;i++)b.box(i%7===3?rust:wall,i%2?.035:.075,H-.28,.302,s*(W/2-(i%2?.075:.05)),H/2,-L/2+.16+i*.302)}
 for(let i=0;i<8;i++)c.box(wall,.302,H-.28,i%2?.035:.07,-W/2+.17+i*.302,H/2,L/2-.05);
 for(let i=0;i<20;i++)c.box(i%6===2?rust:wall,W-.1,.035,.302,0,H-.03-(i%2)*.025,-L/2+.16+i*.302);
 for(let i=0;i<10;i++)c.box(deck,.225,.05,L-.12,-W/2+.21+i*.225,.09,0);
 for(const y of [.62,1.22,1.80]){c.box(deck,.52,.04,3.6,-.86,y,.95);c.box(deck,.52,.04,3.6,.86,y,.95)}for(const s of [-1,1])for(const z of [-.8,.95,2.7])c.rod(frame,[s*.62,.1,z],[s*.62,1.95,z],.02);
 for(let i=0;i<9;i++){const s=i%2?1:-1,y=[.64,1.24,.11][i%3];crate(c,s*.86,y,-.5+Math.floor(i/2)*.78,.46,.30+(i%3)*.05,.58)}
 for(const [x,z] of [[.0,2.45],[.38,2.5]])can(c,x,.12,z);c.box(paper,.34,.22,.24,-.86,1.93,.1);
 groups.Refuge_Container=c.done();
 // Tarp tied from the container roof to two crooked poles, with the workbench.
 let t=builder();sheet(t,fabric,[[-.15,2.56,-2.1],[3.9,2.20,-2.35],[3.95,2.12,2.4],[-.15,2.56,2.1]],.22,16,12);
 for(const [z,h] of [[-2.35,2.24],[2.4,2.16]]){t.rod(log,[4.0,0,z],[3.9,h,z],.05);t.rod(rope,[3.9,h-.03,z],[5.2,.03,z*1.25],.011);t.rod(log,[5.15,.16,z*1.24],[5.24,-.05,z*1.26],.022)}
 table(t,1.5,0,1.0,2.5,.88);crate(t,1.45,.93,-.65,.5,.24,.62);t.box(green,.42,.015,.62,1.4,.945,.5);for(let i=0;i<6;i++)t.box(brass,.018,.05,.018,1.25+i*.03,.94,.98);
 t.rod(frame,[2.3,2.30,-1.75],[2.3,2.14,-1.75],.006);t.add(new T.ConeGeometry(.12,.14,10,1,true),frame,2.3,2.09,-1.75);
 groups.Refuge_Toldo=t.done();
 // Ridge tent, open to the north.
 let q=builder();const hw=1.7,ln=2.1,hh=2.05;
 sheet(q,fabric,[[0,hh,-ln],[-hw,.05,-ln-.05],[-hw,.05,ln],[0,hh,ln]],.10,10,10);sheet(q,fabric,[[0,hh,-ln],[hw,.05,-ln-.05],[hw,.05,ln],[0,hh,ln]],.10,10,10);
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-hw,.05,ln,hw,.05,ln,0,hh,ln],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,1,1],2));g.computeVertexNormals();q.add(g,cloth)}
 for(const z of [-ln,ln])q.rod(log,[0,0,z],[0,hh+.05,z],.035);q.rod(log,[0,hh,-ln],[0,hh,ln],.025);
 for(const s of [-1,1])for(const z of [-ln,0,ln]){q.rod(rope,[s*hw*.93,.18,z],[s*(hw+.7),.02,z*1.15],.009)}q.rod(rope,[0,hh,-ln],[0,.03,-ln-1.5],.010);
 // Flap tied back, a cot, a blanket and a pair of boots.
 sheet(q,fabric,[[-.05,hh-.05,-ln-.02],[-hw,.06,-ln-.06],[-hw+.28,.06,-ln-.18],[-.12,1.2,-ln-.12]],0,6,6);
 for(const z of [-.75,.95])for(const x of [.35,1.05])q.rod(frame,[x,.02,z],[x,.38,z],.018);q.box(green,.76,.05,1.95,.70,.40,.1);q.box(cloth,.62,.09,.34,.70,.46,.85);q.box(worn,.80,.06,1.15,.70,.45,-.22);for(const x of [-.45,-.30])q.box(edge,.10,.24,.26,x,.12,-1.35);
 crate(q,-.75,.0,.9,.62,.34,.44);groups.Refuge_Carpa=q.done();
 // Lattice mast held by guys, next to the radio table.
 let a=builder();const top=9.4,r=.21,leg=k=>[Math.cos(k*2.094)*r,Math.sin(k*2.094)*r];
 for(let k=0;k<3;k++){const [x,z]=leg(k),[u,v]=leg(k+1);a.rod(k?frame:rust,[x,0,z],[x*.62,top,z*.62],.021);for(let i=0;i<14;i++){const y=i*top/14,z2=(i+1)*top/14,f=1-.38*y/top,h=1-.38*z2/top;a.rod(frame,[x*f,y,z*f],[u*h,z2,v*h],.009)}
  const g=k*2.094+.5;for(const y of [5.2,8.8])a.rod(wire,[0,y,0],[Math.cos(g)*4.0,.03,Math.sin(g)*4.0],.008);a.rod(log,[Math.cos(g)*3.93,.22,Math.sin(g)*3.93],[Math.cos(g)*4.04,-.05,Math.sin(g)*4.04],.028)}
 a.rod(frame,[0,top,0],[0,top+2.2,0],.014);a.rod(frame,[-.75,top-.3,0],[.95,top-.3,0],.016);for(let i=0;i<6;i++)a.rod(frame,[-.7+i*.31,top-.3,-.46+i*.035],[-.7+i*.31,top-.3,.46-i*.035],.008);a.box(stoneish(),.7,.12,.7,0,.04,0);
 function stoneish(){return worn}
 groups.Refuge_Antena=a.done();
 let n=builder();table(n,0,0,1.7,.8);n.box(green,.62,.34,.30,-.35,1.03,-.10);n.box(edge,.56,.27,.02,-.35,1.03,.06);for(let i=0;i<4;i++)n.add(new T.CylinderGeometry(.03,.03,.03,10),brass,-.55+i*.13,.95,.075,Math.PI/2);n.box(screen,.24,.09,.012,-.40,1.10,.072);n.rod(edge,[-.35,1.2,-.1],[-.1,2.2,-.5],.008);
 n.box(paper,.62,.012,.46,.42,.875,.06,0,.12);n.box(red,.05,.02,.05,.50,.89,.02);n.add(new T.CylinderGeometry(.055,.065,.05,10),edge,.12,.89,.24);n.add(new T.CylinderGeometry(.045,.05,.17,10),screen,.12,1.0,.24);n.box(worn,.44,.05,.40,-.2,.46,.95);for(const x of [-.36,-.04])for(const z of [.8,1.1])n.rod(log,[x,0,z],[x,.46,z],.02);
 groups.Refuge_Radio=n.done();
 // Wire fence: a rough post and six strands per three metres.
 let f=builder();f.rod(log,[-1.5,-.05,0],[-1.47,1.52,.02],.065);for(const x of [-.5,.5])f.rod(log,[x,.10,0],[x,1.36,0],.016);
 for(let i=0;i<6;i++){const y=.18+i*.225;f.rod(wire,[-1.5,y,0],[1.5,y,0],.008);if(i%2)for(let k=0;k<9;k++){const x=-1.35+k*.33;f.rod(wire,[x-.03,y-.035,-.02],[x+.03,y+.035,.02],.006)}}
 groups.Refuge_Alambre=f.done();
 let g=builder();for(const s of [-1,1])g.rod(log,[s*1.9,-.05,0],[s*1.9,1.9,0],.10);
 groups.Refuge_Tranquera=g.done();
 // Its leaf hangs from the right-hand post and reaches the other one.
 let gl=builder();for(const y of [.3,.66,1.0,1.32])gl.box(log,.05,.10,3.55,0,y,-1.86);for(const z of [-.14,-1.86,-3.58])gl.box(log,.07,1.2,.09,0,.80,z);gl.rod(log,[.04,.32,-.2],[.04,1.3,-3.5],.03);for(const y of [.3,1.32])gl.box(edge,.08,.06,.34,0,y,-.2);gl.box(edge,.09,.07,.12,0,1.0,-3.56);groups.Refuge_Hoja=gl.done();
 // Sandbags: each one slumps a little over the two below.
 {const b=builder(),burlap=mat(0x8d7c58,.99,0),burlap2=mat(0x7b6d4e,.99,0);for(let r=0;r<5;r++)for(let i=0;i<(r%2?3:4);i++){const g=new T.SphereGeometry(.5,8,5),p=g.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k)*2,v=p.getY(k)*2,q=p.getZ(k)*2,f=(a,n)=>Math.sign(a)*Math.abs(a)**n;p.setXYZ(k,f(u,.62)*.29,f(v,.7)*.108+(1-u*u)*-.012,f(q,.62)*.25)}g.computeVertexNormals();
  b.add(g,(i+r)%3?burlap:burlap2,(i-(r%2?1:1.5))*.545+(rand()-.5)*.04,.10+r*.178,(rand()-.5)*.05,(rand()-.5)*.06,(rand()-.5)*.12,(rand()-.5)*.05)}groups.Refuge_Bolsas=b.done()}
 // Old tins hung from the second strand, some with the paper still on.
 {const b=builder();for(let i=0;i<5;i++){const x=-1.2+i*.6,y=.98-.05*(i%2),h=.13;b.rod(rope,[x,y+.12,.03],[x,y+.02,.05],.004);const g=new T.CylinderGeometry(.042,.042,h,9);b.add(g,i%3===1?red:i%3?worn:frame,x,y-h/2,.055,.12*(i%2?1:-1),0,.10*(i%3-1));b.add(new T.CylinderGeometry(.044,.044,.012,9),frame,x,y,.055)}groups.Refuge_Latas=b.done()}


 // Chapel: lime-washed adobe that has lost its skin near the ground, a bell gable
 // out of plumb, half a tin roof and somebody's mattress beside the altar.
 const lime=mat(0xffffff,.97,0,{map:texture(512,256,(g,w,h)=>{
  g.fillStyle='#d9d1bb';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){g.fillStyle=rand()>.5?'rgba(255,250,232,.10)':'rgba(92,78,54,.09)';g.fillRect(rand()*w,rand()*h,2+rand()*6,1+rand()*5)}
  for(let i=0;i<26;i++){const x=rand()*w,l=40+rand()*150;const q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(66,70,46,.34)');q.addColorStop(1,'rgba(66,70,46,0)');g.fillStyle=q;g.fillRect(x,0,3+rand()*9,l)}
  const hole=(x,y,r)=>{g.fillStyle='#8e6846';g.beginPath();for(let k=0;k<=14;k++){const a=k/14*6.283,d=r*(.72+rand()*.5);g.lineTo(x+Math.cos(a)*d*1.5,y+Math.sin(a)*d)}g.fill();g.save();g.clip();g.strokeStyle='#5d412a';g.lineWidth=2;for(let v=-r*2;v<r*2;v+=11){g.beginPath();g.moveTo(x-r*3,y+v);g.lineTo(x+r*3,y+v);g.stroke();for(let u=-r*2+(v/11&1)*13;u<r*2;u+=26){g.beginPath();g.moveTo(x+u,y+v);g.lineTo(x+u,y+v+11);g.stroke()}}g.restore()};
  for(let i=0;i<9;i++)hole(rand()*w,h-rand()*46,16+rand()*30);for(let i=0;i<4;i++)hole(rand()*w,rand()*h*.6,8+rand()*15);
 })});
 {let h=builder();const X=2.6,Z=3.7,slab=(w,y0,y1,d,x,z)=>{const g=softBox(w,y1-y0,d),u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<u.count;i++){const a=Math.abs(n.getX(i))>.5?p.getZ(i)+z:p.getX(i)+x;u.setXY(i,a/6+.5,(p.getY(i)+(y0+y1)/2)/3.1)}h.add(g,lime,x,(y0+y1)/2,z)};
 for(const s of [-1,1]){slab(.36,0,1.25,7.4,s*X,0);slab(.36,2.15,3,7.4,s*X,0);slab(.36,1.25,2.15,3.4,s*X,-2.0);slab(.36,1.25,2.15,3.3,s*X,2.05);for(const z of [-.18,.28])h.rod(iron2(),[s*X,1.25,z],[s*X,2.15,z],.014);slab(1.95,0,2.35,.36,s*1.62,-Z)}
 function iron2(){return rust}
 slab(5.56,0,3,.36,0,Z);slab(5.56,2.35,3,.36,0,-Z);// The front rises in one curve to the bells; the back is a plain gable.
 for(const [z,front] of [[-Z,true],[Z,false]]){const q=new T.Shape();q.moveTo(-2.78,2.98);q.lineTo(2.78,2.98);if(front){q.lineTo(2.78,3.2);q.quadraticCurveTo(1.95,3.22,1.72,3.62);q.quadraticCurveTo(1.5,4.05,.98,4.12);q.lineTo(.86,4.34);q.lineTo(-.86,4.34);q.lineTo(-.98,4.12);q.quadraticCurveTo(-1.5,4.05,-1.72,3.62);q.quadraticCurveTo(-1.95,3.22,-2.78,3.2)}else q.lineTo(0,4.42);q.closePath();
  const g=new T.ExtrudeGeometry(q,{depth:.30,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:14}),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/6+.5,p.getY(i)/3.1);g.translate(0,0,-.15);h.add(g,lime,0,0,z)}
 // Bell gable: two piers, a lintel, the bell and a plain wooden cross.
 for(const s of [-1,1])slab(.42,4.3,5.35,.40,s*.62,-Z);slab(1.75,5.35,5.62,.44,0,-Z);slab(1.1,5.62,5.84,.40,0,-Z);h.rod(log,[-.45,5.25,-Z],[.45,5.25,-Z],.03);h.add(new T.CylinderGeometry(.09,.23,.36,14),brass,.02,5.02,-Z,0,0,.07);h.rod(edge,[.02,4.9,-Z],[.05,4.76,-Z],.022);
 // Rafters all along; tin only over the front, one sheet hanging loose.
 const slope=Math.atan2(1.44,X+.1),len=Math.hypot(1.44,X+.1)+.35;for(let i=0;i<7;i++)for(const s of [-1,1]){if(i===5&&s>0)continue;h.rod(log,[s*(X+.25),2.95,-3.2+i*1.07],[0,4.42,-3.2+i*1.07],.045)}h.rod(log,[0,4.42,-Z],[0,4.42,Z],.06);
 for(const s of [-1,1])for(let i=0;i<(s<0?21:13);i++)h.box(i%5===2?rust:frame,len,.03,.235,s*1.37,3.78-(i%2)*.022,-3.5+i*.235,0,0,-s*slope);
 h.box(rust,len*.8,.03,.7,1.5,2.7,1.2,.25,.2,-1.02);for(let i=0;i<4;i++)h.box(rust,.8,.03,.24,.9+i*.32,.06+i*.05,1.7+i*.2,.1,i,.12);
 // Door hanging from one hinge, floor boards, pews, altar.
 for(let i=0;i<5;i++)h.box(i%2?deck:edge,.2,2.2-.03*(i%3),.05,-1.65+i*.205,1.12-.0102*i,-Z-.365+.033*i,0,.16,.05);for(const y of [.42,1.12,1.84])h.box(log,.96,.12,.05,-1.24-.05*(y-1.12),y,-Z-.352,0,.16,.05);h.rod(rust,[-.86,1.0,-Z-.30],[-.86,1.2,-Z-.30],.018);for(let i=0;i<14;i++)h.box(deck,4.8,.035,.48,0,.03,-3.3+i*.51);
 for(const s of [-1,1])for(const z of [-1.7,-.5]){h.box(deck,1.5,.05,.34,s*1.35,.45,z);h.box(deck,1.5,.32,.05,s*1.35,.78,z-.19,-.1);for(const x of [-.65,.65])h.box(log,.06,.45,.34,s*1.35+x,.22,z)}
 h.box(log,1.7,.9,.62,0,.47,2.7);h.box(cloth,1.8,.03,.70,0,.95,2.7);h.box(cloth,.5,.45,.02,0,.74,2.34);for(const x of [-.6,-.48,.55]){h.add(new T.CylinderGeometry(.025,.03,.10+Math.abs(x)*.12,8),paper,x,1.03,2.62)}
 h.box(worn,.92,.16,1.9,-1.6,.13,1.5);h.box(green,.96,.05,1.15,-1.6,.23,1.15);h.box(cloth,.55,.10,.32,-1.6,.26,2.2);crate(h,-1.85,.05,2.95,.55,.3,.4);
 // Creeper climbing the west wall.
 const ivy=mat(0x4f6b35,.95);for(let i=0;i<170;i++){const u=rand(),z=2.5+(rand()-.5)*(2.0-u*1.1)+.35*Math.sin(u*7),y=.05+u*2.95,k=.09+rand()*.11;h.box(ivy,.03,k,k*1.2,-X-.195-rand()*.05,y,z,rand()*3,0,(rand()-.5)*.5)}
 groups.Refuge_Capilla=h.done()}
 // Upgrades: each one adds a corner of its own.
 let w=builder();table(w,0,0,2.0,.8,.86);w.box(frame,.20,.18,.28,.72,1.0,.12);w.box(edge,.10,.10,.34,.72,1.08,.12);w.box(deck,1.9,.75,.04,0,1.62,-.40);for(const x of [-.93,.93])w.rod(log,[x,0,-.42],[x,2.05,-.42],.035);for(let i=0;i<7;i++){w.box(i%2?frame:log,.05,.34+.05*(i%3),.03,-.78+i*.26,1.62,-.36);w.box(frame,.12,.05,.03,-.78+i*.26,1.80,-.36)}crate(w,-.55,0,.05,.7,.4,.5);groups.Refuge_Taller=w.done();
 let m=builder();sheet(m,cloth,[[-1.3,2.05,-1],[1.3,2.05,-1],[1.3,1.85,1.1],[-1.3,1.85,1.1]],.14);for(const [x,z,h] of [[-1.3,-1,2.05],[1.3,-1,2.05],[1.3,1.1,1.85],[-1.3,1.1,1.85]])m.rod(log,[x,0,z],[x,h,z],.035);for(const x of [-.75,.0])for(const z of [-.8,.8])m.rod(frame,[x,0,z],[x,.45,z],.02);m.box(cloth,.82,.06,1.85,-.38,.48,0);m.box(worn,.6,.09,.3,-.38,.54,-.72);crate(m,.75,0,-.3,.6,.5,.5);m.box(green,.40,.26,.24,.75,.68,-.3);m.box(cloth,.17,.05,.012,.75,.70,-.172);m.box(cloth,.05,.17,.012,.75,.70,-.172);m.rod(frame,[-.95,0,-.7],[-.95,1.7,-.7],.014);m.box(cloth,.12,.2,.04,-.95,1.55,-.7);groups.Refuge_Enfermeria=m.done();
 let u=builder();for(const [x,z] of [[-.6,0],[.45,.05]])crate(u,x,0,z,.95,.42,.55);crate(u,-.1,.46,0,.95,.36,.52);for(const x of [-1.1,1.1])u.rod(log,[x,0,-.45],[x,1.35,-.45],.04);u.rod(log,[-1.1,1.05,-.45],[1.1,1.05,-.45],.03);for(let i=0;i<4;i++){const x=-.75+i*.5;u.box(edge,.05,.85,.06,x,.86,-.38,.16);u.box(deck,.055,.28,.10,x,.36,-.31,.16)}groups.Refuge_Armeria=u.done();
 let e=builder();e.box(edge,1.15,.06,.7,0,.12,0);for(const x of [-.52,.52])for(const z of [-.3,.3])e.rod(frame,[x,.1,z],[x,.80,z],.02);e.box(red,.95,.18,.55,0,.72,0);e.box(edge,.45,.42,.42,-.22,.38,0);e.add(new T.CylinderGeometry(.19,.19,.36,14),worn,.28,.38,0,0,0,Math.PI/2);for(let i=0;i<6;i++)e.box(frame,.02,.36,.44,-.42+i*.07,.40,0);e.rod(rust,[-.45,.5,.22],[-.75,.62,.3],.035);can(e,.95,0,.1);can(e,.95,0,-.28,green);e.rod(edge,[.5,.3,.2],[1.6,.01,1.2],.012);groups.Refuge_Generador=e.done();
 let d=builder();d.rod(frame,[0,0,0],[0,1.9,0],.04);for(let k=0;k<3;k++)d.rod(frame,[0,.9,0],[Math.cos(k*2.094)*.7,.02,Math.sin(k*2.094)*.7],.02);// The bowl opens to the sky, over the gate, with the receiver before it.
 {const tilt=-1.0,o=new T.SphereGeometry(.75,20,5,0,Math.PI*2,0,.80);o.translate(0,-.75,0);o.rotateX(Math.PI);d.add(o,cloth,0,2.02,-.08,tilt);const at=(r,h,a)=>{const x=Math.cos(a)*r,z=Math.sin(a)*r;return [x,2.02+h*Math.cos(tilt)-z*Math.sin(tilt),-.08+h*Math.sin(tilt)+z*Math.cos(tilt)]},far=at(0,.62,0);for(let k=0;k<3;k++)d.rod(frame,at(.53,.23,k*2.094+.5),far,.010);const n=at(0,.68,0),q=at(0,.54,0);d.rod(edge,q,n,.045);d.rod(frame,[0,1.86,0],[0,2.02,-.08],.05)}crate(d,.95,0,.2,.6,.4,.44);groups.Refuge_Enlace=d.done();
 let o=builder();for(let i=0;i<5;i++)o.box(deck,1.7,.03,.18,0,.14,-.44+i*.22);for(const z of [-.42,0,.42])o.box(deck,1.7,.09,.08,0,.07,z);for(const [x,y,z] of [[-.45,.16,-.02],[.40,.16,.04],[-.05,.62,0]])crate(o,x,y,z,.8,.42,.62);sheet(o,fabric,[[-.95,.95,-.58],[.95,.92,-.58],[1.0,.35,.62],[-1.0,.38,.62]],-.32,12,8);groups.Refuge_Acopio=o.done();
 let j=builder();for(const [x,z] of [[-.4,-.35],[.4,-.35],[-.4,.35],[.4,.35]])j.rod(log,[x*1.2,0,z*1.2],[x,1.5,z],.045);j.box(deck,1.1,.06,.95,0,1.52,0);j.add(new T.CylinderGeometry(.42,.42,.95,18),mat(0x4f6f86,.6,.1),0,2.03,0);j.rod(frame,[0,1.6,.42],[0,1.45,.60],.018);groups.Refuge_Agua=j.done();
 let v=builder();v.rod(rope,[-2,1.75,0],[2,1.72,0],.008);for(const [x,mm,h] of [[-1.1,cloth,.62],[-.2,green,.58],[.75,worn,.80]])v.box(mm,.52,h,.02,x,1.74-h/2,0,.05);groups.Refuge_Soga=v.done();
 // Trodden earth: a soft-edged print laid over the grass.
 {const print=mat(0xffffff,1,0,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,map:texture(256,256,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w*2-1,v=y/h*2-1,a=Math.atan2(v,u),r=Math.hypot(u,v)+.10*Math.sin(a*3+1)+.06*Math.sin(a*7+2)+(rand()-.5)*.16,n=(rand()-.5)*26+7*Math.sin(x*.11+y*.05)+6*Math.sin(y*.17-x*.04),i=(y*w+x)*4,t=Math.max(0,Math.min(1,(.90-r)/.42));im.data[i]=122+n;im.data[i+1]=97+n*.9;im.data[i+2]=66+n*.7;im.data[i+3]=225*t*t*(3-2*t)}g.putImageData(im,0,0)})});
 const q=new T.PlaneGeometry(1,1);q.rotateX(-Math.PI/2);const m=new T.Group();m.add(new T.Mesh(q,print));groups.Refuge_Huella=m}
 least=.3;
 // ---- What the camp turns into when people stay.
 const adobe=mat(0xffffff,.98,0,{map:texture(256,256,(g,w,h)=>{g.fillStyle='#a07b56';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=rand()>.5?'rgba(222,190,142,.13)':'rgba(66,42,22,.13)';g.fillRect(rand()*w,rand()*h,2+rand()*9,2+rand()*6)}
  for(let i=0;i<520;i++){g.strokeStyle=rand()>.4?'rgba(214,186,122,.55)':'rgba(70,46,26,.45)';g.lineWidth=1;const x=rand()*w,y=rand()*h,a=rand()*3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*8,y+Math.sin(a)*8);g.stroke()}
  for(let i=0;i<15;i++){let x=rand()*w,y=rand()*h;g.strokeStyle='rgba(52,32,18,.6)';g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rand()-.5)*24;y+=6+rand()*12;g.lineTo(x,y)}g.stroke()}})}),lamp=mat(0xffd08a,.5,0,{side:T.DoubleSide,emissive:0xff9a3c,emissiveIntensity:1.5}),thatch=mat(0x9f8a52,.99,0),straw=mat(0xb9a263,.99,0),dry=mat(0x84714a,.99,0),soil=mat(0x4b3524,1,0),leaf=mat(0x55803a,.95,0),leaf2=mat(0x6f9444,.95,0),ripe=mat(0xb5402c,.7,0);
 const twig=(b,m,p,q,r)=>{const a=new T.Vector3(...p),v=new T.Vector3(...q).sub(a),g=new T.CylinderGeometry(r*.7,r*1.15,v.length(),3,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()));a.addScaledVector(v,.5);b.add(g,m,a.x,a.y,a.z)};
 // A one-room house of mud and straw: posts, thatch down to the eaves, a cloth for a door.
 {const h=builder(),W=2.7,D=2.1,top=1.85;for(const [w,d,x,z] of [[W,.2,0,-D/2],[.2,D,-W/2,0],[.2,D,W/2,0]])h.box(adobe,w,top,d,x,top/2,z);for(const s of [-1,1])h.box(adobe,W/2-.42,top,.2,s*(W/4+.21),top/2,D/2);h.box(adobe,.9,.25,.2,0,top-.12,D/2);
  h.box(worn,.80,1.50,.03,0,.84,D/2+.02);for(let i=0;i<6;i++)h.box(i%2?green:worn,.09,1.48,.03,-.34+i*.135,.84,D/2+.035,0,.3);h.rod(soil,[.8,1.72,D/2+.6],[.8,1.52,D/2+.6],.006);h.add(new T.CylinderGeometry(.045,.05,.13,10),lamp,.8,1.42,D/2+.6);h.add(new T.ConeGeometry(.085,.06,10),soil,.8,1.52,D/2+.6);h.box(soil,W+.3,.05,D+.5,0,.02,.1);for(let i=0;i<34;i++)h.box(i%3?worn:soil,.10+rand()*.22,.05+rand()*.09,.02,(rand()-.5)*W*.94,rand()*.5+.08,-D/2-.105);
  for(const x of [-W/2,W/2])for(const z of [-D/2,D/2])h.rod(log,[x,0,z],[x,top+.12,z],.06);for(const s of [-1,1])h.rod(log,[s*(W/2+.12),0,D/2+.72],[s*(W/2+.12),1.72,D/2+.72],.045);
  const ridge=2.85,out=D/2+.85,back=D/2+.35;h.rod(log,[-W/2-.3,ridge,0],[W/2+.3,ridge,0],.05);
  for(const [z,y0] of [[out,1.68],[-back,1.62]]){const slope=Math.atan2(ridge-y0,Math.abs(z)),run=Math.hypot(ridge-y0,z),dir=Math.sign(z);h.box(thatch,W+.62,.09,run,0,(ridge+y0)/2,z/2,dir*slope);
   // Straw laid in courses: thin bundles with uneven ends over a solid bed.
   for(let r=0;r<5;r++)for(let i=0;i<34;i++){const t=r/5+.02,u=Math.min(1.05,(r+1.28)/5+rand()*.07),x=-W/2-.31+(W+.62)*(i+rand())/34,j=(rand()-.5)*.09,y=v=>ridge-(ridge-y0)*v;const g=new T.CylinderGeometry(.014,.034,1,3,1,true),a=new T.Vector3(x,y(t)+.06,z*t),b=new T.Vector3(x+j,y(u)+.055+rand()*.02,z*u),v=b.clone().sub(a);g.scale(1,v.length(),1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),v.normalize()));a.add(b).multiplyScalar(.5);h.add(g,[thatch,straw,thatch,dry][(i*7+r*3)%4],a.x,a.y,a.z)}}
  for(const s of [-1,1])for(let i=0;i<7;i++)h.box(adobe,.16,.17,D*(1-i/7),s*(W/2-.02),top+.08+i*.145,0);h.box(deck,.9,.05,.3,-.95,.42,D/2+.45);for(const x of [-1.3,-.6])h.box(log,.06,.42,.24,x,.2,D/2+.45);h.add(new T.CylinderGeometry(.13,.10,.24,12),ripe,1.05,.12,D/2+.4);for(let i=0;i<9;i++){const a=i*.7;twig(h,leaf,[1.05,.22,D/2+.4],[1.05+Math.cos(a)*.16,.42+.05*(i%3),D/2+.4+Math.sin(a)*.16],.011)}
  groups.Refuge_Rancho=h.done()}
 // Garden: raised rows inside planks. Greens, then maize, then tomatoes on canes.
 const row=(b,fill)=>{for(const s of [-1,1]){b.box(deck,4.5,.20,.05,0,.10,s*.46);b.box(deck,.05,.20,.92,s*2.22,.10,0)}b.box(soil,4.4,.16,.88,0,.10,0);for(let i=0;i<22;i++)b.box(soil,.06+rand()*.1,.05,.06+rand()*.1,(rand()-.5)*4.2,.185,(rand()-.5)*.8,0,rand()*3);fill(b)};
 const blade=(b,m,x,y,z,a,len,up,r=.012)=>{const c=Math.cos(a),s=Math.sin(a);twig(b,m,[x,y,z],[x+c*len*.55,y+up,z+s*len*.55],r);twig(b,m,[x+c*len*.55,y+up,z+s*len*.55],[x+c*len,y+up*.72,z+s*len],r*.7)};
 {const b=builder();row(b,b=>{for(let i=0;i<11;i++)for(const z of [-.22,.22]){const x=-2+i*.4+(rand()-.5)*.06;for(let k=0;k<8;k++)blade(b,k%3?leaf:leaf2,x,.18,z,k*.785+rand()*.3,.11+.05*(k%2),.07+.05*(k%3),.017)}});groups.Refuge_Huerta1=b.done()}
 {const b=builder();row(b,b=>{for(let i=0;i<9;i++)for(const z of [-.2,.2]){const x=-1.95+i*.48+(rand()-.5)*.08,t=1.25+rand()*.35;twig(b,leaf2,[x,.16,z],[x+.03,t,z],.018);for(let k=0;k<6;k++)blade(b,leaf,x,.35+k*.17,z,k*2.4+i,.36,.16,.015);twig(b,straw,[x+.03,t,z],[x+.03,t+.16,z],.024)}});groups.Refuge_Huerta2=b.done()}
 {const b=builder();row(b,b=>{for(let i=0;i<8;i++){const x=-1.9+i*.54;twig(b,log,[x,.1,-.3],[x,1.45,0],.016);twig(b,log,[x,.1,.3],[x,1.45,0],.016);for(let k=0;k<12;k++){const y=.25+k*.093,s=k%2?1:-1,z=s*.3*(1-y/1.45);blade(b,k%3?leaf:leaf2,x,y,z,k*1.9+i,.15,.03,.016);if(k%4===1)b.add(new T.OctahedronGeometry(.042,0),ripe,x+.05*s,y-.02,z+s*.05)}}b.rod(log,[-2,1.45,0],[2,1.45,0],.016)});
  b.rod(log,[2.0,0,.9],[2.0,1.75,.9],.03);b.rod(log,[1.5,1.32,.9],[2.5,1.32,.9],.022);b.box(worn,.42,.55,.14,2.0,1.12,.9);for(const s of [-1,1])b.box(worn,.32,.14,.12,2.0+s*.32,1.32,.9);b.add(new T.SphereGeometry(.12,12,8),worn,2.0,1.62,.9);b.add(new T.CylinderGeometry(.10,.12,.10,14),straw,2.0,1.76,.9);b.add(new T.CylinderGeometry(.24,.25,.018,18),straw,2.0,1.72,.9);groups.Refuge_Huerta3=b.done()}
 // Lookout of crooked trunks. Then a roof, then a lamp and the bell.
 {const b=builder(),H=LOOK.deck;for(const x of [-1,1])for(const z of [-1,1]){b.rod(log,[x*.85,-.05,z*.85],[x*.62,H+1.0,z*.62],.075)}for(const y of [1.5,3.2,4.8]){const k=.85-.23*y/6.6;for(const s of [-1,1]){b.rod(log,[-k,y,s*k],[k,y,s*k],.04);b.rod(log,[s*k,y,-k],[s*k,y,k],.04);twig(b,log,[-k*s,y-1.35,k],[k*s,y,k*.97],.028);twig(b,log,[k,y-1.35,-k*s],[k*.97,y,k*s],.028)}}
  for(let i=0;i<8;i++)b.box(deck,1.7,.05,.20,0,H,-.76+i*.215);for(const s of [-1,1]){b.rod(log,[-.68,H+.9,s*.68],[.68,H+.9,s*.68],.03);if(s<0)b.rod(log,[s*.68,H+.9,-.68],[s*.68,H+.9,.68],.03);b.rod(log,[LOOK.rung,0,s*.2],[LOOK.rung,H+1.0,s*.2],.03);b.rod(log,[LOOK.rung,H-.02,s*.2],[.70,H-.02,s*.2],.026);b.rod(log,[LOOK.rung,2.6,s*.2],[.74,2.6,s*.2],.022)}for(let y=RUNG;y<H+.02;y+=RUNG)twig(b,log,[LOOK.rung,y-.018,-.21],[LOOK.rung,y-.018,.21],.018);
  // Boards behind the rail and a hide over the way in: what stops a bullet shows.
  for(const y of [.20,.48,.76]){for(const s of [-1,1]){b.box(deck,1.36,.23,.03,0,H+y,s*.70);b.box(deck,.03,.23,.22,.70,H+y,s*.62)}b.box(deck,.03,.23,1.36,-.70,H+y,0)}
  b.rod(log,[.70,H+.95,-.68],[.70,H+.95,.68],.025);b.box(deck,.02,.90,1.04,.70,H+.49,0);groups.Refuge_Mangrullo=b.done();
  const c=builder();for(const s of [-1,1])for(let i=0;i<24;i++){const z=-1.05+i*.091;twig(c,i%4?thatch:straw,[0,H+2.25,z],[s*1.12,H+1.55,z+(rand()-.5)*.08],.05)}for(const x of [-.62,.62])for(const z of [-.62,.62])c.rod(log,[x,H+.9,z],[x*.98,H+1.75,z*.98],.045);c.rod(log,[0,H+2.2,-1],[0,H+2.2,1],.04);groups.Refuge_Mangrullo2=c.done();
  const d=builder();d.rod(edge,[.52,H+1.95,.45],[.52,H+1.65,.45],.008);d.add(new T.CylinderGeometry(.07,.08,.2,12),lamp,.52,H+1.53,.45);d.add(new T.ConeGeometry(.11,.08,12),edge,.52,H+1.67,.45);d.add(new T.CylinderGeometry(.05,.13,.2,14),brass,-.52,H+1.65,.45);d.rod(edge,[-.52,H+1.56,.45],[-.52,H+.95,.45],.007);groups.Refuge_Mangrullo3=d.done()}
 // The workshop gets a tin roof, then a forge with its anvil.
 {const b=builder(),y0=2.15,y1=2.55;for(const [x,z,h] of [[-1.35,.75,y1],[1.35,.75,y1],[-1.35,-.95,y0],[1.35,-.95,y0]])b.rod(log,[x,0,z],[x,h,z],.05);for(let i=0;i<13;i++)b.box(i%5===2?rust:frame,.245,.03,2.35,-1.45+i*.242,(y0+y1)/2+.03+(i%2)*.02,-.1,-Math.atan2(y1-y0,1.7));b.rod(log,[-1.5,y1-.03,.75],[1.5,y1-.03,.75],.04);b.rod(log,[-1.5,y0-.03,-.95],[1.5,y0-.03,-.95],.04);groups.Refuge_Taller2=b.done();
  const c=builder(),x=-2.05;for(let i=0;i<4;i++)c.box(adobe,.86,.19,.8,x,.10+i*.195,-.35);c.box(edge,.62,.05,.56,x,.80,-.35);for(let i=0;i<14;i++)c.box(i%3?edge:mat(0xd2602a,.7,0),.08,.07,.09,x+(rand()-.5)*.45,.85,-.35+(rand()-.5)*.4,rand(),rand(),0);c.box(rust,.7,.05,.66,x,1.75,-.35);c.box(rust,.24,1.1,.24,x,2.3,-.35);for(const s of [-1,1])c.rod(frame,[x+s*.33,.8,-.62],[x+s*.33,1.75,-.62],.018);
  c.add(new T.CylinderGeometry(.2,.24,.5,14),log,x+.1,.25,.62);c.box(frame,.42,.11,.17,x+.1,.62,.62);c.box(frame,.2,.1,.12,x+.1,.53,.62);c.add(new T.ConeGeometry(.07,.24,10),frame,x+.42,.63,.62,0,0,-Math.PI/2);groups.Refuge_Taller3=c.done()}
 let pad=builder();pad.box(rubber,1.6,.02,1.0,0,.012,0);groups.Refuge_Pad=pad.done();
 return groups;
}
