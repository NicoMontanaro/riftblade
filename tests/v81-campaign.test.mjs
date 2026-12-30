import test from 'node:test';
import assert from 'node:assert/strict';
import * as heat from '../dist/extraction/pressure.js?v=156';
import * as camp from '../dist/extraction/campaign.js?v=156';
import * as quest from '../dist/extraction/missions.js?v=156';
import {mapData,blocked,floorAt} from '../dist/extraction/world.js?v=156';
import {depthAt} from '../dist/extraction/relief.js?v=156';
import {route} from '../dist/extraction/enemies.js?v=156';
import {chiefs} from '../dist/extraction/chiefs.js?v=156';
const {solids}=mapData(),fresh=(c={})=>camp.normalizeCampaign({stock:{metal:0,circuits:0,supplies:0},campaign:c});
const visit=(s,r,g,t=camp.HOLD+.5)=>{let out=null;for(let i=0;i<t*60;i++)out=camp.tickCampaign(s,r,{x:g.x,z:g.z,y:g.y,health:100},1/60)||out;return out};
test('el ruido escala la alerta y esconderse la baja, pero solo un escalón',()=>{
 const h=heat.freshPressure();for(let i=0;i<14;i++)heat.addHeat(h,'silent');heat.tickPressure(h,1/60,0);assert.equal(h.level,0,'el sigilo casi no molesta');
 for(let i=0;i<30&&h.level<3;i++){heat.addHeat(h,'kill');heat.tickPressure(h,1/60,3)}assert.equal(h.level,3);
 for(let i=0;i<60*600;i++)heat.tickPressure(h,1/60,0);assert.equal(h.level,2);assert.equal(h.max,3);
 for(let i=0;i<200;i++)heat.addHeat(h,'kill');assert.ok(h.heat<=130);
});
test('cada nivel trae más y mejores patrullas y paga más',()=>{
 let last=null;for(let level=0;level<5;level++){const p=heat.squadPlan({level}),pay=heat.riskReward({max:level});if(last){assert.ok(p.every<last.p.every&&p.crowd>last.p.crowd);assert.ok(pay.metal>last.pay.metal)}last={p,pay}}
 assert.deepEqual(heat.riskReward({max:0}),{metal:0,circuits:0,supplies:0});
 const h={level:3,hunt:0};assert.equal(heat.huntDue(h,25),false);assert.equal(heat.huntDue(h,4),true);assert.equal(heat.huntDue(h,4),false,'hay pausa entre oleadas');assert.equal(heat.huntDue({level:2,hunt:0},0),false);
});
test('la zona limpia se vuelve a poblar antes cuando hay alerta',()=>{
 const wait=plan=>{const m={squad:plan.every};let t=0,n=5;const r=()=>(n=n*16807%2147483647)/2147483647;while(t<120){t+=1/60;if(quest.squadEntry(m,{x:0,z:-60,y:0,health:100},[],solids,1/60,r,plan))return t}return t};
 assert.ok(wait(heat.squadPlan({level:4}))<wait(heat.squadPlan({level:0})));
});
test('ninguna patrulla de refuerzo aparece dentro de la laguna',()=>{
 let n=9,seen=0;const r=()=>(n=n*16807%2147483647)/2147483647;for(let i=0;i<60;i++){const e=quest.squadEntry({squad:0},{x:-138,z:-75,y:0,health:100},[],solids,1,r);if(e){seen++;for(const v of e.spots)assert.ok(depthAt(...v)<=.5)}}assert.ok(seen>20,'entradas '+seen);
});
test('se llega caminando a cada objetivo de la operación',()=>{
 for(const s of camp.stages)for(const g of s.goals||[]){assert.ok(!blocked(solids,g.x,g.z,.05,.36),g.id);assert.ok(Math.abs(floorAt(solids,g.x,g.z,.1)-g.y)<.6,g.id);const end=route(solids,0,-20,g.x,g.z)?.at(-1);assert.ok(end&&Math.hypot(end[0]-g.x,end[1]-g.z)<camp.REACH,g.id)}
 assert.ok(chiefs.some(c=>c.id==='fuerte'));assert.ok(chiefs.length>=4);
});
test('sabotear exige quedarse y solo cuenta al extraer',()=>{
 const s=fresh(),r={chiefs:[]},[a,b]=camp.stages[0].goals;
 visit(s,r,a,3);assert.equal(r.ops,undefined);assert.equal(visit(s,r,a).type,'done');assert.equal(camp.pending(s,r).length,1);
 assert.deepEqual(camp.settleCampaign(s,r,false),{lost:1});assert.equal(s.campaign.done.length,0);
 const r2={};visit(s,r2,a);assert.equal(camp.settleCampaign(s,r2,true).left,1);assert.equal(camp.settleCampaign(s,r2,true),null,'no se cobra dos veces');
 const r3={};visit(s,r3,b);const end=camp.settleCampaign(s,r3,true);assert.ok(end.completed);assert.equal(s.campaign.stage,1);assert.equal(s.stock.metal,camp.stages[0].reward.metal);
});
test('la campaña necesita varias incursiones y vuelve reforzada',()=>{
 const s=fresh();let raids=0;while(!s.campaign.cycle&&raids<40){const st=camp.stages[s.campaign.stage],r={chiefs:[]};if(st.goals)visit(s,r,camp.pending(s,r)[0]);else r.chiefs=st.chief?[st.chief]:[['norte','este','oeste'][s.campaign.done.length]];camp.settleCampaign(s,r,true);raids++}
 assert.equal(s.campaign.cycle,1);assert.equal(s.campaign.stage,0);assert.ok(raids>=10,'incursiones '+raids);
 const e=()=>({health:100,maxHP:100,level:2,ai:{}});assert.equal(camp.reinforce(e(),0).maxHP,100);assert.equal(camp.reinforce(e(),1).maxHP,114);assert.ok(camp.reinforce(e(),50).maxHP<=212);
});
test('una partida vieja o dañada carga',()=>{
 for(const c of [undefined,null,7,{stage:99,cycle:-4,done:'x'},{stage:'a',done:[1,'radio-07','radio-07']}]){const s=fresh(c);assert.ok(camp.stages[s.campaign.stage]);assert.ok(Array.isArray(s.campaign.done))}
});
test('el botín cambia de lugar entre salidas y los primeros escondites se quedan',()=>{
 const all=Array.from({length:60},(_,i)=>({id:i})),sets=[1,2,3,4].map(n=>camp.rotateCaches(all,n).map(c=>c.id));
 for(const v of sets){assert.ok(v.length>30&&v.length<56,'cajas '+v.length);for(let i=0;i<12;i++)assert.ok(v.includes(i))}assert.notDeepEqual(sets[0],sets[1]);
});
