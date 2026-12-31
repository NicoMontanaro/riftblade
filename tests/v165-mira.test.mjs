import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const src=f=>fs.readFileSync(new URL('../dist/extraction/'+f,import.meta.url),'utf8'),v=src('scope-view.js'),r=src('render.js');
test('the lens draws with the programs of the screen, so aiming compiles nothing',()=>{
 assert.match(v,/t\.isXRRenderTarget=true/);assert.match(v,/colorSpace:T\.SRGBColorSpace,internalFormat:'RGBA8'/);assert.equal(v.match(/new T\.WebGLRenderTarget/g).length,1);
 assert.doesNotMatch(v,/tonemapping_fragment/);assert.match(v,/toneMapped:false/);
});
test('it is ready when the rifle is taken up, not at the moment of aiming',()=>{
 assert.match(r,/if\(!scopeView&&p\.glass\)/);assert.match(r,/scopeView\.warm\(camera\)/);
});
test('far detail opens only towards where he looks',()=>{assert.match(r,/lens&&!around&&sx\*fx\+sz\*fz</)});
