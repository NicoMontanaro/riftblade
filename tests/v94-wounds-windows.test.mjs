import test from 'node:test';
import assert from 'node:assert/strict';
import {createActor,tickActor,mapData,blocked,damage,canAct} from '../dist/extraction/world.js?v=161';
import * as M from '../dist/extraction/mortality.js?v=161';
import {beginFall,tickCorpse} from '../dist/extraction/balance.js?v=161';
const wall=(extra=[])=>[{x:-2.55,y:1.5,z:0,w:4,h:3,d:.28},{x:2.55,y:1.5,z:0,w:4,h:3,d:.28},{x:0,y:.49,z:0,w:1.1,h:.98,d:.28},{x:0,y:2.6,z:0,w:1.1,h:.8,d:.28},...extra];
const cross=(S,x=.2,hz=60)=>{const p=createActor(x,1);tickActor(p,1/hz,S,{});tickActor(p,1/hz,S,{z:-1,jump:true});const went=!!p.passing;let inside=false;for(let i=0;i<hz*2;i++){tickActor(p,1/hz,S,{});if(p.grounded&&blocked(S,p.x,p.z,p.y+.02))inside=true}return {p,went,inside}};
test('se entra por una ventana y se cae de pie del otro lado',()=>{for(const hz of [30,60,120]){const {p,went,inside}=cross(wall(),.2,hz);assert.ok(went&&!inside&&p.z<-.4&&p.grounded&&!p.passing&&p.duck===0&&Math.abs(p.y)<.01)}});
test('no se atraviesa una pared, una ventana angosta ni una tapada por dentro',()=>{
 assert.ok(!cross([{x:0,y:1.5,z:0,w:8,h:3,d:.28}]).went);
 assert.ok(!cross(wall([{x:-.4,y:1.6,z:0,w:.5,h:1.3,d:.28}]),0).went);
 assert.ok(!cross(wall([{x:0,y:1.5,z:-1,w:4,h:3,d:1.6}])).went);
});
test('mientras cruza no dispara ni esquiva',()=>{const S=wall(),p=createActor(0,1);tickActor(p,1/60,S,{});tickActor(p,1/60,S,{z:-1,jump:true});for(const a of ['shot','dash','jump','slash'])assert.ok(!canAct(p,a))});
test('las ventanas del mapa sin rejas se pueden cruzar',()=>{
 const d=mapData({}),S=d.solids;let ok=0,n=0;for(const s of d.items.filter(b=>!b.solid&&Math.abs(b.h-.105)<.002&&b.w>.9&&b.y<1.2).slice(0,60)){const p=createActor(s.x,s.z+.85);if(blocked(S,p.x,p.z,.12))continue;tickActor(p,1/60,S,{});tickActor(p,1/60,S,{jump:true});if(p.passing){n++;for(let i=0;i<60;i++)tickActor(p,1/60,S,{});if(p.z<s.z)ok++}}
 assert.ok(n>10&&ok>=n*.95,ok+'/'+n);
});
test('la herida se anuncia una vez, late y señala de dónde vino',()=>{
 const p=createActor(0,0),w=M.freshWounds();damage(p,60,{x:5,z:0});let news=[],beats=0;for(let i=0;i<300;i++){M.tickWounds(w,p,1/60);if(w.news)news.push(w.news);beats+=w.beat;if(i===0){assert.equal(w.marks.length,1);assert.ok(Math.abs(Math.sin(w.marks[0].angle)-1)<.01)}}
 assert.deepEqual(news,['herido']);assert.ok(beats>=4&&beats<9);p.health=100;for(let i=0;i<300;i++)M.tickWounds(w,p,1/60);assert.ok(w.level<.01&&w.condition==='entero');
});
test('la escena de la muerte cae, se oscurece y la cámara no salta ni atraviesa paredes',()=>{
 const p=createActor(0,0);damage(p,500,{x:0,z:-8,enemy:true,title:'Rastreador'});const S=[{x:0,y:1.5,z:3.2,w:12,h:3,d:.3}],cam={eye:[.8,1.7,2.6],dir:[0,-.05,-1],fov:53},d=M.beginDeath(p,cam);
 assert.match(d.cause,/Rastreador/);beginFall(p);let last=cam.eye;
 while(!M.sceneAt(d.age).over){d.age+=1/60;tickCorpse(p,M.deathPace(d.age)/60,()=>0);const c=M.deathCamera(d,p,S);assert.ok([...c.eye,...c.dir].every(Number.isFinite));assert.ok(Math.hypot(...c.eye.map((v,i)=>v-last[i]))<.12);assert.ok(c.eye[2]<3.05&&c.eye[1]>.3);last=c.eye}
 assert.ok(p.fallAge>=p.deathProfile.duration-.01&&M.sceneAt(d.age).dark===1);
});
