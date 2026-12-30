import test from 'node:test';import assert from 'node:assert/strict';
import {createActor,mapData,canAct,lineClear} from '../dist/extraction/world.js?v=156';
import {configureEnemy,nav} from '../dist/extraction/enemies.js?v=156';
import {chiefs,crown} from '../dist/extraction/chiefs.js?v=156';
import {knockdown} from '../dist/extraction/knockdown.js?v=156';
import {chooseAction} from '../dist/extraction/action.js?v=156';
import {swordPose} from '../dist/extraction/sword-motion.js?v=156';
import * as D from '../dist/extraction/doors.js?v=156';
import * as F from '../dist/extraction/deeds.js?v=156';
const data=mapData();
const foe=(x=0,z=-1.3)=>{const e=configureEnemy(createActor(x,z,true),0,()=>.5);Object.assign(e,{x,z,y:0});return e};
const run=(p,s=[],t=1)=>{let out=null;for(let i=0;i<t*60;i++)out=F.tickDeed(p,1/60,s)||out;return out};
test('hay puertas traseras y con todas cerradas se llega adentro por otro lado',()=>{
 assert.ok(data.doors.length>=10,String(data.doors.length));const bad=[];
 for(const b of data.doors){const s=[-1.6,1.6].map(k=>b.leaf.hor?[b.x,b.z+k]:[b.x+k,b.z]);const r=nav.route(data.solids,...s[0],...s[1]);if(!r.length)bad.push([b.x,b.z]);else assert.ok(r.length>6,'cruza la hoja '+[b.x,b.z])}
 assert.deepEqual(bad,[]);
});
test('patear abre el paso, derriba al que está detrás y se puede volver a cerrar',()=>{
 const b=data.doors.find(b=>b.leaf.hor),p=createActor(b.x,b.z+1.2),e=foe(b.x,b.z-1),far=foe(b.x,b.z-6);p.yaw=0;
 assert.equal(D.doorAhead(p,data.doors),b);p.yaw=Math.PI;assert.equal(D.doorAhead(p,data.doors),null);p.yaw=0;
 assert.equal(lineClear(data.solids,b.x,1,b.z+.6,b.x,1,b.z-.6),false);
 D.openDoor(b,p,data.solids,true);assert.equal(lineClear(data.solids,b.x,1,b.z+.6,b.x,1,b.z-.6),true);assert.ok(D.behind(b,p,[e,far],data.solids).includes(e));
 assert.ok(nav.route(data.solids,b.x,b.z+1.6,b.x,b.z-1.6).length<=6);D.resetDoors(data.doors,data.solids);assert.ok(D.shut(b)&&b.y>0);
 assert.equal(lineClear(data.solids,b.x,1,b.z+.6,b.x,1,b.z-.6),false);
});
test('se remata al caído, aturdido o casi muerto; no al que está entero',()=>{
 const p=createActor(0,0),e=foe();p.yaw=0;assert.equal(F.finishTarget(p,[e],[]),null);
 e.stun=.5;assert.equal(F.finishTarget(p,[e],[]),e);e.stun=0;e.health=e.maxHP*.2;assert.equal(F.finishTarget(p,[e],[]),e);
 e.health=e.maxHP;knockdown(e,0);assert.equal(F.finishTarget(p,[e],[]),e);p.yaw=Math.PI;assert.equal(F.finishTarget(p,[e],[]),null);
 e.craft='dog';p.yaw=0;assert.equal(F.finishTarget(p,[e],[]),null);
});
test('el remate mata una sola vez, traba mientras dura y no da invulnerabilidad',()=>{
 const p=createActor(0,0),e=foe();e.stun=.5;e.armor=60;F.begin(p,'finish',{foe:e,yaw:0,spot:[0,-.38]});
 assert.equal(canAct(p,'shot'),false);assert.ok(!(p.inv>0));const d=run(p,[],.5);assert.equal(d.foe,e);assert.ok(p.z<-.2);F.finishBlow(p,e);assert.equal(e.health,0);run(p);assert.equal(p.deed,null);
 const q=createActor(0,0),v=foe();F.begin(q,'finish',{foe:v,yaw:0});v.health=0;assert.equal(run(q),null);
});
test('un jefe sólo se remata abierto, no muere de una y se cierra',()=>{
 const e=crown(configureEnemy(createActor(0,-1.3,true),0,()=>.5),chiefs[0]);Object.assign(e,{x:0,z:-1.3,armor:0});const p=createActor(0,0);p.yaw=0;p.rank=e.rank||e.level||1;e.stun=1;assert.equal(F.finishTarget(p,[e],[]),null);
 e.exposed=1;assert.equal(F.finishTarget(p,[e],[]),e);F.finishBlow(p,e);assert.ok(e.health<e.maxHP&&e.health>e.maxHP*.6);assert.equal(e.exposed,0);
});
test('sin balas la puerta no estorba la recarga y las poses son finitas',()=>{
 const p={weapon:'rifle',reserve:30,ammo:0,mag:30};assert.equal(chooseAction(p,{type:'door'}),'reload');p.ammo=10;assert.equal(chooseAction(p,{type:'door'}),'use');p.ammo=0;assert.equal(chooseAction(p,{type:'finish'}),'use');
 for(const low of [false,true])for(let t=0;t<=.72;t+=.04){const s=swordPose({deed:{kind:'finish',t,low}},true);assert.ok([...s.hand,...s.off,...s.dir].every(Number.isFinite))}
});
