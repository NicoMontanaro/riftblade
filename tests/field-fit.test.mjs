import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {createActor,mapData,tickActor,blocked} from '../dist/extraction/world.js';
import {cameraPose} from '../dist/extraction/camera.js';
registerHooks({resolve(specifier,context,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,context)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async blob=>{const a=new Uint8Array(await blob.arrayBuffer());assert.equal(a[0],255);assert.equal(a[1],216);return {width:512,height:512,close(){}}};
const T=await import('three'),{GLTFLoader}=await import('../dist/vendor/GLTFLoader.js'),{buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js'),{animateOperator}=await import('../dist/extraction/operator-motion.js'),{cutAnchor}=await import('../dist/extraction/blade-effects.js');
async function load(name,limit){let b=readFileSync(new URL('../dist/extraction/'+name+'.glb',import.meta.url));assert.ok(b.length<limit);return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene}
const old=await load('operative',600000),field=await load('field-operator',1400000),gun=await load('field-carbine',650000);
const skin=skinPartsFrom(field),a=createActor(0,0),o=buildOperator(old,skin,a,m=>m,[],gun),m=o.torso.children.find(n=>n.isSkinnedMesh);
assert.ok(Math.abs(o.hipHeight-1.02)<.001);assert.ok(Math.abs(o.joints.armR.position.x-o.joints.armL.position.x-.464)<.001);
let pos=m.geometry.attributes.position;
for(let j=0;j<3;j++){
 if(j)for(let i=0;i<60;i++){a.aiming=j===2;animateOperator(o,a,i/60,[],1/60)}
 o.root.updateMatrixWorld(true);
 const pts=Array.from({length:pos.count},(_,i)=>o.root.worldToLocal(m.getVertexPosition(i,new T.Vector3()).applyMatrix4(m.matrixWorld)).toArray());
 if(!j)continue;
 const top=pts.filter(([x,y])=>y>1.43&&y<1.5).map(v=>v[0]);
 assert.ok(Math.max(...top)-Math.min(...top)<.56);
 for(const side of [-1,1]){
  const boot=pts.filter(([x,y])=>x*side>0&&y<.12).sort((a,b)=>a[2]-b[2]);
  assert.ok(boot.length>100);
  const n=Math.floor(boot.length/5);
  const average=(a,k)=>a.reduce((sum,v)=>sum+v[k],0)/a.length;
  const delta=k=>average(boot.slice(-n),k)-average(boot.slice(0,n),k);
  assert.ok(Math.abs(Math.atan2(delta(0),delta(2)))<.22,'toe and heel alignment, with a natural turnout');
  assert.ok(Math.abs(Math.min(...boot.map(v=>v[1])))<.012,'sole at floor');
 }
}
