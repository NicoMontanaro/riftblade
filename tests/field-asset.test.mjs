import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {createActor,mapData,tickActor,blocked} from '../dist/extraction/world.js';
import {cameraPose} from '../dist/extraction/camera.js';
registerHooks({resolve(specifier,context,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,context)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async blob=>{const a=new Uint8Array(await blob.arrayBuffer());assert.equal(a[0],255);assert.equal(a[1],216);return {width:512,height:512,close(){}}};
const T=await import('three'),{GLTFLoader}=await import('../dist/vendor/GLTFLoader.js'),{buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js'),{animateOperator}=await import('../dist/extraction/operator-motion.js'),{cutAnchor}=await import('../dist/extraction/blade-effects.js');
async function load(name,limit){let b=readFileSync(new URL('../dist/extraction/'+name+'.glb',import.meta.url));assert.ok(b.length<limit);return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene}
await (await import('./ayuda/armas.mjs')).loadGuns(await import('../dist/extraction/field-design.js?v=153'));
const old=await load('operative',600000),field=await load('field-operator',1400000),gun=await load('field-carbine',650000);
const skin=skinPartsFrom(field),fallback=skinPartsFrom(old);assert.equal(skin.length,1);let source=skin[0];
assert.ok(source.geometry.index.count/3>=10000&&source.geometry.index.count/3<16500);assert.ok(source.material.map&&source.material.normalMap&&source.material.roughnessMap);
const w=source.geometry.attributes.skinWeight;for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<.005);
const box=new T.Box3().setFromObject(gun),size=box.getSize(new T.Vector3());assert.ok(size.z>.75&&size.z<1.1);assert.ok(size.y<.5);
const a=createActor(0,0),o=buildOperator(old,skin,a,m=>m,[],gun),m=o.torso.children.find(n=>n.isSkinnedMesh);assert.ok(o.rifle.children[0].getObjectByName('magazine'));assert.equal(o.skeleton.bones.length,13);
let idx=m.geometry.attributes.skinIndex,i=0;while(i<idx.count&&idx.getX(i)!==6)i++;assert.ok(i<idx.count);
const orig=new T.Vector3().fromBufferAttribute(m.geometry.attributes.position,i);o.root.updateMatrixWorld(true);assert.ok(m.applyBoneTransform(i,orig.clone()).distanceTo(orig)<.001);o.joints.thighL.rotation.x=.7;o.root.updateMatrixWorld(true);assert.ok(m.applyBoneTransform(i,orig.clone()).distanceTo(orig)>.01);
let cuts=0;for(let k=0;k<8;k++){const hit=cutAnchor(o,a,{direction:k*Math.PI/4,height:1.22});if(hit)cuts++}assert.ok(cuts>=6,'new torso receives actual sword cut anchors');
for(let j=0;j<120;j++){tickActor(a,1/60,[],{z:-1});animateOperator(o,a,j/60,[],1/60);o.root.updateMatrixWorld(true);assert.ok(o.joints.head.getWorldPosition(new T.Vector3()).toArray().every(Number.isFinite))}
let e=buildOperator(old,skin,createActor(2,2,true),m=>m,fallback);assert.equal(e.lod.high.length,1);assert.equal(e.lod.low.length,3);assert.ok(e.lod.low.every(m=>!m.visible));
const d=mapData();for(const [x,z] of [[0,13.2],[0,5.2],[-8.8,-32],[-15,-27],[15,-27],[-15,15.3],[15,15.3]])assert.ok(!blocked(d.solids,x,z,.07),'door '+x+','+z);for(let n of ['BaseColor','Normal','ORM']){const b=readFileSync(new URL('../dist/extraction/city/PH_Pavement_'+n+'.jpg',import.meta.url));assert.equal(b[0],255);assert.ok(b.length<200000)}
const p=createActor(0,0),view=cameraPose(p,[]);assert.ok(view.dist<2.7&&view.shoulder>.8&&view.fov<55);
console.log('CC0 PBR field operative, skin weights, deformation, cut anchors, carbine bounds, shared LOD skeleton, door clearance and camera framing passed.');
