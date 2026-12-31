import fs from 'fs';import path from 'path';
const mul=(a,b)=>{const o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const local=n=>{if(n.matrix)return n.matrix;const [x,y,z,w]=n.rotation||[0,0,0,1],[a,b,c]=n.scale||[1,1,1],[t,u,v]=n.translation||[0,0,0];return [(1-2*(y*y+z*z))*a,2*(x*y+z*w)*a,2*(x*z-y*w)*a,0,2*(x*y-z*w)*b,(1-2*(x*x+z*z))*b,2*(y*z+x*w)*b,0,2*(x*z+y*w)*c,2*(y*z-x*w)*c,(1-2*(x*x+y*y))*c,0,t,u,v,1]};
export function leer(dir){
 const n=path.basename(dir),g=JSON.parse(fs.readFileSync(path.join(dir,n+'.gltf'))),B=g.buffers.map(b=>fs.readFileSync(path.join(dir,decodeURIComponent(b.uri))));
 const acc=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],k={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],[C,s,f]={5126:[Float32Array,4,'readFloatLE'],5123:[Uint16Array,2,'readUInt16LE'],5125:[Uint32Array,4,'readUInt32LE'],5121:[Uint8Array,1,'readUInt8']}[a.componentType],o=new C(a.count*k),st=v.byteStride||k*s,at=(v.byteOffset||0)+(a.byteOffset||0),b=B[v.buffer];for(let q=0;q<a.count;q++)for(let e=0;e<k;e++)o[q*k+e]=b[f](at+q*st+e*s);return o};
 const parts=[];const walk=(i,M)=>{const q=g.nodes[i],m=mul(M,local(q));if(q.mesh!==undefined)for(const p of g.meshes[q.mesh].primitives){const P=acc(p.attributes.POSITION),N=acc(p.attributes.NORMAL),U=acc(p.attributes.TEXCOORD_0),I=Uint32Array.from(acc(p.indices)),pos=new Float32Array(P.length),nor=new Float32Array(N.length);
   for(let v=0;v<P.length;v+=3){for(let r=0;r<3;r++){pos[v+r]=m[r]*P[v]+m[4+r]*P[v+1]+m[8+r]*P[v+2]+m[12+r];nor[v+r]=m[r]*N[v]+m[4+r]*N[v+1]+m[8+r]*N[v+2]}const l=Math.hypot(nor[v],nor[v+1],nor[v+2])||1;for(let r=0;r<3;r++)nor[v+r]/=l}
   parts.push({node:q.name,mat:p.material??0,pos,nor,uv:U,idx:I})}for(const c of q.children||[])walk(c,m)};
 const id=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(const i of g.scenes[g.scene||0].nodes)walk(i,id);
 return {name:n,g,parts,dir}}
export const caja=ps=>{const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const p of ps)for(let v=0;v<p.pos.length;v+=3)for(let r=0;r<3;r++){a[r]=Math.min(a[r],p.pos[v+r]);b[r]=Math.max(b[r],p.pos[v+r])}return [a,b]};
