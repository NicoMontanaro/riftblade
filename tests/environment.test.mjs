import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({resolve(specifier,context,next){return specifier==='three'?{url:new URL('../dist/vendor/three.module.js',import.meta.url).href,shortCircuit:true}:next(specifier,context)}});
const T=await import('three');
const {skyPixels,makeSky,applyMaterialWeathering,wearProfiles}=await import('../dist/extraction/environment.js');
let bytes=skyPixels(),w=256,h=128;
assert.equal(bytes.length,w*h*4);
const rgb=(x,y)=>[...bytes.slice((y*w+x)*4,(y*w+x)*4+3)];
assert.ok(rgb(0,120)[2]>rgb(0,120)[0]);
assert.ok(rgb(0,0)[0]<rgb(0,h/2)[0]);
for(let i=0;i<h;i++)assert.ok(rgb(0,i).every((c,j)=>Math.abs(c-rgb(w-1,i)[j])<=10),'sky seam at '+i);
let tex=makeSky();assert.equal(tex.image.width,w);assert.equal(tex.mapping,T.EquirectangularReflectionMapping);
for(let key of Object.keys(wearProfiles)){
 let mat=applyMaterialWeathering(new T.MeshStandardMaterial(),key),s={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};
 mat.onBeforeCompile(s);
 assert.ok(s.vertexShader.includes('riftWorld=(modelMatrix*riftPosition).xyz'));
 assert.ok(s.fragmentShader.includes('float riftMacro=riftNoise(riftCoord)'));
 assert.ok(s.fragmentShader.includes('roughnessFactor=clamp'));
 assert.ok(s.fragmentShader.indexOf('float riftMacro=')<s.fragmentShader.indexOf('roughnessFactor=clamp'));
 assert.equal(s.uniforms.riftWear.value.toArray().length,3);
}
console.log('Original sky gradient, seamless wrapping and physical material shader integration verified.');
