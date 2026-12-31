// Achica los modelos CC0 de Poly Haven y arma dist/extraction/muebles.glb: cada
// pieza con su malla de cerca y la de lejos, apoyada en el piso y mirando a +z.
// node art/muebles/armar.mjs CARPETA_MODELOS MESHOPTIMIZER SALIDA.glb
import fs from 'fs';import path from 'path';import {leer,caja} from './leer.mjs';
const [,,DIR,MO,OUT]=process.argv,{MeshoptSimplifier:Z}=await import(path.resolve(MO,'meshopt_simplifier.js'));await Z.ready;
// nombre: [triángulos de cerca, de lejos, materiales, nodos que quedan afuera, colgado]
export const LISTA={wine_barrel_01:[1100,160],Barrel_01:[900,140],barrel_03:[900,140],metal_jerrycan:[700,90],painted_wooden_chair_01:[724,180],painted_wooden_chair_02:[1000,200],
 painted_wooden_table:[600,120],wooden_table_02:[196,60],round_wooden_table_01:[1200,160],wooden_stool_01:[700,120],Rockingchair_01:[2200,300],
 painted_wooden_cabinet_02:[800,140],vintage_cabinet_01:[3000,200,[0,1]],GothicCabinet_01:[2400,160],wooden_bookshelf_worn:[900,160],old_bed_frame:[3200,320],
 painted_wooden_bench:[500,90],vintage_radio_transceiver:[3200,260,[0,1]],Lantern_01:[1500,120,[0]],old_military_crate:[900,80,[0],/_b$|cloth/],wooden_military_crate:[1000,80],
 ammo_box:[500,60],wooden_crate_01:[800,80],wooden_crate_02:[800,80],old_tyre:[700,120],worn_metal_rack:[1000,180],metal_office_desk:[1100,120],vintage_wooden_drawer_01:[1100,100],
 drill_press_01:[3000,240],bench_vice_01:[900,90],metal_toolbox:[900,80],treasure_chest:[2200,120],vintage_suitcase:[900,60,[0]],portable_generator:[2600,260,[0]],old_military_compressor:[3600,340,[0]],
 metal_trash_can:[1300,140,[0]],planter_pot_clay:[500,80],spinning_wheel_01:[3000,320],hanging_picture_frame_02:[300,24,[1]],handsaw_wood:[400,40],wooden_axe:[500,50],
 medical_box:[600,50],lifebuoy:[900,100],hanging_industrial_lamp:[1200,140,[0],null,true],jug_01:[600,60],wicker_basket_01:[1600,100],wicker_basket_02:[1500,120],wooden_bucket_01:[900,100],
 watering_can_metal_01:[800,80],rusted_wheel_rim_01:[900,90],small_oil_can_01:[700,60],mantel_clock_01:[600,40,[0]],};
// El banco original es alto: el asiento baja a la altura de sentarse y el respaldo crece.
const reshape={painted_wooden_bench:p=>{for(let i=1;i<p.length;i+=3)p[i]=p[i]<.652?p[i]*.72:.469+(p[i]-.652)*1.77}};
const chunks=[],views=[],accs=[],meshes=[],nodes=[];let off=0,sum=[0,0];
const view=(a,target)=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),p=(4-b.length%4)%4;views.push({buffer:0,byteOffset:off,byteLength:b.length,target});chunks.push(b,Buffer.alloc(p));off+=b.length+p;return views.length-1};
for(const [n,[near,far,mats=[0],out,hang]] of Object.entries(LISTA)){
 const m=leer(path.join(DIR,n));let ps=m.parts.filter(p=>mats.includes(p.mat)&&!(out&&out.test(p.node)));if(reshape[n])for(const p of ps)reshape[n](p.pos);const [a,b]=caja(ps),c=[(a[0]+b[0])/2,hang?b[1]:a[1],(a[2]+b[2])/2],total=ps.reduce((q,p)=>q+p.idx.length/3,0);
 for(const mat of mats){const l=ps.filter(p=>p.mat===mat);if(!l.length)continue;let nv=0;const P=[],A=[],I=[];
  for(const p of l){for(let i=0;i<p.pos.length/3;i++){for(let r=0;r<3;r++)P.push(p.pos[i*3+r]-c[r]);A.push(p.nor[i*3],p.nor[i*3+1],p.nor[i*3+2],p.uv[i*2],p.uv[i*2+1])}for(const i of p.idx)I.push(i+nv);nv+=p.pos.length/3}
  const pos=new Float32Array(P),att=new Float32Array(A),idx=new Uint32Array(I),share=idx.length/3/total;
  for(const [k,want] of [[0,near],[1,far]]){let id=idx;const goal=Math.max(12,Math.round(want*share))*3;
   if(id.length>goal){const w=k?[.15,.15,.15,.1,.1]:[.35,.35,.35,.5,.5];[id]=Z.simplifyWithAttributes(idx,pos,3,att,5,w,null,goal,k?.2:.06,['Prune']);if(id.length>goal*1.35)[id]=Z.simplifyWithAttributes(idx,pos,3,att,5,w,null,goal,k?.5:.15,['Prune','Permissive']);if(id.length>goal*1.6&&k)[id]=Z.simplifySloppy(idx,pos,3,null,goal,.3)}
   const map=new Map(),q=new Uint32Array(id.length),pp=[],nn=[],uu=[];id.forEach((v,i)=>{if(!map.has(v)){map.set(v,map.size);for(let r=0;r<3;r++)pp.push(pos[v*3+r]);const l=Math.hypot(att[v*5],att[v*5+1],att[v*5+2])||1;nn.push(att[v*5]/l*127,att[v*5+1]/l*127,att[v*5+2]/l*127,0);uu.push(att[v*5+3],att[v*5+4])}q[i]=map.get(v)});
   const N=map.size,lo=[0,1,2].map(r=>Math.min(...pp.filter((_,i)=>i%3===r))),hi=[0,1,2].map(r=>Math.max(...pp.filter((_,i)=>i%3===r)));
   const base=accs.length;accs.push({bufferView:view(new Float32Array(pp),34962),componentType:5126,count:N,type:'VEC3',min:lo,max:hi},{bufferView:view(Int8Array.from(nn,Math.round),34962),componentType:5120,normalized:true,count:N,type:'VEC3'},{bufferView:view(new Float32Array(uu),34962),componentType:5126,count:N,type:'VEC2'},{bufferView:view(new Uint16Array(q),34963),componentType:5123,count:q.length,type:'SCALAR'});
   views[accs[base+1].bufferView].byteStride=4;
   meshes.push({name:`${n}.${mat}.${k}`,primitives:[{attributes:{POSITION:base,NORMAL:base+1,TEXCOORD_0:base+2},indices:base+3}]});nodes.push({name:`${n}.${mat}.${k}`,mesh:meshes.length-1});sum[k]+=q.length/3;if(q.length/3>want*share*1.5+20)console.log(n,mat,k,'pedí',Math.round(want*share),'quedó',q.length/3)}}}
const bin=Buffer.concat(chunks),js=JSON.stringify({asset:{version:'2.0',generator:'riftblade'},scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes,accessors:accs,bufferViews:views,buffers:[{byteLength:bin.length}]}),J=Buffer.from(js+' '.repeat((4-Buffer.byteLength(js)%4)%4));
const h=Buffer.alloc(12),c1=Buffer.alloc(8),c2=Buffer.alloc(8);h.writeUInt32LE(0x46546C67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+J.length+bin.length,8);c1.writeUInt32LE(J.length,0);c1.writeUInt32LE(0x4E4F534A,4);c2.writeUInt32LE(bin.length,0);c2.writeUInt32LE(0x004E4942,4);
fs.writeFileSync(OUT,Buffer.concat([h,c1,J,c2,bin]));console.log(Object.keys(LISTA).length,'modelos',sum,'triángulos',(fs.statSync(OUT).size/1e6).toFixed(1)+' MB');
// Qué imagen usa cada material.
const im={};for(const [n,[,,mats=[0]]] of Object.entries(LISTA)){const {g}=leer(path.join(DIR,n));for(const k of mats){const m=g.materials[k],t=i=>i===undefined?null:decodeURIComponent(g.images[g.textures[i].source].uri);im[`${n}.${k}`]=[t(m.pbrMetallicRoughness?.baseColorTexture?.index),t(m.normalTexture?.index),t(m.pbrMetallicRoughness?.metallicRoughnessTexture?.index)]}}
fs.writeFileSync(OUT.replace(/\.glb$/,'.json'),JSON.stringify(im));
