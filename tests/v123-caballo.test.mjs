import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,blocked,freshSave,createActor} from '../dist/extraction/world.js?v=156';
import {normalizeWorld} from '../dist/extraction/territory.js?v=156';
import {insideRefuge,refugeGate} from '../dist/extraction/safehouse.js?v=156';
import * as H from '../dist/extraction/horse.js?v=156';
const {solids}=mapData({}),DT=1/60;
const ride=(x=3,z=60,yaw=0,world=solids)=>{const h=H.freshHorse({x,z,yaw}),p=createActor(x-1,z);H.mount(p,h);for(let i=0;i<50;i++)H.tickRide(p,{},DT,world);return {h,p}};
const go=(o,n,i,world=solids)=>{const said=[];for(let k=0;k<n;k++){const s=H.tickRide(o.p,i,DT,world);if(s)said.push(s)}return said};
test('espera en el palenque, afuera, y montar y bajar deja a cada uno en suelo libre',()=>{
 const h=H.stable(solids,H.freshHorse(H.post));assert.ok(!insideRefuge(h.x,h.z)&&Math.hypot(h.x-refugeGate.x,h.z-refugeGate.z)<14);const p=createActor(h.x-1.2,h.z);assert.ok(H.near(h,p));H.mount(p,h);for(let i=0;i<60;i++)H.tickRide(p,{},DT,solids);
 assert.ok(Math.abs(p.y-h.y-H.SADDLE)<.01&&p.rest==='ride');const at=H.beside(solids,h);H.dismount(p,at);assert.ok(!p.horse&&!p.rest&&!blocked(solids,p.x,p.z,p.y+.02,.34));
});
test('paso, trote y galope; el galope cansa y se recupera',()=>{
 const open=[],o=ride(0,60,0,open);go(o,120,{x:0,z:-1},open);assert.ok(Math.abs(o.h.v-H.PACE.trot.v)<.4,o.h.v);go(o,150,{x:0,z:-1,hard:true},open);assert.ok(o.h.v>11.5,o.h.v);go(o,900,{x:0,z:-1,hard:true},open);assert.ok(o.h.tired&&o.h.v<8.5);go(o,300,{},open);assert.equal(o.h.v,0);assert.ok(!o.h.tired);
 o.h.pace='walk';go(o,90,{x:0,z:-1},open);assert.ok(o.h.v<2.2&&o.h.noise<=3);
});
test('salta una cerca que a pie corta el paso y no queda parado encima',()=>{
 const fence=[{x:0,y:.55,z:40,w:12,h:1.1,d:.2}],o=ride(0,60,0,fence);assert.ok(!H.fits(fence,0,40,0));let jumped=false;for(let i=0;i<400;i++){const near=o.h.z-40<4.4&&o.h.z>40;H.tickRide(o.p,{x:0,z:-1,hard:true,jump:near},DT,fence);jumped||=o.h.air}assert.ok(jumped&&o.h.z<34,'quedó en '+o.h.z);assert.ok(o.h.y<.05&&!o.h.air);
 const w=ride(0,60,0,fence);go(w,400,{x:0,z:-1},fence);assert.ok(w.h.z>40,'sin saltar no pasa');
});
test('no atraviesa edificios ni entra al campamento',()=>{
 let s=5;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;for(let n=0;n<14;n++){const h=H.stable(solids,H.freshHorse({x:-60+r()*120,z:-150+r()*180,yaw:0})),p=createActor(h.x,h.z);H.mount(p,h);let a=r()*6.28;for(let i=0;i<420;i++){if(i%80===0)a=r()*6.28;H.tickRide(p,{x:Math.sin(a),z:-Math.cos(a),hard:true},DT,solids);assert.ok(!blocked(solids,h.x,h.z,h.y+.4,.05,1.2)||h.air,[n,i,h.x,h.z].join());assert.ok(!insideRefuge(h.x,h.z))}}
});
test('los disparos lo asustan, huye y vuelve al silbido',()=>{
 const o=ride(3,55);assert.ok(!H.spook(o.h,20));assert.ok(H.spook(o.h,40));H.dismount(o.p,H.beside(solids,o.h));H.flee(o.h,o.p.x,o.p.z);for(let i=0;i<420;i++)H.tickLoose(o.h,o.p,DT,solids);const far=Math.hypot(o.h.x-o.p.x,o.h.z-o.p.z);assert.ok(far>14,'huyó '+far);assert.equal(o.h.mode,'idle');
 assert.ok(H.call(o.h,o.p));for(let i=0;i<2400&&o.h.mode==='come';i++)H.tickLoose(o.h,o.p,DT,solids);assert.ok(Math.hypot(o.h.x-o.p.x,o.h.z-o.p.z)<3.2,'quedó a '+Math.hypot(o.h.x-o.p.x,o.h.z-o.p.z));assert.ok(!H.call({x:900,z:0},o.p));
});
test('los cascos apoyados no patinan',()=>{
 for(const v of [1.9,4,7.6]){const h={speed:v,phase:0,air:false};let g=H.gait(h),worst=0;const len=H.strideOf(v);for(let i=0;i<200;i++){h.phase=i/200;g=H.gait(h);const travel=g.half*2/(g.duty*len);worst=Math.max(worst,Math.abs(travel-1))}assert.ok(worst<.08,v+' patina '+worst)}
});
test('la posición del caballo robado se conserva y lo inválido se descarta',()=>{
 const s=freshSave();normalizeWorld(s);assert.equal(s.world.horse,null);const h={x:-20,z:30,yaw:1,from:'casco',n:2,hp:90};s.world.horse={...h};normalizeWorld(s);assert.deepEqual(s.world.horse,{...h,bond:0,fed:0,brushed:0,items:[]});s.world.horse={...h,x:NaN};normalizeWorld(s);assert.equal(s.world.horse,null);s.world.horse={x:9,z:72,yaw:1};normalizeWorld(s);assert.equal(s.world.horse,null,'el regalado en V123 ya no cuenta');
});
