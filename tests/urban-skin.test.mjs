import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {mapData,createActor,tickActor,blocked,floorAt} from '../dist/extraction/world.js';
import {parajeSpawn,parajeSector,parajeCars,track} from '../dist/extraction/paraje.js';
import {lineClear} from '../dist/extraction/world.js';
import {route} from '../dist/extraction/enemies.js';
registerHooks({resolve(specifier,context,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,context)}});
// Node has no browser image decoder. Validate embedded JPEG headers and
// provide a minimal bitmap only for the GLTFLoader's geometry/skin tests.
globalThis.self=globalThis;
globalThis.createImageBitmap=async blob=>{let a=new Uint8Array(await blob.arrayBuffer());assert.equal(a[0],255);assert.equal(a[1],216);return {width:256,height:256,close(){}}};
const T=await import('three');
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const {skinPartsFrom,buildOperator,skinNames}=await import('../dist/extraction/operator.js');
const {urbanAssets}=await import('../dist/extraction/urban-assets.js');
let bytes=readFileSync(new URL('../dist/extraction/operative.glb',import.meta.url));
assert.ok(bytes.length<1050000);
let gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const skin=skinPartsFrom(gltf.scene);
assert.equal(skin.length,3);
let blend=0,ankleWeights=0;
for(let mesh of skin){assert.equal(mesh.skeleton.bones.length,13);let weights=mesh.geometry.attributes.skinWeight,indices=mesh.geometry.attributes.skinIndex;
 for(let i=0;i<weights.count;i++){const w=[weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)];assert.ok(Math.abs(w.reduce((a,b)=>a+b,0)-1)<.005);if(w[1]>.05)blend++;for(let k=0;k<4;k++)if(indices.getComponent(i,k)>=10&&w[k]>.25)ankleWeights++}
}
assert.ok(blend>20);assert.ok(ankleWeights>100,"actual boots are bound to ankle bones");
let a=buildOperator(gltf.scene,skin,{}),b=buildOperator(gltf.scene,skin,{enemy:true});assert.equal(a.skeleton.bones.length,13);assert.notEqual(a.joints.foreR,b.joints.foreR);assert.ok(a.rifle&&a.sword);assert.deepEqual(a.skeleton.bones.map(x=>x.name),skinNames);
let m=a.torso.children.find(x=>x.isSkinnedMesh);let sk=m.geometry.attributes.skinIndex;let i=0;while(i<sk.count&&sk.getX(i)!==6)i++;assert.ok(i<sk.count);let original=new T.Vector3().fromBufferAttribute(m.geometry.attributes.position,i);let p1=m.applyBoneTransform(i,original.clone());assert.ok(p1.distanceTo(original)<.0001);
a.joints.thighL.rotation.x=.7;a.root.updateMatrixWorld(true);let p2=m.applyBoneTransform(i,original.clone());assert.ok(p2.distanceTo(p1)>.015,'skin deforms when the thigh rotates');
// The animated world transform may move every display frame: skinning must
// not apply that movement twice (or cause the mesh to shake relative to root).
m.updateMatrixWorld(true);const localBefore=m.applyBoneTransform(i,original.clone());
a.root.position.set(13.2,.4,-9.1);a.root.rotation.y=.82;a.root.updateMatrixWorld(true);
const localAfter=m.applyBoneTransform(i,original.clone());
assert.ok(localAfter.distanceTo(localBefore)<.0001,'pose is invariant under root movement and turn');

let mats=Object.fromEntries(['metal','concrete','ochre','lamp'].map(k=>[k,new T.MeshStandardMaterial()]));
let props=urbanAssets(mats);for(let k of ['Urban_Car','Urban_Lamp','Urban_Barrier','Urban_Weeds','Urban_Vent']){assert.ok(props[k].children.length>0);props[k].traverse(n=>{if(n.isMesh){assert.ok(n.geometry.attributes.position.count>0);assert.ok([...n.geometry.attributes.position.array].every(Number.isFinite))}})}
let {solids}=mapData();assert.equal(parajeSector(...parajeSpawn),'CALLE DE LA ESCUELA');assert.equal(blocked(solids,...parajeSpawn,0),false);assert.ok(route(solids,...parajeSpawn,0,-45).length>15);
for(let [x,z] of parajeCars)assert.equal(blocked(solids,x,z,0),true);
assert.ok(!lineClear(solids,-14,1.5,track.z-3,-14,1.5,track.z+3),'a wagon stops bullets');
console.log('Urban sector and skinned operator: real GLTFLoader, normalized weights, deformation, independent bones, props, street route and walkable rooftop verified.');
