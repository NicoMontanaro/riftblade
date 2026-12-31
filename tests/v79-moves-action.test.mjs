import test from 'node:test';
import assert from 'node:assert/strict';
import {createActor,tickActor,canAct,phase,hitConfirmed} from '../dist/extraction/world.js?v=164';
import {strike,launch,juggle,shock,LIFT} from '../dist/extraction/combat.js?v=164';
import {updateEnemy,configureEnemy} from '../dist/extraction/enemies.js?v=164';
import {cancelGuard} from '../dist/extraction/guard.js?v=164';
import {chooseAction} from '../dist/extraction/action.js?v=164';
import {actionMap,bindButtons,buttonName} from '../dist/extraction/gamepad.js?v=164';
import {SLAM,HANG} from '../dist/extraction/moves.js?v=164';
import {dress,hiddenBy,normalizeLook,defaultLook,wardrobe} from '../dist/extraction/outfits.js?v=164';
import {swordPose} from '../dist/extraction/sword-motion.js?v=164';
import {controlDefs} from '../dist/extraction/control-layout.js?v=164';
const dt=1/60,wall={x:0,y:4,z:-1.2,w:14,h:8,d:.8},low={x:0,y:1.9,z:-1.4,w:14,h:3.8,d:2};
const player=()=>Object.assign(createActor(0,0),{weapon:'katana'}),run=(p,s,n,i={})=>{for(let k=0;k<n;k++)tickActor(p,dt,s,i)};
const onWall=(solid=wall)=>{const p=player();tickActor(p,dt,[solid],{jump:true,z:-1});run(p,[solid],14,{z:-1});return p};
test('de frente trepa; en diagonal corre por la pared; dos trepadas por salto como máximo',()=>{
 const p=onWall();const y=p.y;tickActor(p,dt,[wall],{jump:true,z:-1});assert.ok(p.climbing&&p.wall>0);run(p,[wall],28,{z:-1});assert.ok(p.y>y+2.2,'sube '+(p.y-y));assert.ok(Math.abs(p.x)<.05);
 const q=onWall();tickActor(q,dt,[wall],{jump:true,z:-.7,x:.7});assert.ok(q.wall>0&&!q.climbing);run(q,[wall],18,{z:-.7,x:.7});assert.ok(Math.abs(q.x)>1);
 const e=Object.assign(createActor(0,0,true),{weapon:'katana'});assert.ok(!e.climbCount);
});
test('trepando se llega al techo de un edificio bajo',()=>{const p=onWall(low);tickActor(p,dt,[low],{jump:true,z:-1});let up=false;for(let i=0;i<70&&!up;i++){tickActor(p,dt,[low],{z:-1});up=p.grounded&&p.y>3.7}assert.ok(up,'y '+p.y)});
test('colgarse detiene la caída, gasta energía, permite rebotar y ocurre una vez por salto',()=>{
 const p=onWall();tickActor(p,dt,[wall],{hang:true});assert.ok(p.hang>0);const y=p.y,en=p.energy;run(p,[wall],40);assert.ok(Math.abs(p.y-y)<.01);assert.ok(p.energy<en);assert.ok(!canAct(p,'slash')&&canAct(p,'jump'));
 cancelGuard(p);tickActor(p,dt,[wall],{jump:true});assert.ok(p.kick>0&&p.hang===0);run(p,[wall],4);assert.ok(p.vz>2);
 const q=onWall();tickActor(q,dt,[wall],{hang:true});run(q,[wall],Math.ceil(HANG.time*60)+4);assert.equal(q.hang,0);tickActor(q,dt,[wall],{hang:true});assert.equal(q.hang,0);
 const r=onWall();r.weapon='rifle';tickActor(r,dt,[wall],{hang:true});assert.ok(!r.hang);
});
test('la caída demoledora golpea alrededor, no atraviesa paredes y cuesta energía',()=>{
 const p=player();tickActor(p,dt,[],{jump:true});run(p,[],16);const en=p.energy;tickActor(p,dt,[],{crouch:true});assert.ok(p.slam&&p.energy<en-15);let n=0;while(!p.slammed&&n++<60)tickActor(p,dt,[],{x:1});assert.ok(p.grounded&&p.slammed>=1&&!p.slam);assert.ok(!canAct(p,'slash'));
 const near=createActor(p.x+1.4,p.z,true),far=createActor(p.x+6,p.z,true),hid=createActor(p.x,p.z-2.4,true),cover={x:p.x,y:1.5,z:p.z-1.2,w:3,h:3,d:.3};
 const hits=shock(p,[near,far,hid],[cover],SLAM.radius).map(h=>h.actor);assert.deepEqual(hits,[near]);assert.ok(near.health<100&&near.health>40);
 run(p,[],20);assert.ok(canAct(p,'slash'));
 const g=player();tickActor(g,dt,[],{crouch:true});assert.ok(!g.slam&&g.crouched);
});
test('un enemigo lanzado no actúa, se sostiene a cortes, baja y vuelve a pelear',()=>{
 const p=player(),e=configureEnemy(createActor(0,-1.5,true),0);e.ai.seen=true;assert.ok(launch(e,p));let shots=0,top=0,i=0;const act={shoot:()=>shots++,slash:()=>shots++};
 for(;i<240&&e.launched;i++){updateEnemy(e,p,[],[e],dt,act);top=Math.max(top,e.y);if(i===20)juggle(e)}
 assert.equal(shots,0);assert.ok(top>1&&top<3.2,'altura '+top);assert.ok(e.grounded&&!e.launched&&i<120);
 const boss=Object.assign(createActor(0,-1,true),{role:'boss'}),chief=Object.assign(createActor(0,-1,true),{chief:'x'});assert.ok(!launch(boss,p)&&!launch(chief,p));assert.ok(chief.stun>0&&chief.grounded);assert.ok(LIFT<9);
});
test('el corte ascendente sube la hoja y conserva el golpe normal',()=>{
 const p=Object.assign(player(),{attack:'slash',rising:true,slashSide:1}),at=a=>swordPose({...p,attackAge:a},true);assert.ok(at(.235).hand[1]>at(.135).hand[1]+.5);assert.ok(at(.235).dir[1]>.7&&at(.135).dir[1]<-.5);
 const e=createActor(0,-1.4,true);p.attackAge=.2;p.lastSlashAge=.13;p.slashHits=new Set();assert.equal(strike(p,[e],[]).length,1);assert.ok(hitConfirmed(p)&&phase(p)==='active');
});
test('un solo botón: usa lo que hay cerca y, si no, recarga',()=>{
 const p=Object.assign(createActor(0,0),{ammo:5,mag:18,reserve:30}),loot={name:'Caja'};
 assert.equal(chooseAction(p,null),'reload');assert.equal(chooseAction(p,loot),'use');assert.equal(chooseAction({...p,ammo:0},loot),'reload');assert.equal(chooseAction(p,loot,{room:false}),'reload');
 assert.equal(chooseAction({...p,ammo:18},loot,{room:false}),'use');assert.equal(chooseAction({...p,ammo:18},null),'');assert.equal(chooseAction({...p,weapon:'katana'},null),'');
 assert.equal(chooseAction({...p,ammo:0},{type:'captive'}),'use');
});
test('acción y recarga en X, y se respetan asignaciones viejas',()=>{
 assert.equal(actionMap()[2],'loot');assert.ok(!actionMap().includes('reload'));assert.equal(buttonName({},'loot'),'X');assert.equal(buttonName({},'grab'),'←');
 const old=actionMap({reload:[7],fire:[2]});assert.equal(old[7],'loot');assert.equal(old[2],'fire');assert.ok(old.includes('grab'));
 assert.equal(buttonName(bindButtons({},'loot',[4]),'loot'),'L1');assert.ok(!controlDefs.some(d=>d.id==='reload'));
});
test('pelo y barba: cada opción se viste, los sombreros los ocultan y se avisa',()=>{
 const has=(l,m)=>dress({...defaultLook,face:'sin',...l}).some(d=>d.mesh===m);
 for(const h of Object.keys(wardrobe.hair.options))assert.equal(has({hair:h},'hair_'+(h==='sin'?'base':h)),h!=='sin');
 assert.ok(has({beard:'larga'},'beard_larga')&&!has({beard:'larga',face:'panuelo'},'beard_larga')&&!has({beard:'sin'},'beard_base'));
 assert.ok(!has({hair:'colita',head:'casco'},'hair_colita')&&has({hair:'colita',head:'gorra'},'hair_rapado'));
 const tint=l=>dress({...defaultLook,face:'sin',beard:'dias',...l}).find(d=>d.mesh==='beard_base').color;assert.equal(tint({hairColor:'rubio'}),dress({...defaultLook,hairColor:'rubio'}).find(d=>d.mesh==='hair_clasico').color);assert.notEqual(tint({hairColor:'rubio',beardColor:'negro'}),tint({hairColor:'rubio'}));
 assert.match(hiddenBy({face:'panuelo'},'beard'),/pañuelo/);assert.equal(hiddenBy({face:'sin'},'beard'),'');assert.equal(normalizeLook({look:{top:'chomba'}}).look.hair,'clasico');
});
