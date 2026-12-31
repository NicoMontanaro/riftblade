import {voices,works,isHeavy,carry} from './gunsound.js?v=161';
// Project effects decoded after a browser user gesture. Footsteps are short
// contacts; long clips, repeated events and overlapping voices are bounded.
export function soundEngine(){
 let ctx,master,veil,loading=false,buffers=new Map(),stepBank=[],takes=new Map(),lastStep=-Infinity,lastTake=-1;
 // What is underfoot: recorded takes for every kind of ground.
 const grounds={grass:6,grassrun:6,mud:2,wet:6,wade:6,wood:3,hoof:6,turf:6},groundTakes=new Map();let others=0;
 // One voice per firearm, the parts of working it, and what the place returns.
 const kit=new Map();let shots=[],lastCase=-1;
 const stepVoices=new Set(),banks={shot:3,smg:3,pistol:3,quiet:3,slash:4,clash:4,draw:1},volumes={shot:.72,smg:.64,pistol:.64,quiet:.5,slash:.66,clash:.62,draw:.42,hit:.6,step:.28,dash:.5,reload:.6,loot:.5};
 function start(){
  try{
   if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();// Loud things together are held back instead of breaking up.
    const limit=ctx.createDynamicsCompressor?.();veil=ctx.createBiquadFilter?.()||null;if(veil){veil.type='lowpass';veil.frequency.value=20000;veil.Q.value=.3;master.connect(veil)}const last=veil||master;if(limit){limit.threshold.value=-9;limit.ratio.value=8;limit.attack.value=.003;limit.release.value=.16;last.connect(limit);limit.connect(ctx.destination)}else last.connect(ctx.destination)}
   if(ctx.state!=='running'&&ctx.state!=='closed')ctx.resume().catch(()=>{});
   if(!loading){
    loading=true;
    for(let name of ['shot','slash','hit','step','dash','reload'])fetch(new URL('audio/'+name+'.wav?v=60',import.meta.url))
     .then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>buffers.set(name,b)).catch(()=>{});
    // Recorded variations; the single project sample stays as a fallback.
    for(const [name,count] of Object.entries(banks))for(let i=0;i<count;i++)fetch(new URL('audio/'+name+'-'+i+'.wav?v=71',import.meta.url))
     .then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{if(!takes.has(name))takes.set(name,[]);takes.get(name).push(b)}).catch(()=>{});
    for(const [name,count] of Object.entries(grounds))for(let i=0;i<count;i++)fetch(new URL('audio/step-'+name+'-'+i+(name==='hoof'||name==='turf'?'.wav?v=124':/^(grass|w[ea])/.test(name)&&name!=='wood'?'.wav?v=144':'.wav?v=113'),import.meta.url))
     .then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{if(!groundTakes.has(name))groundTakes.set(name,[]);groundTakes.get(name).push(b)}).catch(()=>{});
    for(const [key,file] of [...voices.flatMap(v=>[0,1,2].map(i=>['gun-'+v,'gun-'+v+'-'+i])),...works.map(w=>['work-'+w,'work-'+w]),...['tail-open','tail-room','far-light','far-heavy','boom'].map(n=>[n,n])])fetch(new URL('audio/'+file+(file.startsWith('work-paddle')?'.wav?v=126':file.startsWith('work-')?'.wav?v=117':'.wav?v=113'),import.meta.url))
     .then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{if(!kit.has(key))kit.set(key,[]);kit.get(key).push(b)}).catch(()=>{});
    fetch(new URL('audio/footsteps.json?v=61',import.meta.url)).then(r=>r.ok?r.json():null).then(async bank=>{
     const clips=await Promise.all((bank?.files||[]).slice(0,12).map(async file=>{
      // Only local names, never arbitrary URLs from a manifest.
      if(!/^[\w-]+\.wav$/.test(file))return null;
      try{const r=await fetch(new URL('audio/'+file+'?v=61',import.meta.url));if(!r.ok)return null;return await ctx.decodeAudioData(await r.arrayBuffer())}catch{return null}
     }));stepBank=clips.filter(Boolean);
    }).catch(()=>{});
   }
  }catch{}
 }
 // Somebody else's steps: placed around the listener, dull behind a wall.
 function steps(volume,source,listener,{ground,run=false,muffled=false}={}){
  if(!ctx||ctx.state!=='running'||volume<=0||others>=6)return false;
  const bank=groundTakes.get(ground)||stepBank,b=bank[Math.floor(Math.random()*bank.length)];if(!b)return false;
  const dx=source.x-listener.x,dz=source.z-listener.z,d=Math.hypot(dx,dz);if(d>26)return false;
  const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter?.(),p=ctx.createStereoPanner?.();
  s.buffer=b;s.playbackRate.value=.86+Math.random()*.16;g.gain.value=Math.min(1,volume)*(run?.75:.42)*(muffled?.6:1)/(1+(d*.17)**2);
  const chain=[s,g,f,p].filter(Boolean);if(f){f.type='lowpass';f.frequency.value=muffled?620:Math.max(1500,9000-d*320)}if(p&&d>.1)p.pan.value=(dx*Math.cos(listener.yaw)+dz*Math.sin(listener.yaw))/d*.9;
  chain.forEach((n,i)=>n.connect(chain[i+1]||master));others++;s.onended=()=>{others--;for(const n of chain)n.disconnect()};s.start();return true;
 }
 function play(name,volume=.7,source,listener,options={}){
  if(!ctx||ctx.state!=='running'||volume<=0)return false;
  const n=ctx.currentTime,isStep=name==='step';
  if(isStep&&(n-lastStep<.20||stepVoices.size>=2))return false;
  let distance=source&&listener?Math.hypot(source.x-listener.x,source.z-listener.z):0;
  if(distance>30)return false;
  const attenuation=1/(1+distance*.23);let pan=0;
  if(distance>.1)pan=((source.x-listener.x)*Math.cos(listener.yaw)+(source.z-listener.z)*Math.sin(listener.yaw))/distance;
  let b=buffers.get(name);
  const own=isStep&&groundTakes.get(options.ground);
  if(own?.length){lastTake=(lastTake+1+Math.floor(Math.random()*Math.max(1,own.length-1)))%own.length;b=own[lastTake]}
  else if(isStep&&stepBank.length){
   lastTake=stepBank.length===1?0:(lastTake+1+Math.floor(Math.random()*(stepBank.length-1)))%stepBank.length;
   b=stepBank[lastTake];
  }
  if(!takes.get(name)?.length&&['smg','pistol','quiet'].includes(name))name='shot';
  const bank=takes.get(name);
  if(bank?.length){const i=Math.floor(Math.random()*Math.max(1,bank.length-1));b=bank[i];if(bank.length>1){bank.splice(i,1);bank.push(b)}}
  if(!b&&(isStep||name==='reload'||name==='draw'))return false;
  try{
   const g=ctx.createGain(),level=(volumes[name]||.2)*(own?.length?1.5:1)*Math.min(1,Math.max(0,volume))*attenuation*(isStep?Math.max(0,Math.min(1,options.gain??1)):1);
   g.gain.value=level;
   const p=ctx.createStereoPanner?.();if(p){p.pan.value=pan;g.connect(p);p.connect(master)}else g.connect(master);
   if(b){
    const s=ctx.createBufferSource();s.buffer=b;s.playbackRate.value=isStep?.985+Math.random()*.03:(.94+Math.random()*.12)*(options.rate||1);s.connect(g);
    if(isStep){
     const duration=Math.min(b.duration,own?.length?.32:.22),end=n+duration/s.playbackRate.value;
     g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(level,n+.003);g.gain.setValueAtTime(level,Math.max(n+.003,end-.015));g.gain.linearRampToValueAtTime(0,end);
     stepVoices.add(s);lastStep=n;s.start(n,0,duration);
    }else s.start();
    s.onended=()=>{stepVoices.delete(s);s.disconnect();g.disconnect();p?.disconnect()};return true;
   }
   const o=ctx.createOscillator();o.connect(g);o.type=name==='shot'?'sawtooth':'triangle';const f={shot:130,slash:360,loot:730,hit:90,dash:180}[name]||300;
   o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(name==='loot'?f*1.5:f*.37,n+.09);g.gain.setValueAtTime(.045*volume*attenuation,n);g.gain.exponentialRampToValueAtTime(.0001,n+.10);o.start(n);o.stop(n+.12);o.onended=()=>{o.disconnect();g.disconnect();p?.disconnect()};return true;
  }catch{return false}
 }
 // One sample through its own gain, dulled and placed.
 function voice(b,level,{pan=0,cut=0,rate=1,late=0}={}){
  const s=ctx.createBufferSource(),g=ctx.createGain(),f=cut&&cut<15000?ctx.createBiquadFilter?.():null,p=pan?ctx.createStereoPanner?.():null,chain=[s,g,f,p].filter(Boolean);
  s.buffer=b;s.playbackRate.value=rate;g.gain.value=level;if(f){f.type='lowpass';f.frequency.value=cut}if(p)p.pan.value=pan;
  chain.forEach((n,i)=>n.connect(chain[i+1]||master));const v={s,g};s.onended=()=>{shots=shots.filter(x=>x!==v);for(const n of chain)n.disconnect()};s.start(ctx.currentTime+late);return v;
 }
 const place=(source,listener)=>{const dx=source.x-listener.x,dz=source.z-listener.z,d=Math.hypot(dx,dz);return {d,pan:d>.1?(dx*Math.cos(listener.yaw)+dz*Math.sin(listener.yaw))/d*.9:0}};
 const pick=key=>{const bank=kit.get(key);if(!bank?.length)return null;const i=Math.floor(Math.random()*Math.max(1,bank.length-1)),b=bank[i];if(bank.length>1){bank.splice(i,1);bank.push(b)}return b};
 // A shot: the report, and behind it a room or the open country. Only one tail
 // per shooter is kept, so a burst rolls on instead of piling up.
 const tails=new WeakMap();
 function gunshot(name,volume,source,listener,{roof=false,gain=1}={}){
  if(!ctx||ctx.state!=='running'||volume<=0)return false;const b=pick('gun-'+name);if(!b)return false;
  const {d,pan}=place(source,listener),c=carry(d),v=Math.min(1,volume)*gain,big=isHeavy(name);if(!c.near&&!c.far)return false;
  while(shots.length>=14){const old=shots.shift();try{old.s.stop()}catch{}}
  if(c.near){shots.push(voice(b,.70*v*c.near,{pan,cut:c.cut,rate:.975+Math.random()*.05,late:c.late}));
   const t=d<24&&pick(roof?'tail-room':'tail-open');if(t){const old=tails.get(source);if(old)old.g.gain.setTargetAtTime?.(0,ctx.currentTime,.03);const n=voice(t,(roof?.42:.30)*(big?1.35:.8)*v*c.near,{pan:pan*.5,rate:big?.86:1.06,late:c.late+.012});tails.set(source,n);shots.push(n)}}
  if(c.far){const f=pick(big?'far-heavy':'far-light');if(f)shots.push(voice(f,c.far*v,{pan:pan*.8,rate:.94+Math.random()*.1,late:c.late}))}
  return true;
 }
 // A part of a weapon being worked; heard only from close by.
 function work(name,volume,source,listener,{late=0,rate=1,reach=20}={}){
  if(!ctx||ctx.state!=='running'||volume<=0)return false;const b=pick('work-'+name);if(!b)return false;const {d,pan}=place(source,listener);if(d>reach)return false;
  if(name==='case'||name==='hull'){if(ctx.currentTime-lastCase<.11)return false;lastCase=ctx.currentTime}
  voice(b,Math.min(1,volume)*.62/(1+(d*3/reach)**2),{pan,cut:d>3?Math.max(1800,11000-d*9000/reach):0,rate:rate*(.97+Math.random()*.06),late});return true;
 }
 function boom(volume,source,listener){
  if(!ctx||ctx.state!=='running'||volume<=0)return false;const b=pick('boom');if(!b)return false;const {d,pan}=place(source,listener);if(d>120)return false;
  shots.push(voice(b,Math.min(1,volume)*.95/(1+d*.055),{pan:pan*.7,cut:Math.max(500,14000*Math.exp(-d/22)),late:Math.min(.32,d/343)}));return true;
 }
 // The world heard from inside a hurt body: 0 clear, 1 far away and dull.
 function muffle(k){if(!veil)return;const f=20000*(700/20000)**Math.max(0,Math.min(1,k));if(Math.abs((veil.goal||20000)-f)<20)return;veil.goal=f;veil.frequency.setTargetAtTime(f,ctx.currentTime,.18)}
 // Two low thumps, felt more than heard; they skip the veil.
 function heart(volume=.7,strength=1){
  if(!ctx||ctx.state!=='running'||volume<=0)return false;
  for(const [at,level,from] of [[0,.62,74],[.17,.42,62]]){
   const n=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(from,n);o.frequency.exponentialRampToValueAtTime(38,n+.13);
   g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(Math.min(1,volume)*level*strength,n+.012);g.gain.exponentialRampToValueAtTime(.0001,n+.19);
   o.connect(g);g.connect(ctx.destination);o.start(n);o.stop(n+.21);o.onended=()=>{o.disconnect();g.disconnect()};
  }return true;
 }
 // The squelch of the set: two short breaths of static, quiet.
 function radio(volume=.7){
  if(!ctx||ctx.state!=='running'||volume<=0)return false;const n=ctx.currentTime,b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.2),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1900;f.Q.value=.9;g.gain.setValueAtTime(0,n);
  for(const [t,l,v] of [[0,.045,1],[.085,.10,.6]]){g.gain.setValueAtTime(.055*volume*v,n+t);g.gain.setValueAtTime(0,n+t+l)}s.connect(f);f.connect(g);g.connect(master);s.start(n);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()};return true;
 }
 // Hot water into the gourd, or the last of it coming up the straw.
 function mate(volume=.7,kind='sip'){
  if(!ctx||ctx.state!=='running'||volume<=0)return false;const n=ctx.currentTime,L=kind==='pour'?1.25:.85,b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*L),ctx.sampleRate),d=b.getChannelData(0);let g0=0;
  for(let i=0;i<d.length;i++){const t=i/ctx.sampleRate;if(kind==='pour')d[i]=(Math.random()*2-1)*(.55+.45*Math.sin(t*61+3*Math.sin(t*17)));else{if(i%1100===0)g0=.25+.75*Math.random();d[i]=(Math.random()*2-1)*g0*(.4+.6*Math.abs(Math.sin(t*95)))}}
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.Q.value=kind==='pour'?2.2:3.2;f.frequency.setValueAtTime(kind==='pour'?900:520,n);f.frequency.linearRampToValueAtTime(kind==='pour'?1500:880,n+L);
  g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime((kind==='pour'?.045:.075)*volume,n+.10);g.gain.setValueAtTime((kind==='pour'?.045:.075)*volume,n+L-.18);g.gain.linearRampToValueAtTime(0,n+L);
  s.connect(f);f.connect(g);g.connect(master);s.start(n);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect()};return true;
 }
 // Two notes through the teeth.
 function whistle(volume=.7){
  if(!ctx||ctx.state!=='running'||volume<=0)return false;const n=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';
  o.frequency.setValueAtTime(1500,n);o.frequency.exponentialRampToValueAtTime(2050,n+.16);o.frequency.setValueAtTime(1950,n+.24);o.frequency.exponentialRampToValueAtTime(1380,n+.46);
  g.gain.setValueAtTime(0,n);for(const [t,v] of [[.03,.05],[.15,.045],[.20,0],[.27,.05],[.42,.035],[.50,0]])g.gain.linearRampToValueAtTime(v*volume,n+t);
  o.connect(g);g.connect(master);o.start(n);o.stop(n+.55);o.onended=()=>{o.disconnect();g.disconnect()};return true;
 }
 // A diesel on the road, only from close by. Distance Infinity stops it.
 let diesel=null;
 function motor(volume=.7,d=Infinity,boat=false){
  // An outboard is lighter and carries much further over the water.
  const near=boat?.75*Math.max(0,1-d/125)**2:Math.max(0,1-d/48)**2;if(!ctx||ctx.state!=='running')return;
  if(!near){if(diesel){const m=diesel;diesel=null;m.g.gain.setTargetAtTime(0,ctx.currentTime,.25);m.o.stop(ctx.currentTime+1.4);m.q.stop(ctx.currentTime+1.4)}return}
  if(!diesel){const o=ctx.createOscillator(),q=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=41;q.type='square';q.frequency.value=27.5;f.type='lowpass';f.frequency.value=190;g.gain.value=0;o.connect(f);q.connect(f);f.connect(g);g.connect(master);o.start();q.start();q.onended=()=>{o.disconnect();q.disconnect();f.disconnect();g.disconnect()};diesel={o,q,g,f}}
  diesel.o.frequency.setTargetAtTime(boat?92:41,ctx.currentTime,.1);diesel.q.frequency.setTargetAtTime(boat?61:27.5,ctx.currentTime,.1);diesel.f.frequency.setTargetAtTime(boat?430:190,ctx.currentTime,.1);
  diesel.g.gain.setTargetAtTime(.085*volume*near,ctx.currentTime,.2);
 }
 // A bark, or the yelp of one that has had enough: a throat, not a recording.
 function bark(volume=.7,source,listener,yelp=false){
  if(!ctx||ctx.state!=='running'||volume<=0)return false;const dx=source.x-listener.x,dz=source.z-listener.z,d=Math.hypot(dx,dz);if(d>42)return false;
  const n=ctx.currentTime,pan=ctx.createStereoPanner?.(),out=ctx.createGain();out.gain.value=Math.min(1,volume)*.34/(1+d*.09);if(pan){pan.pan.value=d>.1?(dx*Math.cos(listener.yaw)+dz*Math.sin(listener.yaw))/d*.8:0;out.connect(pan);pan.connect(master)}else out.connect(master);
  const times=yelp?[0,.17]:Math.random()<.5?[0,.26]:[0];let last=null;
  for(const at of times){const t=n+at,o=ctx.createOscillator(),w=ctx.createOscillator(),wg=ctx.createGain(),f=ctx.createBiquadFilter(),g=ctx.createGain(),base=(yelp?720:235)*(.93+Math.random()*.14),len=yelp?.13:.15;
   o.type='sawtooth';o.frequency.setValueAtTime(base*.8,t);o.frequency.linearRampToValueAtTime(base*1.35,t+.035);o.frequency.exponentialRampToValueAtTime(base*.62,t+len);w.type='square';w.frequency.value=yelp?40:74;wg.gain.value=base*(yelp?.05:.22);w.connect(wg);wg.connect(o.frequency);
   f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(yelp?1500:640,t);f.frequency.linearRampToValueAtTime(yelp?1900:1150,t+.04);f.frequency.exponentialRampToValueAtTime(yelp?900:520,t+len);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+len+.03);o.connect(f);f.connect(g);g.connect(out);o.start(t);w.start(t);o.stop(t+len+.05);w.stop(t+len+.05);last=o}
  last.onended=()=>{out.disconnect();pan?.disconnect()};return true;
 }
 return {start,play,gunshot,work,boom,bark,steps,muffle,heart,radio,whistle,mate,motor,get context(){return ctx},get output(){return master}};
}
