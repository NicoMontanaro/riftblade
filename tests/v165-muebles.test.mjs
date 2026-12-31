import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const D=new URL('../dist/extraction/',import.meta.url),read=f=>fs.readFileSync(new URL(f,D)),src=f=>read(f).toString();
const glb=()=>{const b=read('muebles/muebles.glb');return JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))};
test('every scanned piece has a close and a far mesh, and stays light',()=>{
 const g=glb(),by={};for(const m of g.meshes){const [,n,k,l]=m.name.match(/^(.*)\.(\d)\.(\d)$/);(by[n+'.'+k]||=[])[l]=g.accessors[m.primitives[0].indices].count/3}
 const n=Object.keys(by);assert.ok(n.length>=45);for(const k of n){assert.equal(by[k].length,2,k);assert.ok(by[k][0]<=5000,k+' '+by[k][0]);assert.ok(by[k][1]<=600&&by[k][1]<=by[k][0],k+' lejos '+by[k][1])}
 assert.ok(read('muebles/muebles.glb').length<4e6);
});
test('each has its pictures and nothing is left over',()=>{
 const keys=new Set(glb().meshes.map(m=>m.name.replace(/\.\d$/,''))),files=fs.readdirSync(new URL('muebles/',D)).filter(f=>f.endsWith('.webp'));
 for(const k of keys)for(const t of 'cnr')assert.ok(files.includes(`${k}_${t}.webp`),`${k}_${t}`);
 for(const f of files)assert.ok(keys.has(f.replace(/_[cnr]\.webp$/,'')),f);
 assert.ok(files.reduce((a,f)=>a+fs.statSync(new URL('muebles/'+f,D)).size,0)<8e6);
});
test('the furniture only asks for models that exist, and credits all of them',()=>{
 const names=new Set(glb().meshes.map(m=>m.name.replace(/\.\d\.\d$/,''))),s=src('fitting-props.js'),used=new Set([...s.matchAll(/k\.m\('(\w+)'/g)].map(m=>m[1]));
 for(const n of used)assert.ok(names.has(n),n);for(const n of names)assert.ok(s.includes(`'${n}'`),'sin usar '+n);
 const c=fs.readFileSync(new URL('../art/FREE-ASSETS.md',import.meta.url),'utf8');for(const n of names)assert.ok(c.includes(n),'sin crédito '+n);
});
test('without the scans the hand made furniture is still there',()=>{
 const s=src('fitting-props.js'),a=s.indexOf('const make={'),b=s.indexOf('const remade={'),kinds=t=>new Set([...t.matchAll(/(?:^\s*|\},)(\w+)\(k[^)]*\)\{/gm)].map(m=>m[1])),made=kinds(s.slice(a,b)),again=kinds(s.slice(b,s.indexOf('const forms=')));
 assert.ok(again.size>30);for(const k of again)assert.ok(made.has(k),k);assert.match(src('render.js'),/loadModels\(\)\.catch/);
});
test('every material of the city has its three pictures',()=>{
 const m=src('render.js').match(/const textureKeys=\{(.*?)\}/s)[1];for(const n of new Set([...m.matchAll(/'(\w+)'/g)].map(x=>x[1])))for(const t of n.startsWith('Weather')?['BaseColor']:['BaseColor','Normal','ORM'])assert.ok(fs.existsSync(new URL(`city/${n}_${t}.jpg`,D)),n+t);
});
