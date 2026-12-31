import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {stables} from '../dist/extraction/stables.js?v=164';
const at=f=>new URL('../dist/extraction/'+f,import.meta.url);
test('el archivo del caballo está completo, es liviano y sus pesos suman uno',()=>{
 const b=fs.readFileSync(at('horse.bin')),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+n)),o=4+n,c=h.count;assert.equal(o%4,0);assert.equal(b.length,o+c*(12+8+4+4+4)+h.index*2);assert.ok(h.index/3<=16000&&c<65536);
 const J=b.subarray(o+c*24,o+c*28),W=b.subarray(o+c*28,o+c*32),I=o+c*32;for(let i=0;i<c;i++){let s=0;for(let k=0;k<4;k++){s+=W[i*4+k];assert.ok(J[i*4+k]<h.bones.length)}assert.equal(s,255)}for(let i=0;i<h.index;i++)assert.ok(b.readUInt16LE(I+i*2)<c);
 for(const n of ['head','neck_01','tail_01','frontUpr.L','frontLeg.R_04','rearHorselink.L','rearLeg.R_04'])assert.ok(h.bones.some(v=>v.name===n),n);h.bones.forEach((v,i)=>assert.ok(v.parent<i));
});
test('cada caballeriza tiene su pelaje pintado',()=>{for(const s of stables)assert.ok(fs.statSync(at('horse-'+s.coat+'.jpg')).size>5e4,s.coat);assert.ok(fs.existsSync(at('horse-normal.jpg')))});
