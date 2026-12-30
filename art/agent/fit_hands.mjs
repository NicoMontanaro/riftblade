// Closes every finger until it touches the surface of each weapon.
// usage: node fit_hands.mjs   (prints the poses used by dist/extraction/hands.js)
import {readFileSync} from 'node:fs';import {registerHooks} from 'node:module';
const D=new URL('../../dist/',import.meta.url);
registerHooks({resolve(n,c,x){return n==='three'?{url:new URL('vendor/three.module.js',D).href,shortCircuit:true}:x(n,c)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:4,height:4,close(){}});
const V=(readFileSync(new URL('index.html',D),'utf8').match(/hud\.css\?v=(\d+)/)||[])[1],mod=f=>import(new URL('extraction/'+f+'.js?v='+V,D).href);
const T=await import('three'),{GLTFLoader}=await import(new URL('vendor/GLTFLoader.js',D).href);
const load=async f=>{const b=readFileSync(new URL('extraction/'+f+'.glb',D));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene};
const A=await mod('agent'),H=await mod('hands'),F=await mod('field-design');
A.setAgent(await load('agent/agent'),null);F.setGuns(await load('armas'));
export function triangles(group){const out=[];group.updateMatrixWorld(true);group.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position,ix=m.geometry.index;for(let i=0;i<(ix?ix.count:p.count);i+=3)out.push(new T.Triangle(...[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,ix?ix.getX(i+k):i+k).applyMatrix4(m.matrixWorld))))});return out}
const c=new T.Vector3();
// Distance to the weapon on a grid, negative inside. Outside is whatever a
// flood from the border reaches, so open or overlapping meshes are no problem.
export function field(tris,center,half=.17,cell=.005){
 const n=Math.round(half*2/cell)+1,D=new Float32Array(n**3).fill(.03),lo=center.clone().addScalar(-half),p=new T.Vector3(),id=(i,j,k)=>i+n*(j+n*k),pad=.03;
 for(const t of tris){const b=new T.Box3().setFromPoints([t.a,t.b,t.c]).expandByScalar(pad).min.sub(lo).divideScalar(cell),e=new T.Box3().setFromPoints([t.a,t.b,t.c]).expandByScalar(pad).max.sub(lo).divideScalar(cell);
  const r=(a,z)=>[Math.max(0,Math.ceil(a)),Math.min(n-1,Math.floor(z))],[x0,x1]=r(b.x,e.x),[y0,y1]=r(b.y,e.y),[z0,z1]=r(b.z,e.z);
  for(let k=z0;k<=z1;k++)for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){p.set(i,j,k).multiplyScalar(cell).add(lo);t.closestPointToPoint(p,c);const d=c.distanceTo(p),q=id(i,j,k);if(d<D[q])D[q]=d}}
 const seen=new Uint8Array(n**3),st=[0];seen[0]=1;while(st.length){const q=st.pop(),i=q%n,j=Math.floor(q/n)%n,k=Math.floor(q/n/n);for(const [a,b,e] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const x=i+a,y=j+b,z=k+e;if(x<0||y<0||z<0||x>=n||y>=n||z>=n)continue;const w=id(x,y,z);if(!seen[w]&&D[w]>cell*.62){seen[w]=1;st.push(w)}}}
 for(let q=0;q<D.length;q++)if(!seen[q]&&D[q]>cell*.62)D[q]*=-1;
 return v=>{const x=(v.x-lo.x)/cell,y=(v.y-lo.y)/cell,z=(v.z-lo.z)/cell,i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);if(i<0||j<0||k<0||i>=n-1||j>=n-1||k>=n-1)return .03;const a=x-i,b=y-j,e=z-k;let s=0;for(let h=0;h<8;h++)s+=D[id(i+(h&1),j+(h>>1&1),k+(h>>2))]*(h&1?a:1-a)*(h>>1&1?b:1-b)*(h>>2?e:1-e);return s};
}
const R=[0,.0095,.0082,.0085,.0080,.0070],most=[[1.0,.55,.7,.75],[1.35,1.6,.9]],spread=[-.35,-.10,.05,.05];
const rig={};for(const side of ['L','R']){
 const o=A.assembleAgent({look:{}}),h=o.joints['hand'+side];h.removeFromParent();h.position.set(0,0,0);h.updateMatrixWorld(true);
 // Skin of the bare palm, in the frame of the hand.
 const g=o.worn.get('body_hands').geometry,at=A.boneAt('hand'+side),names=o.skeleton.bones.map(b=>b.name),me=names.indexOf('hand'+side),P=g.attributes.position,J=g.attributes.skinIndex,W=g.attributes.skinWeight,skin=[];
 for(let i=0;i<P.count;i+=3){let w=0;for(let k=0;k<4;k++)if(J.array[i*4+k]===me)w+=W.getComponent(i,k);if(w>.75){const v=new T.Vector3().fromBufferAttribute(P,i).sub(at);if(v.y<-.02)skin.push(v)}}
 rig[side]={o,h,skin};
}
const M=new T.Matrix4(),one=new T.Vector3(1,1,1),v=new T.Vector3(),tmp=new T.Vector3();
let bend=.012;
export function close(side,wrist,turn,sdf,index=null){
 const {o,h,skin}=rig[side];M.compose(wrist,turn,one);const pose=[...spread,...H.handPoses.open.slice(4)].map((x,i)=>i<4?x:x*.6);let inside=0,touch=9;
 for(const p of skin){const d=sdf(v.copy(p).applyMatrix4(M));if(d<0)inside=Math.max(inside,-d);touch=Math.min(touch,d)}
 const chain=f=>{const L=[1,2,3].map(n=>o.joints[`f${f}${n}${side}`]);for(let n=1;n<4;n++)H.phalanx(side,f,n,pose,L[n-1].quaternion);L[0].updateMatrixWorld(true);const a=L.map(b=>new T.Vector3().setFromMatrixPosition(b.matrixWorld).applyMatrix4(M));a.push(tmp.copy(L[2].position).multiplyScalar(f===1?.80:.85).applyMatrix4(L[2].matrixWorld).applyMatrix4(M).clone());return a};
 const gap=(a,f,n)=>{let d=9;for(const t of [.3,.65,1])d=Math.min(d,sdf(v.copy(a[n]).lerp(a[n+1],t)));return d-R[f]};
 const gaps=[];let bad=0;
 for(let f=1;f<6;f++){const at=f===1?0:4+(f-2)*3,rows=f===1?[[0,1],[2],[3]]:[[0],[1],[2]],lim=f===1?most[0]:most[1];
  if(f===2&&index)index.forEach((x,i)=>pose[at+i]=x);
  let a=chain(f);const start=[0,1,2].map(n=>gap(a,f,n));bad+=start.reduce((s,d)=>s+Math.max(0,-d-.001),0)+Math.max(0,R[f]*.8-sdf(a[0]));
  if(!(f===2&&index)){const free=[true,true,true];for(let step=0;step<50&&free.some(Boolean);step++)for(let n=0;n<3;n++){if(!free[n])continue;const old=rows[n].map(i=>pose[at+i]);rows[n].forEach(i=>pose[at+i]=Math.min(lim[i],pose[at+i]+lim[i]/40));a=chain(f);
   let hit=false;for(let k=n;k<3;k++)hit||=gap(a,f,k)<Math.min(0,start[k]);if(hit){rows[n].forEach((i,k)=>pose[at+i]=old[k]);free[n]=false}else if(rows[n].every(i=>pose[at+i]>=lim[i]-1e-6))free[n]=false}}
  a=chain(f);gaps.push([0,1,2].map(n=>gap(a,f,n)));
 }
 const wrap=gaps.map((g,i)=>g.reduce((s,d)=>s+Math.min(.03,Math.max(0,d)),0)/3*(i===0?.5:i===1&&index?.35:1));
 return {pose:pose.map(x=>+x.toFixed(2)),inside,touch,bad,gaps:gaps.map(g=>g.map(d=>Math.round(d*1000))),cost:inside*8+Math.max(0,touch-.001)*2+bad*6+wrap.reduce((a,b)=>a+b,0)+[3,4,5].reduce((s,f)=>s+Math.max(0,1.05-pose[5+(f-2)*3])*bend+Math.max(0,.55-pose[4+(f-2)*3])*bend,0)+Math.max(0,.55-pose[0])*bend*4};
}
let seed=7;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2147483648-1;
export function search(side,grip,turn0,sdf,{index=null,n=1600,move=.035,rot=.35,free=1}={}){
 const e=new T.Euler(),t=new T.Quaternion(),w=new T.Vector3(),g=new T.Vector3(),palm=new T.Vector3(side==='L'?.030:-.030,-.079,.006);let best=null;
 const run=x=>{t.setFromEuler(e.set(x[3],x[4],x[5])).premultiply(turn0);g.set(x[0],x[1],x[2]).add(grip);w.copy(palm).applyQuaternion(t).negate().add(g);const r=close(side,w,t,sdf,index);r.cost+=free*(Math.hypot(x[0],x[1],x[2])*.12+Math.hypot(x[3],x[4],x[5])*.012);r.x=x;r.turn=t.toArray().map(q=>+q.toFixed(4));r.offset=x.slice(0,3).map(q=>+q.toFixed(4));if(!best||r.cost<best.cost)best=r};
 run([0,0,0,0,0,0]);const first=best;for(let i=0;i<n;i++){const k=i<n*.35?1:Math.max(.06,.7*(1-i/n)),b=i<n*.35?[0,0,0,0,0,0]:best.x;run(b.map((x,j)=>Math.max(-1,Math.min(1,x/(j<3?move:rot)+rnd()*k))*(j<3?move:rot)))}
 return {first,best};
}
export const setup={A,H,F,T};
if(process.argv[1].endsWith('fit_hands.mjs')){
 const want=process.argv[2],ALONG=[.06,.12,.08];
 // First guess: palm position in the frame of the weapon (and roll of an open hand below it).
 const FIST=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-1.22),START={carbine:{L:[.004,-.095,-.022],R:[.004,.004,.255,-1.05]},akm:{L:[.004,-.090,-.008],R:[.004,-.014,.262,-1.05]},smg:{L:[.004,-.085,.004],R:[.004,-.075,.120]},shotgun:{L:[.004,-.045,-.012,-.75],R:[.004,-.018,.255,-1.05]},recortada:{L:[.004,-.055,-.045,-.85],R:[.004,-.022,.270,-1.05]},bolt:{L:[.004,-.040,-.030,-.70],R:[.004,-.022,.270,-1.05]},revolver:{L:[0,-.075,.098]},twins:{L:[0,-.075,.105]}};
 const jobs={
  carbine:['L','R'],akm:['L','R'],recortada:['L','R'],smg:['L','R'],shotgun:['L','R'],bolt:['L','R'],revolver:['L'],twins:['L'],katana:['L'],grip:['R']};
 for(const kind in jobs){if(want&&want!==kind)continue;for(const side of jobs[kind]){
  let g,grip,turn,index=null;
  if(kind==='katana'){g=F.newBlade({});g.position.set(0,0,0);grip=new T.Vector3(0,.034,.225);turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.26)}
  else{const k=kind==='grip'?'carbine':kind;g=F.newGun({gun:k==='recortada'?'shotgun':k,rifleId:k==='recortada'?'caulker':'',enemy:k==='akm'});if(kind==='grip')g=F.fitParts(g,{modKey:'grip'});const h=START[k][side];grip=new T.Vector3(...h.slice(0,3));turn=side==='L'?h[3]?new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),h[3]):FIST.clone():h[3]?new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),h[3]):FIST.clone();if(side==='L')index=ALONG;if(kind==='grip'){grip.set(.012,-.060,.292);turn.copy(FIST)}}
  bend=kind==='katana'||kind==='grip'?.012:side==='R'?.003:0;const sdf=field(triangles(g),grip),{first,best}=search(side,grip,turn,sdf,{index,rot:kind==='katana'?.05:.35});const show=r=>`costo ${(r.cost*1000).toFixed(1)} hundida ${(r.inside*1000).toFixed(1)} palma a ${(r.touch*1000).toFixed(1)} raíz ${(r.bad*1000).toFixed(1)} dedos ${JSON.stringify(r.gaps)}`;
  console.log(kind,side,'\n  antes',show(first),'\n  ahora',show(best));console.log('  '+JSON.stringify({offset:best.offset,at:grip.clone().add(new T.Vector3(...best.offset)).toArray().map(x=>+x.toFixed(4)),turn:best.turn,pose:best.pose}));
 }}
}
