// stdin-less helper: node simplify.mjs TOOLS file.json  -> writes reduced indices next to each entry
import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';import {readFileSync,writeFileSync} from 'node:fs';
const req=createRequire(process.argv[2]+'/package.json');const {MeshoptSimplifier:S}=await import(pathToFileURL(req.resolve('meshoptimizer')).href);await S.ready;
for(const e of JSON.parse(readFileSync(process.argv[3]))){
 const f=n=>{const b=readFileSync(e.base+n);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
 const idx=new Uint32Array(f('.idx')),pos=new Float32Array(f('.pos')),att=new Float32Array(f('.att'));
 const [out,err]=S.simplifyWithAttributes(idx,pos,3,att,5,[.5,.5,.5,1.2,1.2],null,Math.min(idx.length,e.tris*3),e.err??.02,[]);
 writeFileSync(e.base+'.out',Buffer.from(out.buffer,out.byteOffset,out.byteLength));console.log(e.name,idx.length/3,'->',out.length/3,err.toFixed(4));
}
