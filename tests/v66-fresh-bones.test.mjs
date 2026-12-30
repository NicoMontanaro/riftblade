import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');

test('every image forces fresh bones before drawing',()=>{
 const s=read('../dist/extraction/render.js');
 assert.equal(s.split('renderer.render(scene,camera)').length,2,'a single scene draw');
 assert.match(s,/renderer\.info\.render\.frame\+\+;\s*renderer\.render\(scene,camera\);/);
});

test('bundled three.js still keys skeleton updates by that frame number',()=>{
 const s=read('../dist/vendor/three.module.js');
 assert.match(s,/render\.frame,l=o\.geometry/);
 assert.match(s,/isSkinnedMesh\)\{const e=o\.skeleton;i\.get\(e\)!==s&&\(e\.update\(\),i\.set\(e,s\)\)/);
});
