import assert from 'node:assert/strict';
import test from 'node:test';
import {mouseControls} from '../dist/extraction/mouse.js';

function setup({capture=true}={}){
 const doc=new EventTarget(),canvas=new EventTarget();
 let playing=true,requests=0,shots=0,firing=false,aiming=false,pauses=0;
 const movement=[];
 doc.pointerLockElement=null;
 doc.exitPointerLock=()=>{doc.pointerLockElement=null};
 canvas.ownerDocument=doc;canvas.setPointerCapture=()=>{};
 if(capture)canvas.requestPointerLock=()=>{requests++};
 const mouse=mouseControls({canvas,active:()=>playing,
  look:(x,y)=>movement.push([x,y]),
  fire:held=>{firing=held;if(held)shots++},aim:held=>{aiming=held},
  pause:()=>{playing=false;pauses++;mouse.reset()}
 });
 function event(target,type,props={}){
  const e=new Event(type,{cancelable:true});Object.assign(e,{pointerType:'mouse',pointerId:1,button:0,clientX:0,clientY:0,...props});target.dispatchEvent(e);return e;
 }
 return {doc,canvas,mouse,event,movement,
  lock(){doc.pointerLockElement=canvas;event(doc,'pointerlockchange')},
  get requests(){return requests},get shots(){return shots},get firing(){return firing},get aiming(){return aiming},get pauses(){return pauses},
  set playing(value){playing=value}
 };
}

test('capturing the camera does not shoot; relative motion needs no held button',()=>{
 const s=setup();s.event(s.canvas,'mousedown');s.event(s.canvas,'mousedown');
 assert.equal(s.requests,1);assert.equal(s.shots,0);
 s.lock();s.event(s.doc,'mousemove',{movementX:12,movementY:-7});
 assert.deepEqual(s.movement,[[12,-7]]);
 s.event(s.canvas,'pointermove',{clientX:50});
 assert.equal(s.movement.length,1,'pointer and mouse events must not double camera motion');
 s.event(s.canvas,'mousedown');assert.equal(s.shots,1);
 s.event(s.doc,'mouseup');assert.equal(s.firing,false);
});

test('left and right buttons release independently, including outside the canvas',()=>{
 const s=setup();s.lock();
 s.event(s.canvas,'mousedown',{button:2});s.event(s.canvas,'mousedown');
 assert.ok(s.aiming&&s.firing);
 s.event(s.doc,'mouseup');assert.ok(s.aiming&&!s.firing);
 s.event(s.doc,'mouseup',{button:2});assert.equal(s.aiming,false);
});

test('Escape unlock pauses and clears held attack and aim',()=>{
 const s=setup();s.lock();s.event(s.canvas,'mousedown');s.event(s.canvas,'mousedown',{button:2});
 s.doc.pointerLockElement=null;s.event(s.doc,'pointerlockchange');
 assert.equal(s.pauses,1);assert.ok(!s.firing&&!s.aiming);
 s.event(s.doc,'mousemove',{movementX:100,movementY:100});assert.equal(s.movement.length,0);
});

test('opening a menu or map releases capture without a second pause',()=>{
 const s=setup();s.lock();s.event(s.canvas,'mousedown');
 s.playing=false;s.mouse.reset();s.event(s.doc,'pointerlockchange');
 assert.equal(s.pauses,0);assert.equal(s.firing,false);assert.equal(s.mouse.locked,false);
});

test('capture denied by the browser falls back to drag without spending the capture click',()=>{
 const s=setup();s.event(s.canvas,'mousedown');s.event(s.doc,'pointerlockerror');
 assert.equal(s.shots,0);assert.equal(s.mouse.mode,'drag');
 s.event(s.canvas,'mousedown',{clientX:30,clientY:20});
 s.event(s.doc,'mousemove',{clientX:40,clientY:15});
 assert.deepEqual(s.movement,[[10,-5]]);assert.equal(s.requests,1);
 s.event(s.canvas,'pointercancel');assert.equal(s.firing,false);
});

test('missing API and rejected promises both leave drag controls usable',async()=>{
 const s=setup({capture:false});s.event(s.canvas,'mousedown');assert.ok(s.firing);
 s.event(s.doc,'mouseup');assert.equal(s.firing,false);
 const denied=setup();denied.canvas.requestPointerLock=()=>Promise.reject(new Error('Denied'));
 denied.event(denied.canvas,'mousedown');await Promise.resolve();
 assert.equal(denied.mouse.mode,'drag');assert.equal(denied.shots,0);
});

test('a capture request completing after pause immediately releases the cursor',()=>{
 const s=setup();s.event(s.canvas,'mousedown');s.playing=false;s.mouse.reset();s.lock();
 assert.equal(s.mouse.locked,false);assert.equal(s.pauses,0);assert.equal(s.shots,0);
});

test('touch, menus and middle clicks do not trigger desktop combat or capture',()=>{
 const s=setup();s.event(s.canvas,'pointerdown',{pointerType:'touch'});
 s.event(s.canvas,'mousedown',{sourceCapabilities:{firesTouchEvents:true}});
 s.event(s.canvas,'mousedown',{button:1});s.playing=false;s.event(s.canvas,'mousedown');
 assert.equal(s.requests,0);assert.equal(s.shots,0);
});
