import test from 'node:test';import assert from 'node:assert/strict';
import * as lens from '../dist/extraction/scope.js?v=165';
import * as toss from '../dist/extraction/toss.js?v=165';
import * as nade from '../dist/extraction/grenades.js?v=165';
import {cameraPose} from '../dist/extraction/camera.js?v=165';
import {createActor} from '../dist/extraction/world.js?v=165';
import {fitWeapon} from '../dist/extraction/mods.js?v=165';
import {gear} from '../dist/extraction/inventory.js?v=165';
const D=1/60,armed=()=>{const p=createActor(0,0);p.weapon='rifle';p.rifleId='yaguarete';p.gun='bolt';p.ammo=5;fitWeapon(p,gear.yaguarete,new Set());p.aiming=true;return p},run=(p,s)=>{for(let i=0;i<s*60;i++)lens.peer(p,D);return p};
const at=(x,y,z,floor=true)=>({at:[x,y,z],floor}),fly=(g,solids=[])=>{while(g.fuse>0)nade.tickGrenade(g,D,solids);return g};
test('contener el aire deja la mira quieta, se termina y hay que recuperarlo',()=>{
 const p=run(armed(),1),free=lens.tremble({...p,still:0});p.breath=true;run(p,.5);assert.ok(p.airHeld);assert.ok(p.shake<free*.12,'tiembla '+p.shake);assert.equal(p.holding,undefined,'no pisa al rehén');
 run(p,lens.AIR.hold);assert.ok(!p.airHeld&&p.gasp>0);assert.ok(lens.tremble({...p,still:0})>free*1.5);p.breath=false;run(p,lens.AIR.back+.2);assert.equal(p.air,1);p.breath=true;run(p,.2);assert.ok(p.airHeld);
});
test('sin mirar por la mira no se gasta aire, y corriendo no se puede contener',()=>{
 const p=armed();p.aiming=false;p.breath=true;run(p,2);assert.equal(p.air,1);p.aiming=true;run(p,1);p.speed=3;run(p,.2);assert.ok(!p.airHeld);
});
test('la granada termina cerca de donde se apunta, y lo previsto es lo que pasa',()=>{
 const p=createActor(0,0);for(const d of [6,10,15,19])for(const x of [0,4]){const g=toss.throwAt(p,at(x,0,-d)),f=toss.flight(g,[]),e=fly({...g});assert.deepEqual(f.end,[e.x,e.y,e.z]);const off=Math.hypot(e.x-x,e.z+d);assert.ok(off<1.7,d+' m: a '+off.toFixed(2))}
 const far=fly(toss.throwAt(p,at(0,0,-60)));assert.ok(far.z>-34,'el brazo tiene límite');
});
test('entra por una ventana alta y una pared la para',()=>{
 const p=createActor(0,0),g=toss.throwAt(p,at(0,3.2,-10,false));let best=9;for(let i=0;i<90;i++){nade.tickGrenade(g,D,[]);best=Math.min(best,Math.hypot(g.x,g.y-3.2,g.z+10))}assert.ok(best<.35,'pasa a '+best);
 const wall={x:0,y:2,z:-6,w:8,h:4,d:.3};assert.ok(fly(toss.throwAt(p,at(0,0,-12)),[wall]).z>-6);
});
const land=(aim,solids=[],extra=[])=>{const c=toss.throwAt(createActor(0,0),aim,'c4');c.dull=0;for(let i=0;i<300&&!c.stuck;i++)toss.tickCharge(c,D,solids,extra);return c};
test('la carga se pega al piso y a la pared, y no explota sola',()=>{
 const f=land(at(0,0,-6));assert.ok(f.stuck&&f.normal[1]===1&&Math.hypot(f.x,f.z+6)<.6);const wall={x:0,y:2,z:-5,w:8,h:4,d:.3},w=land(at(0,1.5,-4.85,false),[wall]);assert.ok(w.stuck&&w.normal[2]===1&&Math.abs(w.y-1.5)<.4);
 const was=[f.x,f.y,f.z];for(let i=0;i<600;i++)toss.tickCharge(f,D,[]);assert.deepEqual([f.x,f.y,f.z],was);
});
test('pegada a un camión viaja con él',()=>{
 const t={x:3,z:-8,yaw:.6},c={x:3.5,y:1,z:-7,on:null};toss.mount(c,t);toss.carry(c);assert.ok(Math.hypot(c.x-3.5,c.z+7)<1e-9);const d=Math.hypot(c.x-t.x,c.z-t.z);t.x=20;t.yaw=2;toss.carry(c);assert.ok(Math.abs(Math.hypot(c.x-20,c.z+8)-d)<1e-9);
});
test('la carga pega más fuerte y más lejos que la granada, pero la pared protege',()=>{
 const e=createActor(0,-6.5,true),b={x:0,y:.05,z:0};assert.equal(nade.blastDamage(b,e,[]),0);assert.ok(nade.blastDamage({...b,...toss.BOOM},e,[])>20);assert.equal(nade.blastDamage({...b,...toss.BOOM},e,[{x:0,y:1.5,z:-3,w:8,h:3,d:.4}]),0);assert.ok(nade.blastDamage({...b,...toss.BOOM},createActor(0,-2,true),[])>=180);
});
test('un tiro que la roza la detona, y se ve sólo a plena luz y fuera del pasto',()=>{
 const c={x:0,y:.04,z:-20,stuck:true,normal:[0,1,0],dull:0};assert.ok(toss.grazed(c,[0,1.5,0],[0,.02,-20.2]));assert.ok(!toss.grazed(c,[0,1.5,0],[1,1,-20]));assert.ok(toss.inSight(c));assert.ok(!toss.inSight(c,.9));assert.ok(!toss.inSight(c,0,true));assert.ok(!toss.inSight({...c,normal:[1,0,0]}));
});
test('la vista de la mira sigue saliendo del arma',()=>{const p=run(armed(),1),v=cameraPose(p,[]);assert.equal(v.glass,'poste');assert.equal(v.fov,14)});
test('guardar en un puesto conserva las armas y el equipo puestos',async()=>{
 const inv=await import('../dist/extraction/inventory.js?v=165');
 const s={gear:{},stock:{metal:0,circuits:0,supplies:0}};inv.upgradeSave(s,{vanguard:1,fieldvest:1,ranger:1});
 const run=inv.begin(s),take=slot=>Object.keys(inv.gear).find(k=>!inv.gear[k].free&&inv.slotOf(inv.gear[k])===slot&&k!=='vanguard');
 assert.equal(run.equipped.rifle,'standard');
 for(const slot of ['rifle','side','armor'])run.cargo.push({id:'x-'+slot,gear:take(slot),size:0,loot:inv.blank()});
 for(const slot of ['rifle','side','armor'])assert.ok(inv.equip(run,'x-'+slot),slot);
 const worn={...run.equipped};inv.settle(s,run,true);const next=inv.begin(s);
 assert.deepEqual(next.equipped,worn);assert.equal(next.cargo.length,0);
 // Nothing is duplicated: each one is on him and not in the store as well.
 for(const slot of ['rifle','side','armor'])assert.equal(s.gear[worn[slot]],['fieldvest','ranger','vanguard'].includes(worn[slot])?1:0,slot);
});
test('caer sin rescate no convierte lo perdido en equipo propio',async()=>{
 const inv=await import('../dist/extraction/inventory.js?v=165');
 const s={gear:{},stock:{metal:0,circuits:0,supplies:0}};inv.upgradeSave(s,{});const run=inv.begin(s);
 const id=Object.keys(inv.gear).find(k=>!inv.gear[k].free&&inv.slotOf(inv.gear[k])==='rifle');run.equipped.rifle=id;
 inv.settle(s,run,false);assert.equal(s.loadout.rifle,'standard');assert.equal(s.gear[id],0);
});
test('las dos imágenes de la mira también renuevan los huesos',async()=>{
 const {readFileSync}=await import('node:fs'),s=readFileSync(new URL('../dist/extraction/scope-view.js',import.meta.url),'utf8');
 for(const cam of ['zoom','eye'])assert.match(s,new RegExp('renderer\\.info\\.render\\.frame\\+\\+;[^\\n]*renderer\\.render\\(scene,'+cam+'\\)'));
});
test('un vigía que oyó algo y sigue de espaldas se puede degollar; si vio o pelea, no',async()=>{
 const H=await import('../dist/extraction/hostage.js?v=165');
 const p=createActor(0,0),e=createActor(0,-1.2);Object.assign(p,{grounded:true,yaw:0});Object.assign(e,{enemy:true,health:60,yaw:0,ai:{seen:false,memory:3,heardOnly:true}});
 assert.equal(H.stealthTarget(p,[e],[]),e);
 e.yaw=Math.PI;assert.equal(H.stealthTarget(p,[e],[]),null,'de frente no');e.yaw=0;
 e.ai.seen=true;assert.equal(H.stealthTarget(p,[e],[]),null,'si lo ve no');e.ai.seen=false;
 e.ai.engaged=true;assert.equal(H.stealthTarget(p,[e],[]),null,'en combate no');e.ai.engaged=false;e.ai.heardOnly=false;assert.equal(H.stealthTarget(p,[e],[]),null,'si lo vio hace poco no');
});
test('quien sube agachado sale agachado de la escalera',async()=>{
 const L=await import('../dist/extraction/ladders.js?v=165');L.addLadder(900,900,1,3);
 for(const low of [true,false]){const p=createActor(900,900.5);Object.assign(p,{y:0,grounded:true,crouched:low});assert.ok(L.catchLadder(p,0,-1));for(let i=0;i<600&&p.ladder;i++)L.tickLadder(p,{z:-1},D);assert.equal(p.ladder,null);assert.equal(!!p.crouched,low)}
 L.ladders.delete('900,900');
});
