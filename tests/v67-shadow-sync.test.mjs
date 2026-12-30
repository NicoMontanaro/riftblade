import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('body shadows are redrawn with every image, never on their own clock',()=>{
 const s=readFileSync(new URL('../dist/extraction/render.js',import.meta.url),'utf8');
 assert.match(s,/>3\.5\|\|cfg\.dynamicShadow\)\)?\{/);
 assert.doesNotMatch(s,/shadowHz|lastShadow/);
});
