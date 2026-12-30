import test from 'node:test';import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(name,context,next){return name==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(name,context)}});
const {trunkOf}=await import('../dist/extraction/meadow.js?v=153');
test('el tronco es un solo tubo: sin ranuras en el codo',()=>{
 for(const p of [[[0,-.2,0,.27],[.1,1.9,.05,.19],[.05,3.2,.02,.11]],[[0,-.2,0,.25],[.22,1.5,-.1,.18],[-.05,2.5,.1,.1]]]){
  const g=trunkOf(p),a=g.attributes.position,key=i=>[a.getX(i),a.getY(i),a.getZ(i)].map(v=>(Math.round(v*1e4)+0||0)).join(),edges=new Map(),ix=g.index.array;
  for(let i=0;i<ix.length;i+=3)for(const [u,v] of [[0,1],[1,2],[2,0]]){const A=key(ix[i+u]),B=key(ix[i+v]);if(A===B)continue;const k=[A,B].sort().join('|');edges.set(k,(edges.get(k)||0)+1)}
  // Only the buried foot and the tiny tip may have an open edge.
  for(const [k,n] of edges)if(n===1)for(const v of k.split('|')){const y=+v.split(',')[1]/1e4;assert.ok(y<-.19||y>p[2][1]+.05,k)}
 }
});
