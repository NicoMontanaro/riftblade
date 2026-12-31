import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import * as T from '../dist/vendor/three.module.js';
import {createActor,tickActor} from '../dist/extraction/world.js';
registerHooks({resolve(name,context,next){return name==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(name,context)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
const {GLTFLoader}=await import('../dist/vendor/GLTFLoader.js'),{setAgent}=await import('../dist/extraction/agent.js?v=164'),{measured,timing}=await import('../dist/extraction/stride.js?v=164');
const {buildOperator,skinPartsFrom}=await import('../dist/extraction/operator.js?v=164'),{animateOperator}=await import('../dist/extraction/operator-motion.js?v=164');
const load=async f=>{const b=readFileSync(new URL('../dist/extraction/'+f+'.glb',import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene};
setAgent(await load('agent/agent'),null);const base=await load('operative'),gun=await load('field-carbine');
const at=(o,j,v=[0,0,0])=>new T.Vector3(...v).applyMatrix4(o.joints[j].matrixWorld);
export function record(input,{hz=120,seconds=4,skip=1.5,setup}={}){
 const p=createActor(0,0),o=buildOperator(base,skinPartsFrom(base),p,m=>m,[],gun),out=[];setup?.(p);
 for(let i=0;i<hz*seconds;i++){tickActor(p,1/hz,[],typeof input==='function'?input(i/hz):input);p.visualYaw??=p.yaw;animateOperator(o,p,i/hz,[],1/hz);o.root.position.set(p.x,p.y,p.z);o.root.updateMatrixWorld(true);
  if(i<hz*skip)continue;const f=o.motion.feet,row={v:p.speed,phase:f?.phase,hip:at(o,'pelvis').y-p.y,head:at(o,'head').y-p.y};
  for(const [k,s] of [['L',0],['R',1]]){const h=at(o,'thigh'+k),n=at(o,'shin'+k),a=at(o,'foot'+k),fx=Math.sin(p.visualYaw),fz=-Math.cos(p.visualYaw),flat=(u,w)=>Math.atan2((w.x-u.x)*fx+(w.z-u.z)*fz,-(w.y-u.y)),thigh=flat(h,n),shin=flat(n,a);
   const toe=at(o,'toe'+k),q=f?.feet[s].display;row[k]={kneeY:n.y-p.y,shin,pitch:q?q.pitch:0,thigh,knee:h.clone().sub(n).angleTo(n.clone().sub(a)),foot:q?-q.pitch:0,planted:f?.feet[s].planted,sole:Math.min(at(o,'toe'+k,[0,-.034,.04]).y,at(o,'foot'+k,[0,-.12,-.05]).y)-p.y,ball:toe,heel:at(o,'foot'+k,[0,-.13,-.06]),side:(a.x-p.x)*Math.cos(p.visualYaw)+(a.z-p.z)*Math.sin(p.visualYaw),ahead:(a.x-p.x)*fx+(a.z-p.z)*fz,miss:q?Math.hypot(a.x-q.x,a.y-q.y,a.z-q.z):0}}
  out.push(row)}
 return out;
}
// Speed of the part of the sole that bears weight: heel first, then ball.
const slip=(a,b)=>120*Math.min(Math.hypot(a.ball.x-b.ball.x,a.ball.z-b.ball.z),Math.hypot(a.heel.x-b.heel.x,a.heel.z-b.heel.z));
const deg=x=>x*180/Math.PI,rms=a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0)/a.length);
for(const [name,z,limit] of [['caminar',-.2,13],['trotar',-.55,14],['correr',-1,17]])test('la pierna sigue los ángulos medidos al '+name,()=>{
 const R=record({x:0,z}),v=R.at(-1).v,duty=measured(v,0).duty,own=timing(v).duty;
 const e={thigh:[],knee:[]};for(const r of R){const ph=r.phase<own?r.phase/own*duty:duty+(r.phase-own)/(1-own)*(1-duty),m=measured(v,ph);e.thigh.push(deg(r.L.thigh-m.thigh));e.knee.push(deg(r.L.knee-m.knee))}
 const max=k=>Math.max(...R.map(r=>deg(r.L[k]))),min=k=>Math.min(...R.map(r=>deg(r.L[k])));
 console.log(name,'v',v.toFixed(2),'apoyo',own.toFixed(2),'error muslo',rms(e.thigh).toFixed(1),'rodilla',rms(e.knee).toFixed(1),'| rodilla',min('knee').toFixed(0),max('knee').toFixed(0),'muslo',min('thigh').toFixed(0),max('thigh').toFixed(0),'| cadera',(100*(Math.max(...R.map(r=>r.hip))-Math.min(...R.map(r=>r.hip)))).toFixed(1),'cm | suela',Math.min(...R.map(r=>r.L.sole)).toFixed(3),'| IK',Math.max(...R.map(r=>r.L.miss)).toFixed(3));
 assert.ok(rms(e.thigh)<limit&&rms(e.knee)<limit);assert.ok(Math.min(...R.map(r=>r.L.sole))>-.035);
});
test('arrancar, frenar, girar e invertir no produce saltos ni patinazos',()=>{
 let seed=5;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;let inp={x:0,z:0},next=0;
 const R=record(t=>{if(t>=next){next=t+.25+r()*.7;const a=r()*6.283,m=[0,.35,1,1][Math.floor(r()*4)];inp={x:Math.cos(a)*m,z:Math.sin(a)*m}}return inp},{seconds:40,skip:.5});
 let jump=0,slide=[],hip=0,sink=0,at_=0;const big=[],per=[];
 for(let i=1;i<R.length;i++)for(const k of ['L','R']){const a=R[i-1][k],b=R[i][k],d=Math.max(Math.abs(b.thigh-a.thigh),Math.abs(b.knee-a.knee));per.push(d);if(d>.22)big.push(d);jump=Math.max(jump,d);hip=Math.max(hip,Math.abs(R[i].hip-R[i-1].hip));sink=Math.min(sink,b.sole);
  if(a.planted&&b.planted)slide.push(slip(a,b))}
 slide.sort((a,b)=>a-b);per.sort((a,b)=>a-b);const q=x=>slide[Math.floor(slide.length*x)];
 console.log('transiciones: salto máx/cuadro',deg(jump).toFixed(1),'° p99',deg(per[Math.floor(per.length*.99)]).toFixed(1),'>12.6°:',big.length,'de',R.length*2,'| cadera',(hip*1000).toFixed(1),'mm | suela',sink.toFixed(3),'| patinaje m/s p50',q(.5).toFixed(3),'p95',q(.95).toFixed(3));
 assert.ok(big.length/R.length<.004,'saltos '+big.length);assert.ok(sink>-.05);assert.ok(q(.5)<.05);
});
for(const [n,x,z,aim] of [['correr',0,-1],['caminar',0,-.2],['lateral',1,0,1],['atrás',0,1,1]])test('el pie apoyado no patina al ir a paso constante: '+n,()=>{
 const R=record({x,z},{setup:p=>{p.aiming=!!aim}}),s=[];for(let i=1;i<R.length;i++)for(const k of ['L','R'])if(R[i-1][k].planted&&R[i][k].planted)s.push(slip(R[i-1][k],R[i][k]));
 s.sort((a,b)=>a-b);const q=f=>s[Math.floor(s.length*f)];console.log('PAT',n,'v',R.at(-1).v.toFixed(1),'p50',q(.5).toFixed(2),'p90',q(.9).toFixed(2),'rodilla',Math.min(...R.map(r=>deg(r.L.knee))).toFixed(0),Math.max(...R.map(r=>deg(r.L.knee))).toFixed(0));
 assert.ok(q(.5)<.25&&q(.9)<1.2,q(.9));
});
for(const [n,x,z,aim,low] of [['quieto',0,0,0,.25],['avanza',0,-1,0,.28],['lento',0,-.4,0,.28],['lateral',1,0,1,.3],['atrás',0,1,1,.3]])test('agachado '+n+': las rodillas van a su altura y el tobillo no se quiebra',()=>{
 const R=record({x,z},{setup:p=>{p.crouched=true;p.aiming=!!aim}}),legs=R.flatMap(r=>[r.L,r.R]),held=legs.filter(l=>l.planted);
 if(n==='quieto'){
  // Quieto se apoya en una rodilla: una en tierra, sin hundirse, y la otra arriba.
  const a=R.at(-1),k=[a.L.kneeY,a.R.kneeY].sort((x,y)=>x-y);console.log('rodillas',k.map(v=>v.toFixed(3)).join(' '));
  assert.ok(k[0]>.04&&k[0]<.13&&k[1]>.38);
 }else assert.ok(Math.min(...legs.map(l=>l.kneeY))>low);
 assert.ok(Math.max(...held.map(l=>deg(Math.abs(l.shin)-Math.max(0,l.pitch))))<60);
 assert.ok(Math.min(...legs.map(l=>l.sole))>-.03);
 if(n==='quieto'){const a=R[0],b=R.at(-1);for(const k of ['L','R'])assert.ok(Math.hypot(a[k].ball.x-b[k].ball.x,a[k].ball.z-b[k].ball.z)<.005,'el pie quieto no se corre')}
});
