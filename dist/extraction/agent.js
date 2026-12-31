// The player character: garments of agent.glb worn on one skeleton.
// It adds wrists, toes and fingers to the 13 joints shared by every other operator.
import * as T from 'three';
import {dress,lookKey} from './outfits.js?v=157';
import {enemyLook} from './uniforms.js?v=157';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {jointLimits,minReach} from './stance.js?v=157';
let kit=null,woman=null,child=null;const maps=new Map(),mats=new Map();let loadMap=null;
function kitFrom(scene,hair){
 const meshes=new Map();let bones=null,inverses=null;
 scene?.traverse(n=>{if(n.isSkinnedMesh){meshes.set(n.name,n.geometry);bones??=n.skeleton.bones;inverses??=n.skeleton.boneInverses}});
 // Haircuts and beards come in their own file, skinned to the same joints.
 if(meshes.size)hair?.traverse(n=>{if(n.isSkinnedMesh)meshes.set(n.name,n.geometry)});
 return meshes.size?{meshes,names:bones.map(b=>b.name),at:Object.fromEntries(bones.map((b,i)=>[b.name,new T.Vector3().setFromMatrixPosition(inverses[i].clone().invert())]))}:null;
}
export function setAgent(scene,load,hair=null){kit=kitFrom(scene,hair);loadMap=load}
// A second body on the same joints (mujer.glb). Without it everybody wears the first.
export function setWoman(scene,hair=null){woman=kitFrom(scene,hair)}
// Children: their own proportions, modelled at the size of the adult joints.
export function setChild(scene,hair=null){child=kitFrom(scene,hair);if(child?.meshes.has('body_head'))child.meshes.set('body_head',faceSheet(child.meshes.get('body_head')))}
const lookOf=p=>p.enemy?enemyLook(p):p.guise?.look||p.look;
export const kitOf=p=>p.kid&&child||lookOf(p)?.body==='mujer'&&woman||kit;
// ---- Faces. caras.json keeps, for each person, how far every vertex of the
// head, eyes and brows moves. Beards, hair and masks follow the skin under them.
const bytes=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
// Face sheets: the head at full detail on the left, the whole skin, small, on
// the right for neck and mouth. Both bodies come mapped to a plain square.
function faceSheet(g){
 const uv=g.attributes.uv,out=new Float32Array(uv.count*2);
 for(let i=0;i<uv.count;i++){const x=uv.getX(i)*2048,y=uv.getY(i)*2048,head=x>=1300&&y>=350&&y<=1754;out[i*2]=(head?x-1290:758+x/4)/1270;out[i*2+1]=(head?y-350:y/4)/1404}
 const n=g.clone();n.setAttribute('uv',new T.BufferAttribute(out,2));return n;
}
export function setFaces(men,women){
 for(const [k,data] of [[kit,men],[woman,women]]){
  if(!k||!data)continue;k.faces=data.faces;for(const n of ['body_head','body_face'])if(k.meshes.has(n))k.meshes.set(n,faceSheet(k.meshes.get(n)));k.unit=data.unit;k.shaped=new Map();
  for(const [name,m] of Object.entries(data.meshes||{})){
   const g=new T.BufferGeometry(),put=(n,A,size,norm)=>g.setAttribute(n,new T.BufferAttribute(new A(bytes(m[n])),size,norm));
   put('position',Float32Array,3);put('normal',Float32Array,3);put('uv',Float32Array,2);put('skinIndex',Uint8Array,4);put('skinWeight',Uint8Array,4,true);g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(m.index)),1));k.meshes.set(name,g);
  }
 }
}
export function shaped(k,mesh,face){
 const base=k.meshes.get(mesh),names=k.faces&&Object.keys(k.faces);if(!base||!names?.length||!/^(body_head|body_face|eyes|brows|beard|hair|mask)/.test(mesh))return base;
 if(!k.faces[face])face=names[0];const id=mesh+'|'+face;if(k.shaped.has(id))return k.shaped.get(id);
 const own=k.faces[face][mesh],g=base.clone(),p=g.attributes.position,out=new Float32Array(p.count*3);
 if(own){
  const d=new Int16Array(bytes(own.d));for(let i=0;i<p.count;i++){out[i*3]=p.getX(i)+d[i*3]*k.unit;out[i*3+1]=p.getY(i)+d[i*3+1]*k.unit;out[i*3+2]=p.getZ(i)+d[i*3+2]*k.unit}
  if(own.n)g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes(own.n)),3,true));
 }else{
  const head=k.meshes.get('body_head').attributes.position,d=new Int16Array(bytes(k.faces[face].body_head.d)),near=[];
  for(let i=0;i<head.count;i++)near.push(head.getX(i),head.getY(i),head.getZ(i));
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),best=[[9,0],[9,0],[9,0]];
   for(let j=0,q=0;j<head.count;j++,q+=3){const a=near[q]-x,b=near[q+1]-y,c=near[q+2]-z,e=a*a+b*b+c*c;if(e<best[2][0]){best[2]=[e,q];if(e<best[1][0])[best[1],best[2]]=[best[2],best[1]];if(best[1][0]<best[0][0])[best[0],best[1]]=[best[1],best[0]]}}
   let w=0,dx=0,dy=0,dz=0;for(const [e,q] of best){const v=1/(e+1e-6);w+=v;dx+=d[q]*v;dy+=d[q+1]*v;dz+=d[q+2]*v}
   out[i*3]=x+dx/w*k.unit;out[i*3+1]=y+dy/w*k.unit;out[i*3+2]=z+dz/w*k.unit;
  }
 }
 g.setAttribute('position',new T.BufferAttribute(out,3));k.shaped.set(id,g);return g;
}
// ---- The distant body: the whole outfit in one mesh with baked colours.
let distantKit=null;const lows=new Map(),lowMaterial=new T.MeshStandardMaterial({name:'Agente / lejos',vertexColors:true,roughness:.9,metalness:0,side:T.DoubleSide});
export function setLow(buffer){const n=new DataView(buffer).getUint32(0,true);distantKit={at:4+n,buffer,index:JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n)))}}
function lowBody(look){
 const id=lookKey(look);if(lows.has(id))return lows.get(id);const parts=[],tint=new T.Color();
 for(const d of dress(look)){
  const low=distantKit,e=low.index[d.mesh];if(!e)continue;const g=new T.BufferGeometry(),at=o=>low.at+o,c=new Uint8Array(low.buffer.slice(at(e.c),at(e.c)+e.v*4)),col=new Float32Array(e.v*3);
  tint.set(d.color??0xffffff);if(d.shade)tint.multiplyScalar(d.shade);for(let i=0;i<e.v;i++){col[i*3]=c[i*4]/255*tint.r;col[i*3+1]=c[i*4+1]/255*tint.g;col[i*3+2]=c[i*4+2]/255*tint.b}
  const n=new Int8Array(low.buffer.slice(at(e.n),at(e.n)+e.v*4)),N=new Float32Array(e.v*3);for(let i=0;i<e.v;i++)for(let k=0;k<3;k++)N[i*3+k]=n[i*4+k]/127;
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(low.buffer.slice(at(e.p),at(e.p)+e.v*12)),3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(col,3));
  g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(low.buffer.slice(at(e.j),at(e.j)+e.v*4)),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(low.buffer.slice(at(e.w),at(e.w)+e.v*4)),4,true));
  g.setIndex(new T.BufferAttribute(new Uint16Array(low.buffer.slice(at(e.i),at(e.i)+e.t*2)),1));parts.push(g);
 }
 const g=mergeGeometries(parts);parts.forEach(p=>p.dispose());lows.set(id,g);return g;
}
export const handKit=()=>kit&&(kit.hands??=kit.meshes.get('body_hands'),kit),agentReady=()=>!!kit,boneAt=n=>kit.at[n].clone();
function texture(name,color,then){
 if(!name||!loadMap)return null;const key=name+(color?'':'-n');let e=maps.get(key);
 if(!e){e={map:null,wait:[]};maps.set(key,e);loadMap(key,color).then(t=>{e.map=t;for(const f of e.wait)f(t);e.wait=[]}).catch(()=>{maps.delete(key)})}
 if(!e.map)e.wait.push(then);return e.map;
}
export const paint=d=>material(d);
function material(d){
 const id=[d.map,d.color,d.normal,d.alpha,d.rough,d.shade,d.blend].join('|');if(mats.has(id))return mats.get(id);
 const m=new T.MeshStandardMaterial({name:'Agente / '+d.mesh,color:d.color,roughness:d.rough??.93,metalness:0,side:T.DoubleSide});if(d.shade)m.color.multiplyScalar(d.shade);if(d.alpha)m.alphaTest=d.alpha;if(d.blend){m.transparent=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-1;m.side=T.FrontSide}
 m.map=texture(d.map,true,t=>{m.map=t;m.needsUpdate=true});
 if(d.normal){const name=d.normal===true?d.map:d.normal;m.normalMap=texture(name,false,t=>{m.normalMap=t;m.needsUpdate=true})}
 mats.set(id,m);return m;
}
const parentOf=k=>k==='body'?null:/^f\d/.test(k)?(k[2]==='1'?'hand'+k[3]:'f'+k[1]+(k[2]-1)+k[3]):/^(pelvis|head|arm)/.test(k)?'body':{fore:'arm',hand:'fore',thig:'pelvis',shin:'thigh',foot:'shin',toeL:'foot',toeR:'foot'}[k.slice(0,4)]+(k.startsWith('thigh')?'':k.at(-1));
export function assembleAgent(p){
 const kit=kitOf(p);if(!kit)return null;const root=new T.Group(),torso=new T.Group(),joints={};root.add(torso);
 for(const n of kit.names){const b=new T.Bone();b.name=n;joints[n]=b}
 for(const n of kit.names){const up=parentOf(n),b=joints[n];b.position.copy(kit.at[n]);if(up)b.position.sub(kit.at[up]);(up?joints[up]:torso).add(b)}
 root.updateMatrixWorld(true);
 const o={kit,root,torso,joints,skeleton:new T.Skeleton(kit.names.map(n=>joints[n])),gear:[],worn:new Map(),hipHeight:kit.at.pelvis.y,lod:null,agent:true,reach:.565,
  palm:{L:new T.Vector3(.030,-.079,.006),R:new T.Vector3(-.030,-.079,.006)}};
 wearLook(o,p);return o;
}
const flat=new Set(['eyes','brows','hair_base','beard_base','head_correa']);
export function wearLook(o,p){
 if(p.enemy&&o.look)return;
 // Nobody drinks through a neckerchief: it comes down for as long as the mate lasts.
 let look=lookOf(p);if(p.seat?.mate&&look?.face==='panuelo')look={...look,face:'sin'};const key=lookKey(look);if(o.look===key)return;o.look=key;const list=dress(o.kit===woman||look?.body!=='mujer'?look:{...look,body:'',hair:'colita'}),keep=new Set(list.map(d=>d.mesh)),far=o.lowDetail;
 for(const [n,m] of o.worn)m.visible=keep.has(n)&&!far;
 for(const d of list){
  let m=o.worn.get(d.mesh);const geometry=shaped(o.kit,d.mesh,look?.cara||'agente');if(!geometry)continue;
  if(!m){m=new T.SkinnedMesh(geometry,material(d));m.name=d.mesh;o.torso.add(m);m.bind(o.skeleton,new T.Matrix4());m.frustumCulled=false;m.userData.flat=flat.has(d.mesh);m.castShadow=!m.userData.flat;o.worn.set(d.mesh,m)}
  m.geometry=geometry;m.material=material(d);m.visible=!far;
 }
 if(distantKit&&o.kit===kit&&(p.enemy||p.captive)){
  const g=lowBody(look);if(!o.distant){const m=o.distant=new T.SkinnedMesh(g,lowMaterial);m.name='lejos';o.torso.add(m);m.bind(o.skeleton,new T.Matrix4());m.frustumCulled=false;m.castShadow=true;m.visible=!!far}
  o.distant.geometry=g;o.lod={high:list.map(d=>o.worn.get(d.mesh)).filter(Boolean),low:[o.distant]};
 }
}
// One garment by itself, folded out of the skeleton, to lie on the ground.
const shells={fieldvest:0x8a7550,plated:0x5f6546,garrison:0x37383a,poncho:0x56603a,coleto:0x6a4327,canana:0x9a7f4c};
export function garment(name,id){const g=kit?.meshes.get(name);if(!g)return null;const o=new T.Group(),m=new T.Mesh(g,material({mesh:name,map:'chaleco',color:shells[id]??0x8a7550,normal:'chaleco'}));m.position.set(0,-1.05,0);o.add(m);return o}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),dir=V(),pole=V(),elbow=V(),end=V(),wrist=V(),rest=V(),low=V(),fingers=V(),side3=V();
const turn=new T.Quaternion(),uq=new T.Quaternion(),lq=new T.Quaternion(),rel=new T.Quaternion(),twist=new T.Quaternion(),inv=new T.Quaternion(),fix=new T.Quaternion(),basis=new T.Matrix4(),down=V(0,-1,0);
const LIMIT=.80;
// Orientation of a fist around a handle: thumb along `axis`, knuckles as close
// as possible to the direction in which the forearm arrives.
// `lead` is where the edge must look, with a weight: in a cut the knuckles
// turn towards it as far as the wrist allows.
export function fistAround(o,side,axis,grip,out,lead=null,weight=0){
 dir.copy(grip).sub(o.joints['arm'+side].position);dir.y+=.20;dir.normalize();if(lead&&weight>0)dir.multiplyScalar(1-weight*.75).addScaledVector(lead,weight).normalize();
 // The handle crosses the palm at a slant, as in a real grip, so the hand
 // follows the forearm instead of hanging square to the blade.
 const along=dir.dot(axis),keep=Math.max(-.45,Math.min(.45,along));
 fingers.copy(dir).addScaledVector(axis,-along);if(fingers.lengthSq()<1e-6)fingers.set(0,-1,0);fingers.normalize().multiplyScalar(Math.sqrt(1-keep*keep)).addScaledVector(axis,keep);
 const y=fingers.clone().negate(),x=side3.crossVectors(y,axis).normalize(),z=x.clone().cross(y);return out.setFromRotationMatrix(basis.makeBasis(x.clone(),y,z));
}
export function solveHand(o,side,grip,facing,mix=1,out=.16){
 const upper=o.joints['arm'+side],lower=o.joints['fore'+side],hand=o.joints['hand'+side],s=side==='L'?-1:1;
 rest.copy(lower.position);low.copy(hand.position);const L=rest.length(),M=low.length();turn.copy(facing);
 for(let pass=0;pass<3;pass++){
  wrist.copy(o.palm[side]).applyQuaternion(turn).negate().add(grip);dir.copy(wrist).sub(upper.position);
  const len=Math.min(L+M-.012,Math.max(minReach(L,M,jointLimits.elbowMax),dir.length()));dir.normalize();
  const along=(L*L-M*M+len*len)/(2*len),bend=Math.sqrt(Math.max(0,L*L-along*along));
  pole.set(s*out,-1,-.20);pole.addScaledVector(dir,-pole.dot(dir)).normalize();
  elbow.copy(dir).multiplyScalar(along).addScaledVector(pole,bend);end.copy(dir).multiplyScalar(len).sub(elbow).normalize();
  fingers.copy(down).applyQuaternion(turn);const bent=fingers.angleTo(end);
  if(bent<=LIMIT||pass===2)break;
  // The wrist gives way before it breaks: bring the hand back to the forearm.
  fix.setFromUnitVectors(fingers,end);rel.identity().slerp(fix,1-LIMIT/bent);turn.premultiply(rel);
 }
 uq.setFromUnitVectors(rest.normalize(),elbow.normalize());
 lq.setFromUnitVectors(low.normalize(),end.applyQuaternion(inv.copy(uq).invert()));
 rel.copy(uq).multiply(lq).invert().multiply(turn);
 // Pronation belongs to the whole forearm, not to a single ring at the wrist.
 const d=rel.x*low.x+rel.y*low.y+rel.z*low.z;twist.set(low.x*d,low.y*d,low.z*d,rel.w);if(twist.lengthSq()<1e-8)twist.identity();twist.normalize();if(twist.w<0)twist.set(-twist.x,-twist.y,-twist.z,-twist.w);
 fix.identity().slerp(twist,.62);lq.multiply(fix);rel.premultiply(fix.invert());
 upper.quaternion.slerp(uq,mix);lower.quaternion.slerp(lq,mix);hand.quaternion.slerp(rel,mix);
}
