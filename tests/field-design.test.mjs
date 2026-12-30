import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){return name==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(name,context)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
const T=await import('three'),{GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js');
const {equipmentTemplate,bladeTemplate,rifleTrimTemplate,rifleTrim,newBlade}=await import('../dist/extraction/field-design.js');
async function load(path){const b=readFileSync(new URL(path,import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene}
const base=await load('../dist/extraction/operative.glb'),field=await load('../dist/extraction/field-operator.glb'),skin=skinPartsFrom(field);
const triangles=parts=>parts.reduce((n,p)=>n+(p.geometry.index?.count||p.geometry.attributes.position.count)/3,0);
for(const role of ['operator','patrol','scout','elite','boss']){
 test(`${role}: restored PBR, source buffers shared, primitive overlays removed, portable GLB matches runtime`,async()=>{
  const p={enemy:role!=='operator',role},a=buildOperator(base,skin,p),b=buildOperator(base,skin,p);
  const body=a.torso.children.find(m=>m.isSkinnedMesh),other=b.torso.children.find(m=>m.isSkinnedMesh);
  assert.equal(body.geometry,other.geometry);assert.equal(body.material,other.material);
  assert.equal(body.geometry.attributes.position,skin[0].geometry.attributes.position);
  assert.equal(body.geometry.attributes.skinWeight,skin[0].geometry.attributes.skinWeight);
  assert.equal(body.geometry.index,skin[0].geometry.index);
  assert.ok(!skin[0].geometry.attributes.color&&skin[0].material.map,'source model must not be overwritten');
  assert.ok(!body.material.vertexColors&&body.material.map===skin[0].material.map&&body.material.normalMap===skin[0].material.normalMap&&body.material.roughnessMap===skin[0].material.roughnessMap);
  assert.ok(body.material.normalScale.x<skin[0].material.normalScale.x);
  const kit=equipmentTemplate(p);assert.equal(kit.length,0);assert.equal(a.gear.length,0,'rejected primitive face/body overlays stay removed');
  const exported=await load('../art/exports/orion-'+role+'-v60.glb'),parts=skinPartsFrom(exported);
  assert.equal(parts.length,1);assert.ok(parts[0].material.map&&parts[0].material.normalMap&&parts[0].material.roughnessMap);assert.equal(parts[0].skeleton.bones.length,13);
  assert.ok(!parts[0].geometry.attributes.color,'PBR image must not be multiplied by the rejected flat vertex palette');
  assert.deepEqual([...parts[0].geometry.attributes.position.array],[...body.geometry.attributes.position.array]);
  assert.equal(triangles(parts.slice(1)),triangles(kit));
 });
}
test('roles retain restrained tints and share the licensed body geometry',()=>{
 const player=buildOperator(base,skin,{}),patrol=buildOperator(base,skin,{enemy:true,role:'patrol'});
 const a=player.torso.children.find(m=>m.isSkinnedMesh),b=patrol.torso.children.find(m=>m.isSkinnedMesh);
 assert.notDeepEqual(a.material.color.toArray(),b.material.color.toArray());
 assert.equal(a.geometry,b.geometry);assert.equal(a.material.map,b.material.map);
});
const {TIP}=await import('../dist/extraction/machete.js?v=156');
test('new blade preserves the actual combat tip and portable geometry',async()=>{
 const blade=newBlade({}),box=new T.Box3().setFromObject(blade),tip=new T.Vector3(...TIP);
 assert.ok(box.distanceToPoint(tip)<.002);assert.ok(Math.abs(box.max.z-TIP[2])<.006);
 assert.ok(triangles(bladeTemplate({}))<=400);assert.ok(triangles(blade.children[0].children)<=900);
});
test('original carbine remains unobstructed; archived kit preserves grip clearance',async()=>{
 assert.equal(rifleTrim({}).children.length,0);
 const parts=rifleTrimTemplate({});assert.equal(parts.length,2);assert.ok(triangles(parts)<=100);
 for(const part of parts){
  const a=part.geometry.attributes.position,v=new T.Vector3();
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i);
   assert.ok(v.distanceTo(new T.Vector3(0,-.112,.005))>.055,'trigger hand clearance');
   assert.ok(v.distanceTo(new T.Vector3(.018,-.045,.185))>.020,'supporting hand clearance');
  }
 }
 const exported=await load('../art/exports/orion-carbine-trim-v59.glb');let n=0;
 exported.traverse(m=>{if(m.isMesh)n++});assert.equal(n,2);
});
