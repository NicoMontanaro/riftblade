// Export the same V60 geometry used by buildOperator as standard glTF 2.0.
// No image conversion, external tools, new dependencies or network required.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){return name==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(name,context)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async blob=>({width:512,height:512,encoded:Buffer.from(await blob.arrayBuffer()),close(){}});
const T=await import('three'),{GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js');
const {bladeTemplate,rifleTrimTemplate}=await import('../dist/extraction/field-design.js');
async function load(name){const b=readFileSync(new URL('../dist/extraction/'+name+'.glb',import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene}
const base=await load('operative'),field=await load('field-operator'),skin=skinPartsFrom(field);
const out=new URL('./exports/',import.meta.url);mkdirSync(out,{recursive:true});

export function encodeGLB(parts,skeleton=null,name='ORIÓN'){
 const g={asset:{version:'2.0',generator:'Riftblade V60 PBR / Grab3D CC0 body derivative',extras:{units:'metres',surface:'embedded original PBR maps'}},scene:0,scenes:[{nodes:[0]}],nodes:[{name,children:[]}],meshes:[],materials:[],buffers:[{byteLength:0}],bufferViews:[],accessors:[],images:[],textures:[]};
 const chunks=[],matIndex=new Map(),imageIndex=new Map();let length=0;
 function append(bytes){
  const pad=Buffer.alloc((4-bytes.length%4)%4),view=g.bufferViews.length;
  g.bufferViews.push({buffer:0,byteOffset:length,byteLength:bytes.length});chunks.push(bytes,pad);length+=bytes.length+pad.length;return view;
 }
 function texture(tex){
  const image=tex?.image;if(!image?.encoded)return null;
  if(imageIndex.has(image))return imageIndex.get(image);
  const index=g.images.length;
  g.images.push({bufferView:append(image.encoded),mimeType:'image/jpeg'});g.textures.push({source:index});imageIndex.set(image,index);return index;
 }
 function accessor(attr,position=false){
  if(!attr.array)throw new Error('Interleaved export is not supported');
  const types=new Map([[Float32Array,5126],[Uint32Array,5125],[Uint16Array,5123],[Uint8Array,5121]]),componentType=types.get(attr.array.constructor);
  if(!componentType)throw new Error('Unsupported component type');
  const a=Buffer.from(attr.array.buffer,attr.array.byteOffset,attr.array.byteLength),view=append(a);
  const acc={bufferView:view,componentType,count:attr.count,type:{1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4',16:'MAT4'}[attr.itemSize]};
  if(attr.normalized)acc.normalized=true;
  if(position){acc.min=[Infinity,Infinity,Infinity];acc.max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<attr.count;i++)for(let k=0;k<3;k++){const x=attr.array[i*3+k];acc.min[k]=Math.min(acc.min[k],x);acc.max[k]=Math.max(acc.max[k],x)}}
  g.accessors.push(acc);return g.accessors.length-1;
 }
 if(skeleton){
  const joints=skeleton.bones.map((b,i)=>i+1);
  for(const bone of skeleton.bones){
   const children=bone.children.filter(b=>skeleton.bones.includes(b)).map(b=>skeleton.bones.indexOf(b)+1);
   g.nodes.push({name:bone.name,translation:bone.position.toArray(),rotation:bone.quaternion.toArray(),...(children.length?{children}:{})});
  }
  for(let i=0;i<skeleton.bones.length;i++)if(!skeleton.bones.includes(skeleton.bones[i].parent))g.nodes[0].children.push(i+1);
  const inverse=new Float32Array(skeleton.boneInverses.flatMap(m=>m.toArray()));
  g.skins=[{name:'Riftblade 13 joint bind',joints,inverseBindMatrices:accessor(new T.BufferAttribute(inverse,16)),skeleton:joints[0]}];
 }
 const attributes={position:'POSITION',normal:'NORMAL',uv:'TEXCOORD_0',color:'COLOR_0',skinIndex:'JOINTS_0',skinWeight:'WEIGHTS_0'};
 for(const part of parts){
  const geo=part.geometry,material=part.material;
  if(!matIndex.has(material)){
   matIndex.set(material,g.materials.length);
   const pbr={baseColorFactor:[material.color.r,material.color.g,material.color.b,1],metallicFactor:material.metalness,roughnessFactor:material.roughness};
   const diffuse=texture(material.map),orm=texture(material.roughnessMap),normal=texture(material.normalMap),ao=texture(material.aoMap);
   if(diffuse!==null)pbr.baseColorTexture={index:diffuse};if(orm!==null)pbr.metallicRoughnessTexture={index:orm};
   const entry={name:material.name,pbrMetallicRoughness:pbr,doubleSided:material.side===T.DoubleSide};
   if(normal!==null)entry.normalTexture={index:normal,scale:material.normalScale.x};if(ao!==null)entry.occlusionTexture={index:ao,strength:material.aoMapIntensity};
   g.materials.push(entry);
  }
  const attrs={};
  for(const [key,semantic] of Object.entries(attributes))if(geo.attributes[key]&&(key!=='color'||material.vertexColors)&&(skeleton||!key.startsWith('skin')))attrs[semantic]=accessor(geo.attributes[key],key==='position');
  const primitive={attributes:attrs,material:matIndex.get(material)};
  if(geo.index)primitive.indices=accessor(geo.index);
  const mesh=g.meshes.length;g.meshes.push({name:part.name||name,primitives:[primitive]});
  const node=g.nodes.length;g.nodes.push({name:part.name||name,mesh,...(skeleton?{skin:0}:{})});g.nodes[0].children.push(node);
 }
 g.buffers[0].byteLength=length;
 const json=Buffer.from(JSON.stringify(g)),jsonPad=Buffer.alloc((4-json.length%4)%4,32),bin=Buffer.concat(chunks);
 const header=Buffer.alloc(20);header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+jsonPad.length+bin.length,8);header.writeUInt32LE(json.length+jsonPad.length,12);header.writeUInt32LE(0x4e4f534a,16);
 const binaryHeader=Buffer.alloc(8);binaryHeader.writeUInt32LE(bin.length,0);binaryHeader.writeUInt32LE(0x004e4942,4);
 return Buffer.concat([header,json,jsonPad,binaryHeader,bin]);
}

for(const role of ['operator','patrol','scout','elite','boss']){
 const p={enemy:role!=='operator',role};const o=buildOperator(base,skin,p);
 const parts=o.torso.children.filter(m=>m.isSkinnedMesh);
 const file='orion-'+role+'-v60.glb',data=encodeGLB(parts,o.skeleton,role);
 writeFileSync(new URL(file,out),data);console.log(file,data.length,'bytes');
}
for(const [name,parts] of [['orion-blade-v60',bladeTemplate({})],['orion-carbine-trim-v60',rifleTrimTemplate({})]]){
 const data=encodeGLB(parts,null,name);writeFileSync(new URL(name+'.glb',out),data);console.log(name+'.glb',data.length,'bytes');
}
