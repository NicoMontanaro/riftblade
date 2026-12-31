import test from 'node:test';
import assert from 'node:assert/strict';
import {actionMap,buttonName,migrateBindings,evades,bindButtons} from '../dist/extraction/gamepad.js?v=161';
test('el esquema pedido: X, B, Y, L1, R1 y la cruceta',()=>{
 const m=actionMap();assert.deepEqual([m[0],m[1],m[2],m[3],m[4],m[5],m[6],m[7],m[13]],['jump','crouch','loot','swap','instinct','grenade','aim','fire','bag']);
 assert.equal(buttonName({},'med'),'Y SOSTENIDO');assert.equal(buttonName({},'dash'),'B');assert.equal(buttonName({},'torch'),'↑');assert.equal(buttonName({},'grab'),'←');assert.equal(buttonName(bindButtons({},'dash',[11]),'dash'),'R3');
});
test('B rueda solo corriendo; quieto, apuntando, a cubierto o agachado cambia de postura',()=>{
 const p={grounded:true},go={x:.9,z:0},still={x:.1,z:0};
 assert.ok(evades(p,go));assert.ok(!evades(p,still));for(const o of [{aiming:true},{cover:{}},{crouched:true},{prone:true},{seat:{}}])assert.ok(!evades({...p,...o},go),JSON.stringify(o));
 assert.ok(evades({grounded:false,crouched:true},go));assert.ok(!evades({grounded:false},still));
});
test('lo aprendido en un Nimbus sin perfil pasa al trabajo nuevo de ese mismo botón',()=>{
 assert.deepEqual(migrateBindings({loot:[4,9]}),{instinct:[4,9]});assert.equal(actionMap(migrateBindings({loot:[4,9]}))[2],'loot');
 assert.deepEqual(migrateBindings({loot:[2]}),{});assert.deepEqual(migrateBindings({pause:[9]}),{});assert.deepEqual(migrateBindings({pause:[17],fire:[18]}),{bag:[17],fire:[18]});
 assert.deepEqual(migrateBindings(undefined),{});assert.deepEqual(migrateBindings({reload:[3],x:1}),{});
});
