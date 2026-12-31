import test from 'node:test';
import assert from 'node:assert/strict';
import {createActor,lineClear,lowerBy,bodyTop,tickActor} from '../dist/extraction/world.js?v=161';
import {configureEnemy,updateEnemy} from '../dist/extraction/enemies.js?v=161';
import {firingSpot,underFire} from '../dist/extraction/tactics.js?v=161';
import {traceShot} from '../dist/extraction/camera.js?v=161';
import {lobAt,tickGrenade,BLAST} from '../dist/extraction/grenades.js?v=161';
const dt=1/60;
const seeded=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
function scene(spots,solids,{p=createActor(0,-6),seconds=20,seed=3,each,grenades=[],...actions}={}){
 const r=seeded(seed),foes=spots.map(([x,z],i)=>{const e=configureEnemy(createActor(x,z,true),i,r);e.yaw=Math.atan2(p.x-x,z-p.z);return e});let shots=0;
 for(let i=0;i<seconds*60;i++){for(const e of foes)updateEnemy(e,p,solids,foes,dt,{grenades,shoot(e){if(e.ammo<=0||e.reload)return false;e.ammo--;shots++;each?.('shot',e,i*dt);return true},...actions},r);each?.('step',foes,i*dt)}
 return {foes,p,shots};
}
const crate={x:2,z:3,y:.51,h:1.02,w:1.6,d:.6};
test('un cajón bajo sirve para tirar por encima y una pared alta para asomarse',()=>{
 const low=firingSpot([crate],2,3.9,2,0,-6);assert.ok(low?.low);
 const tall=firingSpot([{x:0,z:3,y:1.2,h:2.4,w:1.6,d:.4}],.4,3.8,0,0,-6);assert.ok(tall&&!tall.low&&Math.abs(tall.peek[0]-.4)>.5);
 assert.equal(firingSpot([{x:0,z:3,y:1.2,h:2.4,w:14,d:.4}],0,3.8,0,0,-6),null,'cover without a shot is useless');
 assert.equal(firingSpot([],0,3.8,0,0,-6),null);
});
test('corre a cubrirse, se esconde entero y se levanta a tirar ráfagas cortas',()=>{
 let hidden=0,burst=0,longest=0,last=-9;
 const {shots}=scene([[0,4.5]],[crate],{seconds:25,each(k,v,t){if(k==='shot'){burst=t-last<.3?burst+1:1;last=t;longest=Math.max(longest,burst);assert.ok(v.duck<.2,'fires standing')}
  else if(v[0].ai.tac?.state==='hide'&&v[0].duck>.95&&!lineClear([crate],0,1.38,-6,v[0].x,.8,v[0].z))hidden+=dt}});
 assert.ok(hidden>5,'hidden '+hidden);assert.ok(shots>=6&&shots<60,'shots '+shots);assert.ok(longest<=4,'burst '+longest);
});
test('sin cobertura se tira al suelo, tira desde ahí y es un blanco más bajo',()=>{
 let prone=0,low=0;const {foes}=scene([[0,5]],[],{seconds:12,each(k,v){if(k==='shot'&&v.low>.9)low++;else if(k==='step'&&v[0].low>.9){prone+=dt;assert.ok(v[0].speed<.3)}}});
 assert.ok(prone>3,'prone '+prone);assert.ok(low>3);
 const e=createActor(0,0,true);e.duck=e.low=1;assert.ok(bodyTop(e)<.65&&1.38-lowerBy(e)>.25);
 const p=createActor(0,8),shoot=y=>traceShot(p,{eye:[0,1.5,8],dir:(v=>{const n=Math.hypot(...v);return v.map(a=>a/n)})([0,y-1.5,-8])},[],[e],{assist:0}).actor;
 assert.equal(shoot(1.2),null);assert.equal(shoot(.3),e);
});
test('se levanta si el jugador se le viene encima',()=>{
 const p=createActor(0,-6);const {foes}=scene([[0,5]],[],{p,seconds:9,each(k,v,t){if(k==='step'&&t>4&&p.z<2)p.z+=dt*6}});assert.ok(foes[0].low<.2);
});
test('nunca tiran más de tres a la vez y alguno rodea',()=>{
 let flank=0,most=0;scene([[-3,6],[0,7],[3,6],[5,8]],[crate,{x:-3,z:4,y:.5,h:1,w:1.6,d:.6}],{seconds:30,each(k,v){if(k!=='step')return;most=Math.max(most,v.filter(e=>e.ai.tac?.state==='peek').length);if(v.some(e=>e.ai.tac?.state==='flank'))flank+=dt}});
 assert.ok(flank>1,'flank '+flank);assert.ok(most<=3,'peeking '+most);
});
test('las balas cercanas lo hacen agacharse',()=>{
 const e=configureEnemy(createActor(0,0,true),0);e.ai.tac={state:'peek'};
 underFire([e],[1,1.3,9],[1,1.3,-9]);assert.ok(e.ai.pressure>.3);const v=e.ai.pressure;underFire([e],[6,1.3,9],[6,1.3,-9]);assert.equal(e.ai.pressure,v);
});
test('se aparta de una granada y no sabe dónde está el jugador escondido',()=>{
 const g={x:.5,y:.1,z:5,fuse:2.4};let far=0;const list=[];
 for(let s=1;s<9;s++){const g={x:.5,y:.1,z:5,fuse:9},grenades=[];const {foes}=scene([[0,5]],[],{seed:s,seconds:5,grenades,each(k,v,t){if(k==='step'&&t>2){if(!grenades.length){grenades.push(g);g.x=v[0].x+.6;g.z=v[0].z}g.fuse-=dt;g.fuse=Math.max(g.fuse,.5)}}});list.push(Math.hypot(foes[0].x-g.x,foes[0].z-g.z))}
 far=list.filter(d=>d>4).length;assert.ok(far>=4,'escaped '+far+' '+list.map(v=>v.toFixed(1)));
});
test('la granada enemiga cae cerca del lugar elegido con tiempo para salir',()=>{
 for(const d of [8,11,15]){const e=createActor(0,0,true),g=lobAt(e,0,-d,[]);assert.ok(g.fuse>=2.8);let land=0;while(g.fuse>0){const y=g.y;tickGrenade(g,dt,[]);if(!land&&g.y<.1)land=g.fuse}
  assert.ok(Math.abs(-g.z-d)<BLAST*.7,d+' -> '+(-g.z).toFixed(1));assert.ok(land>.9,'fuse left '+land)}
 assert.equal(lobAt(createActor(0,0,true),0,-10,[{x:0,y:3,z:-1.2,w:8,h:6,d:.4}]),null);
});
