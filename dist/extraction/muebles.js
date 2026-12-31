// Scanned furniture and stores (Poly Haven, CC0; see art/FREE-ASSETS.md). Each
// model is one instanced batch with a close and a far mesh, refilled as the
// player walks; its pictures are fetched the first time it comes near.
import * as T from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
const NEAR=13,REACH=[42,95],STEP=2.5,url=f=>'./extraction/muebles/'+f+'?v=165';
export async function loadModels(){
 const {scene}=await new GLTFLoader().loadAsync(url('muebles.glb')),by=new Map();
 scene.traverse(o=>{if(!o.isMesh)return;const [n,m,l]=o.name.match(/^(.*?)\.?(\d)\.?(\d)$/).slice(1);if(!by.has(n))by.set(n,{name:n,mats:new Map(),box:new T.Box3()});const d=by.get(n);if(!d.mats.has(m))d.mats.set(m,[]);d.mats.get(m)[+l]=o.geometry;if(l==='0'){o.geometry.computeBoundingBox();d.box.union(o.geometry.boundingBox)}});
 return by;
}
export function furniture(scene,models){
 const root=new T.Group();scene.add(root);const L=new T.ImageBitmapLoader();L.setOptions({colorSpaceConversion:'none',premultiplyAlpha:'none'});const sets=new Map();let list=[],last=null,mark='';const queue=[];let busy=0;
 const pull=()=>{while(busy<4&&queue.length){const [f,done]=queue.shift();busy++;L.loadAsync(url(f)).then(b=>{const q=new T.Texture(b);q.needsUpdate=true;done(q)}).catch(()=>{}).finally(()=>{busy--;pull()})}};
 function paint(key){
  const m=new T.MeshStandardMaterial({color:0xd2d1c8,roughness:1,metalness:.35,visible:false});
  for(const [t,slots] of [['c',['map']],['n',['normalMap']],['r',['roughnessMap','metalnessMap']]])queue.push([key+'_'+t+'.webp',q=>{q.flipY=false;q.wrapS=q.wrapT=T.RepeatWrapping;q.anisotropy=4;if(t==='c'){q.colorSpace=T.SRGBColorSpace;m.visible=true}for(const s of slots)m[s]=q;m.needsUpdate=true}]);pull();return m}
 function set(n){let s=sets.get(n);if(!s){s={parts:[...models.get(n).mats].map(([m,l])=>({key:n+'.'+m,geo:l,mat:null,mesh:[null,null]})),cap:0};sets.set(n,s)}return s}
 function room(s,n){if(n<=s.cap)return;s.cap=Math.ceil(n*1.5)+4;for(const p of s.parts){p.mat||=paint(p.key);p.mesh.forEach((o,i)=>{if(o){root.remove(o);o.dispose()}const q=p.mesh[i]=new T.InstancedMesh(p.geo[i],p.mat,s.cap);q.frustumCulled=false;q.castShadow=!i;q.receiveShadow=true;root.add(q)})}}
 // items: {name, matrix, x, y, z, inside, order}
 function rebuild(items){list=items;last=null}
 function show(p,places){
  const free=Object.entries(places||{}).filter(([,v])=>v?.free).map(([k])=>k).join();if(last&&free===mark&&Math.hypot(p.x-last.x,p.z-last.z)<STEP&&Math.abs(p.y-last.y)<1)return;last={x:p.x,y:p.y,z:p.z};mark=free;
  const pick=new Map();for(const o of list){const d=Math.hypot(o.x-p.x,o.z-p.z);if(d>REACH[o.inside?0:1]||o.order&&places?.[o.order]?.free)continue;let q=pick.get(o.name);if(!q)pick.set(o.name,q=[[],[]]);q[d<NEAR&&Math.abs(o.y-p.y)<4?0:1].push(o.matrix)}
  for(const [n,s] of sets)if(!pick.has(n))for(const a of s.parts)for(const m of a.mesh)if(m)m.count=0,m.visible=false;
  for(const [n,q] of pick){const s=set(n);room(s,Math.max(q[0].length,q[1].length));for(const a of s.parts)q.forEach((l,i)=>{const m=a.mesh[i];l.forEach((t,j)=>m.setMatrixAt(j,t));m.count=l.length;m.visible=l.length>0;m.instanceMatrix.needsUpdate=true})}
 }
 return {rebuild,show,get stats(){return {modelos:sets.size,puestos:list.length}}};
}
