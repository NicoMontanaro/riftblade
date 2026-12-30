// Writes the open hands of agent.glb as plain arrays for gloves.py.
// Usage: node art/agent/dump_hands.mjs <out.json>
import {readFileSync,writeFileSync} from 'node:fs';import {registerHooks} from 'node:module';
const U=new URL('../../dist/',import.meta.url).href;
registerHooks({resolve(n,c,x){return n==='three'?{url:U+'vendor/three.module.js',shortCircuit:true}:x(n,c)}});globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:9,height:9,close(){}});
const T=await import(U+'vendor/three.module.js'),{GLTFLoader}=await import(U+'vendor/GLTFLoader.js'),b=readFileSync(new URL(U+'extraction/agent/agent.glb'));
const s=(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;let m;s.traverse(n=>{if(n.name==='body_hands')m=n});
const g=m.geometry,flat=a=>Array.from({length:a.count},(_,i)=>[a.getX(i),a.getY(i),...(a.itemSize>2?[a.getZ(i)]:[])]);
writeFileSync(process.argv[2],JSON.stringify({p:flat(g.attributes.position),n:flat(g.attributes.normal),uv:flat(g.attributes.uv),index:Array.from(g.index.array),joints:Object.fromEntries(m.skeleton.bones.map((v,i)=>[v.name,new T.Vector3().setFromMatrixPosition(m.skeleton.boneInverses[i].clone().invert()).toArray()]))}));
