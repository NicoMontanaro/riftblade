import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor,floorAt,blocked,lineClear,lowerBy} from '../dist/extraction/world.js?v=161';
import {sentryPosts,placeSentry,updateSentry,SIGHT} from '../dist/extraction/sentries.js?v=161';
import {configureEnemy,updateEnemy,route} from '../dist/extraction/enemies.js?v=161';
import {underFire} from '../dist/extraction/tactics.js?v=161';
import {tickChief} from '../dist/extraction/phases.js?v=161';
import {chiefs,crown,chiefReward} from '../dist/extraction/chiefs.js?v=161';
import {zoneAt,zones} from '../dist/extraction/expanse.js?v=161';
import {district} from '../dist/extraction/district.js?v=161';
import * as inv from '../dist/extraction/inventory.js?v=161';
const {solids}=mapData();
const post=(at,r=()=>.6)=>{const e=placeSentry(createActor(at[0],at[1],true),at);configureEnemy(e,0,r);e.yaw=at[3];return e};
const flat=[0,0,0,0,.7];
const duel=(move,{seconds=12,solids=[],at=flat,x=0,z=-26,setup}={})=>{const e=post(at),p=createActor(x,z),shots=[];setup?.(p,e);let glint=0,warn=0;
 for(let i=0;i<seconds*60;i++){move?.(p,i/60,e);updateEnemy(e,p,solids,[e],1/60,{warn:()=>warn++,shoot:s=>{const fx=Math.sin(s.yaw),fz=-Math.cos(s.yaw),dx=p.x-s.x,dz=p.z-s.z,d=dx*fx+dz*fz;shots.push({t:i/60,hit:Math.abs(dx*fz-dz*fx)<.4+d*.025,glint});return true}},()=>.6);glint=e.glint}return {e,p,shots,warn}};
test('cada puesto está sobre un piso firme y ve terreno abierto',()=>{
 for(const at of sentryPosts){const [x,z,y]=at;assert.ok(Math.abs(floorAt(solids,x,z,y+.3)-y)<.06,at.join());assert.ok(!blocked(solids,x,z,y+.1,.36),at.join());
  let seen=0;for(const r of [12,18,25,32])for(let k=-6;k<=6;k++){const a=at[3]+k*.14,X=x+Math.sin(a)*r,Z=z-Math.cos(a)*r;if(!blocked(solids,X,Z,.1,.3)&&lineClear(solids,x,y+1.38,z,X,1.1,Z))seen++}assert.ok(seen>=8,at.join()+' ve '+seen)}
});
test('el tirador avisa con un destello antes de disparar y acierta a quien no se mueve',()=>{
 const {shots,warn}=duel();assert.ok(shots.length>=2&&shots.length<=5,shots.length+'');assert.ok(shots[0].t>1.6);assert.ok(shots.every(s=>s.hit&&s.glint>.9));assert.ok(warn>=shots.length);
});
test('correr de costado con cambios esquiva los disparos',()=>{
 const {shots}=duel((p,t)=>{const s=Math.sin(t*1.9)>0?1:-1;p.vx=6.5*s;p.x+=p.vx/60});assert.ok(shots.filter(s=>s.hit).length<=shots.length*.35,JSON.stringify(shots));
});
test('no ve fuera de alcance ni agachado en el pasto, y se oculta bajo fuego',()=>{
 assert.equal(duel(null,{z:-SIGHT-4}).shots.length,0);assert.equal(duel(p=>{p.hiddenInGrass=true;p.duck=1}).shots.length,0);
 const {e}=duel((p,t,e)=>{if(Math.floor(t*60)%12===0)underFire([e],[p.x,1.4,p.z],[e.x,1.1,e.z])},{seconds:4});assert.ok(e.duck>.8);assert.equal(e.glint,0);assert.ok(Math.hypot(e.x,e.z)<.05,'no abandona el puesto');
});
test('hay un jefe por zona, accesible, con equipo que no se fabrica',()=>{
 assert.deepEqual(chiefs.map(c=>c.id).sort(),zones.map(z=>z.id).sort());
 for(const c of chiefs){assert.equal(zoneAt(c.x,c.z)?.id,c.id);assert.ok(!blocked(solids,c.x,c.z,.1,.4),c.id);const p=route(solids,...district.spawn,c.x,c.z);assert.ok(p.length&&Math.hypot(p.at(-1)[0]-c.x,p.at(-1)[1]-c.z)<1.8,c.id);assert.ok(inv.gear[c.gear]&&!inv.recipes[c.gear]);assert.equal(chiefReward({chief:c.id},'a',inv.gear).gear,c.gear)}
});
test('el jefe pide refuerzos una sola vez y su botín llega al refugio',()=>{
 const e=crown(createActor(0,0,true),chiefs[0]);const p=createActor(0,9);assert.ok(!tickChief(e,p,.02,[])?.act);e.health=e.maxHP*.6;const ev=tickChief(e,p,.02,[]);assert.equal(ev.act,2);assert.ok(ev.calls.length);assert.ok(!tickChief(e,p,.02,[])?.act);
 const s=inv.upgradeSave({stock:inv.blank()},{});const run=inv.begin(s);assert.ok(inv.collect(run,chiefReward(e,'x',inv.gear)));run.chiefs.push('estancia');run.chiefs.push('barrio');
 const r=inv.settle(s,run,true);assert.equal(s.gear.foreman,1);assert.equal(r.chiefs.length,2);assert.ok(inv.select(s,'blade','foreman'));assert.equal(inv.upgradeSave(s).loadout.blade,'foreman');
});
