// Plants and animals of the flooded land. Instanced, built once.
import * as T from 'three';
import {softBox} from './forms.js?v=165';
import * as hulls from './hulls.js?v=165';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
// One normal per place in space: a lump reads as round, not as cut glass.
function soften(g){
 g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,at=new Map(),keys=[];
 for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);keys.push(k);const v=at.get(k)||at.set(k,[0,0,0]).get(k);v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i)}
 for(let i=0;i<p.count;i++){const v=at.get(keys[i]),l=Math.hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}
}
export function builder(){
 const parts=new Map(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
 const o={
  add(m,g){if(g.index){const n=g.toNonIndexed();g.dispose();g=n}if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);return g},
  box(m,w,h,d,x,y,z,rx=0,ry=0,rz=0){const g=softBox(w,h,d),u=g.attributes.uv;for(let i=0;i<u.count;i++){const f=Math.floor(i/4);u.setXY(i,u.getX(i)*(f<2?d:w)*.55,u.getY(i)*(f<2?h:f<4?d:h)*.55)}g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);return o.add(m,g)},
  rod(m,a,b,r=.02,r2=r,n=7){const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p),g=new T.CylinderGeometry(r2,r,v.length(),n);g.applyQuaternion(q.setFromUnitVectors(up,v.clone().normalize()));g.translate(...p.addScaledVector(v,.5).toArray());return o.add(m,g)},
  lump(m,w,h,d,x,y,z,seed=0,rough=.12,detail=2,ry=0){const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),f=1+rough*Math.sin(a*7+b*4+seed)+rough*.7*Math.cos(c*9-a*5-seed*2);p.setXYZ(i,a*f*w/2,b*f*h/2,c*f*d/2)}soften(g);g.rotateY(ry);g.translate(x,y,z);return o.add(m,g)},
  mesh(m,pos,colors){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return o.add(m,g)},
  done(){const group=new T.Group();for(const [m,l] of parts){const g=mergeGeometries(l);l.forEach(x=>x.dispose());if(g)group.add(new T.Mesh(g,m))}return group}
 };return o;
}
export function marshAssets(){
 const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:1,...o}),two={side:T.DoubleSide};
 const trunk=mat(0x8a7a62),frond=mat(0x6f8b57,two),dead=mat(0xa08a5a,two),clay=mat(0x8f5f41),pad=mat(0x5f8a3d,two),flower=mat(0xbfb0dc,two),straw=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}),bark=mat(0x65523e),pink=mat(0xcf7fa6),pink2=mat(0xe0a0bf),far=mat(0x55704a),hide=mat(0x4b4a36,{roughness:.8}),boatWood=mat(0x7a5a3c),hull=mat(0x5d6a58,{roughness:.6,metalness:.3}),iron=mat(0x55625a,{roughness:.55,metalness:.55}),rubber=mat(0x202224,{roughness:.88}),rope=mat(0xa58a5c),plank=mat(0x86694a);
 let s=811;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296,out={};
 // Caranday: a thin ringed trunk and a round head of stiff fans.
 const fans=(b,n,segs,H)=>{for(let i=0;i<n;i++){const a=i*2.399,el=-.55+1.75*(i/n),l=.75+.25*r(),bx=Math.cos(a)*Math.cos(el),bz=Math.sin(a)*Math.cos(el),by=Math.sin(el),c=[bx*l*.85,H+by*l*.85,bz*l*.85];b.rod(frond,[0,H,0],c,.018,.012,4);
   const dir=new T.Vector3(bx,by,bz),side=new T.Vector3(-Math.sin(a),0,Math.cos(a)),up=dir.clone().cross(side),pos=[];
   for(let k=0;k<segs;k++){const t=(k/(segs-1)-.5)*3.5,v=dir.clone().multiplyScalar(Math.cos(t)).addScaledVector(side,Math.sin(t)),L=.78*(1-.16*Math.abs(t)/1.75),w=side.clone().multiplyScalar(Math.cos(t)).addScaledVector(dir,-Math.sin(t)).multiplyScalar(2.9*L/segs*.5),tip=v.clone().multiplyScalar(L).addScaledVector(up,.05).add(new T.Vector3(0,-.16,0)),mid=v.clone().multiplyScalar(L*.55);
    const P=q=>[c[0]+q.x,c[1]+q.y,c[2]+q.z];pos.push(...c,...P(mid.clone().add(w)),...P(mid.clone().sub(w)),...P(mid.clone().sub(w)),...P(mid.clone().add(w)),...P(tip))}
   b.mesh(i<n*.22?dead:frond,pos)}};
 {const b=builder();b.rod(trunk,[0,-.4,0],[.05,3.2,0],.15,.115,9);b.rod(trunk,[.05,3.2,0],[0,6.1,.03],.115,.10,9);for(let i=0;i<9;i++)b.rod(trunk,[.03,.5+i*.62,0],[.03,.56+i*.62,0],.145-.004*i,.14-.004*i,9);fans(b,20,9,6.15);out.Palma=b.done();
  const l=builder();l.rod(trunk,[0,-.4,0],[0,6.1,0],.15,.10,5);fans(l,9,5,6.15);out.Palma_Low=l.done()}
 // Pink trumpet tree: colour accents against so much green.
 {const b=builder();b.rod(bark,[0,-.3,0],[.1,2.4,0],.24,.16,8);for(let i=0;i<7;i++){const a=i*2.399,q=.9+.35*(i%3);b.rod(bark,[.08,1.7+i*.12,0],[Math.cos(a)*q,3.1+(i%3)*.5,Math.sin(a)*q],.09,.03,5);b.lump(i%2?pink:pink2,1.7,1.3,1.6,Math.cos(a)*q,3.5+(i%3)*.5,Math.sin(a)*q,i,.16)}b.lump(pink,1.9,1.4,1.8,0,4.7,0,9,.16);out.Lapacho=b.done()}
 // Anthill of red earth.
 {const b=builder();b.lump(clay,1.15,1.7,1.1,0,.35,0,2,.09);b.lump(clay,.7,1.0,.65,.18,.72,.1,5,.10);out.Tacuru=b.done()}
 // Tall bunch grass, blond at the tips. The far version keeps fewer blades.
 const tuft=(n,H,spread,w,base,tip)=>{const pos=[],col=[],A=new T.Color(base),Z=new T.Color(tip),k=new T.Color();for(let i=0;i<n;i++){const a=r()*6.283,q=Math.sqrt(r())*spread,x=Math.cos(a)*q,z=Math.sin(a)*q,h=H*(.6+.4*r()),b=r()*6.283,lean=.16+.34*r(),dx=Math.cos(b)*w,dz=Math.sin(b)*w,mx=x+Math.cos(a)*lean*.35*h,mz=z+Math.sin(a)*lean*.35*h,tx=x+Math.cos(a)*lean*h,tz=z+Math.sin(a)*lean*h;
   pos.push(x-dx,0,z-dz,x+dx,0,z+dz,mx,h*.62,mz, mx-dx*.8,h*.55,mz-dz*.8,mx+dx*.8,h*.55,mz+dz*.8,tx,h,tz);const m=k.copy(A).lerp(Z,.55).toArray(),a0=A.toArray(),z0=Z.toArray();col.push(...a0,...a0,...m,...m,...m,...z0)}
  const b=builder();b.mesh(straw,pos,col);return b.done()};
 out.Pajonal=tuft(34,1.05,.62,.022,0x6d7036,0xd8c67e);out.Pajonal_Low=tuft(9,1.05,.62,.055,0x6d7036,0xd8c67e);
 out.Juncal=tuft(46,2.15,.85,.022,0x3f5a2c,0x9fae58);out.Juncal_Low=tuft(12,2.15,.85,.055,0x3f5a2c,0x9fae58);
 // Water hyacinth: a raft of round leaves with lilac spikes.
 {const b=builder(),leaf=(x,y,z,q,t,m=pad)=>{const g=new T.CircleGeometry(q,6);g.rotateX(-Math.PI/2+t);g.rotateY(r()*6.283);g.translate(x,y,z);b.add(m,g)};for(let i=0;i<46;i++){const a=r()*6.283,q=Math.sqrt(r())*1.15;leaf(Math.cos(a)*q,.03+r()*.10,Math.sin(a)*q,.11+r()*.09,.5*r())}for(let i=0;i<5;i++){const a=r()*6.283,q=r()*.95,x=Math.cos(a)*q,z=Math.sin(a)*q;b.rod(pad,[x,0,z],[x,.24,z],.012,.01,4);b.lump(flower,.075,.15,.075,x,.27,z,i,.2,1)}out.Camalote=b.done();
  const l=builder();for(let i=0;i<9;i++){const a=i*2.4,q=Math.sqrt(i/9)*1.0,g=new T.CircleGeometry(.36,5);g.rotateX(-Math.PI/2);g.translate(Math.cos(a)*q,.05,Math.sin(a)*q);l.add(pad,g)}out.Camalote_Low=l.done()}
 // Caiman basking half under water.
 {const b=builder();b.lump(hide,.42,.26,1.15,0,.06,0,1,.05);b.lump(hide,.26,.16,.5,0,.09,-.72,2,.04);b.lump(hide,.17,.09,.42,0,.07,-1.05,3,.04);for(const q of [-1,1])b.lump(hide,.07,.08,.08,q*.08,.19,-.62,4,.02,1);b.rod(hide,[0,.05,.45],[.16,.02,1.45],.13,.02,6);for(let i=0;i<9;i++)for(const q of [-1,1])b.box(hide,.03,.06,.07,q*.07,.19-.005*i,-.35+i*.12);out.Yacare=b.done()}
 // The canoe and the invaders' launch.
 // Skin outside, skin inside down to the closed floor, a rail that caps both and
 // a plate at the stern: nothing to look through from any side.
 const boat=(b,m,s,trim)=>{
  const NT=30,NA=11,tAt=i=>-1+2*(1-Math.pow(1-i/NT,1.5)),grid=(f,flip)=>{const p=[],uv=[],ix=[];for(let i=0;i<=NT;i++)for(let j=0;j<=NA*2;j++){const a=j/NA-1,q=f(tAt(i),Math.abs(a));p.push((a<0?-1:1)*q[0],q[1],q[2]);uv.push(q[2]*.55,a*s.W)}
   for(let i=0;i<NT;i++)for(let j=0;j<NA*2;j++){const a=i*(NA*2+1)+j,c=a+NA*2+1;ix.push(...(flip?[a,a+1,c,a+1,c+1,c]:[a,c,a+1,a+1,c,c+1]))}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();b.add(m,g)};
  grid((t,a)=>hulls.skin(s,t,a));grid((t,a)=>hulls.skin(s,t,a,s.wall),true);
  // The floor joins both inner sides.
  {const p=[];for(let i=0;i<NT;i++){const A=hulls.skin(s,tAt(i),0,s.wall),C=hulls.skin(s,tAt(i+1),0,s.wall);p.push(-A[0],A[1],A[2],A[0],A[1],A[2],C[0],C[1],C[2],-A[0],A[1],A[2],C[0],C[1],C[2],-C[0],C[1],C[2])}b.mesh(m,p)}
  // Stern plate with its thickness.
  {const p=[],z=s.L/2;for(let j=0;j<NA;j++){const A=hulls.skin(s,-1,j/NA),C=hulls.skin(s,-1,(j+1)/NA);for(const Z of [z,z-s.wall])p.push(-A[0],A[1],Z,A[0],A[1],Z,C[0],C[1],Z,-A[0],A[1],Z,C[0],C[1],Z,-C[0],C[1],Z)}b.mesh(m,p)}
  // Rail: a rounded strip along both sides, across the stern and round the bow.
  const at=(t,q)=>{const e=hulls.skin(s,t,1);return new T.Vector3(q*Math.max(.012,e[0]-s.wall*.45),e[1],e[2])},r=s.wall*.78,line=[];for(let i=0;i<=NT;i++)line.push(at(tAt(i),-1));for(let i=NT;i>=0;i--)line.push(at(tAt(i),1));
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(line,true),150,r,8,true);b.add(trim,g);
  return (y,z)=>Math.max(0,hulls.widthAt(s,-2*z/s.L,y)-s.wall)};
 for(const m of [boatWood,hull])m.side=T.DoubleSide;
 {const b=builder(),s=hulls.shapes.Bote,wide=boat(b,boatWood,s,plank);
  // Seats let into the sides, floor boards and ribs.
  for(const z of [-.7,.5])b.box(plank,2*wide(.33,z)+.02,.035,.22,0,.33,z);
  for(const x of [-.27,-.135,0,.135,.27])b.box(plank,.122,.016,x?2.05:2.5,x,.054,.12);
  for(const z of [-1.15,-.72,-.28,.16,.60,1.04,1.45])for(const q of [-1,1]){let was=null;for(let i=0;i<=7;i++){const a=hulls.skin(s,-2*z/s.L,.12+i/7*.86,s.wall+.006),c=[q*a[0],a[1],z];if(was)b.rod(plank,was,c,.013,.013,6);was=c}}
  const e=hulls.skin(s,.95,1);b.box(plank,.13,.025,.20,0,e[1]-.02,e[2]+.10);b.rod(iron,[0,e[1]-.06,e[2]+.02],[0,e[1]-.06,e[2]-.10],.010,.010,7);out.Bote=b.done()}
 {const b=builder(),s=hulls.shapes.Lancha,wide=boat(b,hull,s,rubber);
  const steel=mat(0x7d827c,{roughness:.42,metalness:.7}),black=mat(0x1d2022,{roughness:.45,metalness:.25}),cloth=mat(0x6e6a48,{roughness:.98,side:T.DoubleSide}),fuel=mat(0x9a3324,{name:'nafta',roughness:.55,metalness:.3}),glass=mat(0x9fc6c6,{roughness:.12,metalness:.1,transparent:true,opacity:.34,side:T.DoubleSide}),lamp=mat(0xf4ecd0,{roughness:.2,emissive:0x5a5238});
  const pipe=(m,pts,r=.022)=>b.add(m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',.12),pts.length*10,r,12,false));
  const slab=(m,pts,w,x,bevel=.018)=>{const q=new T.Shape(pts.map(([z,y])=>new T.Vector2(z,y))),g=new T.ExtrudeGeometry(q,{depth:w-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:8});g.translate(0,0,-(w-2*bevel)/2);g.rotateY(-Math.PI/2);g.translate(x,0,0);b.add(m,g)};
  const drum=(m,r,h,x,y,z)=>{const p=[[0,0],[r-.02,0],[r,.02],[r,h*.32],[r+.012,h*.335],[r,h*.35],[r,h*.65],[r+.012,h*.665],[r,h*.68],[r,h-.02],[r-.02,h],[r-.03,h-.012],[0,h-.012]].map(q=>new T.Vector2(...q)),g=new T.LatheGeometry(p,28);g.translate(x,y,z);b.add(m,g)};
  // A soft-cornered block: one smooth skin, no flat faces.
  const shell=(m,w,h,d,x,y,z,tilt=0,e=.42)=>{const g=new T.SphereGeometry(1,40,26),p=g.attributes.position,k=v=>Math.sign(v)*Math.pow(Math.abs(v),e);for(let i=0;i<p.count;i++)p.setXYZ(i,k(p.getX(i))*w/2,k(p.getY(i))*h/2,k(p.getZ(i))*d/2);g.computeVertexNormals();g.rotateX(tilt);g.translate(x,y,z);b.add(m,g)};
  // Dark band along the water and a welded rib line under the rail.
  for(const q of [-1,1]){const line=(y,t0,t1,out)=>Array.from({length:15},(_,i)=>{const t=t0+(t1-t0)*i/14;return [q*(hulls.widthAt(s,t,y+.10*Math.max(0,t))+out),y+.10*Math.max(0,t),-t*s.L/2]});pipe(black,line(.30,-.97,.80,.004),.030);pipe(steel,line(.62,-.97,.86,.004),.016)}
  // Aluminium deck boards.
  for(let i=0;i<13;i++){const z=-1.9+i*.36,w=2*wide(.24,z)-.02;if(w>.2)b.box(steel,w,.014,.33,0,.206,z)}
  // Console with a slanted face, screen, wheel and throttle.
  slab(hull,[[-.18,.20],[.34,.20],[.34,1.02],[.16,1.18],[-.10,1.18],[-.18,1.02]],.86,0,.03);
  slab(black,[[.17,1.15],[.35,1.00],[.37,1.03],[.19,1.18]],.70,0,.008);
  b.mesh(glass,[-.42,1.18,-.10,.42,1.18,-.10,.36,1.62,.06, -.42,1.18,-.10,.36,1.62,.06,-.36,1.62,.06]);pipe(black,[[-.43,1.17,-.10],[-.37,1.63,.06],[.37,1.63,.06],[.43,1.17,-.10]],.014);
  {const g=new T.TorusGeometry(.17,.016,10,32);g.rotateX(-.55);g.translate(0,1.16,.47);b.add(black,g);for(let i=0;i<3;i++){const a=i*2.094+.5,x=Math.cos(a)*.16,y=Math.sin(a)*.16;b.rod(steel,[0,1.16,.47],[x,1.16+y*.853,.47+y*.523],.009,.009,8)}b.rod(steel,[0,1.10,.34],[0,1.16,.47],.018,.018,10)}
  b.rod(steel,[.30,1.06,.34],[.30,1.24,.42],.012,.012,8);b.add(fuel,new T.SphereGeometry(.026,14,10).translate(.30,1.25,.425));
  // Canvas top on bent pipe.
  for(const z of [-.30,1.32])pipe(steel,[[-.86,.78,z],[-.84,1.6,z],[-.74,2.20,z],[0,2.30,z],[.74,2.20,z],[.84,1.6,z],[.86,.78,z]],.021);for(const q of [-1,1])pipe(steel,[[q*.74,2.20,-.30],[q*.74,2.20,1.32]],.017);
  {const p=[],h=(x,z)=>2.235+.085*(1-(x/.82)**2)-.035*Math.sin(Math.PI*(z+.42)/1.86),n=14,k=10;for(let i=0;i<n;i++)for(let j=0;j<k;j++){const x0=-.82+1.64*i/n,x1=-.82+1.64*(i+1)/n,z0=-.42+1.86*j/k,z1=-.42+1.86*(j+1)/k;p.push(x0,h(x0,z0),z0,x0,h(x0,z1),z1,x1,h(x1,z1),z1,x0,h(x0,z0),z0,x1,h(x1,z1),z1,x1,h(x1,z0),z0)}b.mesh(cloth,p);for(const q of [-1,1]){const e=[];for(let j=0;j<k;j++){const z0=-.42+1.86*j/k,z1=-.42+1.86*(j+1)/k,y0=h(.82,z0),y1=h(.82,z1);e.push(q*.82,y0,z0,q*.835,y0-.14,z0,q*.835,y1-.14,z1,q*.82,y0,z0,q*.835,y1-.14,z1,q*.82,y1,z1)}b.mesh(cloth,e)}}
  // Searchlight and whip antenna on top.
  b.rod(black,[0,2.31,-.28],[0,2.40,-.28],.018,.018,10);b.rod(black,[0,2.46,-.18],[0,2.46,-.40],.075,.10,20);b.add(lamp,new T.CircleGeometry(.092,24).rotateY(Math.PI).translate(0,2.46,-.402));b.rod(black,[.70,2.22,1.25],[.78,3.55,1.45],.009,.004,8);
  // Bow plate with a sight slot, on two struts.
  {const q=new T.Shape();q.moveTo(-.44,.0);q.lineTo(.44,0);q.lineTo(.50,.42);q.quadraticCurveTo(.48,.56,.34,.58);q.lineTo(-.34,.58);q.quadraticCurveTo(-.48,.56,-.50,.42);q.closePath();const g=new T.ExtrudeGeometry(q,{depth:.018,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:10});g.rotateX(-.20);g.translate(0,.62,-1.98);b.add(hull,g);for(const x of [-.30,.30])b.rod(steel,[x,.24,-1.62],[x,.95,-1.93],.018,.018,10);for(const x of [-.38,-.13,.13,.38])for(const y of [.06,.50])b.add(steel,new T.SphereGeometry(.012,8,6).translate(x,.62+y*.98,-1.965+y*.2))}
  // Hand rails along both sides of the bow.
  for(const q of [-1,1]){const at=(t,up)=>{const e=hulls.skin(s,t,1);return [q*(e[0]-.05),e[1]+up,e[2]]};pipe(steel,[at(.20,0),at(.24,.20),at(.50,.23),at(.72,.22),at(.80,.0)],.013)}
  // Fuel drum, jerrycans, ammunition boxes and a coil of rope.
  drum(fuel,.27,.82,.40,.21,1.95);b.rod(black,[.40,1.02,1.95],[.40,1.06,1.95],.035,.035,14);pipe(black,[[.40,1.05,1.95],[.30,1.12,2.25],[.10,.80,2.65],[.05,.72,2.95]],.014);
  for(const z of [1.72,1.98])slab(cloth,[[z-.09,.21],[z+.09,.21],[z+.09,.58],[z+.05,.64],[z-.05,.64],[z-.09,.58]],.34,-.46,.02);
  for(const [x,y,z] of [[-.40,.21,-.95],[-.40,.41,-.93]]){slab(hull,[[z-.21,y],[z+.21,y],[z+.21,y+.18],[z-.21,y+.18]],.30,x,.012);b.box(steel,.06,.05,.012,x,y+.13,z+.215)}
  for(let i=0;i<4;i++){const g=new T.TorusGeometry(.17-.012*i,.016,8,26);g.rotateX(Math.PI/2);g.translate(.42,.23+i*.028,-1.05);b.add(rope,g)}
  // Old tyres as fenders.
  for(const q of [-1,1])for(const z of [-.55,1.25]){const g=new T.TorusGeometry(.17,.062,12,26),x=hulls.widthAt(s,-2*z/s.L,.55)+.035;g.rotateY(Math.PI/2);g.translate(q*x,.52,z);b.add(rubber,g);b.rod(rope,[q*x,.68,z],[q*(x-.05),.88,z],.008,.008,6)}
  // Two outboards: rounded cowl, leg, plate and propeller.
  for(const x of [-.36,.36]){shell(black,.34,.50,.58,x,1.01,3.24,-.10);shell(steel,.352,.05,.592,x,.93,3.24,-.10);
   slab(black,[[3.12,-.22],[3.34,-.22],[3.38,.78],[3.10,.78]],.12,x,.02);slab(black,[[3.05,.02],[3.55,.02],[3.55,.045],[3.05,.045]],.24,x,.006);b.rod(black,[x,-.12,3.02],[x,-.12,3.46],.028,.055,16);
   for(let i=0;i<3;i++){const g=new T.SphereGeometry(1,12,8);g.scale(.045,.10,.012);g.rotateY(.5);g.translate(0,.09,0);g.rotateZ(i*2.094);g.translate(x,-.12,3.50);b.add(steel,g)}slab(steel,[[2.92,.45],[3.10,.45],[3.10,.92],[2.92,.92]],.22,x,.01)}
  out.Lancha=b.done()}
 // Bailey-type truss panel, 5.5 m long, along x.
 {const b=builder(),L=5.5,h=1.12;for(const y of [.06,h])b.box(iron,L,.10,.10,0,y,0);for(let i=0;i<=4;i++)b.box(iron,.07,h,.08,-L/2+i*L/4,h/2,0);for(let i=0;i<4;i++){const x=-L/2+i*L/4,k=i%2;b.rod(iron,[x,k?h:.06,0],[x+L/4,k?.06:h,0],.03,.03,5)}for(let i=0;i<4;i++)b.box(iron,.09,.09,.5,-L/2+(i+.5)*L/4,-.02,0);out.Puente_Panel=b.done()}
 return out;
}
