import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(n,c,next){return n==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(n,c)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
const T=await import('three'),{GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const {buildOperator,refreshBlade,skinPartsFrom}=await import('../dist/extraction/operator.js');
const design=await import('../dist/extraction/field-design.js?v=151');
const {mapData,blocked}=await import('../dist/extraction/world.js');
const root=new URL('../dist/extraction/',import.meta.url);
async function load(name,limit){const b=readFileSync(new URL(name+'.glb',root));assert.ok(b.length<limit,name+' '+b.length);return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene}
const field=await load('field-operator',1400000),low=await load('field-operator-low',250000),armory=await load('armory',1100000),props=await load('field-props',3200000),old=await load('operative',600000);

test('weapon models keep the grip origin and the combat tip',()=>{
 for(const name of ['Katana','Estoc']){
  const box=new T.Box3().setFromObject(armory.getObjectByName(name));
  assert.ok(Math.abs(box.max.z-.97)<.012,name+' tip '+box.max.z);assert.ok(box.min.z<-.05&&box.min.z>-.16,name+' pommel '+box.min.z);
 }
 assert.ok(armory.getObjectByName('Shield'));
});
test('the equipped blade changes in place, with its own trail and aura',()=>{
 design.setArmory(armory);
 const p={},o=buildOperator(old,skinPartsFrom(field),p),first=o.sword;
 refreshBlade(o,p);assert.equal(o.sword,first,'unchanged loadout does not rebuild');
 p.bladeId='umbral';refreshBlade(o,p);
 assert.notEqual(o.sword,first);assert.equal(first.parent,null);assert.equal(o.sword.parent,o.joints.foreL);
 assert.ok(o.sword.getObjectByName('aura'));assert.notEqual(o.sword.userData.trail,first.userData.trail);
 assert.equal(design.bladeKind({role:'boss'}),'umbral');assert.equal(design.bladeKind({}),'blade');
});
test('distant bodies are light, rigged and never blank white',()=>{
 const [mesh]=skinPartsFrom(low),tris=mesh.geometry.index.count/3;
 assert.ok(tris>1500&&tris<4000);assert.equal(mesh.skeleton.bones.length,13);assert.ok(mesh.geometry.attributes.uv);
 for(const part of skinPartsFrom(old)){
  const before=part.material.color.clone(),after=design.designedSkin(part,{enemy:true,role:'patrol'}).material;
  if(!part.material.map)assert.ok(after.color.r<=before.r+1e-6&&after.color.g<=before.g+1e-6);
 }
});
test('loot and scenery models exist; statues and drums have colliders',()=>{
 const data=mapData();
 for(const n of ['Loot_Crate','Loot_Gear','Loot_Ammo','Fuel_Can','Fuel_Drum','Gothic_Statue'])assert.ok(props.getObjectByName(n),n);
 for(const [key,x,,z] of data.decor)if(key==='Gothic_Statue'||key==='Fuel_Drum')assert.ok(blocked(data.solids,x,z,.2),key+' '+x+','+z);
});
test('recorded sound variations are short, prompt and present',()=>{
 const names=['shot-0','shot-1','draw-0',...[0,1,2,3].flatMap(i=>['slash-'+i,'clash-'+i]),...JSON.parse(readFileSync(new URL('audio/footsteps.json',root))).files.map(f=>f.slice(0,-4))];
 for(const n of names){
  const url=new URL('audio/'+n+'.wav',root);assert.ok(existsSync(url),n);const b=readFileSync(url),rate=b.readUInt32LE(24);
  let peak=0,first=-1;for(let i=44;i<b.length;i+=2){const v=Math.abs(b.readInt16LE(i))/32768;peak=Math.max(peak,v);if(first<0&&v>.03)first=(i-44)/2/rate}
  assert.ok(peak>.2&&peak<.9,n+' '+peak);assert.ok(first<.03,n+' late');assert.ok((b.length-44)/2/rate<.65,n);
 }
});
