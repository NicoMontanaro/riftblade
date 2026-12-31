import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {folk,folkOf,services} from '../dist/extraction/folk.js?v=164';
const src=readFileSync(new URL('../dist/extraction/folk-props.js',import.meta.url),'utf8');
test('cada vecino tiene un oficio conocido y su puesto dibujado',()=>{
 const list=Array.isArray(folk)?folk:Object.values(folk);assert.ok(list.length>=13);
 for(const f of list){assert.ok(services[f.service],f.name);assert.match(src,new RegExp('\\n  '+f.service+'\\(g\\)\\{'),f.name+' sin puesto')}
});
