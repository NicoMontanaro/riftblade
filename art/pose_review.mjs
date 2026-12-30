// Offline geometry review using the same skinned meshes and poses as the game.
// node art/pose_review.mjs /tmp/riftblade-poses.json
import {readFileSync,writeFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,context)}});
globalThis.self=globalThis;
globalThis.createImageBitmap=async blob=>({width:512,height:512,encoded:Buffer.from(await blob.arrayBuffer()).toString('base64'),close(){}});
const T=await import('three');
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js');
const {animateOperator}=await import('../dist/extraction/operator-motion.js');
const {createActor}=await import('../dist/extraction/world.js');
async function load(name){const b=readFileSync(new URL('../dist/extraction/'+name+'.glb',import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene}
const base=await load('operative'),field=await load('field-operator'),gun=await load('field-carbine');
const skin=skinPartsFrom(field),panels=[];
const poses=process.argv.includes('--roles')?[
 ['ORIÓN / Operador',0,false,'rifle',false,null],['Patrulla de óxido',0,false,'rifle',false,'patrol'],
 ['Centinela',0,false,'katana',false,'elite'],['Guardián de Umbral',0,false,'katana',true,'boss']
]:[
 ['De pie',0,false,'rifle',false],['Agachado',1,false,'rifle',false],
 ['Agachado y apuntando',1,true,'rifle',false],['Guardia baja',1,false,'katana',true]
];
for(let [label,duck,aiming,weapon,guard,role] of poses){
 if(process.argv.includes('--low')){duck=1;aiming=weapon==='rifle';guard=weapon==='katana'}
 const p=Object.assign(createActor(0,0),{duck,crouched:!!duck,aiming,weapon,guard,enemy:!!role,role});
 const o=buildOperator(base,skin,p,m=>m,[],gun);
 for(let i=0;i<120;i++)animateOperator(o,p,i/60,[],1/60);
 o.root.updateMatrixWorld(true);
 const meshes=[],joints=Object.fromEntries(Object.entries(o.joints).map(([k,j])=>[k,j.getWorldPosition(new T.Vector3()).toArray()]));
 o.root.traverse(m=>{
  if(!m.isMesh||!m.visible)return;
  for(let parent=m.parent;parent;parent=parent.parent)if(!parent.visible)return;
  const a=m.geometry.attributes.position,v=new T.Vector3(),vertices=[],colors=[],normals=[];
  const attr=m.material.vertexColors?m.geometry.attributes.color:null,c=new T.Color(),rgb={};
  if(attr)for(let i=0;i<a.count;i++){c.fromBufferAttribute(attr,i).multiply(m.material.color).getRGB(rgb,T.SRGBColorSpace);colors.push([rgb.r,rgb.g,rgb.b])}
  for(let i=0;i<a.count;i++){m.getVertexPosition(i,v);vertices.push(v.applyMatrix4(m.matrixWorld).toArray())}
  const normalAttr=m.geometry.attributes.normal,worldNormal=new T.Matrix3().getNormalMatrix(m.matrixWorld);
  if(m.isSkinnedMesh)m.skeleton.update();
  const bones=m.isSkinnedMesh?m.skeleton.bones.map((_,i)=>new T.Matrix3().setFromMatrix4(new T.Matrix4().fromArray(m.skeleton.boneMatrices,i*16))):null;
  const bind=new T.Matrix3().setFromMatrix4(m.bindMatrix||new T.Matrix4()),inverse=new T.Matrix3().setFromMatrix4(m.bindMatrixInverse||new T.Matrix4());
  for(let i=0;i<a.count;i++){
   const n=new T.Vector3().fromBufferAttribute(normalAttr,i);
   if(bones){
    n.applyMatrix3(bind);const out=new T.Vector3(),ids=m.geometry.attributes.skinIndex,weights=m.geometry.attributes.skinWeight;
    const joints=[ids.getX(i),ids.getY(i),ids.getZ(i),ids.getW(i)],w=[weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)];
    for(let k=0;k<4;k++)if(w[k])out.addScaledVector(n.clone().applyMatrix3(bones[joints[k]]),w[k]);
    n.copy(out).applyMatrix3(inverse);
   }
   normals.push(n.applyMatrix3(worldNormal).normalize().toArray());
  }
  const index=m.geometry.index,triangles=index?Array.from(index.array):Array.from({length:a.count},(_,i)=>i);
  const matRGB={};m.material.color.getRGB(matRGB,T.SRGBColorSpace);
  meshes.push({vertices,triangles,normals,colors:colors.length?colors:null,uv:m.material.map?Array.from(m.geometry.attributes.uv.array):null,texture:m.material.map?.image.encoded||null,color:[matRGB.r,matRGB.g,matRGB.b]});
 });
 panels.push({label,meshes,joints,view:process.argv.includes('--roles')?2.35:.95});
}
writeFileSync(process.argv[2]||'/tmp/riftblade-poses.json',JSON.stringify(panels));
