import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
test('the refuge and the wardrobe can be reached from the first menu',()=>{
 const html=read('index.html'),js=read('extraction/game.js');
 for(const id of ['outfit','raid']){assert.ok(html.includes(`id="${id}"`));assert.ok(js.includes(`$('${id}').onclick`))}
});
