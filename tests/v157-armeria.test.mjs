import test from 'node:test';import assert from 'node:assert/strict';
import * as rack from '../dist/extraction/armory.js?v=165';
import * as mod from '../dist/extraction/mods.js?v=165';
import {gear,slotOf} from '../dist/extraction/inventory.js?v=165';
import {refugeStations,CAMP} from '../dist/extraction/safehouse.js?v=165';
import {mapData,blocked} from '../dist/extraction/world.js?v=165';
const G=id=>({...gear[id],id}),full=()=>mod.normalizeMods({mods:{silencer:true,scope:true,extmag:true,grip:true},gear:Object.fromEntries(Object.keys(gear).map(k=>[k,1])),stock:{},levels:{}});
test('cada arma recuerda sus accesorios sin tocar a las demás',()=>{
 const s=full();assert.equal(mod.keyOf(s,G('standard')),'silencer+scope+extmag+grip');mod.toggleMod(s,'silencer','standard');assert.equal(mod.keyOf(s,G('standard')),'scope+extmag+grip');assert.match(mod.keyOf(s,G('twins')),/silencer/);
 assert.ok(!mod.activeMods(s,null,'standard').has('silencer')&&mod.activeMods(s,null,'smg').has('silencer'));mod.toggleMod(s,'silencer','standard');assert.match(mod.keyOf(s,G('standard')),/silencer/);
 const back=mod.normalizeMods(JSON.parse(JSON.stringify(s)));assert.equal(back.fitted.standard.silencer,true);assert.ok(!mod.toggleMod({mods:{}},'scope','standard'));
});
test('una partida anterior conserva lo que tenía puesto, y lo roto no molesta',()=>{
 const s=mod.normalizeMods({mods:{silencer:true,scope:true},modsOff:{silencer:true},fitted:{smg:{scope:'x',otro:true},standard:null}});assert.equal(mod.keyOf(s,G('standard')),'scope');assert.deepEqual(s.fitted,{});
});
test('va sólo lo que esa arma admite, y se explica por qué no',()=>{
 const on=id=>mod.modIds.filter(k=>mod.fitsOn(G(id),k)).join();assert.equal(on('standard'),'silencer,scope,extmag,grip');assert.equal(on('bellringer'),'silencer,scope,extmag');assert.equal(on('twins'),'silencer,extmag');assert.equal(on('yaguarete'),'silencer');assert.equal(on('revolver'),'');assert.equal(on('carpincho'),'');
 for(const id of Object.keys(gear))if(gear[id].slot==='rifle')for(const k of mod.modIds)if(!mod.fitsOn(G(id),k))assert.ok(rack.whyNot(gear[id],k).length>10,id+' '+k);
 const p={ammo:1,reserve:0};mod.fitWeapon(p,G('yaguarete'),new Set(mod.modIds));assert.equal(p.mag,5);assert.equal(p.modKey,'silencer');
});
test('lo que encontrás en la salida se usa enseguida, aunque lo tuvieras guardado',()=>{
 const s=full();mod.toggleMod(s,'silencer','standard');assert.ok(mod.activeMods(s,{cargo:[{mod:'silencer'}]},'standard').has('silencer'));
});
test('en la pared está todo menos lo que llevás y lo que mirás, sin encimarse',()=>{
 const s=full(),worn={rifle:'standard',side:'twins',blade:'blade'},w=rack.onWall(s,worn,'yaguarete');assert.ok(!w.some(v=>['standard','twins','blade','yaguarete'].includes(v.id)));
 const guns=Object.keys(gear).filter(k=>['rifle','blade'].includes(gear[k].slot));assert.equal(w.length,guns.length-4);
 const at=[...rack.places(w).values()];assert.equal(at.length,w.length);for(let i=0;i<at.length;i++){assert.ok(at[i].y>.95&&at[i].y<2.2);for(let j=0;j<i;j++)assert.ok(Math.abs(at[i].y-at[j].y)>.085||Math.abs(at[i].z-at[j].z)>.95)}
 const poor={gear:{},mods:{}};assert.equal(rack.viewOf(poor,'umbral'),null);assert.deepEqual(rack.onWall(poor,worn),[...rack.mine(poor,'rifle'),...rack.mine(poor,'side'),...rack.mine(poor,'blade')].filter(k=>!Object.values(worn).includes(k)).map(k=>rack.viewOf(poor,k)));
});
test('la ficha dice la verdad: el silenciador calla y quita daño, el cargador suma',()=>{
 const s=full(),v=(set,n)=>rack.worth(s,'standard',set).find(w=>w.name===n);assert.equal(v([],'Ruido').text,'22 m');assert.equal(v(['silencer'],'Ruido').text,'7 m');assert.ok(+v(['silencer'],'Daño').text<+v([],'Daño').text);assert.ok(+v(['extmag'],'Cartuchos').text>+v([],'Cartuchos').text);assert.ok(v(['grip'],'Control').k>v([],'Control').k);
 for(const id of Object.keys(gear))if(['rifle','blade'].includes(gear[id].slot))for(const w of rack.worth(s,id))assert.ok(w.k>0&&w.k<=1&&w.text&&!/NaN|undef/.test(w.text),id);
});
test('la armería está en el banco del campamento y se llega caminando',()=>{
 const st=refugeStations.find(s=>s.pane==='gunPane');assert.equal(st.name,'ARMERÍA');assert.ok(Math.hypot(st.x-rack.BENCH.x,st.z-rack.BENCH.z)<2);assert.ok(!blocked(mapData({}).solids,st.x,st.z,0));assert.ok(rack.WALL.x<rack.BENCH.x&&rack.WALL.x>CAMP.x-7);
 for(const a of [1.2,1.78,2.4]){const v=rack.benchView('yaguarete',a);assert.ok(v.bench&&v.eye[0]>rack.BENCH.x+.7)}
});
