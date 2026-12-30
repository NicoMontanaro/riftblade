import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const b=readFileSync(new URL('../dist/extraction/operative.glb',import.meta.url));
const jsonSize=b.readUInt32LE(12),g=JSON.parse(b.subarray(20,20+jsonSize).toString()),bin=28+jsonSize;
const p=g.meshes[0].primitives[0],n=g.accessors[p.attributes.POSITION].count,ia=g.accessors[p.indices],v=g.bufferViews[ia.bufferView],off=bin+(v.byteOffset||0)+(ia.byteOffset||0);
const parent=Array.from({length:n},(_,i)=>i);
function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
function union(a,c){parent[root(a)]=root(c)}
for(let i=0;i<ia.count;i+=3){const a=b.readUInt16LE(off+2*i),c=b.readUInt16LE(off+2*i+2),d=b.readUInt16LE(off+2*i+4);union(a,c);union(c,d)}
const sizes=new Map();for(let i=0;i<n;i++){const r=root(i);sizes.set(r,(sizes.get(r)||0)+1)}
const largest=Math.max(...sizes.values());
assert.ok(largest>=6000&&largest/n>.85,'continuous body occupies dominant connected component');
assert.ok(b.length<600000,'body and weapons asset stays below 600 KB');
console.log('Continuous body:',largest,'connected vertices of',n,'body+backpack vertices; GLB bytes:',b.length);
