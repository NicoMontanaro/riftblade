import test from 'node:test';import assert from 'node:assert/strict';
import {mapData,blocked} from '../dist/extraction/world.js?v=161';
import {built,openings,stairs} from '../dist/extraction/buildings.js?v=161';
import * as R from '../dist/extraction/rooms.js?v=161';import * as Y from '../dist/extraction/yards.js?v=161';
import {route} from '../dist/extraction/enemies.js?v=161';
import {places} from '../dist/extraction/territory.js?v=161';
import {zones} from '../dist/extraction/expanse.js?v=161';
import {beds} from '../dist/extraction/stealth.js?v=161';
import * as job from '../dist/extraction/heist.js?v=161';
import {gaitArm} from '../dist/extraction/bare.js?v=161';
const d=mapData({}),S=d.solids,list=built.map(b=>({...b})),inside=(b,o,m=0)=>Math.abs(o.x-b.x)<b.w/2+m&&Math.abs(o.z-b.z)<b.d/2+m;
test('cada edificio tiene un oficio y sus cosas, menos la escuela, que ya las tenía',()=>{
 let none=0;for(const b of list)for(let f=0;f<(b.hall?1:b.floors);f++){const t=R.tradeOf(b,f);if(!t){none++;continue}assert.ok(R.trades[t],t);const n=d.fittings.filter(o=>o.inside&&o.trade===t&&inside(b,o)&&Math.abs(o.y-f*3)<2.6).length;assert.ok(n>=5,t+' '+[b.x,b.z,f]+' '+n)}assert.ok(none<=1,'sin oficio: '+none);
 for(const l of Object.values(R.trades))for(const [k] of l)assert.ok(R.sizes[k]||R.flat[k],k);
});
test('en la cuadra se duerme, en el rancho se come y en el fuerte están las armas',()=>{
 const has=(x,z,k,n=1)=>{const b=list.find(b=>Math.hypot(b.x-x,b.z-z)<1);assert.ok(d.fittings.filter(o=>o.kind===k&&inside(b,o)).length>=n,k+' en '+[x,z])};
 has(-148.5,-121,'litera',5);has(-119,-175,'mesada',2);has(0,-256,'armero',3);has(28,-137.5,'camilla',2);has(-27,-122.5,'horno');has(-150,84,'sierra');has(177,92,'molino');
});
test('ningún mueble tapa una puerta, una ventana por la que se entra ni una escalera',()=>{
 const props=d.fittings.filter(o=>o.inside&&R.sizes[o.kind]);
 const hit=(x,z,y,r)=>props.find(o=>{const s=Math.abs(Math.sin(o.yaw))>.5,[W,D]=R.sizes[o.kind];return Math.abs(o.y-y)<1.2&&Math.abs(o.x-x)<(s?D:W)/2+r&&Math.abs(o.z-z)<(s?W:D)/2+r});
 for(const b of list)if(!b.hall)for(const s of b.back?[-1,1]:[b.front])assert.ok(!hit(b.x+(b.doorAt||0),b.z+s*(b.d/2-.7),0,.3),'puerta '+[b.x,b.z]);
 for(const [x,z,sill,hor] of openings.values()){const b=list.find(b=>inside(b,{x,z},.3));if(!b)continue;const f=Math.floor(sill/3)*3;assert.ok(!hit(hor?x:x+Math.sign(b.x-x)*.6,hor?z+Math.sign(b.z-z)*.6:z,f,.2),'ventana '+[x,z,sill])}
 for(const s of stairs.values())if(!s.ladder&&!s.deep){assert.ok(!hit(s.x,s.foot,s.y0,.25),'pie '+[s.x,s.foot]);assert.ok(!hit(s.x,s.top,s.y1,.25),'llegada '+[s.x,s.top])}
});
test('los patios: nada en un umbral, en el pasto alto ni pegado al mástil',()=>{
 const out=d.fittings.filter(o=>o.place);assert.ok(out.length>90,String(out.length));
 for(const o of out){assert.ok(!places.some(p=>Math.hypot(p.x-o.x,p.z-o.z)<5),o.kind+' en el mástil de '+o.place);assert.ok(!beds.some(([x,z,w,q])=>Math.abs(x-o.x)<w&&Math.abs(z-o.z)<q));const z=zones.find(z=>z.id===o.place);if(z)assert.ok(o.x>z.minX-6&&o.x<z.maxX+6&&o.z>z.minZ-6&&o.z<z.maxZ+6,o.kind+' fuera de '+o.place)}
 for(const p of places){const m=Y.masts.some(([x,z])=>Math.hypot(x-p.x,z-p.z)<.1);assert.ok(m,'mástil '+p.id)}
});
test('lo que tapa es de cada lugar: nada de cajones iguales por todos lados',()=>{
 const l=d.fittings.filter(o=>o.load);assert.ok(l.length>40);assert.ok(new Set(l.map(o=>o.kind)).size>=6);assert.equal(Y.loadAt(0,-250),'bulto_cajones');assert.equal(Y.loadAt(160,80),'bulto_arpillera');
});
test('en el golpe la marca lleva a la puerta del torreón y, adentro, a los cajones',()=>{
 const h={heist:{...job.fresh(),known:true,stage:'in',have:['uniforme'],aim:'fuerte',way:'uniforme'},world:{places:{fuerte:{free:false}}}};
 const yard=job.goal(h,{from:{x:0,z:-243}}),in_=job.goal(h,{from:{x:1,z:-255}});assert.match(yard.label,/torreón/);assert.ok(job.keepDoors.some(q=>q.x===yard.x&&q.z===yard.z));assert.ok(!blocked(S,yard.x,yard.z,.1,.35));assert.equal(in_.x,job.spots.armas.x);
 assert.ok(route(S,0,-243,yard.x,yard.z).length);assert.ok(route(S,yard.x,yard.z,3,-254).length);
});
test('el brazo cuelga al caminar y se dobla en ángulo recto al correr, sin saltos',()=>{
 for(const b of [-1,0,1]){const w=gaitArm(1.6,b),r=gaitArm(6.5,b);assert.ok(w.elbow<.6,'camina con el brazo suelto');assert.ok(r.elbow>1.35&&r.elbow<1.95,'corre con el codo doblado');for(const q of [w,r])assert.ok(q.out<.2,'el codo no se abre')}
 assert.ok(gaitArm(6.5,1).shoulder>.2&&gaitArm(6.5,-1).shoulder<-.6);let last=null;for(let v=0;v<8;v+=.02){const q=gaitArm(v,.7);if(last)for(const k in q)assert.ok(Math.abs(q[k]-last[k])<.04,k+' a '+v);last=q}
});
