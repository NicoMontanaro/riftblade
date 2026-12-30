import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor,blocked,floorAt} from '../dist/extraction/world.js?v=156';
import {configureEnemy,updateEnemy,nav,rouse} from '../dist/extraction/enemies.js?v=156';
import {command,freshSquad,STRIKERS,stairTo} from '../dist/extraction/squad.js?v=156';
import {stairs} from '../dist/extraction/buildings.js?v=156';
const dt=1/60,seeded=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
function scene(list,solids,{p=createActor(0,-6),seconds=20,seed=3,each,fallen=[],face=true,squad=true}={}){
 const r=seeded(seed),said=[],q=freshSquad(),foes=list.map(([x,z,o={}],i)=>{const e=configureEnemy(createActor(x,z,true),i,r);Object.assign(e,o);if(face)e.yaw=Math.atan2(p.x-x,z-p.z);return e});
 const say=(e,t)=>said.push(t);
 for(let i=0;i<seconds*60;i++){const t=i*dt;
  if(squad)command(q,foes,p,dt,{solids,nav,fallen,say,rouse,r});
  for(const e of foes)updateEnemy(e,p,solids,foes,dt,{say,shoot(e){if(e.ammo<=0||e.reload)return false;e.ammo--;return true},slash(e){e.attack='slash';e.attackAge=0;each?.('slash',e,t)}},r);
  each?.('step',foes,t,p)}
 return {foes,p,said};
}
const {solids}=mapData();
test('suben a buscar al que se esconde en un primer piso',()=>{
 let up=0,houses=0;
 for(const s of [...stairs.values()].filter(s=>s.y0===0)){
  const cx=(s.box[0]+s.box[1])/2,cz=(s.box[2]+s.box[3])/2;let spot=null;
  for(let k=0;k<40&&!spot;k++){const x=cx+Math.cos(k*2.4)*k*.12,z=cz+Math.sin(k*2.4)*k*.09;if(!blocked(solids,x,z,s.y1+.1,.4)&&Math.abs(floorAt(solids,x,z,s.y1+.2)-s.y1)<.1)spot=[x,z]}
  let door=null;for(const z of [s.box[3]+2.8,s.box[2]-2.8])if(!door&&!blocked(solids,cx,z,.1,.45)&&nav.route(solids,cx,z,s.x,s.foot).length)door=[cx,z];
  if(!spot||!door)continue;houses++;
  const p=createActor(...spot);p.y=s.y1;assert.ok(stairTo(p.x,p.y,p.z));let top=0;
  for(const weapon of ['rifle','katana']){top=0;const {foes}=scene([[...door,{weapon}]],solids,{p,seconds:26,each(k,v){if(k!=='step')return;const e=v[0];if(!e.ai.seen&&!(e.y>s.y1-.3)){e.ai.last=[p.x,p.z];e.ai.lastY=p.y;e.ai.memory=4;e.ai.engaged=true;if(e.weapon==='rifle'){e.ai.tac??={state:'',t:0,cycles:0,lost:0};e.ai.tac.lost=Math.min(e.ai.tac.lost,3)}}top=Math.max(top,e.y)}});if(top>s.y1-.3)up++;else console.log('no subió',weapon,s.x.toFixed(1),s.foot.toFixed(1),foes[0].x.toFixed(1),foes[0].z.toFixed(1),foes[0].y.toFixed(1),foes[0].ai.mode)}
 }
 console.log('casas',houses,'subidas',up);assert.ok(houses>=8);assert.ok(up>=houses*2*.85,up+'/'+houses*2);
});
test('perdido el contacto registran los alrededores y después vuelven',()=>{
 const wall=[{x:0,z:-3,y:1.1,h:2.2,w:12,d:.4}],p=createActor(0,-6);let hunt=0,far=0;
 const {foes}=scene([[0,4],[2,5]],wall,{p,seconds:60,each(k,v,t){if(k!=='step')return;if(t<1){v.forEach(e=>{e.ai.last=[0,-6];e.ai.lastY=0;e.ai.memory=3;e.ai.engaged=true})}p.x=60;for(const e of v)if(e.ai.hunt){hunt+=dt;far=Math.max(far,Math.hypot(e.x,e.z-4))}}});
 assert.ok(hunt>12,'hunt '+hunt);assert.ok(far>6);assert.ok(foes.every(e=>e.ai.mode==='patrol'&&!e.ai.hunt),'calmos al final');
});
test('la búsqueda no depende de dónde está de verdad el jugador',()=>{
 const run=x=>{const p=createActor(x,-60),h=[];scene([[0,4]],[{x:0,z:-3,y:1.1,h:2.2,w:40,d:.4}],{p,seconds:20,face:false,each(k,v,t){if(k!=='step')return;if(!t){v[0].ai.last=[0,-6];v[0].ai.memory=2;v[0].ai.engaged=true}h.push([v[0].x,v[0].z])}});return h};
 assert.deepEqual(run(-30),run(30));
});
test('quien te ve pide ayuda, y si lo bajás antes no viene nadie',()=>{
 const p=createActor(0,-6),list=[[0,3],[14,6],[-13,8]];const heard=(each)=>{const wall=[{x:7,z:3,y:1.5,h:3,w:.3,d:14},{x:-7,z:3,y:1.5,h:3,w:.3,d:14}];return scene(list,wall,{p,seconds:5,each}).foes};
 const all=heard();assert.ok(all.slice(1).every(e=>e.ai.engaged),'acuden');
 const cut=heard((k,v,t)=>{if(k==='step'&&t>.9)v[0].health=0});assert.ok(cut.slice(1).every(e=>!e.ai.engaged));
});
test('un cuerpo en el suelo los pone a revisar, una sola vez',()=>{
 const p=createActor(0,-29),c={x:0,z:-3,y:0};let alerted=0;const {said}=scene([[0,4,{}]],[],{p,fallen:[c],seconds:8,face:false,each(k,v,t){if(k!=='step')return;if(!t)v[0].yaw=0;if(v[0].ai.memory>0)alerted=1}});
 assert.ok(c.found&&alerted);assert.equal(said.filter(s=>s.includes('caído')).length,1);
});
test('con machete atacan de a dos y el resto rodea',()=>{
 const p=createActor(0,-6);p.health=1e6;let most=0,ring=0;const by=new Map();
 scene([[-2,2],[0,3],[2,2],[4,3]].map(v=>[...v,{weapon:'katana'}]),[],{p,seconds:18,each(k,v,t){if(k==='slash'){by.set(v,t);most=Math.max(most,[...by.values()].filter(q=>t-q<.5).length)}else ring+=v.filter(e=>e.ai.mode==='circle').length*dt}});
 assert.ok(by.size>=2,'atacan '+by.size);assert.ok(most<=STRIKERS+1,'a la vez '+most);assert.ok(ring>4,'rodean '+ring);
});
test('herido se repliega una vez y se venda si lo dejan',()=>{
 const boxes=[{x:2,z:3,y:.51,h:1.02,w:1.6,d:.6},{x:-1,z:8,y:.51,h:1.02,w:1.6,d:.6}];let low=0,healed=0;
 const {said}=scene([[0,4.5,{health:100,maxHP:100}]],boxes,{seconds:24,each(k,v,t){if(k!=='step')return;const e=v[0];if(t>5&&!low){e.health=30;low=1}healed=Math.max(healed,low?e.health:0)}});
 assert.ok(said.some(s=>s.includes('dieron')));assert.ok(healed>50&&healed<60,'vida '+healed);
});
test('si te quedás quieto alguien te rodea',()=>{
 const p=createActor(0,-8),boxes=[-3,0,3].map(x=>({x,z:4,y:.51,h:1.02,w:1.6,d:.6}));let n=0;
 for(let s=1;s<6;s++){let f=0;scene([[-3,6],[0,7],[3,6]],boxes,{p,seed:s,seconds:20,each(k,v){if(k==='step'&&v.some(e=>e.ai.tac?.state==='flank'))f=1}});n+=f}assert.ok(n>=4,n+'/5');
});
