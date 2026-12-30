import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {footstepGate} from '../dist/extraction/footstep-audio.js';
import {createActor} from '../dist/extraction/world.js';
import {updateFootwork} from '../dist/extraction/footwork.js';
import {soundEngine} from '../dist/extraction/audio.js';

test('stationary turns, crouch adjustments and reset contacts do not produce audible footsteps',()=>{
 const p=createActor(0,0),feet={},gate=footstepGate();let sounds=0;
 for(let i=0;i<600;i++){
  p.yaw=i/100;p.duck=i%120<60?1:0;
  const pose=updateFootwork(p,feet,1/60,()=>0);
  assert.equal(pose.walkSteps,0);
  if(gate.sample(p,i/60,pose.steps))sounds++;
 }
 assert.equal(sounds,0);
});
test('walking contacts are rate-limited and distance-limited without replaying a backlog',()=>{
 const p=createActor(0,0),gate=footstepGate();p.speed=6.5;const times=[];
 for(let i=0;i<600;i++){p.z-=p.speed/60;if(gate.sample(p,i/60,20))times.push(i/60)}
 assert.ok(times.length>=35&&times.length<=50);
 for(let i=1;i<times.length;i++)assert.ok(times[i]-times[i-1]>=.199);
 p.z-=15;assert.equal(gate.sample(p,20,50),null,'teleports cannot produce contact bursts');
 gate.reset();assert.equal(gate.sample(p,20,50),null);
});
test('airborne and dodge movement is quiet; crouch contact gain is lower',()=>{
 function contact(overrides){
  const p=Object.assign(createActor(0,0),{speed:2},overrides),g=footstepGate();g.sample(p,0,1);p.z-=.4;return g.sample(p,.22,1);
 }
 assert.equal(contact({grounded:false}),null);assert.equal(contact({dash:.2}),null);
 assert.ok(contact({duck:1}).gain<contact({duck:0}).gain*.5);
});
test('fallback cadence remains stable across display rates',()=>{
 const counts=[];
 for(const hz of [30,60,120]){
  const p=createActor(0,0),gate=footstepGate();p.speed=3;let count=0;
  for(let i=0;i<hz*10;i++){p.z-=p.speed/hz;if(gate.sample(p,i/hz,null))count++}
  counts.push(count);
 }
 assert.ok(Math.max(...counts)-Math.min(...counts)<=2);
});
test('contact WAV has no old 105ms lead-in, no long tail, and bounded peak',()=>{
 const b=readFileSync(new URL('../dist/extraction/audio/step.wav',import.meta.url));
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WAVE');
 const sampleRate=b.readUInt32LE(24),data=b.indexOf(Buffer.from('data')),length=b.readUInt32LE(data+4),start=data+8;
 assert.ok(length/2/sampleRate<=.22);
 let max=0,peakAt=0;
 for(let i=0;i<length/2;i++){const x=Math.abs(b.readInt16LE(start+i*2))/32768;if(x>max){max=x;peakAt=i/sampleRate}}
 assert.ok(max<=.381&&max>.1);assert.ok(peakAt<.04,'contact onset must follow the event promptly');
 assert.ok(Math.abs(b.readInt16LE(start+length-2))<3,'faded end avoids a cut click');
});
test('audio renderer bounds duplicate starts, voice overlap and contact duration',async()=>{
 const oldWindow=globalThis.window,oldFetch=globalThis.fetch,started=[];let ctx;
 const gain=()=>({gain:{value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}});
 class Context{
  constructor(){ctx=this;this.currentTime=0;this.state='running';this.destination={}}
  createGain(){return gain()}
  decodeAudioData(){return Promise.resolve({duration:.8})}
  createBufferSource(){const s={playbackRate:{value:1},connect(){},disconnect(){},start(...args){started.push({args,s})}};return s}
 }
 try{
  globalThis.window={AudioContext:Context};
  globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(4),json:async()=>({files:['step.wav']})});
  const sound=soundEngine();sound.start();await new Promise(resolve=>setTimeout(resolve,0));
  const p={x:0,z:0,yaw:0};
  assert.equal(sound.play('step',.7,p,p,{gain:.4}),true);
  assert.equal(sound.play('step',.7,p,p),false);
  ctx.currentTime=.25;assert.equal(sound.play('step',.7,p,p),true);
  ctx.currentTime=.50;assert.equal(sound.play('step',.7,p,p),false,'two unended voices are the hard maximum');
  started[0].s.onended();assert.equal(sound.play('step',.7,p,p),true);
  assert.ok(started.every(v=>v.args[2]<=.22));
 }finally{globalThis.window=oldWindow;globalThis.fetch=oldFetch}
});
