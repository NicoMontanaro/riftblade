// Shapes with an edge that catches the light. Nothing made by hand has a razor
// corner: a board is worn, a kerb is chipped, a roof is a row of curved tiles.
// The collision boxes stay as they are; this is only what one sees.
import * as T from 'three';
// Same layout as BoxGeometry (six faces of four corners, same uv), with every
// edge taken off. The normals blend from face to face, so it reads as rounded.
const joins=(()=>{
 const g=new T.BoxGeometry(2,2,2),p=g.attributes.position,n=g.attributes.normal,by=new Map(),tri=[];
 for(let i=0;i<24;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(Math.sign).join();by.has(k)||by.set(k,[]);by.get(k).push(i)}
 const N=i=>new T.Vector3().fromBufferAttribute(n,i),P=i=>new T.Vector3().fromBufferAttribute(p,i).addScaledVector(N(i),.3),out=new T.Vector3();
 const put=(a,b,c)=>{const A=P(a),q=P(b).sub(A).cross(P(c).sub(A));out.copy(N(a)).add(N(b)).add(N(c));q.dot(out)>0?tri.push(a,b,c):tri.push(a,c,b)};
 const corners=[...by.entries()];for(const [,l] of corners)put(...l);
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const a=corners[i][0].split(',').map(Number),b=corners[j][0].split(',').map(Number);if(a.filter((v,k)=>v!==b[k]).length!==1)continue;
  const axis=a.findIndex((v,k)=>v!==b[k]),side=q=>['X','Y','Z'].findIndex(c=>Math.abs(n['get'+c](q))>.5),A=corners[i][1].filter(q=>side(q)!==axis),B=corners[j][1].filter(q=>side(q)!==axis).sort((q,r)=>side(q)-side(r));A.sort((q,r)=>side(q)-side(r));put(A[0],A[1],B[0]);put(A[1],B[1],B[0])}
 return [...g.index.array,...tri];
})();
export const edgeOf=(w,h,d)=>Math.min(.045,Math.min(w,h,d)*.24);
export function softBox(w,h,d,r=edgeOf(w,h,d)){
 const g=new T.BoxGeometry(w,h,d);if(!(r>.004))return g;const p=g.attributes.position,n=g.attributes.normal;
 for(let i=0;i<24;i++){const f=(v,k)=>Math.abs(k)>.5?v:v-Math.sign(v)*r;p.setXYZ(i,f(p.getX(i),n.getX(i)),f(p.getY(i),n.getY(i)),f(p.getZ(i),n.getZ(i)))}
 g.setIndex(joins);return g;
}
// The slopes of a roof. r runs along the ridge, s across it, from the eave (0)
// to the ridge (1). Tiles overlap row by row; sheets run straight down.
export function roofSkin(b,at,{R,S,e,hi,t}){
 const tile=b.m==='tile',pos=[],uv=[],idx=[],L=R*2,run=Math.hypot(S,hi-e),pitch=tile?.27:.19,waves=Math.max(4,Math.round(L/pitch)),per=tile?4:3,cols=waves*per,rows=tile?Math.max(3,Math.round(run/.42)):1;
 const seed=Math.sin(b.x*12.9+b.z*78.2)*43758.5,rnd=(i,j)=>{const v=Math.sin(i*127.1+j*311.7+seed)*43758.5;return v-Math.floor(v)},sag=tile?Math.min(.09,L*.006):0;
 const ny=S/run,ns=(hi-e)/run;
 for(const k of [1,-1])for(let j=0;j<rows;j++){const base=pos.length/3;
  for(const q of [0,1])for(let i=0;i<=cols;i++){
   const u=i/cols,w=(i%per)/per,crown=tile?Math.sin(Math.PI*w)**.8*.062:.5*(1-Math.cos(2*Math.PI*w))*.032,f=Math.min(1,(j+q)/rows),jog=tile?(q?-.004:.026)+(rnd(Math.floor(i/per),j)-.5)*.016:0;
   const up=t+crown+jog,x=-R+L*u,y=e+(hi-e)*f-sag*Math.sin(Math.PI*u)*f,s=k*S*(1-f);
   pos.push(...at(x,y+up*ny,s+k*up*ns));uv.push(x*.55,f*run*.55)}
  const n=cols+1,front=k>0;for(let i=0;i<cols;i++){const a=base+i,c=a+n;front?idx.push(a,a+1,c,a+1,c+1,c):idx.push(a,c,a+1,a+1,c,c+1)}}
 // Underneath, the boards the rows lie on: nobody sees the sky between two tiles.
 for(const k of [1,-1]){const base=pos.length/3,n=8;for(const f of [0,1])for(let i=0;i<=n;i++){const u=i/n,up=t-.022,x=-R+L*u,y=e+(hi-e)*f-sag*Math.sin(Math.PI*u)*f;pos.push(...at(x,y+up*ny,k*S*(1-f)+k*up*ns));uv.push(x*.55,f*run*.55)}
  for(let i=0;i<n;i++){const p=base+i,c=p+n+1;k>0?idx.push(p,p+1,c,p+1,c+1,c):idx.push(p,c,p+1,p+1,c,c+1)}}
 // The ridge: caps that ride one over the other.
 const caps=Math.max(3,Math.round(L/(tile?.44:1.9))),arc=6;
 for(let i=0;i<caps;i++){const base=pos.length/3,rad=tile?.15:.13;for(const q of [0,1])for(let a=0;a<=arc;a++){const g=Math.PI*a/arc,u=(i+q*1.12)/caps,x=Math.min(R+.02,-R+L*u),r=rad+(q?0:.022);pos.push(...at(x,hi+t*.55-sag*Math.sin(Math.PI*Math.min(1,u))+Math.sin(g)*r*(tile?1:.5),Math.cos(g)*r*1.15));uv.push(x*.55,a*.05)}
  for(let a=0;a<arc;a++){const p=base+a,c=p+arc+1;idx.push(p,p+1,c,p+1,c+1,c)}}
 return {pos,uv,idx};
}
// Earth thrown out of a trench: steep against the planks, spilling away outside,
// never two metres alike. b.mound is the side it spills to.
export function mound(b){
 const long=b.w>b.d,L=(long?b.w:b.d)/2,out=b.mound,low=-b.y,n=Math.max(6,Math.round(L*2/.55)),pos=[],uv=[],idx=[];
 const cut=[[-.5,-b.h/2-low,0],[-.5,.33,.2],[-.36,.44,.6],[0,.49,1],[.36,.41,1],[.78,.21,1],[1.2,.03,1],[1.5,-.08,.6]],rnd=(i,j)=>{const v=Math.sin(i*91.7+j*47.3+b.x*3.1+b.z*7.7)*43758.5;return v-Math.floor(v)-.5};
 for(let i=0;i<=n;i++){const u=-L+2*L*i/n,end=Math.min(1,Math.min(i,n-i)/2+.12);let run=0;
  cut.forEach(([o,y,k],j)=>{const y1=y>0?y*end+rnd(i,j)*.13*k*end:y,o1=(o+rnd(i,j+9)*.22*k)*out,p=long?[u+rnd(i,j+20)*.12*k,low+y1,o1]:[o1,low+y1,u+rnd(i,j+20)*.12*k];pos.push(...p);if(j)run+=Math.hypot(o-cut[j-1][0],y-cut[j-1][1]);uv.push(u*.55,run*.55)})}
 const m=cut.length,flip=(out>0)===long;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=i*m+j,c=a+m;flip?idx.push(a,a+1,c,a+1,c+1,c):idx.push(a,c,a+1,a+1,c,c+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
// Trodden ground: it frays into the grass instead of ending in a ruled line.
export const frays=b=>/^(trail|gravel|soil|cobble|asphalt|paving)$/.test(b.m)&&b.h<.09&&b.w>1.8&&b.d>1.8&&b.y>-.1&&b.y<.05&&!b.ry&&!b.shape;
export function patch(b){
 const X=b.w/2,Z=b.d/2,far={trail:.95,gravel:1,soil:1.1,cobble:.16,asphalt:.14,paving:.06}[b.m],hash=(i)=>{const v=Math.sin(i*127.1+b.x*31.7+b.z*17.3)*43758.5;return v-Math.floor(v)},top=b.h/2+hash(3)*.004,ring=[];
 const side=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.max(2,Math.round(L/.7));for(let i=0;i<n;i++)ring.push([ax+(bx-ax)*i/n,az+(bz-az)*i/n])};
 side(-X,-Z,X,-Z);side(X,-Z,X,Z);side(X,Z,-X,Z);side(-X,Z,-X,-Z);
 const pos=[],uv=[],idx=[],put=(x,y,z)=>{pos.push(x,y,z);uv.push((x+X)*.55,(z+Z)*.55)},n=ring.length,step=ring.map(([x,z],i)=>{const l=Math.hypot(x,z)||1,nx=Math.abs(x)>=X-.001?Math.sign(x):0,nz=Math.abs(z)>=Z-.001?Math.sign(z):0,q=far*(.12+.88*(.6*hash(i*.5|0)+.4*hash(i+400)));return [x+nx*q,z+nz*q]});
 for(const [x,z] of [[-X,-Z],[X,-Z],[X,Z],[-X,Z]])put(x,top,z);idx.push(0,3,1,1,3,2);
 const a=pos.length/3;for(const [x,z] of ring)put(x,top,z);const c=pos.length/3;for(const [x,z] of step)put(x,-.012-b.y,z);
 for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(a+i,a+j,c+i,a+j,c+j,c+i)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((v,i)=>i%3===1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 // Counter-clockwise from above.
 const P=i=>[pos[i*3],pos[i*3+2]];for(let i=0;i<idx.length;i+=3){const [p,q,r]=[P(idx[i]),P(idx[i+1]),P(idx[i+2])];if((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])>0)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]]}
 g.setIndex(idx);return g;
}
// Pressed straw: short stalks lying every way, drawn once.
let stalks=null;
export function strawMap(){
 if(stalks)return stalks;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#8f7638';g.fillRect(0,0,256,256);
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,tones=['#d8bf77','#c4a659','#a88a43','#e6d192','#7a6330','#5f4c25'];
 for(let i=0;i<2600;i++){const x=r()*256,y=r()*256,a=(r()-.5)*(i%5?.7:2.6),l=8+r()*24;g.strokeStyle=tones[Math.floor(r()*6)];g.globalAlpha=.55+r()*.4;g.lineWidth=.8+r()*1.5;for(const [ox,oy] of [[0,0],[-256,0],[0,-256]]){g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(a)*l,y+oy+Math.sin(a)*l);g.stroke()}}
 g.globalAlpha=1;stalks=new T.CanvasTexture(c);stalks.colorSpace=T.SRGBColorSpace;stalks.wrapS=stalks.wrapT=T.RepeatWrapping;stalks.anisotropy=4;return stalks;
}

// A photograph made to repeat without a seam and without mirroring it: each
// border fades into what lies on the other side.
export function seamless(image){
 const W=image.width,H=image.height;let from=image;
 for(const across of [true,false]){
  const make=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},out=make(),over=make(),g=out.getContext('2d'),q=over.getContext('2d');g.drawImage(from,0,0,W,H);
  const X=across?W/2:0,Y=across?0:H/2;for(const s of [0,1])q.drawImage(from,s*W*(across?1:0)-X,s*H*(across?0:1)-Y,W,H);
  const m=q.createLinearGradient(0,0,across?W:0,across?0:H);for(const [at,a] of [[0,1],[.06,.9],[.24,0],[.76,0],[.94,.9],[1,1]])m.addColorStop(at,`rgba(0,0,0,${a})`);
  q.globalCompositeOperation='destination-in';q.fillStyle=m;q.fillRect(0,0,W,H);g.drawImage(over,0,0);from=out;
 }
 return from;
}
