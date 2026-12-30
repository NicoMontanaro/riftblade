import test from 'node:test';import assert from 'node:assert/strict';
import {createActor,damage,mapData,tickActor,bodyTop,windowFor} from '../dist/extraction/world.js?v=150';
import {updateEnemy,configureEnemy} from '../dist/extraction/enemies.js?v=150';
import {specialize,craftFor,crafts,risen,canRaise,scareDog} from '../dist/extraction/specialists.js?v=150';
import {raised,openUp,SHIELD} from '../dist/extraction/shield.js?v=150';
import {openings} from '../dist/extraction/buildings.js?v=150';
import {registerHooks} from 'node:module';
registerHooks({resolve(n,c,next){return n==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(n,c)}});
const T=await import('three');
const {loadGuns}=await import('./ayuda/armas.mjs');const {setGuns,newGun,fitParts,holds}=await import('../dist/extraction/field-design.js?v=150');
const {grips}=await import('../dist/extraction/hands.js?v=150');
const at=(x,z,craft,o={})=>{const e=configureEnemy(createActor(x,z,true),0,()=>.5);Object.assign(e,{weapon:'rifle',role:'raider',level:1,yaw:0},o);return craft?specialize(e,craft):e};
const player=(x=0,z=0)=>createActor(x,z);
const run=(e,p,t,others=[e],actions={},solids=[])=>{for(let i=0;i<t*60;i++)updateEnemy(e,p,solids,others,1/60,actions,()=>.5)};
test('el escudo frena de frente, no por la espalda, y se abre',()=>{
 const e=at(0,0,'shield');e.yaw=0;const hp=e.health,front={x:0,z:-6,yaw:Math.PI},back={x:0,z:6,yaw:0};
 assert.ok(raised(e));assert.equal(damage(e,20,front),0);assert.equal(e.health,hp);assert.ok(e.plate<e.plateMax);
 damage(e,20,back);assert.ok(e.health<hp);const h=e.health;openUp(e);assert.ok(!raised(e));damage(e,10,front);assert.ok(e.health<h);
});
test('el escudo se gasta, y los pies quedan descubiertos',()=>{
 const e=at(0,0,'shield');e.yaw=0;const front={x:0,z:-6,yaw:Math.PI},hp=e.health;e.bare=true;damage(e,10,front);assert.ok(e.health<hp);e.bare=false;
 for(let i=0;i<40&&e.plate>0;i++)damage(e,20,front);assert.equal(e.plate,0);assert.ok(!raised(e));assert.ok(SHIELD.shin<.6);
});
test('el perro huele a quien se esconde, muerde y se asusta',()=>{
 const e=at(0,-7,'dog'),p=player();p.hiddenInGrass=true;let bites=0,barks=0;const a={bite:()=>bites++,bark:()=>barks++};
 run(e,p,5,[e],a);assert.ok(barks>0);assert.ok(bites>0);assert.ok(bodyTop(e)<1);scareDog(e,5);run(e,p,2,[e],a);assert.ok(Math.hypot(e.x-p.x,e.z-p.z)>6);
});
test('esquivar gana al salto del perro',()=>{
 const e=at(0,-3,'dog'),p=player();p.dash=1;let bites=0;run(e,p,3,[e],{bite:()=>bites++});assert.equal(bites,0);
});
test('el médico levanta a un caído una sola vez',()=>{
 const m=at(0,-20,'medic'),c=at(3,-20),p=player(0,60);Object.assign(c,{health:0,corpseGrounded:true,deathAge:1});
 const fallen=[c];let up=null;run(m,p,8,[m],{fallen,raise:o=>{o.revived=true;fallen.length=0;up=risen(o)}});
 assert.ok(up);assert.ok(up.health>0&&up.health<up.maxHP*.6);assert.equal(up.deathAge,undefined);assert.ok(!canRaise(up));
});
test('el tirador busca un puesto, tira y cambia de lugar',()=>{
 const e=at(0,-26,'sniper'),p=player();e.ai.last=[0,0];e.yaw=Math.PI;let shots=0;const spots=new Set();
 for(let i=0;i<60*45;i++){p.health=100;updateEnemy(e,p,[],[e],1/60,{shoot:()=>{shots++;return true}},Math.random);if(e.perch)spots.add(Math.round(e.x/3)+','+Math.round(e.z/3))}
 assert.ok(shots>=2,'tiros '+shots);assert.ok(spots.size>=2,'puestos '+spots.size);
});
test('la guarnición reparte especialistas siempre igual y ninguno cerca del campamento',()=>{
 const n={};for(let i=0;i<600;i++){const k=craftFor('puesto'+i,8);assert.equal(k,craftFor('puesto'+i,8));n[k]=(n[k]||0)+1;assert.equal(craftFor('puesto'+i,2),'')}
 for(const k in crafts)assert.ok(n[k]>10,k);assert.ok(n['']>300);
});
test('la mordida frena un momento y la esquiva la suelta',()=>{
 const p=player(),q=player(5);q.snag=.9;for(let i=0;i<30;i++){tickActor(p,1/60,[],{x:0,z:1});tickActor(q,1/60,[],{x:0,z:1})}assert.ok(q.z<p.z*.8);assert.ok(q.snag<.9);
});
test('cada pistola lleva su silenciador y la palma está en la empuñadura',async()=>{
 await loadGuns({setGuns});
 const p={gun:'twins',rifleId:'x',modKey:'silencer'},g=fitParts(newGun(p),p);assert.equal(g.children.length,2);for(const c of g.children)assert.equal(c.children.length,newGun({gun:'twins'}).children[0].children.length+1);
 assert.ok(grips.twins.L.at.y<-.06&&grips.twins.R.at.y<-.06);assert.ok(holds.twins.pair);
});
test('hay ventanas abiertas registradas y un soldado puede pasar por ellas',()=>{
 const {solids}=mapData({});assert.ok(openings.size>50);let ok=0,n=0;
 for(const [x,z,y,hor] of openings.values()){if(y>1.4||n>=60)continue;n++;for(const s of [1,-1]){const d=hor?[0,s]:[s,0],e=createActor(x-d[0],z-d[1],true),w=windowFor(e,solids,...d);if(!w||w.bars)continue;e.passing=w;for(let i=0;i<150&&e.passing;i++)tickActor(e,1/60,solids,{});if((e.x-x)*d[0]+(e.z-z)*d[1]>.3){ok++;break}}}
 assert.ok(ok>n*.6,ok+' de '+n);
});
test('linterna apagada de noche: de lejos no te ven; prendida, o disparando, sí',async()=>{
 const W=await import('../dist/extraction/weather.js?v=150');
 assert.ok(!W.torchOn({health:9},.9,'off'));assert.ok(W.torchOn({health:9,duck:1},.9,'on'));assert.ok(!W.torchOn({health:9,duck:1},.9,'auto'));assert.ok(!W.torchOn({health:9},0,'on'));
 assert.equal(W.shadeOf({},.9,true),0);assert.equal(W.shadeOf({reveal:1},.9,false),0);assert.equal(W.shadeOf({},.9,false),1);assert.equal(W.shadeOf({},.1,false),0);
 const seen=(d,o)=>{const e=at(0,-d),p=Object.assign(player(),o);e.yaw=Math.PI;e.ai.index=1;let s=false;for(let i=0;i<90&&!s;i++){updateEnemy(e,p,[],[e],1/60,{},()=>.5);s=e.ai.seen}return s};
 assert.ok(!seen(11,{shade:1}));assert.ok(seen(11,{shade:0}));assert.ok(seen(3,{shade:1}));
 const lit=at(0,-11),p=player();lit.ai.index=0;p.shade=1;assert.ok(W.nightReach(lit,p,0)>12);assert.ok(W.nightReach(lit,p,1)<6);
});
