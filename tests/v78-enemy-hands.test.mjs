import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as T from '../dist/vendor/three.module.js';
import {createActor} from '../dist/extraction/world.js?v=151';
registerHooks({resolve(n,c,next){return n==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(n,c)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js'),{setAgent,setFaces,setLow}=await import('../dist/extraction/agent.js?v=151'),{buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js?v=151'),{animateOperator}=await import('../dist/extraction/operator-motion.js?v=151'),{setGuns,setArmory}=await import('../dist/extraction/field-design.js?v=151'),{gripsFor}=await import('../dist/extraction/hands.js?v=151'),{withoutHands}=await import('../dist/extraction/gloves.js?v=151');
const load=async f=>{const b=readFileSync(new URL('../dist/extraction/'+f+'.glb',import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene};
const base=await load('operative'),field=await load('field-operator'),low=await load('field-operator-low'),gun=await load('field-carbine'),agent=await load('agent/agent');
setArmory(await load('armory'));setGuns(await load('armas'));
const make=o=>{const p=Object.assign(createActor(0,0,true),{ai:{seen:true}},o);return {p,o:buildOperator(base,skinPartsFrom(field),p,m=>m,skinPartsFrom(low),gun)}};
const run=(r,n,each)=>{for(let i=0;i<n;i++){each?.(r.p,i);animateOperator(r.o,r.p,i/60,[],1/60);r.o.root.updateMatrixWorld(true)}return r};
const palm=(o,s)=>o.joints['hand'+s].localToWorld(o.palm[s].clone()),grip=(o,s)=>o.rifle.localToWorld(gripsFor(o.rifle.userData.kind)[s].at.clone());
test('sin el modelo del agente, el enemigo conserva sus manos de una pieza',()=>{const {o}=run(make({}),20);assert.ok(!o.palm&&!o.joints.handL)});
test('el enemigo usa un cuerpo entero con manos y su versión liviana de lejos',()=>{
 setAgent(agent,null);setFaces(JSON.parse(readFileSync(new URL('../dist/extraction/agent/caras.json',import.meta.url))),null);const raw=readFileSync(new URL('../dist/extraction/agent/bajo.bin',import.meta.url));setLow(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
 for(const outfit of ['regular','irregular'])for(const role of ['patrol','elite']){const {o}=run(make({outfit,role}),5);assert.equal(Object.keys(o.joints).filter(k=>/^f\d/.test(k)).length,30);assert.ok(o.palm.L&&o.palm.R);
  const n=l=>l.reduce((a,m)=>{m.traverse(q=>{if(q.isMesh)a+=(q.geometry.index?.count||q.geometry.attributes.position.count)/3});return a},0),near=n(o.lod.high),far=n(o.lod.low);assert.ok(far>300&&far<near*.35,'triángulos '+near+' / '+far);
  for(const m of [...o.lod.high,...o.lod.low])m.traverse(q=>{if(q.isMesh)assert.ok(q.geometry.attributes.position.array.every(Number.isFinite))})}
});
for(const kind of ['carbine','smg'])for(const [n,state] of [['apuntando',{}],['en calma',{ai:{seen:false}}],['agachado',{duck:1}],['cuerpo a tierra',{low:1,duck:1}],['sentado',{ai:{seen:false},rest:'sit'}]])test(`${kind}: las dos palmas quedan sobre el arma, ${n}`,()=>{
 const {o}=run(make({gun:kind,...structuredClone(state)}),120);for(const s of ['L','R']){const d=palm(o,s).distanceTo(grip(o,s));assert.ok(d<.03,s+' a '+(d*100).toFixed(1)+' cm')}
});
test('al recargar, la mano delantera va al cargador, vuelve y no da saltos',()=>{
 const r=run(make({}),60);let far=0,jump=0,prev=null,out=0,apart=0;run(r,150,(p,i)=>{p.reload=Math.max(0,1.9-i/60);const h=r.o.torso.worldToLocal(palm(r.o,'R'));if(prev&&i>1)jump=Math.max(jump,h.distanceTo(prev));prev=h;const m=r.o.mag;if(m){const d=m.position.distanceTo(r.o.seated);out=Math.max(out,d);if(d>.05&&m.visible)apart=Math.max(apart,palm(r.o,'R').distanceTo(m.getWorldPosition(new T.Vector3())))}far=Math.max(far,palm(r.o,'R').distanceTo(grip(r.o,'R')))});
 console.log('RECARGA alejada',far.toFixed(3),'salto',jump.toFixed(3),'cargador sale',out.toFixed(3),'mano a cargador',apart.toFixed(3));assert.ok(out>.12,'el cargador sale');assert.ok(far>.08);assert.ok(jump<.05);assert.ok(palm(r.o,'R').distanceTo(grip(r.o,'R'))<.03);
});
test('con katana el mango queda en la palma y las muñecas no se quiebran',()=>{
 for(const o of [{},{guard:true}]){const r=run(make({weapon:'katana',...o}),90,p=>{p.guard=!!o.guard});const hilt=r.o.sword.localToWorld(new T.Vector3(0,.034,.23));assert.ok(palm(r.o,'L').distanceTo(hilt)<.05);
  for(const s of ['L','R']){const q=r.o.joints['hand'+s].quaternion,bend=2*Math.acos(Math.min(1,Math.abs(q.w)));assert.ok(bend<1.75,s+' '+bend)}}
});
test('un enemigo con manos cae sin romper el dibujo, y el agente también',()=>{
 for(const enemy of [true,false])for(const low of [0,1]){const r=run(make({enemy,low,duck:low}),20);r.p.health=0;run(r,150,p=>{p.fallAge=(p.fallAge||0)+1/60;p.deathAge=p.fallAge});assert.ok([...r.o.torso.position.toArray(),...r.o.torso.quaternion.toArray()].every(Number.isFinite))}
});
