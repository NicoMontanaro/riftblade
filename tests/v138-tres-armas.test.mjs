import test from 'node:test';import assert from 'node:assert/strict';
import * as inv from '../dist/extraction/inventory.js?v=153';import {defaultActions,buttonName} from '../dist/extraction/gamepad.js?v=153';
const fresh=o=>inv.upgradeSave({loadout:o,stock:{},levels:{}},{});
test('se llevan a la vez un arma larga, una corta y el machete',()=>{const s=fresh();assert.deepEqual([s.loadout.rifle,s.loadout.side,s.loadout.blade],['standard','twins','blade']);const r=inv.begin(s);assert.equal(inv.gunOf(r.equipped,'side'),'twins');assert.equal(inv.gunOf(r.equipped),'standard')});
test('una partida vieja con pistolas en la mano conserva las pistolas y recupera la carabina',()=>{const s=fresh({rifle:'revolver'});assert.equal(s.loadout.side,'revolver');assert.equal(s.loadout.rifle,'standard')});
test('equipar unas pistolas encontradas no toca el arma larga',()=>{const s=fresh();s.gear.vanguard=1;inv.select(s,'rifle','vanguard');const r=inv.begin(s);r.cargo.push({id:'x',gear:'duet',size:2,loot:inv.blank()});assert.ok(inv.equip(r,'x'));assert.equal(r.equipped.rifle,'vanguard');assert.equal(r.equipped.side,'duet');assert.equal(r.cargo.length,0)});
test('no se puede poner un arma larga en el lugar de la corta',()=>{const s=fresh();assert.ok(!inv.select(s,'side','smg'));assert.ok(!inv.select(s,'rifle','twins'));assert.ok(!inv.select(s,'side',null));assert.ok(inv.select(s,'side','revolver'))});
test('cada arma dice qué es y para qué sirve',()=>{for(const [id,g] of Object.entries(inv.gear))if(g.slot==='rifle'){assert.ok(g.use?.length>15,id);assert.match(g.name,/Carabina|Fusil|Subfusil|Escopeta|Pistolas|Revólver/,id)}});
test('el mando llega a las tres sin depender del clic de la palanca',()=>{assert.equal(defaultActions[3],'swap');assert.equal(buttonName({},'grab'),'←')});
