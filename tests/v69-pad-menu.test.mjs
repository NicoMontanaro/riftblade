import test from 'node:test';
import assert from 'node:assert/strict';
import {padNav,nextFocus,cycleOption} from '../dist/extraction/pad-menu.js';
import {controller} from '../dist/extraction/gamepad.js';
const pad=(pressed=[],held=pressed,o={})=>({mapping:'standard',pressedButtons:pressed,heldButtons:held,menuX:0,menuY:0,...o});
test('the d-pad moves once, repeats while held and stops on release',()=>{
 const s=padNav();s(pad(),{},.016);assert.equal(s(pad([13]),{},.016).dir,'down');assert.equal(s(pad([],[13]),{},.1).dir,'');
 let n=0;for(let i=0;i<10;i++)n+=s(pad([],[13]),{},.1).dir==='down';assert.ok(n>=4);assert.equal(s(pad(),{},.5).dir,'');
});
test('a button held from play does not move the menu',()=>{
 const s=padNav();for(let i=0;i<20;i++)assert.equal(s(pad([],[13],{menuY:1}),{},.1).dir,'');
});
test('confirm, back and tabs; learned pads use their own buttons',()=>{
 const s=padNav();assert.ok(s(pad([0]),{},.1).confirm);assert.ok(s(pad([1]),{},.1).back);assert.equal(s(pad([5]),{},.1).tab,1);
 assert.ok(s(pad([20],[20],{mapping:''}),{jump:[20]},.1).confirm);assert.equal(s(pad([21],[21],{mapping:''}),{grab:[21]},.1).dir,'left');
});
test('focus stays in its column vertically and crosses sideways',()=>{
 const r=(left,top,w,group)=>({left,right:left+w,top,bottom:top+30,group});
 const I=[r(0,0,300,'a'),r(0,40,300,'a'),r(400,0,60,'b'),r(470,0,60,'b'),r(500,45,80,'b')];
 assert.equal(nextFocus(I,0,'down'),1);assert.equal(nextFocus(I,1,'down'),1);assert.equal(nextFocus(I,0,'right'),2);assert.equal(nextFocus(I,2,'right'),3);assert.equal(nextFocus(I,3,'down'),4);assert.equal(nextFocus(I,4,'left'),1);
});
test('options skip disabled entries in both directions',()=>{
 const o=[{},{disabled:true},{}];assert.equal(cycleOption(o,0,1),2);assert.equal(cycleOption(o,0,-1),2);assert.equal(cycleOption([{}],0,1),0);
});
test('the stick reaches menus but never play',()=>{
 const read=controller(),p={index:0,id:'N',mapping:'standard',axes:[0,1,0,0],buttons:Array.from({length:16},()=>({value:0}))};
 assert.equal(read([p],false).menuY,1);assert.equal(read([p],true).menuY,undefined);
});
