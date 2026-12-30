import test from 'node:test';
import assert from 'node:assert/strict';
import {createActor,tickActor} from '../dist/extraction/world.js?v=156';
import {reloadTime} from '../dist/extraction/cadence.js?v=156';
const load=at=>{const p=createActor(0,0);Object.assign(p,{grounded:true,weapon:'rifle',rifleId:'carpincho',mag:2,ammo:0,reserve:10,energy:100});p.reload=p.reloadSpan=reloadTime(p);let n=0;for(;n<60*6&&p.reload>0;n++)tickActor(p,1/60,[],{x:0,z:-1,...(at&&n===50?at:{})});return {p,t:n/60}};
test('la doble caño termina de cargar aunque ruede o salte en el medio',()=>{
 for(const at of [null,{dash:true},{jump:true}]){const {p}=load(at);assert.equal(p.ammo,2,JSON.stringify(at));assert.equal(p.reserve,8)}
 assert.ok(load({dash:true}).t>load(null).t,'mientras rueda, la carga espera');
});
