import test from 'node:test';
import assert from 'node:assert/strict';
import {controller,actionMap,bindButtons} from '../dist/extraction/gamepad.js';

const pad=()=>({index:0,id:'Nimbus',mapping:'',axes:[0,0,0,0],buttons:Array.from({length:20},()=>({value:0}))});
test('X acts; the standard d-pad matches the on-screen instructions',()=>{
 const p=pad(),read=controller();read([p],false);
 for(const [button,action] of [[2,'loot'],[4,'instinct'],[13,'bag'],[15,'map']]){
  p.buttons[button].value=1;const out=read([p],true);
  assert.deepEqual([...out.pressed],[action]);
  p.buttons[button].value=0;read([p],true);
 }
});
test('learning a nonstandard button replaces its pause assignment',()=>{
 const bindings=bindButtons({},'loot',[9]),p=pad(),read=controller();
 read([p],false,bindings);p.buttons[9].value=1;
 const out=read([p],true,bindings);
 assert.deepEqual([...out.pressed],['loot']);assert.ok(!out.pressed.has('pause'));
 assert.equal(actionMap(bindings)[2],'');
});
test('duplicated physical reports can be assigned to one action without opening the menu',()=>{
 const bindings=bindButtons({},'loot',[4,9]),p=pad(),read=controller();read([p],false,bindings);
 p.buttons[4].value=p.buttons[9].value=1;
 assert.deepEqual([...read([p],true,bindings).pressed],['loot']);
});
test('a held learned trigger cannot fire during calibration or on resume',()=>{
 const bindings=bindButtons({},'fire',[18]),p=pad(),read=controller();read([p],false,bindings);
 p.buttons[18].value=1;
 const capture=read([p],false,bindings);
 assert.deepEqual(capture.pressedButtons,[18]);assert.equal(capture.fire,false);
 assert.equal(read([p],true,bindings).fire,false);
 p.buttons[18].value=0;read([p],true,bindings);p.buttons[18].value=.7;
 assert.equal(read([p],true,bindings).fire,true);
 assert.equal(read([],true,bindings).fire,false);
});
test('reassigning a learned button preserves one owner and ignores invalid saved indices',()=>{
 const original=bindButtons({},'pause',[4]),next=bindButtons(original,'loot',[4]);
 assert.equal(actionMap(original)[4],'pause');assert.equal(actionMap(next)[4],'loot');
 assert.equal(actionMap({loot:[NaN,-1,32,'9']})[2],'loot');
 assert.equal(actionMap({unknown:4})[4],'instinct');
});
