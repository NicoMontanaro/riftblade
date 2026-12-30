import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,createActor} from '../dist/extraction/world.js?v=156';
import {configureEnemy} from '../dist/extraction/enemies.js?v=156';
import {sentryPosts,placeSentry} from '../dist/extraction/sentries.js?v=156';
import {towers,tickWatch,WATCH,deckOf,lookout} from '../dist/extraction/watch.js?v=156';
import {helpless,turned} from '../dist/extraction/deeds.js?v=156';
import {updateNoise} from '../dist/extraction/stealth.js?v=156';
const {solids}=mapData(),dt=1/60,t=towers().find(t=>t.l.dir===1),at=sentryPosts.find(s=>Math.hypot(s[0]-t.x,s[1]-t.z)<1.7);
const guard=()=>{const e=placeSentry(createActor(at[0],at[1],true),at);configureEnemy(e,0);return e},soldier=(x,z)=>{const e=createActor(x,z,true);configureEnemy(e,1);return e};
const run=(s,foes,p,sec,from=0)=>{const out=[];for(let i=0;i<sec*60;i++)out.push(...tickWatch(s,foes,p,dt,from+i*dt,solids));return out};
test('las nueve atalayas tienen un vigía',()=>{assert.equal(towers().length,9);for(const t of towers())assert.equal(sentryPosts.filter(s=>Math.hypot(s[0]-t.x,s[1]-t.z)<1.7&&Math.abs(s[2]-t.y)<.1).length,1,t.id)});
test('si no te pierde de vista, avisa y vienen a buscarte',()=>{const e=guard(),o=soldier(t.x+14,t.z+14),far=soldier(t.x+90,t.z),p=createActor(t.x+4,t.z+18);e.ai.seen=true;const out=run({at:'',t:0},[e,o,far],p,4);assert.deepEqual(out.map(v=>v[0]),['sees','alarm']);assert.equal(out[1][2],1);assert.ok(o.ai.memory>10&&o.ai.engaged);assert.ok(!(far.ai.memory>0))});
test('caído o aturdido a tiempo no avisa',()=>{for(const stop of [e=>e.health=0,e=>e.stun=5]){const e=guard(),o=soldier(t.x+9,t.z+9),p=createActor(t.x+4,t.z+18),s={at:'',t:0};e.ai.seen=true;run(s,[e,o],p,WATCH.call*.8);stop(e);assert.ok(!run(s,[e,o],p,5).some(v=>v[0]==='alarm'));assert.ok(!(o.ai.memory>0))}});
test('no repite la alarma sin parar',()=>{const e=guard(),p=createActor(t.x+4,t.z+18);e.ai.seen=true;assert.equal(run({at:'',t:0},[e],p,40).filter(v=>v[0]==='alarm').length,1)});
test('desde arriba, quieto y sin vigía, se marca a quien está a la vista',()=>{
 const e=guard(),o=soldier(t.x+10,t.z+14),far=soldier(t.x+100,t.z),p=createActor(t.x,t.z);p.y=t.y;p.speed=0;const s={at:'',t:0};assert.equal(lookout(t,[e]),e);assert.equal(run(s,[e,o],p,3).length,0);
 e.health=0;p.speed=2;assert.ok(!run(s,[e,o,far],p,3).some(v=>v[0]==='survey'));p.speed=0;const got=run(s,[e,o,far],p,3).filter(v=>v[0]==='survey');assert.equal(got.length,1);assert.equal(got[0][1].id,t.id);assert.ok(!(far.tagged>0));assert.ok(o.tagged>0===(got[0][2]===1));assert.equal(deckOf(createActor(t.x,t.z)),null)});
test('se lo puede sorprender por la espalda, y trepar no hace ruido',()=>{const e=guard();e.health=e.maxHP*.2;assert.ok(helpless(e));const b=createActor(e.x-Math.sin(e.yaw),e.z+Math.cos(e.yaw));b.y=e.y;assert.ok(turned(b,e));const p=createActor(0,0);Object.assign(p,{ladder:{v:1.4},speed:1.4,grounded:true});updateNoise(p,dt);assert.equal(p.noise,0);p.ladder={v:-4.8,slide:true};p.soundCD=0;updateNoise(p,dt);assert.ok(p.noise>5)});
