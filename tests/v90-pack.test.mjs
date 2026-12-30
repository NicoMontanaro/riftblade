import test from 'node:test';import assert from 'node:assert/strict';
import * as inv from '../dist/extraction/inventory.js?v=151';
import * as tale from '../dist/extraction/folk.js?v=151';
import * as land from '../dist/extraction/territory.js?v=151';
const fresh=()=>{const s={stock:{metal:0,circuits:0,supplies:0},gear:{},levels:{}};inv.upgradeSave(s,{});land.normalizeWorld?.(s);tale.normalizeFolk(s);const run=inv.begin(s);inv.link(s,()=>run);return {s,run}};
const box=(id,loot,extra={})=>({id,name:id,size:1,ammo:0,rarity:'common',loot:{...inv.blank(),...loot},...extra});
test('una entrega sale de la mochila y libera el lugar',()=>{
 const {s,run}=fresh();for(const c of [box('a',{metal:4}),box('b',{metal:4}),box('c',{metal:4}),box('d',{supplies:4})])assert.ok(inv.collect(run,c));
 s.stock.metal=20;assert.ok(inv.spend(s,{metal:8}));
 assert.equal(inv.used(run),1);assert.deepEqual(inv.totals(run),{metal:4,circuits:0,supplies:4});assert.equal(s.stock.metal,20);
});
test('lo que falta lo pone el campamento, y sin alcanzar no se toca nada',()=>{
 const {s,run}=fresh();inv.collect(run,box('a',{metal:4}));s.stock.metal=5;assert.equal(inv.spend(s,{metal:10}),false);assert.equal(inv.used(run),1);assert.equal(s.stock.metal,5);
 assert.ok(inv.spend(s,{metal:9}));assert.equal(inv.used(run),0);assert.equal(s.stock.metal,0);
});
test('los restos se juntan en un solo espacio y el equipo no se gasta',()=>{
 const {s,run}=fresh();inv.collect(run,box('a',{metal:5,circuits:1}));inv.collect(run,box('b',{metal:1,circuits:3}));inv.collect(run,box('g',{},{gear:'plated',size:2}));
 assert.ok(inv.spend(s,{metal:5,circuits:2}));assert.equal(inv.used(run),3);assert.deepEqual(inv.totals(run),{metal:1,circuits:2,supplies:0});assert.ok(run.cargo.some(c=>c.gear==='plated'));
});
test('el encargo de Ramón vacía la mochila',()=>{
 const {s,run}=fresh();s.folk.ramon.met=true;assert.ok(tale.accept(s,'ramon'));for(let i=0;i<3;i++)inv.collect(run,box('m'+i,{metal:4}));
 assert.equal(tale.status(s,'ramon'),'ready');assert.ok(tale.complete(s,'ramon'));assert.equal(inv.used(run),1);assert.equal(inv.totals(run).metal,2);assert.equal(s.stock.metal,0);assert.equal(s.stock.supplies,6);
});
test('dejar la carga manda todo al campamento y cuenta como salida',()=>{
 const {s,run}=fresh();inv.collect(run,box('a',{supplies:4}));inv.collect(run,box('g',{},{gear:'plated',size:2}));
 assert.equal(inv.stow(s),3);assert.equal(inv.used(run),0);assert.equal(s.stock.supplies,4);assert.equal(s.gear.plated,1);
 const r=inv.settle(s,run,true);assert.equal(r.used,3);assert.ok(inv.productive(r));assert.equal(s.stock.supplies,4);
});
test('los materiales se apilan de a doce y las balas no ocupan lugar',()=>{
 const {run}=fresh();for(let i=0;i<6;i++)assert.ok(inv.collect(run,box('p'+i,{metal:2,circuits:1,supplies:1},{ammo:8})));
 assert.equal(inv.used(run),2);assert.equal(run.cargo.length,1);assert.equal(inv.collect(run,box('p0',{metal:2})),false,'la misma caja no se levanta dos veces');
});
test('equiparse en el campo cambia lo puesto por lo encontrado',()=>{
 const {run}=fresh();inv.collect(run,box('g',{},{gear:'sentinel',size:2}));inv.collect(run,box('m',{},{gear:'ranger',size:2}));
 assert.ok(inv.equip(run,'g'));assert.equal(run.equipped.rifle,'sentinel');assert.equal(inv.used(run),2);
 assert.ok(inv.equip(run,'m'));assert.equal(run.capacity,12);assert.equal(inv.used(run),0);
 inv.collect(run,box('v',{},{gear:'vanguard',size:2}));assert.ok(inv.equip(run,'v'));assert.equal(run.cargo[0].gear,'sentinel');
});
