// Arabian Horse (Grab3D, CC0) made light for the game: turned to face -z, scaled
// to the height the rider expects, simplified, only skin and bones kept.
// node art/horse/build.mjs source.glb out.json triangles
import fs from 'node:fs';import {simplify} from './simplify.mjs';
const [,,src,out,want]=process.argv,b=fs.readFileSync(src),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n);
const read=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],C={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType],k={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],stride=v.byteStride||C.BYTES_PER_ELEMENT*k,r=new C(a.count*k),dv=bin.buffer.slice(bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0)+stride*(a.count-1)+C.BYTES_PER_ELEMENT*k),d=new DataView(dv);for(let i=0;i<a.count;i++)for(let c=0;c<k;c++){const o=i*stride+c*C.BYTES_PER_ELEMENT;r[i*k+c]=C===Float32Array?d.getFloat32(o,true):C===Uint32Array?d.getUint32(o,true):C===Uint16Array?d.getUint16(o,true):d.getUint8(o)}return r};
const p=j.meshes[0].primitives[0],A=p.attributes,pos=read(A.POSITION),nor=read(A.NORMAL),uv=read(A.TEXCOORD_0),J=read(A.JOINTS_0),W=read(A.WEIGHTS_0),idx=read(p.indices);
const K=Number(process.env.SCALE||.99);for(const a of [pos,nor])for(let i=0;i<a.length;i+=3){const k=a===pos?K:1;a[i]*=-k;a[i+1]*=k;a[i+2]*=-k}
const world=[];const walk=(i,q)=>{const t=j.nodes[i].translation||[0,0,0],w=[q[0]+t[0],q[1]+t[1],q[2]+t[2]];world[i]=w;for(const c of j.nodes[i].children||[])walk(c,w)};walk(j.nodes.findIndex(x=>x.name==='purebind_armature'),[0,0,0]);
const par={};j.nodes.forEach((x,i)=>(x.children||[]).forEach(c=>par[c]=i));const sk=j.skins[0].joints,bones=sk.map(i=>({name:j.nodes[i].name,parent:sk.indexOf(par[i]),at:[-world[i][0]*K,world[i][1]*K,-world[i][2]*K].map(v=>+v.toFixed(4))}));
console.time('simplifica');const light=simplify(pos,idx,+want,{guard:(x,y,z)=>y>1.45&&z<-.85?5:y<.35?2.2:1});console.timeEnd('simplifica');
const map=new Map(),V=[];const index=Array.from(light,i=>{if(!map.has(i)){map.set(i,V.length);V.push(i)}return map.get(i)}),pick=(a,k)=>V.flatMap(i=>Array.from(a.subarray(i*k,i*k+k)));
// Everything the game needs in one file: a short header and plain arrays.
const f32=a=>Buffer.from(Float32Array.from(a).buffer),i8=a=>Buffer.from(Int8Array.from(a,v=>Math.round(v*127)).buffer),u8=a=>Buffer.from(Uint8Array.from(a).buffer),u16=a=>Buffer.from(Uint16Array.from(a).buffer);
const weights=V.flatMap(i=>{const w=Array.from(W.subarray(i*4,i*4+4)),s=w.reduce((a,b)=>a+b)||1,r=w.map(v=>Math.round(v/s*255));r[r.indexOf(Math.max(...r))]+=255-r.reduce((a,b)=>a+b);return r});
const head=JSON.stringify({count:V.length,index:index.length,bones}),pad=Buffer.from(head+' '.repeat((4-Buffer.byteLength(head)%4)%4)),size=Buffer.alloc(4);size.writeUInt32LE(pad.length);
const normals=V.flatMap(i=>[nor[i*3],nor[i*3+1],nor[i*3+2],0]);
fs.writeFileSync(new URL('../../dist/extraction/horse.bin',import.meta.url),Buffer.concat([size,pad,f32(pick(pos,3)),f32(pick(uv,2)),i8(normals),u8(pick(J,4)),u8(weights),u16(index)]));
// Full mesh for the coat painter.
fs.writeFileSync(out,JSON.stringify({pos:Array.from(pos,v=>+v.toFixed(4)),uv:Array.from(uv,v=>+v.toFixed(5)),index:Array.from(idx),tail:Array.from({length:pos.length/3},(_,i)=>{let s=0;for(let k=0;k<4;k++)if(/tail/.test(bones[J[i*4+k]].name))s+=W[i*4+k];return +s.toFixed(2)})}));
j.images.forEach((im,i)=>{const v=j.bufferViews[im.bufferView];fs.writeFileSync(out.replace('.json','-'+i+'.jpg'),bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength))});
console.log('triángulos',index.length/3,'vértices',V.length);
