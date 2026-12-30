// The estero around the player: birds by day, crickets and frogs by night, wind,
// rain and thunder. Loops are folded on themselves when loaded, so no format or
// browser leaves a gap at the seam.
export const mixOf=(s,{wet=0,inside=0,fire=0}={})=>({birds:.10*s.day*(1-s.rain)*(1-.4*s.fog),crickets:.07*(1-s.day)*(1-.8*s.rain),fire:.34*fire,wind:.012+.075*s.wind*s.wind,rain:.24*s.rain,frogs:Math.min(1,(1-s.day)*.7+s.rain*.8)*(.25+.75*wet),dull:inside});
export function createAmbience(){
 let ctx=null,out=null,filter=null,master0=null,loops=new Map(),shots=new Map(),frogAt=0,lastBolt=null,asked=false;
 const get=n=>fetch(new URL('audio/'+n+'?v=92',import.meta.url)).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b));
 function fold(b){const rate=b.sampleRate,x=Math.floor(rate*Math.min(1.2,b.duration*.2)),n=b.length-x,o=ctx.createBuffer(1,n,rate),a=b.getChannelData(0),d=o.getChannelData(0);for(let i=0;i<n;i++)d[i]=a[i];for(let i=0;i<x;i++){const t=i/x;d[i]=a[i]*Math.sqrt(t)+a[n+i]*Math.sqrt(1-t)}return o}
 function begin(c,master){
  if(asked||!c)return;asked=true;ctx=c;master0=master;out=c.createGain();out.gain.value=0;filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=16000;out.connect(filter);filter.connect(master);
  for(const n of ['birds','crickets','wind','rain','fire'])get('amb-'+n+'.m4a').then(b=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=fold(b);s.loop=true;g.gain.value=0;s.connect(g);g.connect(out);s.start(0,Math.random()*s.buffer.duration);loops.set(n,g)}).catch(()=>{});
  for(const [n,f] of [['frog','frog.wav'],['thunder','thunder.m4a']])get(f).then(b=>shots.set(n,b)).catch(()=>{});
 }
 // Things that sound from one spot: a guitar that plays a tune and rests, and
 // children at play. Loaded the first time one of them is close.
 const near={};let spots=null,playing=null,restUntil=0,laughAt=0;
 function heard(at,p,reach){const d=Math.hypot(at.x-p.x,at.z-p.z),k=Math.max(0,1-d/reach);return {gain:k*k,pan:d<1?0:.75*((at.x-p.x)*Math.cos(p.yaw)+(at.z-p.z)*Math.sin(p.yaw))/d}}
 function around(at,p,volume){
  if(!ctx||ctx.state!=='running')return false;const t=ctx.currentTime;
  if(!spots){if(!at.music&&!at.kids)return false;spots=ctx.createGain();spots.connect(master0);for(const n of ['guitarra','chicos','risa'])get(n+'.m4a').then(b=>near[n]=b).catch(()=>{});
   for(const n of ['tune','play']){const g=ctx.createGain(),q=ctx.createStereoPanner?.();g.gain.value=0;if(q){g.connect(q);q.connect(spots)}else g.connect(spots);near[n]={g,q}}}
  spots.gain.setTargetAtTime(volume,t,.3);
  const set=(c,at,reach,top)=>{const h=at?heard(at,p,reach):{gain:0,pan:0};c.g.gain.setTargetAtTime(h.gain*top,t,.35);c.q?.pan.setTargetAtTime(h.pan,t,.2);return h.gain};
  const loud=set(near.tune,at.music,34,.85),kids=set(near.play,at.kids,30,.34);
  if(loud>0&&!playing&&near.guitarra&&t>restUntil){const s=playing=ctx.createBufferSource();s.buffer=near.guitarra;s.connect(near.tune.g);s.start();s.onended=()=>{playing=null;restUntil=ctx.currentTime+9+Math.random()*12}}
  if(playing&&!at.music&&!playing.ending){playing.ending=true;playing.stop(t+1.4)}
  if(kids>0&&near.chicos&&!near.loop){const s=near.loop=ctx.createBufferSource();s.buffer=fold(near.chicos);s.loop=true;s.connect(near.play.g);s.start(0,Math.random()*20)}
  if(!at.kids&&near.loop){near.loop.stop(t+1.4);near.loop=null}
  if(at.laugh&&kids>.1&&near.risa&&t>laughAt){laughAt=t+38+Math.random()*40;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=near.risa;s.playbackRate.value=.96+Math.random()*.12;g.gain.value=.42;s.connect(g);g.connect(near.play.g);s.start()}
  return !!playing&&!playing.ending&&loud>0;
 }
 function once(n,gain,rate,pan=0){const b=shots.get(n);if(!b)return;const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner?.();s.buffer=b;s.playbackRate.value=rate;g.gain.value=gain;s.connect(g);if(p){p.pan.value=pan;g.connect(p);p.connect(out)}else g.connect(out);s.start();s.onended=()=>{s.disconnect();g.disconnect();p?.disconnect()}}
 return {begin,around,update(s,volume,where,playing=true){
  if(!ctx||ctx.state!=='running')return;const t=ctx.currentTime,m=mixOf(s,where),v=volume*(playing?1:.35);out.gain.setTargetAtTime(v,t,.4);filter.frequency.setTargetAtTime(where.inside?1400:16000,t,.35);
  for(const [n,g] of loops){
   // Gusts and birds come and go; there is silence between them.
   const swell=n==='wind'?.45+.55*Math.sin(t*.21)*Math.sin(t*.083+1):n==='birds'?Math.max(.12,Math.sin(t*.11)*.7+Math.sin(t*.047+2)*.5):1;
   g.gain.setTargetAtTime((m[n]||0)*Math.max(.1,swell),t,1.2)}
  if(playing&&m.frogs>.08&&t>frogAt){frogAt=t+.12+Math.random()*(1.5/m.frogs);once('frog',.015+.045*m.frogs*Math.random(),.62+Math.random()*.75,Math.random()*1.8-.9)}
  const b=s.bolt;if(b&&b.id!==lastBolt&&b.age>=b.delay&&b.age<b.delay+1){lastBolt=b.id;once('thunder',.6-.13*b.delay,.72+.25*Math.random(),Math.random()*1.2-.6)}
 }};
}
