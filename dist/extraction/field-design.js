// Original ORIÓN field equipment. Materials and geometry are shared per role.
// Sources are ordinary indexed buffers; art/export_field_design.mjs exports
// them as glTF so they can also be used in a full game engine.
import {TINT} from './excellence.js?v=165';
import {machete,edgeGlow,macheteStyles} from './machete.js?v=165';
import {engraving} from './firearms.js?v=165';
import {farmTool} from './farm-tools.js?v=165';
import * as T from 'three';
import {toCreasedNormals,mergeGeometries} from '../vendor/BufferGeometryUtils.js';

export const identities={
 operator:{name:'Recuperador ORIÓN',cloth:0x36585e,pants:0x697268,armor:0x263c46,trim:0xd8ae68,lens:0x79c6c6,shoulder:1},
 patrol:{name:'Patrulla de óxido',cloth:0x756b52,pants:0x595d51,armor:0x614236,trim:0xe3b888,lens:0xc8aa7a,shoulder:0},
 scout:{name:'Explorador de frontera',cloth:0x626c55,pants:0x716957,armor:0x3f4d42,trim:0xb8c98c,lens:0xa5bf87,shoulder:-1},
 elite:{name:'Centinela de las ruinas',cloth:0x535968,pants:0x494e58,armor:0x303544,trim:0xda9966,lens:0xe9ac76,shoulder:2},
 boss:{name:'Guardián de las ruinas',cloth:0x494c56,pants:0x3c4349,armor:0x262e38,trim:0xcaa76d,lens:0xd4ad68,shoulder:3}
};
export const identityFor=p=>!p.enemy?'operator':identities[p.role]?p.role:'patrol';
// V60 restores the licensed model's real base-colour and surface maps.
// V59's flat recolour and primitive face/body overlays remain archived only.
const skinMaterials=new WeakMap();
const tints={operator:0xf0f5f6,patrol:0xf0cba4,scout:0xc6d79a,elite:0x8d97bd,boss:0x8c80a0};
let uniforms={};
export function setUniforms(maps){uniforms=maps}
export const outfitFor=p=>!p.enemy||p.role==='boss'?null:p.outfit==='irregular'?'irregular':'regular';
// The irregulars wear a plain close-fitting cap: pull the helmet onto the skull.
const caps=new WeakMap();
function capped(source){
 if(caps.has(source))return caps.get(source);
 const g=source.clone(),pos=source.attributes.position,nor=source.attributes.normal,n=pos.count;
 const P=new Float32Array(n*3),N=new Float32Array(n*3),c=[.003,1.70,.022],r=[.095,.122,.120];
 for(let i=0;i<n;i++){
  const v=[pos.getX(i),pos.getY(i),pos.getZ(i)],m=[nor.getX(i),nor.getY(i),nor.getZ(i)];
  const brow=v[2]>.085?1.70:v[2]>.02?1.672:1.655,t=Math.max(0,Math.min(1,(v[1]-brow)/.022)),w=t*t*(3-2*t),d=v.map((a,k)=>(a-c[k])/r[k]),q=Math.hypot(...d);
  if(w>0&&Math.abs(v[0])<.2&&q>1){
   const s=1+(q-1)*.07,e=d.map((a,k)=>a/q/r[k]),l=Math.hypot(...e);
   for(let k=0;k<3;k++){v[k]+=(c[k]+d[k]/q*s*r[k]-v[k])*w;m[k]+=(e[k]/l-m[k])*w*.85}
  }
  P.set(v,i*3);N.set(m,i*3);
 }
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));caps.set(source,g);return g;
}
export function designedSkin(source,p){
 const outfit=source.material.map&&uniforms[outfitFor(p)]?outfitFor(p):null,id=identityFor(p)+(outfit||'');
 let mats=skinMaterials.get(source.material);
 if(!mats){mats=new Map();skinMaterials.set(source.material,mats)}
 if(!mats.has(id)){
  const m=source.material.clone();m.name='Field PBR / '+id;
  // Untextured fallback parts keep their own colour; a near-white tint alone
  // turned distant enemies into blank mannequins.
  if(outfit){m.map=uniforms[outfit];m.color.set(p.role==='elite'?0xb4b6b4:0xf2f2ee)}
  else if(m.map)m.color.set(tints[identityFor(p)]);else m.color.multiply(new T.Color(tints[identityFor(p)]));
  m.vertexColors=false;m.roughness=.93;m.metalness=.025;
  m.normalScale.multiplyScalar(.65);mats.set(id,m);
 }
 return {geometry:outfit==='irregular'?capped(source.geometry):source.geometry,material:mats.get(id)};
}
// The model already carries a helmet, vest and backpack with authored detail.
// Do not cover those with the rejected block-shaped prototype equipment.
const noEquipment=Object.freeze([]);
export function equipmentTemplate(){return noEquipment}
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
// Blade tiers: ordinary steel, ember and relic. The aura follows the edge only.
export const bladeStyles={
 blade:{trail:0xc6d9da},
 ashblade:{glow:0xff6a2a,trail:0xff9a5c},
 foreman:{glow:0xffb52e,trail:0xffd27a},
 ferryman:{glow:0x3fd6b0,trail:0x8ff0d6},
 logger:{glow:0xd98a3a,trail:0xf0c48c},
 umbral:{glow:0x8a4dff,trail:0xb48cff}
};
// Weapon levels: an aura appears at +3 and changes at +5 and +7. Relics keep
// their own hue and only burn brighter.
export const plusGlow=n=>n>=9?0xffe9a8:n>=7?0xff3b30:n>=5?0xffc23d:n>=3?0x5fd8ff:null;
export const bladeKey=p=>(p.tool||bladeKind(p))+'+'+(p.bladePlus||0)+(p.bladeEx?'e':'');
export const bladeKind=p=>bladeStyles[p.bladeId]?p.bladeId:p.role==='boss'?'umbral':p.role==='elite'?'ashblade':'blade';
let armory=null;const glows=new Map();
export function setArmory(scene){armory=scene}
export function armoryModel(name){return armory?.getObjectByName(name)?.clone(true)||null}
function aura(kind,plus,ex=false){
 const id=kind+'+'+plus+(ex?'e':''),color=ex?TINT:bladeStyles[kind].glow??plusGlow(plus);
 if(!glows.has(id)){
const geometry=edgeGlow(1+.09*plus+(ex?.35:0));
  glows.set(id,{geometry,material:new T.MeshBasicMaterial({color,transparent:true,opacity:Math.min(.75,(ex?.5:.24)+.06*plus+(bladeStyles[kind].glow?.10:0)),blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})});
 }
 const g=glows.get(id),m=new T.Mesh(g.geometry,g.material);m.name='aura';return m;
}
function realBlade(kind){
 const m=real.machete?.clone(true),t=macheteStyles[kind].tint;if(!m)return null;if(t!==0xffffff)m.traverse(n=>{if(n.isMesh)n.material=finish(n.material,t)});return m;
}
export function newBlade(p){
 const kind=bladeKind(p),plus=p.bladePlus||0,glow=bladeStyles[kind].glow??plusGlow(plus);
 const group=new T.Group();group.name='Machete / '+kind;group.userData.trail=bladeStyles[kind].glow?bladeStyles[kind].trail:glow??bladeStyles[kind].trail;
 group.add(p.tool?farmTool(p.tool):realBlade(kind)||machete(kind));if(p.bladeEx&&!p.enemy)group.add(aura(kind,plus,true));else if(glow!==null)group.add(aura(kind,plus));return group;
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
export function rifleTrim(){
 const group=new T.Group();group.name='Field carbine / original PBR';return group;
}
// Firearms. Every model is placed so that its real grips meet the two hand
// targets; the stock stays .2845 m behind the origin, as the animation expects.
const V3=(x,y,z)=>new T.Vector3(x,y,z);
export const holds={
 carbine:{trigger:V3(0,-.112,.005),support:V3(.018,-.045,.235),mag:V3(.035,-.120,.115),muzzle:V3(0,.039,.625)},
 akm:{trigger:V3(0,-.112,.010),support:V3(.018,-.030,.255),mag:V3(.035,-.120,.135),muzzle:V3(.002,.012,.659)},
 smg:{trigger:V3(0,-.112,.005),support:V3(.016,-.080,.115),mag:V3(.02,-.090,.115),muzzle:V3(0,.0175,.236)},
 shotgun:{trigger:V3(0,-.080,.000),support:V3(.016,-.020,.250),mag:V3(.0,.040,.090),muzzle:V3(0,.032,.572)},
 recortada:{trigger:V3(0,-.075,-.030),support:V3(.016,-.020,.260),mag:V3(.0,.040,.100),muzzle:V3(0,.034,.394)},
 bolt:{trigger:V3(0,-.070,-.010),support:V3(.016,-.020,.270),mag:V3(.0,-.060,.110),muzzle:V3(0,.026,.848)},
 revolver:{trigger:V3(0,-.10,.10),support:V3(.022,-.10,.11),mag:V3(.03,-.03,.20),muzzle:V3(0,.016,.242)},
 twins:{trigger:V3(0,-.10,.10),support:V3(.384,-.10,.10),mag:V3(.30,-.24,.02),pair:true,muzzle:V3(0,-.0025,.276)}
};
// The invaders carry AKMs, and so do the chiefs who lost theirs.
const AKM=new Set(['bellringer','sower']);
export const gunKind=p=>p.gun==='shotgun'&&p.rifleId==='caulker'&&!p.enemy?'recortada':p.gun!=='carbine'&&holds[p.gun]?p.gun:p.enemy||AKM.has(p.rifleId)?'akm':'carbine';
// Parts of a weapon that change its model; enemies carry plain ones.
export const gunKey=p=>gunKind(p)+'|'+(p.enemy?'':(p.rifleId||'')+'|'+(p.modKey||'')+'|'+(p.riflePlus>=3?p.riflePlus:'')+(p.rifleEx?'e':''));
// Weapons of the same family differ in finish, barrel and sights, so that each
// one can be told apart in the hands, on the ground and in the menu.
export const gunLooks={
 vanguard:{tint:0xa9ad93,parts:['grip']},sentinel:{tint:0xc2ab85,parts:['scope','barrel']},bellringer:{parts:['scope','barrel']},deed:{tint:0xb4a78f,parts:['scope']},
 sower:{tint:0xcfc6ae},caulker:{tint:0xd8cdb8},dockhand:{tint:0xb9c4cc},heiress:{tint:0xe0d2ae},duet:{tint:0xf0dfb8}
};
const finishes=new Map();
function finish(m,tint){const id=m.uuid+tint;if(!finishes.has(id)){const c=m.clone();c.color.multiply(new T.Color(tint)).multiplyScalar(1.25);finishes.set(id,c)}return finishes.get(id)}
function dressGun(group,p){
 const look=!p.enemy&&gunLooks[p.rifleId];if(!look)return group;
 if(look.tint)group.traverse(n=>{if(n.isMesh)n.material=Array.isArray(n.material)?n.material.map(m=>finish(m,look.tint)):finish(n.material,look.tint)});
 const kind=group.userData.kind,own=(p.modKey||'').split('+');for(const id of look.parts||[]){const at=id==='barrel'||id==='wrap'?[0,holds[kind].muzzle.y,holds[kind].muzzle.z-.05]:rails[kind]?.[id];if(at&&!own.includes(id)){const m=part(id);if(id==='scope')m.name='telescopio';m.position.set(...at);group.add(m);if(id==='barrel')group.userData.reach=.132}}
 return group;
}
export const modPart=id=>part(id==='extmag'?'grip':id);
let partMats=null;const partCache=new Map();
function part(name){
 partMats??={black:new T.MeshStandardMaterial({name:'Accesorio negro',color:0x25282a,roughness:.58,metalness:.55}),glass:new T.MeshStandardMaterial({name:'Lente',color:0x27495a,roughness:.16,metalness:.7,emissive:0x07141a})};
 if(name==='scope'&&real.mira)return real.mira.clone(true);
 if(partCache.has(name))return partCache.get(name).clone();
 const g=new T.Group(),tube=(r,l,z,y=0,m='black',r2=r)=>{const c=new T.CylinderGeometry(r2,r,l,16);c.rotateX(Math.PI/2);c.translate(0,y,z);g.add(new T.Mesh(c,partMats[m]))},box=(w,h,d,x,y,z)=>{const c=new T.BoxGeometry(w,h,d);c.translate(x,y,z);g.add(new T.Mesh(c,partMats.black))};
 if(name==='silencer'){tube(.021,.15,.075);for(let i=0;i<5;i++)tube(.0225,.006,.025+i*.025);tube(.012,.004,.151)}
 if(name==='scope'){
  // A slim tube held by two rings that close on the rail, with two drums.
  const Y=.0315;tube(.0128,.118,.004,Y);tube(.0128,.030,.076,Y,'black',.0195);tube(.0195,.034,.108,Y);tube(.0206,.004,.124,Y);tube(.0165,.034,-.070,Y);tube(.0128,.012,-.047,Y,'black',.0128);tube(.0176,.006,-.086,Y);tube(.0172,.0015,.1262,Y,'glass');tube(.0140,.0015,-.0893,Y,'glass');
  for(const z of [-.030,.044]){tube(.0156,.014,z,Y);box(.013,.018,.014,0,.011,z);box(.024,.006,.018,0,.003,z)}
  const drum=(x,y,side)=>{const c=new T.CylinderGeometry(.0072,.0080,.013,18);if(side)c.rotateZ(Math.PI/2);c.translate(x,y,.008);g.add(new T.Mesh(c,partMats.black))};drum(0,Y+.0175);drum(-.0175,Y,true)}
 // The PU of the thirties: a short plain tube and two big drums.
 if(name==='pu'){
  const Y=.0315,tube=(r,l,z,y,m='black')=>{const c=new T.CylinderGeometry(r,r,l,40);c.rotateX(Math.PI/2);c.translate(0,y,z);g.add(new T.Mesh(c,partMats[m]))};tube(.0133,.150,0,Y);tube(.0146,.022,-.074,Y);tube(.0150,.004,-.086,Y);tube(.0144,.016,.078,Y);tube(.0149,.003,.0865,Y);tube(.0120,.0015,.0875,Y,'glass');tube(.0118,.0015,-.0882,Y,'glass');
  const drum=(x,y,side)=>{const add=(r,h,o)=>{const c=new T.CylinderGeometry(r,r,h,32);if(side)c.rotateZ(Math.PI/2);c.translate(side?x-o:x,side?y:y+o,.004);g.add(new T.Mesh(c,partMats.black))};add(.0125,.006,0);add(.0108,.009,.006);add(.0118,.003,.0115);add(.0035,.003,.014)};drum(0,Y+.0155);drum(-.0155,Y,true)}
 if(name==='barrel'){tube(.0125,.17,.085);tube(.018,.035,.165)}
 if(name==='wrap')for(let i=0;i<5;i++)tube(.0215,.012,i*.017);
 if(name==='grip'){const c=new T.CapsuleGeometry(.0135,.046,6,16);c.rotateX(.10);c.translate(0,-.043,.002);g.add(new T.Mesh(c,partMats.black));for(let i=0;i<4;i++){const r=new T.TorusGeometry(.0138,.0011,6,18);r.rotateX(Math.PI/2+.10);r.translate(0,-.032-i*.009,.003-i*.0009);g.add(new T.Mesh(r,partMats.black))}box(.027,.010,.044,0,-.004,0)}
 g.traverse(n=>{if(n.isMesh)n.castShadow=true});partCache.set(name,g);return g.clone();
}
let plate=null;
function mountPlate(){
 if(!plate){part('grip');const box=(w,h,d,x,y,z)=>{const b=new T.BoxGeometry(w,h,d);b.translate(x,y,z);return b};plate=new T.Mesh(mergeGeometries([box(.006,.046,.062,.0205,.036,.065),box(.022,.007,.016,.010,.0555,.043),box(.022,.007,.016,.010,.0555,.087)]),partMats.black);plate.castShadow=true;plate.userData.mount=true}
 return plate.clone();
}
const rails={carbine:{scope:[0,.0655,.085],grip:[0,.004,.290]},akm:{scope:[0,.0525,.050],grip:null},smg:{scope:[0,.060,.070],grip:null},bolt:{scope:null,grip:null}};
export function fitParts(group,p){
 if(!group||p.enemy||!p.modKey)return group;const kind=group.userData.kind||'carbine',hold=holds[kind]||holds.carbine,on=p.modKey.split('+');
 if(on.includes('silencer')){
  // Each pistol moves with its own hand: what is screwed on goes with it.
  const guns=hold.pair?group.children.slice(0,2):[null];
  for(const gun of guns){const m=part('silencer');m.position.set(0,hold.muzzle.y,hold.muzzle.z-.015+(group.userData.reach||0));if(gun){m.scale.set(.74,.74,.9);m.position.y-=gun.position.y;m.position.z-=gun.position.z;gun.add(m)}else group.add(m)}
 }
 // A longer magazine: the same one, stretched downwards.
 if(on.includes('extmag'))group.getObjectByName('magazine')?.traverse(m=>{if(!m.isMesh)return;m.geometry.boundingBox||m.geometry.computeBoundingBox();const k=1.24,top=m.geometry.boundingBox.max.y;m.scale.y=k;m.position.y+=top*(1-k)});
 for(const id of ['scope','grip']){const at=on.includes(id)&&rails[kind]?.[id];if(at){const m=part(id);if(id==='scope')m.name='telescopio';m.position.set(...at);group.add(m)}}
 return group;
}
// Weapons made by other artists (art/FREE-ASSETS.md, V145): one node each, laid
// out in the frame of the hands by art/build_v145_armas.py. What moves hangs
// from its own node: magazine, bolt, drum, barrels, slide.
const real={},model={carbine:'m4',akm:'akm',smg:'vz61',shotgun:'coach',recortada:'recortada',bolt:'mosin',revolver:'colt',twins:'walther'};
export function setGuns(scene){
 const done=new Set();for(const n of [...scene?.children||[]]){
  n.traverse(o=>{if(o.name.startsWith(n.name)&&!o.isMesh&&o!==n)o.name=o.name.slice(n.name.length).replace(/^[._]/,'');if(!o.isMesh)return;o.castShadow=true;const m=o.material;if(!done.has(m)){done.add(m);m.metalness*=.62;if(n.name==='m4')m.color.setScalar(1.9);if(n.name==='mosin')m.color.setRGB(.62,.56,.54);if(n.name==='machete')m.color.setScalar(1.35);if(n.name==='vz61'||n.name==='colt')m.color.setScalar(1.25);if(m.map)m.map.anisotropy=4}});
  real[n.name]=n;
 }
 // Two cartridges seen from behind when a double barrel breaks open.
 const brass=new T.MeshStandardMaterial({color:0xb08a3e,metalness:.55,roughness:.38}),hull=new T.MeshStandardMaterial({color:0x7c2018,roughness:.6});
 for(const [id,x,y] of [['coach',.0125,.032],['recortada',.0115,.036]]){const b=real[id]?.getObjectByName('barrels');if(!b||b.getObjectByName('shells'))continue;b.updateMatrixWorld(true);const z=new T.Box3().setFromObject(b).min.z,g=new T.Group();g.name='shells';for(const s of [-1,1])for(const [m,r,l,o] of [[brass,.0105,.010,.000],[hull,.0095,.040,.024]]){const c=new T.Mesh(new T.CylinderGeometry(r,r,l,16),m);c.rotation.x=Math.PI/2;c.position.set(s*x,y-b.position.y,z+.004+o-b.position.z);g.add(c)}b.add(g)}
 // Where the knob of the bolt is, for the hand that works it.
 const b=real.mosin?.getObjectByName('bolt');if(b){const v=new T.Vector3(),k=new T.Vector3();b.traverse(o=>{const p=o.geometry?.attributes.position;if(p)for(let i=0;i<p.count;i++)if(v.fromBufferAttribute(p,i).x<k.x)k.copy(v)});b.userData.knob=k.toArray()}
}
export const realModel=name=>real[name]||null;
function bareGun(p,fallback=null){
 const kind=gunKind(p),group=new T.Group(),m=real[model[kind]];group.name='Arma / '+kind;group.userData.kind=kind;
 if(!m)return fallback?.clone(true)||null;
 for(const x of kind==='twins'?[0,.384]:[0]){const c=m.clone(true);c.position.set(x,0,0);group.add(c)}
 // The marksman's rifle comes with its telescope, on a steel mount fixed to
 // the left of the receiver, high enough for the bolt to work under it.
 if(kind==='bolt'){const g=new T.Group(),lens=part('pu');g.name='telescopio';g.userData.axis=[0,.0835];lens.position.set(0,.052,.065);g.add(lens,mountPlate());group.add(g)}
 return group;
}
export function newGun(p,fallback=null){const g=bareGun(p,fallback);return g?.userData.kind?etch(dressGun(g,p),p):g}
// From +3 on, the work of the smith shows on both sides of the weapon.
function etch(g,p){
 const ex=!p.enemy&&p.rifleEx,n=Math.max(ex?3:0,!p.enemy&&p.riflePlus||0);if(n<3)return g;const kind=g.userData.kind,color=ex?TINT:plusGlow(n);
 for(const at of kind==='twins'||kind==='revolver'?g.children.slice(0,kind==='twins'?2:1):[g])(at.getObjectByName('slide')||at).add(engraving(kind,n,color));return g;
}
