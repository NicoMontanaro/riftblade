// The estero around the player: birds by day, crickets and frogs by night, wind,
// rain and thunder. Loops are folded on themselves when loaded, so no format or
// browser leaves a gap at the seam.
export const mixOf=(s,{wet=0,inside=0,fire=0}={})=>({birds:.10*s.day*(1-s.rain)*(1-.4*s.fog),crickets:.07*(1-s.day)*(1-.8*s.rain),fire:.34*fire,wind:.012+.075*s.wind*s.wind,rain:.24*s.rain,frogs:Math.min(1,(1-s.day)*.7+s.rain*.8)*(.25+.75*wet),dull:inside});
export function createAmbience(){
 let ctx=null,out=null,filter=null,loops=new Map(),shots=new Map(),frogAt=0,lastBolt=null,asked=false;
 const get=n=>fetch(new URL('audio/'+n+'?v=92',import.meta.url)).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b));
 function fold(b){const rate=b.sampleRate,x=Math.floor(rate*Math.min(1.2,b.duration*.2)),n=b.length-x,o=ctx.createBuffer(1,n,rate),a=b.getChannelData(0),d=o.getChannelData(0);for(let i=0;i<n;i++)d[i]=a[i];for(let i=0;i<x;i++){const t=i/x;d[i]=a[i]*Math.sqrt(t)+a[n+i]*Math.sqrt(1-t)}return o}
 function begin(c,master){
  if(asked||!c)return;asked=true;ctx=c;out=c.createGain();out.gain.value=0;filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=16000;out.connect(filter);filter.connect(master);
  for(const n of ['birds','crickets','wind','rain','fire'])get('amb-'+n+'.m4a').then(b=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=fold(b);s.loop=true;g.gain.value=0;s.connect(g);g.connect(out);s.start(0,Math.random()*s.buffer.duration);loops.set(n,g)}).catch(()=>{});
  for(const [n,f] of [['frog','frog.wav'],['thunder','thunder.m4a']])get(f).then(b=>shots.set(n,b)).catch(()=>{});
 }
 function once(n,gain,rate,pan=0){const b=shots.get(n);if(!b)return;const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner?.();s.buffer=b;s.playbackRate.value=rate;g.gain.value=gain;s.connect(g);if(p){p.pan.value=pan;g.connect(p);p.connect(out)}else g.connect(out);s.start();s.onended=()=>{s.disconnect();g.disconnect();p?.disconnect()}}
 return {begin,update(s,volume,where,playing=true){
  if(!ctx||ctx.state!=='running')return;const t=ctx.currentTime,m=mixOf(s,where),v=volume*(playing?1:.35);out.gain.setTargetAtTime(v,t,.4);filter.frequency.setTargetAtTime(where.inside?1400:16000,t,.35);
  for(const [n,g] of loops){
   // Gusts and birds come and go; there is silence between them.
   const swell=n==='wind'?.45+.55*Math.sin(t*.21)*Math.sin(t*.083+1):n==='birds'?Math.max(.12,Math.sin(t*.11)*.7+Math.sin(t*.047+2)*.5):1;
   g.gain.setTargetAtTime((m[n]||0)*Math.max(.1,swell),t,1.2)}
  if(playing&&m.frogs>.08&&t>frogAt){frogAt=t+.12+Math.random()*(1.5/m.frogs);once('frog',.015+.045*m.frogs*Math.random(),.62+Math.random()*.75,Math.random()*1.8-.9)}
  const b=s.bolt;if(b&&b.id!==lastBolt&&b.age>=b.delay&&b.age<b.delay+1){lastBolt=b.id;once('thunder',.6-.13*b.delay,.72+.25*Math.random(),Math.random()*1.2-.6)}
 }};
}
