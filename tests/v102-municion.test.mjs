import test from 'node:test';import assert from 'node:assert/strict';
import {arms,carryOf,stow} from '../dist/extraction/cadence.js?v=165';
import {gear} from '../dist/extraction/inventory.js?v=165';
test('la reserva son cargadores que entran en el chaleco, nunca cientos de balas',()=>{
 for(const id of Object.keys(arms)){const p={rifleId:id,gun:gear[id].gun,mag:gear[id].mag,reserve:0};let n=0;for(let i=0;i<40;i++)n+=stow(p,24);assert.equal(p.reserve,carryOf(p));assert.equal(n,p.reserve);assert.ok(p.reserve<=120&&p.reserve>=(gear[id].mag<=6?24:40),id+' '+p.reserve);assert.equal(p.reserve%p.mag,0)}
 const p={rifleId:'twins',gun:'twins',mag:26,reserve:50};assert.equal(stow(p,18),2);assert.equal(p.reserve,52);assert.equal(stow({...p,moreAmmo:30},18),18);
});
