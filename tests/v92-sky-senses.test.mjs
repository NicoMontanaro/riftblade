import assert from 'node:assert/strict';import test from 'node:test';
import {hourAt,hourText,skyAt,spell,boltAt,senses,DAY,SPELL} from '../dist/extraction/weather.js?v=164';
import {freshAwareness,tickAwareness,hear} from '../dist/extraction/awareness.js?v=164';
import {createActor} from '../dist/extraction/world.js?v=164';
import {mixOf} from '../dist/extraction/ambience.js';
import {groundUnder,roofed} from '../dist/extraction/ground.js';
import {stableShadowCenter} from '../dist/extraction/presentation.js?v=164';
test('el día avanza sin saltos y la noche es corta',()=>{
 let night=0;for(let c=0;c<DAY;c++){const a=hourAt(c),b=hourAt(c+1),d=(b-a+24)%24;assert.ok(d>0&&d<.05);if(a<5.5||a>20.5)night++}
 assert.ok(night>300&&night<560,'noche '+night);assert.equal(hourText(7),'07:00');assert.equal(hourText(13.5),'13:30');
});
test('el tiempo es continuo, repetible y arranca despejado',()=>{
 assert.equal(spell(0),'claro');let p=skyAt(0);const seen=new Set();
 for(let c=1;c<40000;c+=1){const s=skyAt(c);for(const k of ['rain','fog','cloud','wind','day','dusk'])assert.ok(Math.abs(s[k]-p[k])<.05,k+' '+c);assert.ok(Math.abs(Math.hypot(...s.sun)-1)<1e-6);seen.add(s.kind);p=s}
 assert.equal(seen.size,5);assert.deepEqual(skyAt(5123),skyAt(5123));
});
test('los truenos llegan después del relámpago y tapan el ruido',()=>{
 let bolts=0,covered=0;for(let c=0;c<3000;c+=.1){const b=boltAt(c,1);if(b){bolts++;assert.ok(b.delay>=.5)}}assert.ok(bolts);
 for(let c=800;c<1200;c+=.1){const s=skyAt(c);if(s.thunder){covered++;assert.ok(senses(s,false,{}).ear<.5)}}assert.ok(covered>0);
});
test('la noche oculta, la linterna delata',()=>{
 const day=senses(skyAt(600),false,{}),night=senses(skyAt(5000),false,{}),lit=senses(skyAt(5000),true,{});
 assert.ok(day.sight>.95);assert.ok(night.sight<.6);assert.ok(lit.sight>.9);
});
test('el radar solo sabe lo que se ve o se oye',()=>{
 const wall={x:0,y:2,z:-5,w:12,h:4,d:.4,solid:true},p=createActor(0,0),e=createActor(0,-9,true);p.yaw=0;let steps=0;
 const w=freshAwareness();for(let i=0;i<60;i++)tickAwareness(w,p,[e],[wall],1/60,()=>steps++);assert.ok(!e.spotted&&!w.pings.length&&!steps,'quieto detrás de la pared');
 e.speed=3.3;for(let i=0;i<90;i++)tickAwareness(w,p,[e],[wall],1/60,(a,d,m)=>{steps++;assert.ok(m)});assert.ok(steps>0&&w.pings.length&&!e.spotted,'se lo oye, no se lo ve');
 e.speed=0;for(let i=0;i<30;i++)tickAwareness(w,p,[e],[],1/60);assert.ok(e.spotted>0,'a la vista');
 p.yaw=Math.PI;for(let i=0;i<240;i++)tickAwareness(w,p,[e],[],1/60);assert.ok(!e.spotted,'de espaldas se lo pierde');assert.equal(w.pings.length,0);
 hear(w,3,3,'shot');hear(w,3.5,3,'shot');assert.equal(w.pings.length,1);
});
test('ambiente: grillos de noche, pájaros de día, ranas junto al agua',()=>{
 const d=mixOf(skyAt(600),{wet:1}),n=mixOf(skyAt(5000),{wet:1}),dry=mixOf(skyAt(5000),{wet:0});
 assert.ok(d.birds>.05&&d.crickets<.02);assert.ok(n.crickets>.04&&n.birds<.02);
 // De fondo: nunca tapa pasos ni tiros.
 for(const c of [600,5000,1050,2600]){const m=mixOf(skyAt(c),{wet:1});assert.ok(m.birds+m.wind+m.crickets<.2&&m.rain<.3)}assert.ok(n.frogs>dry.frogs*2);
});
test('el suelo y el techo que se pisa',()=>{
 const items=[{x:0,y:-.05,z:0,w:4,h:.1,d:4,m:'wood'},{x:0,y:3,z:0,w:4,h:.2,d:4,m:'tile'}];
 assert.equal(groundUnder(items,{x:0,y:0,z:0}),'wood');assert.equal(groundUnder(items,{x:6,y:0,z:0}),'grass');assert.equal(groundUnder(items,{x:6,y:0,z:0},.6),'mud');assert.equal(groundUnder(items,{x:6,y:-.3,z:0,wet:.2}),'wet');
 assert.ok(roofed(items,{x:0,y:0,z:0}));assert.ok(!roofed(items,{x:6,y:0,z:0}));
});
test('la sombra queda fija en la grilla con cualquier sol',()=>{
 for(const dir of [[-18,25,12],[20,14,-21],[-5,31,-9]]){const a=stableShadowCenter(19.17,-32.7,1024,dir),b=stableShadowCenter(...a,1024,dir);assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6);assert.ok(Math.hypot(a[0]-19.17,a[1]+32.7)<.2)}
});
