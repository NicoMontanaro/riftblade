// Original ORIÓN field equipment. Materials and geometry are shared per role.
// Sources are ordinary indexed buffers; art/export_field_design.mjs exports
// them as glTF so they can also be used in a full game engine.
import * as T from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';

export const identities={
 operator:{name:'Recuperador ORIÓN',cloth:0x36585e,pants:0x697268,armor:0x263c46,trim:0xd8ae68,lens:0x79c6c6,shoulder:1},
 patrol:{name:'Patrulla de óxido',cloth:0x756b52,pants:0x595d51,armor:0x614236,trim:0xe3b888,lens:0xc8aa7a,shoulder:0},
 scout:{name:'Explorador de frontera',cloth:0x626c55,pants:0x716957,armor:0x3f4d42,trim:0xb8c98c,lens:0xa5bf87,shoulder:-1},
 elite:{name:'Centinela de las ruinas',cloth:0x535968,pants:0x494e58,armor:0x303544,trim:0xda9966,lens:0xe9ac76,shoulder:2},
 boss:{name:'Guardián de Umbral',cloth:0x494c56,pants:0x3c4349,armor:0x262e38,trim:0xcaa76d,lens:0xd4ad68,shoulder:3}
};
export const identityFor=p=>!p.enemy?'operator':identities[p.role]?p.role:'patrol';
const colorCache=new Map();
const colors=id=>{
 if(!colorCache.has(id))colorCache.set(id,Object.fromEntries(Object.entries(identities[id]).filter(([k])=>['cloth','pants','armor','trim','lens'].includes(k)).map(([k,v])=>[k,new T.Color(v)])));
 return colorCache.get(id);
};
const dark=new T.Color(0x252e31),skin=new T.Color(0xa88f77);
function clothColor(id,x,y,z){
 const c=colors(id),a=Math.abs(x);
 if(y<.235||a>.285&&y<1.055)return dark;
 if(y<.96){
  if(y>.43&&y<.63&&z>.035)return c.armor;
  return c.pants;
 }
 if(y<1.075)return c.armor;
 if(y>1.66)return c.armor;
 if(y>1.54&&a<.14)return skin;
 if(y>1.375&&y<1.423&&a>.235)return c.trim;
 if(a<.228&&(z>.088||z<-.13))return c.armor;
 return c.cloth;
}
const skinGeometries=new WeakMap(),skinMaterials=new WeakMap();
export function designedSkin(source,p){
 const id=identityFor(p);
 let variants=skinGeometries.get(source.geometry);
 if(!variants){variants=new Map();skinGeometries.set(source.geometry,variants)}
 if(!variants.has(id)){
  const src=source.geometry,g=new T.BufferGeometry();
  // Keep the original vertex, normal, UV and skin buffers, including indices.
  for(const [key,attr] of Object.entries(src.attributes))g.setAttribute(key,attr);
  g.setIndex(src.index);g.groups=src.groups.map(v=>({...v}));g.morphAttributes=src.morphAttributes;
  const positions=src.attributes.position,array=new Float32Array(positions.count*3);
  for(let i=0;i<positions.count;i++){
   const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),c=clothColor(id,x,y,z);
   const weave=.94+.035*Math.sin(y*71+x*47)*Math.sin(z*83-y*19);
   array.set([c.r*weave,c.g*weave,c.b*weave],i*3);
  }
  g.setAttribute('color',new T.BufferAttribute(array,3));
  g.userData={...src.userData,fieldDesign:59,identity:id};variants.set(id,g);
 }
 let mats=skinMaterials.get(source.material);
 if(!mats){mats=new Map();skinMaterials.set(source.material,mats)}
 if(!mats.has(id)){
  const m=source.material.clone();m.name='ORIÓN / '+id;
  // Authored solid textile panels replace the former camouflage palette.
  // Normal/roughness/AO maps still supply surface detail without new images.
  m.map=null;m.color.set(0xffffff);m.vertexColors=true;m.roughness=.88;m.metalness=.025;
  m.normalScale.multiplyScalar(.60);mats.set(id,m);
 }
 return {geometry:variants.get(id),material:mats.get(id)};
}

const templateCache=new Map();
function builder(){
 const parts=new Map();
 return {
  add(g,material,bone=0,x=0,y=0,z=0,rx=0,ry=0,rz=0){
   g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
   const n=g.attributes.position.count,indices=new Uint16Array(n*4),weights=new Float32Array(n*4);
   for(let i=0;i<n;i++){indices[i*4]=bone;weights[i*4]=1}
   g.setAttribute('skinIndex',new T.BufferAttribute(indices,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
   if(!parts.has(material))parts.set(material,[]);parts.get(material).push(g);
  },
  box(m,b,w,h,d,x,y,z,rx=0,ry=0,rz=0){this.add(new T.BoxGeometry(w,h,d),m,b,x,y,z,rx,ry,rz)},
  panel(m,b,w,h,depth,x,y,z,bevel=.02){
   const s=new T.Shape();s.moveTo(-w/2+bevel,-h/2);s.lineTo(w/2-bevel,-h/2);s.lineTo(w/2,-h/2+bevel);s.lineTo(w/2,h/2-bevel);s.lineTo(w/2-bevel,h/2);s.lineTo(-w/2+bevel,h/2);s.lineTo(-w/2,h/2-bevel);s.lineTo(-w/2,-h/2+bevel);s.closePath();
   const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:1});g.translate(0,0,-depth/2);g.computeVertexNormals();this.add(g,m,b,x,y,z);
  },
  done(){
   return [...parts].map(([material,geometries])=>{
    const indexed=geometries.map(g=>{if(!g.index)return g;const n=g.toNonIndexed();g.dispose();return n});
    const geometry=mergeGeometries(indexed);indexed.forEach(g=>g.dispose());
    return {geometry,material};
   });
  }
 };
}
function materials(id){
 const c=identities[id];
 return {
  armor:new T.MeshStandardMaterial({name:id+' ceramic',color:c.armor,roughness:.68,metalness:.18}),
  trim:new T.MeshStandardMaterial({name:id+' identification',color:c.trim,roughness:.57,metalness:.32}),
  lens:new T.MeshStandardMaterial({name:id+' visor',color:c.lens,roughness:.22,metalness:.48})
 };
}
export function equipmentTemplate(p){
 const id=identityFor(p);
 if(templateCache.has(id))return templateCache.get(id);
 const cfg=identities[id],m=materials(id),b=builder();
 // Three shared material batches, rigidly weighted to the existing joints.
 // The face shield covers the face while preserving a human head silhouette.
 b.panel(m.armor,1,.237,.073,.028,0,1.724,.180,.017);
 b.panel(m.lens,1,.199,.038,.010,0,1.727,.199,.010);
 b.panel(m.armor,1,.146,.088,.039,0,1.632,.178,.025);
 for(let i=-1;i<=1;i++)b.box(m.lens,1,.008,.032,.004,i*.025,1.635,.200);
 // Chest shell and two angled identification bars form an original insignia.
 b.panel(m.armor,0,.304,.204,.033,0,1.319,.234,.037);
 for(const side of [-1,1])b.box(m.trim,0,.018,.079,.006,side*.061,1.333,.254,0,0,side*.35);
 b.box(m.trim,0,.047,.012,.006,.028,1.394,.254);
 // Close-fitting utility pack, readable in the third-person rear view.
 b.panel(m.armor,0,.204,.274,.074,0,1.304,-.239,.035);
 b.box(m.trim,0,.031,.134,.008,.052,1.307,-.281);
 b.box(m.trim,0,.088,.018,.008,-.024,1.385,-.281);
 if(id==='operator'||id==='elite'||id==='boss'){
  b.box(m.armor,0,.095,.170,.078,.164,1.220,-.258);
  b.box(m.armor,0,.047,.70,.039,.174,1.184,-.300,0,0,-.22);
  b.box(m.trim,0,.056,.021,.045,.232,1.451,-.300,0,0,-.22);
  b.box(m.trim,0,.056,.021,.045,.124,.962,-.300,0,0,-.22);
 }
 const shoulder=(side,bone,wide=false)=>{
  const w=wide?.147:.112,x=side*(wide?.303:.295);
  b.panel(m.armor,bone,w,wide?.170:.137,.155,x,1.405,-.005,.025);
 };
 if(cfg.shoulder>=0)shoulder(-1,2,cfg.shoulder>=2);
 if(cfg.shoulder>=1)shoulder(1,4,cfg.shoulder>=2);
 if(id==='elite'){
  b.box(m.trim,0,.093,.014,.007,0,1.238,.254);
  b.box(m.trim,0,.058,.014,.007,0,1.265,.254);
 }
 if(id==='boss'){
  // A high protective collar and broad shoulders identify the guardian.
  for(const side of [-1,1])b.panel(m.armor,0,.095,.169,.100,side*.184,1.489,-.044,.020);
  b.box(m.trim,0,.150,.020,.008,0,1.227,.254);
  b.box(m.trim,0,.110,.020,.008,0,1.257,.254);
  b.box(m.trim,0,.070,.020,.008,0,1.287,.254);
 }
 const template=b.done();templateCache.set(id,template);return template;
}

const bladeCache=new Map();
export function bladeTemplate(p){
 const id=identityFor(p);if(bladeCache.has(id))return bladeCache.get(id);
 const m=materials(id),b=builder();
 const steel=new T.MeshStandardMaterial({name:'ORIÓN satin blade',color:0xa2b6ba,roughness:.31,metalness:.8});
 const edge=new T.MeshStandardMaterial({name:'ORIÓN cutting bevel',color:0xdbe7e4,roughness:.24,metalness:.85});
 // Diamond cross-section with a restrained curve; the combat tip/socket
 // remains (.055, .016, .97), exactly as used by hit sweeps and trails.
 const vertices=[],indices=[],bevelIndices=[],rings=13;
 for(let i=0;i<rings;i++){
  const t=i/(rings-1),z=.285+t*.685,x=.055*t*t,w=(i===rings-1?.001:.022*(1-.55*t));
  vertices.push(x-w,.016,z,x,.021,z,x+w,.016,z,x,.011,z);
 }
 for(let i=0;i<rings-1;i++)for(let j=0;j<4;j++){
  const a=i*4+j,c=i*4+(j+1)%4;(j===1||j===2?bevelIndices:indices).push(a,c,a+4,c,c+4,a+4);
 }
 const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute(vertices,3));blade.setIndex(indices);blade.computeVertexNormals();blade.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(rings*4*2),2));
 const bevel=blade.clone();bevel.setIndex(bevelIndices);bevel.computeVertexNormals();b.add(blade,steel);b.add(bevel,edge);
 b.panel(m.trim,0,.109,.073,.016,0,.016,.255,.022);
 const handle=new T.CylinderGeometry(.021,.024,.325,10);b.add(handle,m.armor,0,0,.016,.072,Math.PI/2);
 // Raised diagonal wrap and two end caps, batched into the same trim mesh.
 for(let i=0;i<8;i++)b.box(m.trim,0,.037,.007,.010,0,.038,-.065+i*.038,0,0,i%2?.44:-.44);
 for(const z of [-.095,.235])b.add(new T.CylinderGeometry(.025,.025,.012,10),m.trim,0,0,.016,z,Math.PI/2);
 const template=b.done();bladeCache.set(id,template);return template;
}
export function newBlade(p){
 const group=new T.Group();group.name='ORIÓN / Hoja de recuperación';
 for(const part of bladeTemplate(p))group.add(new T.Mesh(part.geometry,part.material));
 return group;
}

const rifleCache=new Map();
export function rifleTrimTemplate(p){
 const id=identityFor(p);if(rifleCache.has(id))return rifleCache.get(id);
 const m=materials(id),b=builder();
 // Side shields and a compact sight surround the existing weapon. Grip,
 // magazine animation, stock socket and muzzle remain unchanged.
 for(const side of [-1,1]){
  b.box(m.armor,0,.012,.060,.154,side*.047,-.008,.177);
  b.box(m.trim,0,.004,.010,.064,side*.055,.005,.172);
 }
 b.box(m.armor,0,.072,.012,.088,0,.071,.022);
 for(const side of [-1,1])b.box(m.armor,0,.010,.048,.068,side*.034,.094,.022);
 b.box(m.trim,0,.070,.010,.068,0,.120,.022);
 const template=b.done();rifleCache.set(id,template);return template;
}
export function rifleTrim(p){
 const group=new T.Group();group.name='ORIÓN / CR-7';
 for(const part of rifleTrimTemplate(p))group.add(new T.Mesh(part.geometry,part.material));
 return group;
}
