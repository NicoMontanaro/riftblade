import assert from 'node:assert/strict';
import {graphicsController,profile} from '../dist/extraction/graphics.js';
import {readFileSync} from 'node:fs';
assert.equal(profile('invalid').name,'Automático');
let g=graphicsController('auto');for(let i=0;i<35;i++)g.sample(40);assert.ok(g.scale<1);
for(let i=0;i<350;i++)g.sample(45);assert.equal(g.scale,g.cfg.min);
for(let i=0;i<420;i++)g.sample(12);assert.ok(g.scale>g.cfg.min);
g.set('battery');assert.equal(g.cfg.target,30);assert.equal(g.cfg.shadow,0);
for(let name of ['Box','Book','Counter']){
 let a=readFileSync(new URL('../dist/extraction/city/SimReady_'+name+'.glb',import.meta.url));
 assert.equal(a.toString('ascii',0,4),'glTF');assert.ok(a.length<300000);
 let json=JSON.parse(a.toString('utf8',20,20+a.readUInt32LE(12)));assert.ok(json.meshes.length);assert.ok(json.images.length>=2);
}
console.log('Adaptive resolution, battery profile and mobile asset checks passed.');
