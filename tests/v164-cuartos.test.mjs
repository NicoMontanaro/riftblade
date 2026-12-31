import test from 'node:test';import assert from 'node:assert/strict';
const D='../dist/extraction/',q='?v=165';
const [W,B,R,C,Ch]=await Promise.all(['world','buildings','rooms','camps','chapels'].map(f=>import(D+f+'.js'+q)));
const d=W.mapData({}),inside=(b,f)=>o=>Math.abs(o.x-b.x)<b.w/2&&Math.abs(o.z-b.z)<b.d/2&&o.y>=f*3-.1&&o.y<f*3+2.95;
test('cada cuarto tiene su vano y muebles, y se entra caminando',()=>{
 const doors=d.fittings.filter(o=>o.kind==='vano');assert.ok(doors.length>60,doors.length);
 for(const v of doors){const y=v.y<1?0:v.y;for(const s of [-.7,0,.7])assert.ok(!W.blocked(d.solids,v.x+s,v.z,y,.35),`${v.x},${v.z}`)}
});
test('ninguna planta alta repite los muebles de otra',()=>{
 const seen=new Map();for(const b of B.built)for(let f=1;f<(b.floors||1);f++){if(R.tradeOf(b,f)!=='dormitorio')continue;const n={};for(const o of d.fittings.filter(inside(b,f)))n[o.kind+(o.kind==='alfombra'?o.form[0]:'')]=(n[o.kind]||0)+1;const k=JSON.stringify(Object.entries(n).sort());assert.ok(!seen.has(k),`${b.x},${b.z} = ${seen.get(k)}`);seen.set(k,b.x+','+b.z)}
 assert.ok(seen.size>8,seen.size);
});
test('los campamentos tienen función, borde y guardia; nada de plaza adentro',()=>{
 assert.equal(C.campSites.length,22);
 for(const c of C.campSites){assert.ok(c.posts.some(p=>p[3]==='guard'),c.name);assert.ok(!(c.kit||[]).some(([k])=>/banco|macet|bicicleta/.test(k)),c.name)}
});
test('ningún nido de bolsas queda contra la pared de una casa',()=>{
 for(const o of d.decor)if(o[0]==='War_Nido')for(const b of B.built)assert.ok(Math.hypot(Math.max(0,Math.abs(o[1]-b.x)-b.w/2),Math.max(0,Math.abs(o[3]-b.z)-b.d/2))>1.6,`${o[1]},${o[3]}`);
});
test('el frente dice quién vive: toldo en los comercios, insignia sólo donde está la tropa',()=>{
 const of=k=>d.fittings.filter(o=>o.kind===k),home=o=>B.built.find(b=>Math.abs(o.x-b.x)<b.w/2+.5&&Math.abs(o.z-b.z)<b.d/2+.8);
 assert.ok(of('toldo').length>3&&of('insignia').length>5);
 for(const o of of('toldo'))assert.match(R.tradeOf(home(o),0),/panaderia|almacen|fonda|costurera|correo/);
 for(const o of of('insignia')){assert.ok(o.order,'se saca al liberar');const b=home(o);assert.ok(!of('macetero').some(m=>home(m)===b))}
});
test('hay luz donde se reza y donde duermen los caballos',()=>{assert.equal(d.fittings.filter(o=>o.kind==='farol_rueda').length,2)});
test('saltar adentro no patea los muebles del piso de arriba',()=>{
 const up=[{x:0,y:3.3,z:.7,w:1,h:.6,d:.4,solid:true}],wall=[{x:0,y:1.5,z:.8,w:4,h:3,d:.3,solid:true}],p={x:0,y:1,z:0};
 assert.equal(W.wallNormal(up,p),null);assert.deepEqual(W.wallNormal(wall,p).map(Math.round),[0,-1]);
});
