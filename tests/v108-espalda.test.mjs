import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
registerHooks({resolve(n,c,x){return n==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:x(n,c)}});
const src=readFileSync(new URL('../dist/extraction/carry.js',import.meta.url),'utf8'),V=src.match(/field-design\.js\?v=(\d+)/)[1];
const C=await import('../dist/extraction/carry.js?v='+V);
test('la punta de la vaina nunca queda bajo el piso',()=>{for(let h=.12;h<1.1;h+=.02)assert.ok(h-.60*Math.cos(C.hang(h))>=.0,h);assert.ok(C.hang(.97)<.5,'de pie cuelga casi derecha');assert.ok(C.hang(.45)>C.hang(.9))});
test('la correa es el contorno tirante de lo que rodea',()=>{const sq=[[0,0],[2,0],[2,2],[0,2],[1,1],[.5,1.4]],h=C.hull(sq);assert.equal(h.length,4);assert.ok(!h.some(q=>q[0]===1))});
test('lo que está en la mano no está en la espalda, ni al dormir ni al despertar herido',()=>{assert.equal(C.stowed({},true),false);assert.equal(C.stowed({},false),true);assert.equal(C.stowed({rest:'sleep'},false),false);assert.equal(C.stowed({down:{unarmed:true}},false),false)});
test('se dibuja antes y después de la pose',()=>{const r=readFileSync(new URL('../dist/extraction/render.js',import.meta.url),'utf8');assert.ok(/beginCarry\(o,p,actor,frameDt\);let steps=(?:actor\.kid\?childPose\([^:;]*:)?animateOperator\([^;]*;placeCarry/.test(r))});
