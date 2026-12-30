// The real weapons, for the tests that look at them. Textures are not decoded.
import {readFileSync} from 'node:fs';
export async function loadGuns(F){
 globalThis.self??=globalThis;globalThis.createImageBitmap??=async()=>({width:4,height:4,close(){}});
 const {GLTFLoader}=await import('../../dist/vendor/GLTFLoader.js'),b=readFileSync(new URL('../../dist/extraction/armas.glb',import.meta.url));
 F.setGuns((await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene);
}
