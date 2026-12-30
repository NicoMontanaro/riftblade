// V95: what a load attracts, what equipment does and how hard each place is.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as inv from '../dist/extraction/inventory.js?v=156';
import * as T from '../dist/extraction/traits.js?v=156';
import * as D from '../dist/extraction/danger.js?v=156';
import * as R from '../dist/extraction/trail.js?v=156';
import {normalizeWorld,places} from '../dist/extraction/territory.js?v=156';
import {createActor,damage,mapData,lineClear} from '../dist/extraction/world.js?v=156';
import {configureEnemy,updateEnemy} from '../dist/extraction/enemies.js?v=156';
import {freeSpots} from '../dist/extraction/missions.js?v=156';
import {depthAt} from '../dist/extraction/relief.js?v=156';
import {normalizePlus} from '../dist/extraction/upgrades.js?v=156';
const solids=mapData({}).solids,none={metal:0,circuits:0,supplies:0};
const save=()=>{const s={stock:{metal:0,circuits:0,supplies:0},xp:0,skills:{},levels:{}};inv.upgradeSave(s,{});normalizeWorld(s);return s};
const heap=n=>({id:'materiales',name:'Materiales',size:Math.ceil(n/12),rarity:'common',ammo:0,loot:{...none,metal:n}});

test('cada rasgo pertenece a un equipo que existe y dice lo que hace',()=>{
 for(const [id,t] of Object.entries(T.traits)){assert.ok(inv.gear[id],id);assert.ok(T.ways[t.way],id);assert.ok(t.text.length>10)}
 for(const id of ['poncho','coleto','canana','morral'])assert.ok(inv.recipes[id]&&inv.gear[id]);
});
test('dos piezas del mismo estilo se potencian y tres más',()=>{
 const one=T.kitOf({armor:'coleto'}),two=T.kitOf({armor:'coleto',blade:'ashblade'}),three=T.kitOf({armor:'coleto',blade:'ashblade',rifle:'twins'});
 assert.ok(one.blade<two.blade&&two.blade<three.blade);assert.equal(three.tier.filo,2);assert.ok(three.cutEnergy>two.cutEnergy);
 const quiet=T.kitOf({armor:'poncho',blade:'ferryman',rifle:'deed',pack:'morral'});assert.ok(quiet.noise<.5&&quiet.faint<.78&&quiet.tracks===.5);
 const plain=T.kitOf({rifle:'standard',blade:'blade',armor:null,pack:null});assert.equal(plain.noise,1);assert.equal(T.shotBonus(plain,{full:true,unseen:true,streak:9}),0);
});
test('las balas del esquive salen de la reserva, nunca de la nada',()=>{
 const p={mag:26,ammo:24,reserve:9};assert.equal(T.load(p,4),2);assert.deepEqual([p.ammo,p.reserve],[26,7]);
 const q={mag:26,ammo:3,reserve:1};assert.equal(T.load(q,4),1);assert.equal(q.reserve,0);assert.equal(T.load(q,4),0);
});
test('el peligro crece hacia el fondo y no depende de quien mira',()=>{
 const at=id=>{const p=places.find(v=>v.id===id);return D.dangerAt(p.x,p.z)};
 assert.ok(D.dangerAt(0,0)<at('estancia')&&at('estancia')<at('pueblo')&&at('pueblo')<at('cuartel')&&at('cuartel')<at('fuerte'));
 assert.equal(D.verdict(14,1),2);assert.equal(D.verdict(14,13),0);
});
test('la fuerza sube con nivel, equipo y mejoras',()=>{
 const s=save(),a=D.power(s);assert.equal(a,1);s.xp=8100;const b=D.power(s);assert.ok(b>a+4);
 s.gear.umbral=1;s.loadout.blade='umbral';s.plus={umbral:4};assert.ok(D.power(s)>b);
});
test('pegarle a alguien muy superior rinde menos, y duele más; entre pares no cambia nada',()=>{
 const hit=(rank,own,enemy)=>{const e=createActor(0,0,enemy);e.rank=rank;e.armor=0;e.health=e.maxHP=1000;damage(e,100,{x:0,z:-3,rank:own,enemy:!enemy});return 1000-e.health};
 assert.equal(hit(6,5,true),100);assert.ok(hit(14,3,true)<60&&hit(14,3,true)>=50);assert.ok(hit(3,14,false)>150&&hit(3,14,false)<=180);assert.equal(hit(14,3,false),100);
 const e=createActor(0,0,true);e.armor=0;e.health=1000;damage(e,100,{x:0,z:-3});assert.equal(e.health,900);
});
test('la gente del fondo es más dura y guarda mejores cosas',()=>{
 const e=()=>({role:'elite',health:100,maxHP:100,rifleDamage:10,ai:{}}),a=D.harden(e(),4),b=D.harden(e(),14);assert.equal(a.maxHP,100);assert.ok(b.maxHP>130&&b.rifleDamage>a.rifleDamage&&b.rank>a.rank);
 const c={id:'x',rarity:'common',loot:{metal:4,circuits:1,supplies:2}};assert.deepEqual(D.enrich(c,2).loot,c.loot);assert.ok(D.enrich(c,14).loot.metal>=8);
 assert.equal(D.enrich({id:'x',gear:'vanguard',rarity:'rare'},14,.1).rarity,'epic');assert.equal(D.enrich({id:'x',gear:'vanguard',rarity:'rare'},4,.1).gear,'vanguard');assert.equal(D.spoil(2,()=>0),null);assert.ok(inv.gear[D.spoil(14,()=>0).gear]);
});
test('cuanto más vale la carga, más pronto vienen; liviano no te sigue nadie',()=>{
 assert.equal(R.tierOf(R.worth({cargo:[]})),0);assert.equal(R.tierOf(R.worth({cargo:[heap(30)]})),1);assert.equal(R.tierOf(R.worth({cargo:[heap(60),{id:'g',gear:'sentinel',loot:none},{id:'h',gear:'plated',loot:none}]})),3);
 const wait=tier=>{const t=R.freshTrail();let s=0,n=0;while(s<600){s+=.5;if(R.pursuitDue(t,tier,.5))n++}return n};assert.equal(wait(0),0);assert.ok(wait(1)>=3&&wait(3)>wait(1));
 const t=R.freshTrail();for(let i=0;i<2000;i++)assert.equal(R.pursuitDue(t,3,.5,{safe:true}),false);
});
test('las huellas quedan en la tierra, no en el agua, y se borran',()=>{
 const t=R.freshTrail(),p={x:0,z:0,y:0,grounded:true,wet:0};for(let i=0;i<40;i++){p.x=i;R.layTracks(t,p,.2)}assert.equal(t.marks.length,8);
 p.wet=.5;for(let i=0;i<20;i++){p.x++;R.layTracks(t,p,.2)}assert.equal(t.marks.length,8);p.wet=0;R.layTracks(t,p,.2);assert.equal(t.marks.at(-1).cut,true);
 p.grounded=false;for(let i=0;i<R.LIFE*5+5;i++)R.layTracks(t,p,.2);assert.equal(t.marks.length,0);
});
function chase(good,water){
 // A straight walk on the open road, with or without a stretch of water.
 const t=R.freshTrail(),p=createActor(0,2);p.grounded=true;for(let z=60;z>2;z-=1){Object.assign(p,{x:0,z,y:0,wet:water&&z<40&&z>20?.5:0});R.layTracks(t,p,.1)}
 const e=configureEnemy(createActor(0,60,true),0,()=>.5);e.ai.home=[0,60];e.march=true;e.tracking={at:t.marks[0].id,good};
 const far={...p,x:0,z:2,health:100,wet:0,noise:0,duck:1,hiddenInGrass:true};let lost=false;
 for(let i=0;i<60*70&&e.z>8;i++){R.follow(t,e,1/60);updateEnemy(e,far,[],[],1/60);if(!e.tracking){lost=true;break}}return {e,lost};
}
test('una patrulla sigue las huellas y se rinde en el agua; un rastreador vuelve a encontrarlas',()=>{
 const dry=chase(false,false);assert.ok(!dry.lost&&dry.e.z<12,'llega: '+dry.e.z);
 const wet=chase(false,true);assert.ok(wet.lost&&wet.e.z>30,'se queda en la orilla: '+wet.e.z);
 const good=chase(true,true);assert.ok(!good.lost&&good.e.z<20,'cruza: '+good.e.z);
});
test('la emboscada cae entre el jugador y su casa, fuera de la vista y en seco',()=>{
 const p={x:0,y:0,z:-120},dry=(x,z)=>depthAt(x,z)<=.3,seen=(x,z)=>lineClear(solids,p.x,1.4,p.z,x,1.3,z);let n=0;
 for(let i=0;i<20;i++){const a=R.ambushAt(p,[0,60],{spotsAt:(x,z)=>freeSpots(solids,x,z,4),seen,dry});if(!a)continue;n++;assert.ok(a.z>p.z);assert.ok(dry(a.x,a.z)&&!seen(a.x,a.z));assert.ok(a.spots.every(([x,z])=>Math.hypot(x-p.x,z-p.z)>32))}
 assert.ok(n>=8,'encontradas '+n);assert.equal(R.ambushAt({x:0,y:0,z:0},[0,60],{}),null);
});
test('los rastreadores con nombre recuerdan',()=>{
 const s=save(),w=s.world;w.clock=100;const h=R.nextHunter(w);R.settleHunter(w,h.id,false);assert.equal(w.hunters[h.id].grudge,1);assert.notEqual(R.nextHunter(w).id,h.id);w.clock+=1000;assert.equal(R.nextHunter(w).id,h.id);
 const a=R.arm({ai:{}},h,0),b=R.arm({ai:{}},h,4);assert.ok(b.maxHP>a.maxHP&&b.rank>a.rank);R.settleHunter(w,h.id,true);assert.notEqual(R.nextHunter(w).id,h.id);assert.ok(inv.gear[R.hunterReward(b,'z').gear]);
 for(let i=0;i<9;i++)R.settleHunter(w,'corvo',false);assert.equal(w.hunters.corvo.grudge,R.TOP);
});
test('lo escondido sobrevive al guardado y vuelve entero, por partes si no entra',()=>{
 const s=save(),run=inv.begin(s),w=s.world,p={x:5,y:0,z:-30,grounded:true,wet:0};run.cargo.push(heap(60),{id:'cache-9',name:'x',gear:'vanguard',size:2,rarity:'rare',ammo:0,loot:none});
 assert.equal(R.whyNot(w,p),'');assert.ok(R.whyNot(w,p,{alert:3})&&R.whyNot(w,p,{taken:true})&&R.whyNot(w,{...p,wet:.4}));
 const h=R.hide(w,p,run);assert.equal(run.cargo.length,0);assert.equal(inv.used(run),0);s.plus={vanguard:3};const t=JSON.parse(JSON.stringify(s));normalizeWorld(t);normalizePlus(t);assert.equal(t.plus.vanguard,3);assert.equal(t.world.stash[0].items.length,2);
 run.capacity=3;const a=R.unhide(w,h.id,run,inv.room);assert.ok(a.left>0&&a.n>0);assert.ok(inv.used(run)<=3);const before=inv.totals(run).metal;
 run.capacity=20;R.unhide(w,h.id,run,inv.room);assert.equal(inv.totals(run).metal,60);assert.ok(before<=60);assert.ok(run.cargo.some(c=>c.gear==='vanguard'));assert.equal(w.stash.length,0);
});
test('hay tres escondites como máximo y los guardados rotos no molestan',()=>{
 const s=save(),run=inv.begin(s);for(let i=0;i<4;i++){s.world.clock+=1;run.cargo=[{...heap(12)}];const ok=R.hide(s.world,{x:i*20,y:0,z:0},run);assert.equal(!!ok,i<3)}assert.equal(run.cargo.length,1);assert.ok(R.whyNot(s.world,{x:99,y:0,z:0,grounded:true}));
 for(const raw of [null,5,'x',[null,{x:1},{x:1,y:0,z:2,items:[{id:'q',gear:'nada'}]}]])assert.deepEqual(R.normalizeStash(raw),[]);
 for(const raw of [null,7,{corvo:'x'},{corvo:{grudge:99,until:NaN}}]){const h=R.normalizeHunters(raw,10);assert.ok(h.corvo.grudge<=R.TOP&&Number.isFinite(h.corvo.until))}
});
