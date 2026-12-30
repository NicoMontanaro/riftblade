// Quadric edge collapse onto existing vertices. Texture seams only collapse
// along themselves, so coordinates and skin weights stay valid.
export function simplify(pos,idx,target,{guard=()=>1}={}){
 const n=pos.length/3,weld=new Int32Array(n),key=new Map(),wedges=[];
 for(let i=0;i<n;i++){const k=pos[i*3].toFixed(5)+pos[i*3+1].toFixed(5)+pos[i*3+2].toFixed(5);let w=key.get(k);if(w===undefined){w=wedges.length;key.set(k,w);wedges.push([])}weld[i]=w;wedges[w].push(i)}
 const m=wedges.length,P=new Float64Array(m*3),Q=new Float64Array(m*10),T=[],alive=[],at=Array.from({length:m},()=>new Set());
 for(let w=0;w<m;w++)for(let k=0;k<3;k++)P[w*3+k]=pos[wedges[w][0]*3+k];
 const normal=(a,b,c)=>{const x1=P[b*3]-P[a*3],y1=P[b*3+1]-P[a*3+1],z1=P[b*3+2]-P[a*3+2],x2=P[c*3]-P[a*3],y2=P[c*3+1]-P[a*3+1],z2=P[c*3+2]-P[a*3+2];return [y1*z2-z1*y2,z1*x2-x1*z2,x1*y2-y1*x2]};
 const addQ=(w,a,b,c,d,s)=>{const q=[a*a,a*b,a*c,a*d,b*b,b*c,b*d,c*c,c*d,d*d];for(let k=0;k<10;k++)Q[w*10+k]+=q[k]*s};
 for(let t=0;t<idx.length;t+=3){const v=[idx[t],idx[t+1],idx[t+2]],[a,b,c]=v.map(i=>weld[i]);if(a===b||b===c||a===c)continue;const id=T.length;T.push(v);alive.push(true);for(const w of [a,b,c])at[w].add(id);const N=normal(a,b,c),l=Math.hypot(...N)||1e-12,[x,y,z]=N.map(k=>k/l),d=-(x*P[a*3]+y*P[a*3+1]+z*P[a*3+2]);for(const w of [a,b,c])addQ(w,x,y,z,d,l)}
 let count=T.length;const dead=new Uint8Array(m),stamp=new Int32Array(m);
 // Walls along seams and open borders keep their outline.
 const edges=new Map();T.forEach((v,t)=>{for(let k=0;k<3;k++){const a=v[k],b=v[(k+1)%3],A=weld[a],B=weld[b],e=A<B?A*m+B:B*m+A,l=edges.get(e)||[];l.push([t,Math.min(a,b),Math.max(a,b)]);edges.set(e,l)}});
 const seam=new Uint8Array(m);for(const [e,l] of edges){const A=Math.floor(e/m),B=e%m;if(l.length===2&&(l[0][1]===l[1][1]&&l[0][2]===l[1][2]))continue;seam[A]=seam[B]=1;for(const [t] of l){const [a,b,c]=T[t].map(i=>weld[i]),N=normal(a,b,c),ex=P[B*3]-P[A*3],ey=P[B*3+1]-P[A*3+1],ez=P[B*3+2]-P[A*3+2];let x=N[1]*ez-N[2]*ey,y=N[2]*ex-N[0]*ez,z=N[0]*ey-N[1]*ex;const h=Math.hypot(x,y,z)||1e-12;x/=h;y/=h;z/=h;const d=-(x*P[A*3]+y*P[A*3+1]+z*P[A*3+2]),s=(ex*ex+ey*ey+ez*ez)*(l.length===2?.6:6);addQ(A,x,y,z,d,s);addQ(B,x,y,z,d,s)}}
 const err=(u,v)=>{const x=P[v*3],y=P[v*3+1],z=P[v*3+2];let s=0;const q=k=>Q[u*10+k]+Q[v*10+k];s=q(0)*x*x+2*q(1)*x*y+2*q(2)*x*z+2*q(3)*x+q(4)*y*y+2*q(5)*y*z+2*q(6)*y+q(7)*z*z+2*q(8)*z+q(9);const len=(P[u*3]-x)**2+(P[u*3+1]-y)**2+(P[u*3+2]-z)**2;return (Math.max(0,s)+len*1e-7)*guard(P[u*3],P[u*3+1],P[u*3+2])};
 // Which wedge of v takes the place of each wedge of u; null when unsafe.
 function plan(u,v){
  const to=new Map();let shared=0;for(const t of at[u]){const q=T[t],iu=q.find(i=>weld[i]===u),iv=q.find(i=>weld[i]===v);if(iv===undefined)continue;shared++;if(to.has(iu)&&to.get(iu)!==iv)return null;to.set(iu,iv)}
  if(!shared||shared>2)return null;for(const t of at[u]){const iu=T[t].find(i=>weld[i]===u);if(!to.has(iu))return null}
  const ring=w=>{const s=new Set();for(const t of at[w])for(const i of T[t])s.add(weld[i]);s.delete(w);return s},ru=ring(u),rv=ring(v);let common=0;for(const w of ru)if(rv.has(w))common++;if(common!==shared)return null;
  for(const t of at[u]){const w=T[t].map(i=>weld[i]);if(w.includes(v))continue;const A=normal(...w),B=normal(...w.map(i=>i===u?v:i)),d=A[0]*B[0]+A[1]*B[1]+A[2]*B[2];if(d<.25*Math.hypot(...A)*Math.hypot(...B)||Math.hypot(...B)<1e-10)return null}
  return to}
 const H=[];const push=x=>{H.push(x);let i=H.length-1;while(i){const p=(i-1)>>1;if(H[p][0]<=x[0])break;H[i]=H[p];i=p}H[i]=x},pop=()=>{const top=H[0],x=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=x[0])break;H[i]=H[c];i=c}H[i]=x}return top};
 const offer=u=>{stamp[u]++;const s=new Set();for(const t of at[u])for(const i of T[t])s.add(weld[i]);s.delete(u);const l=[...s].map(v=>[err(u,v),v]).sort((a,b)=>a[0]-b[0]);for(const [e,v] of l)if(plan(u,v)){push([e,u,v,stamp[u]]);return}};
 for(let u=0;u<m;u++)offer(u);
 while(count>target&&H.length){const [,u,v,s]=pop();if(dead[u]||dead[v]||s!==stamp[u])continue;const to=plan(u,v);if(!to){offer(u);continue}
  for(let k=0;k<10;k++)Q[v*10+k]+=Q[u*10+k];const touched=new Set();for(const t of [...at[u]]){const q=T[t];if(q.some(i=>weld[i]===v)){alive[t]=false;count--;for(const i of q){at[weld[i]].delete(t);touched.add(weld[i])}}else{T[t]=q.map(i=>weld[i]===u?to.get(i):i);at[v].add(t);for(const i of T[t])touched.add(weld[i])}}
  dead[u]=1;at[u].clear();for(const w of touched)if(!dead[w])offer(w)}
 return Uint32Array.from(T.filter((_,t)=>alive[t]).flat());
}
