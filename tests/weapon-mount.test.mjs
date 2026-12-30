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
for(const duck of [0,1])for(const pitch of [-.3,0,.3]){
 Object.assign(a,{aiming:true,crouched:!!duck,duck,pitch});
 for(let i=0;i<60;i++)animateOperator(o,a,i/60,[],1/60);
 o.root.updateMatrixWorld(true);
 const dir=new T.Vector3(0,0,1).transformDirection(o.rifle.matrixWorld);
 const stock=o.rifle.localToWorld(new T.Vector3(0,-.034,-.2845));
 const shoulder=o.joints.armL.getWorldPosition(new T.Vector3());
 assert.ok(dir.angleTo(new T.Vector3(...cameraPose(a,[]).dir))<.001,"barrel follows camera at either stance");
 assert.ok(stock.distanceTo(shoulder)<.08&&stock.x>.12,"stock rests at right shoulder");
}
