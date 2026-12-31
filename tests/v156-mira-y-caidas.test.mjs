import test from 'node:test';import assert from 'node:assert/strict';
import * as lens from '../dist/extraction/scope.js?v=161';
import {cameraPose,traceShot,aimFriction} from '../dist/extraction/camera.js?v=161';
import {createActor} from '../dist/extraction/world.js?v=161';
import {fitWeapon} from '../dist/extraction/mods.js?v=161';
import {gear} from '../dist/extraction/inventory.js?v=161';
import {restSpot,LAID,BESIDE} from '../dist/extraction/bodies.js?v=161';
import {rattle,configureEnemy} from '../dist/extraction/enemies.js?v=161';
import {shotSpread} from '../dist/extraction/feedback.js?v=161';
const D=1/60,armed=(id='yaguarete')=>{const p=createActor(0,0);p.weapon='rifle';p.rifleId=id;p.gun=gear[id].gun||'carbine';p.ammo=5;fitWeapon(p,gear[id],new Set());return p},look=(p,n=60)=>{p.aiming=true;for(let i=0;i<n;i++)lens.peer(p,D);return p};
test('sólo los fusiles de precisión llevan mira telescópica; la doble caño y el revólver, no',()=>{
 assert.deepEqual(Object.keys(gear).filter(k=>gear[k].glass).sort(),['sentinel','yaguarete']);
 for(const id of ['carpincho','revolver','standard']){const p=look(armed(id));assert.equal(p.glass,'');assert.ok(!lens.through(p));assert.equal(lens.reach(p),45)}
});
test('apuntar lleva el ojo a la mira y soltar lo devuelve; al recargar se sale',()=>{
 const p=armed(),far=cameraPose(p,[]);look(p,4);assert.ok(!lens.through(p));look(p);const v=cameraPose(p,[],far);assert.equal(v.glass,'poste');assert.equal(v.fov,14);assert.ok(Math.hypot(v.eye[0]-p.x,v.eye[2]-p.z)<.3,'el ojo está en el arma');
 p.reload=1;for(let i=0;i<20;i++)lens.peer(p,D);assert.ok(!lens.through(p));p.reload=0;look(p);assert.ok(lens.through(p));p.aiming=false;for(let i=0;i<20;i++)lens.peer(p,D);assert.ok(!cameraPose(p,[],v).glass);
});
test('la bala llega a 120 m y una pared la detiene',()=>{
 const p=look(armed());p.sway=[0,0];p.pitch=.042;const e=createActor(.17,-120,true);const pose=cameraPose(p,[]);
 assert.equal(traceShot(p,pose,[],[e],{range:lens.reach(p)}).actor,e);assert.equal(traceShot(p,pose,[],[e]).actor,null);
 assert.equal(traceShot(p,pose,[{x:0,y:2,z:-60,w:8,h:4,d:.3}],[e],{range:lens.reach(p)}).actor,null);
});
test('el pulso: quieto se aquieta, acostado casi no tiembla, a caballo cuesta y al rato hay que respirar',()=>{
 const p=look(armed(),30),before=lens.tremble({...p,still:0});assert.ok(lens.tremble({...p,still:2})<before*.4);assert.ok(lens.tremble({...p,still:7})>before);assert.ok(lens.tremble({...p,still:0,low:1})<before*.35);assert.ok(lens.tremble({...p,still:0,horse:{}})>before*2);assert.ok(lens.tremble({...p,still:0,speed:3})>before*2);
 assert.ok(shotSpread(p)<shotSpread({...p,scope:0})*.5);
});
test('con más aumento el giro es más lento, y la ayuda del mando sirve lejos',()=>{
 const a=look(armed()),b=look(armed('sentinel'));assert.ok(lens.turnRate(a)<.34&&lens.turnRate(b)<lens.turnRate(a));a.sway=[0,0];a.pitch=.042;const pose=cameraPose(a,[]),e=createActor(.17,-90,true);e.y=.24;assert.ok(aimFriction(a,pose,[],[e])<1);a.scope=0;assert.equal(aimFriction(a,pose,[],[e]),1);
});
test('los que se miran por la mira están vivos; los de atrás no gastan',()=>{
 const p=look(armed());assert.ok(lens.watched(p,{x:3,z:-110}));assert.ok(!lens.watched(p,{x:0,z:110}));assert.ok(!lens.watched(p,{x:60,z:-60}));assert.ok(!lens.watched(p,{x:0,z:-170}));
});
test('un tiro lejano pone en guardia a los de al lado, y desde el mismo nido cada vez se acercan más',()=>{
 const p=armed(),mk=(x,z)=>{const e=createActor(x,z,true);configureEnemy(e,0);return e},a=mk(0,-100),b=mk(60,-100);
 const n1=lens.nestShots(p);assert.equal(rattle([a,b],p,[2,1,-100],[],n1),1);assert.ok(a.stirred>0&&!b.stirred);assert.ok(a.ai.heardOnly&&a.ai.memory>0);const first=Math.hypot(a.ai.last[0],a.ai.last[1]);assert.ok(first>50,'no sabe dónde está: '+first);
 lens.nestShots(p);rattle([a],p,[2,1,-100],[],lens.nestShots(p));assert.ok(Math.hypot(...a.ai.last)<first-20);p.x=30;assert.equal(lens.nestShots(p),1);
 const c=mk(12,-100);assert.equal(rattle([c],p,[0,1,-100],[],1,true),0,'con silenciador, más lejos no se enteran');
});
test('las armas quedan al costado del caído, nunca debajo, y las dos pistolas una de cada lado',()=>{
 for(const clip of Object.keys(LAID))for(const face of [0,1.1,-2.4]){
  const e={x:5,z:-3,y:0,yaw:0,deathProfile:{clip,face,direction:face}},r=[Math.cos(face),Math.sin(face)],side=s=>s.dx*r[0]+s.dz*r[1],one=restSpot(e,0),two=restSpot(e,1);
  assert.ok(Math.abs(side(one))>=BESIDE*.77);assert.ok(side(one)*side(two)<0);
  const wall=restSpot(e,0,(x,z)=>(x-5)*r[0]+(z+3)*r[1]<0);assert.ok(side(wall)<0,'del lado de la pared no');
 }
 assert.equal(restSpot({x:0,z:0,deathProfile:{clip:'fold',face:0}},0,()=>false),null);assert.ok(restSpot({x:0,z:0,yaw:1,low:1,deathProfile:{direction:1}}));
});
