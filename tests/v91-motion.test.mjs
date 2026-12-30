import assert from 'node:assert/strict';
import test from 'node:test';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
const X=new URL('../dist/extraction/',import.meta.url);
registerHooks({resolve(s,c,n){return s==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:n(s,c)}});
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:256,height:256,close(){}});
const T=await import('three'),{GLTFLoader}=await import('../dist/vendor/GLTFLoader.js');
const V='?v='+readFileSync(new URL('game.js',X),'utf8').match(/world\.js\?v=(\d+)/)[1],load=f=>import(new URL(f,X).href+V);
const P=await load('performance.js'),AG=await load('agent.js'),{animateOperator}=await load('operator-motion.js'),{createActor,tickActor}=await load('world.js'),{beginFall,tickCorpse,deaths}=await load('balance.js');
const {knockdown,tickDown,DOWN}=await load('knockdown.js'),{hitPart,registerImpact,reactionPose}=await load('reaction.js'),{cutBody}=await load('sword-motion.js'),{SLASH}=await load('timing.js'),W=await load('weight.js'),{configureEnemy,updateEnemy}=await load('enemies.js');
const buf=f=>{const b=readFileSync(new URL('agent/'+f,X));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
P.readMotion(buf('motion.bin'));
const scene=(await new GLTFLoader().parseAsync(buf('agent.glb'),'')).scene;AG.setAgent(scene,()=>new Promise(()=>{}));
const at=(o,n)=>o.joints[n].getWorldPosition(new T.Vector3()),dt=1/60;
const body=(over={})=>{const p=Object.assign(createActor(0,0,true),{unarmed:true},over),o=AG.assembleAgent(p);for(let i=0;i<25;i++){animateOperator(o,p,i*dt,[],dt);o.root.updateMatrixWorld(true)}return {p,o}};
test('every clip is sane: unit rotations, hips near the body, loops without a seam',()=>{
 const pose=P.makePose(),again=P.makePose();
 for(const n of ['knock','rise','die','fall_back','fold','talk_loop','arms_loop','wait_loop','no','yes','plant','harvest','fix']){
  assert.ok(P.hasMotion(n),n);const L=P.clipLength(n);
  for(let t=0;t<=L;t+=L/20){P.sampleClip(n,t,pose);for(const q of pose.q)assert.ok(Math.abs(q.length()-1)<1e-3);assert.ok(pose.hip.y>0&&pose.hip.y<1.2&&Math.hypot(pose.hip.x,pose.hip.z)<1.3,n)}
  if(n.endsWith('_loop')){P.sampleClip(n,0,pose);P.sampleClip(n,L-1e-4,again);pose.q.forEach((q,i)=>assert.ok(q.angleTo(again.q[i])<.03,n+' costura'))}
 }
});
test('deaths: the body falls the way it was pushed, without snaps, and rests on the ground',()=>{
 for(let k=0;k<8;k++)for(const phase of [1,2]){
  const {p,o}=body({phase}),dir=k*Math.PI/4;p.health=0;p.hitDirection=dir;beginFall(p);let prev=at(o,'head'),low=1;
  for(let i=0;i<110;i++){tickCorpse(p,dt,()=>0);animateOperator(o,p,(i+25)*dt,[],dt);o.root.updateMatrixWorld(true);const h=at(o,'head');assert.ok(h.distanceTo(prev)<.3,'salto '+h.distanceTo(prev));prev=h;for(const n of ['head','handL','handR','shinL','shinR','footL','footR','pelvis'])low=Math.min(low,at(o,n).y)}
  assert.ok(o.deathSettled,'quieto');assert.ok(prev.y<.42&&prev.y>.02,'cabeza '+prev.y);assert.ok(low>-.01,'bajo el piso '+low);
  const h=at(o,'pelvis').sub(prev).multiplyScalar(-1),along=(h.x*Math.sin(dir)-h.z*Math.cos(dir))/Math.hypot(h.x,h.z);assert.ok(along>.6,`empuje ${k}: ${along}`);
 }
});
test('against a wall he never folds forward through it',()=>{
 const p=createActor(0,0,true);p.health=0;p.hitDirection=0;beginFall(p,(x,z)=>z<-1.3);assert.notEqual(p.deathProfile.clip,'fold');
 const q=createActor(0,0,true);q.health=0;q.hitDirection=0;beginFall(q,()=>false);assert.equal(q.deathProfile.clip,'fold');
 for(const d of Object.values(deaths))assert.ok(d.time<1.3&&d.to<=P.clipLength(d.clip)+.02,d.clip);
});
test('knockdown: on the back, a smaller target, and up again; chiefs and bosses keep their feet',()=>{
 const {p,o}=body();configureEnemy(p,0);assert.ok(knockdown(p,Math.PI));let lowest=9,t=0,flat=0;
 while(p.down&&t<4){tickDown(p,dt,[]);animateOperator(o,p,1+t,[],dt);o.root.updateMatrixWorld(true);lowest=Math.min(lowest,at(o,'head').y);flat=Math.max(flat,p.low||0);t+=dt}
 assert.ok(lowest<.4,'acostado '+lowest);assert.ok(flat>.8);assert.ok(Math.abs(t-DOWN.end)<.1);assert.equal(p.low,0);
 for(let i=0;i<40;i++){animateOperator(o,p,1+t+i*dt,[],dt);o.root.updateMatrixWorld(true)}assert.ok(at(o,'head').y>1.45,'de pie '+at(o,'head').y);
 assert.ok(!knockdown(Object.assign(createActor(0,0,true),{chief:'x'}),0)&&!knockdown(createActor(0,0),0)&&!knockdown(Object.assign(createActor(0,0,true),{role:'boss'}),0));
 const e=configureEnemy(createActor(0,0,true),0);let shots=0;knockdown(e,0);for(let i=0;i<60;i++)updateEnemy(e,createActor(0,4),[],[e],dt,{shoot:()=>shots++,slash:()=>shots++});assert.equal(shots,0);
});
test('a cut winds up, crosses with the hips dropping and comes back to rest',()=>{
 for(const side of [1,-1]){const p={attack:'slash',slashSide:side},f=a=>({...cutBody({...p,attackAge:a})});
  assert.ok(f(SLASH.windup).twist*side>.5&&f(SLASH.activeEnd).twist*side<-.7);assert.ok(f(SLASH.activeEnd).drop>.1&&f(SLASH.activeEnd).lean>.3);const e=f(SLASH.end);assert.ok(Math.abs(e.twist)<.01&&e.drop<.01);
  let last=f(0);for(let a=0;a<=SLASH.end;a+=dt){const n=f(a);assert.ok(Math.abs(n.twist-last.twist)<.32);last=n}}
 assert.equal(cutBody({}).twist,0);
});
test('standing still is alive but the feet do not slide',()=>{
 const p=Object.assign(createActor(0,0),{unarmed:true}),o=AG.assembleAgent(p),heads=[],feet=[];for(let i=0;i<600;i++){tickActor(p,dt,[],{});animateOperator(o,p,i*dt,[],dt);if(i>60&&i%6===0){o.root.updateMatrixWorld(true);heads.push(at(o,'head'));feet.push(at(o,'footL'))}}
 const span=a=>Math.max(...a.map(v=>v.distanceTo(a[0])));assert.ok(span(heads)>.008&&span(heads)<.16,'cabeza '+span(heads));assert.ok(span(feet)<.02,'pie '+span(feet));
});
test('where it hits matters, and the weight of a blow is short',()=>{
 const hit=h=>{const e=createActor(0,0,true);registerImpact(e,{x:0,z:3},{health:30});const part=hitPart(e,h);e.reaction.age=e.reaction.duration*.16;return {part,...reactionPose(e),stun:e.stun}};
 assert.equal(hit(1.6).part,'head');assert.ok(Math.abs(hit(1.6).head)>.05);const leg=hit(.5);assert.equal(leg.part,'leg');assert.ok(leg.compression>hit(1.1).compression*2&&leg.stun>=.2);
 const w=W.freshWeight();W.land(w,{hold:5,power:9,side:1});let slow=0,peak=0;for(let i=0;i<60;i++){if(W.tickWeight(w,dt)<1)slow+=dt;peak=Math.max(peak,Math.abs(w.x),Math.abs(w.y),Math.abs(w.roll))}
 assert.ok(slow<=.12&&peak<.05&&!w.live);
});
