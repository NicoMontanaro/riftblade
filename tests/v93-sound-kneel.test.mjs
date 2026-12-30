import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
test('cualquier tecla, clic o toque despierta el sonido y se avisa mientras esté apagado',()=>{
 const g=read('extraction/game.js');for(const e of ['keydown','pointerdown','touchend'])assert.ok(new RegExp("for\\(const type of \\[[^\\]]*'"+e).test(g),e);
 assert.ok(/soundHint'\)\.hidden=!off/.test(g));assert.ok(read('index.html').includes('id="soundHint"'));
});
test('el motor reanuda también un sonido interrumpido por el sistema',()=>{
 assert.ok(read('extraction/audio.js').includes("ctx.state!=='running'&&ctx.state!=='closed'"));
});
test('el ambiente tiene su propio volumen, separado del general',()=>{
 assert.ok(read('index.html').includes('id="ambient"'));assert.ok(read('extraction/game.js').includes('settings.volume*settings.ambient'));
});
