import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {MeshoptDecoder} from '../archive/legacy/vendor/meshopt_decoder.module.js';
const require=createRequire(import.meta.url),BASIS=require('/tmp/rift35/ktx/basis_transcoder.js');
const wasmBinary=readFileSync('/tmp/rift35/ktx/basis_transcoder.wasm');
const basis=await BASIS({wasmBinary});basis.initializeBasis();await MeshoptDecoder.ready;
const bytes=readFileSync('/tmp/rift35/rifle.glb'),length=bytes.readUInt32LE(12),g=JSON.parse(bytes.subarray(20,20+length).toString()),bin=bytes.subarray(28+length);
for(let [i,v] of g.bufferViews.entries()){
 const e=v.extensions?.EXT_meshopt_compression;let data;
 if(e){data=new Uint8Array(e.count*e.byteStride);MeshoptDecoder.decodeGltfBuffer(data,e.count,e.byteStride,bin.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter||'NONE');delete v.extensions}
 else data=bin.subarray(v.byteOffset,v.byteOffset+v.byteLength);
 writeFileSync('/tmp/rift35/view-'+i+'.bin',data);
}
for(let [i,img] of g.images.entries()){
 const data=readFileSync('/tmp/rift35/view-'+img.bufferView+'.bin'),file=new basis.KTX2File(new Uint8Array(data));
 if(!file.isValid()||!file.startTranscoding())throw Error('Invalid texture');
 const w=file.getWidth(),h=file.getHeight(),dst=new Uint8Array(file.getImageTranscodedSizeInBytes(0,0,0,13));
 if(!file.transcodeImage(dst,0,0,0,13,0,-1,-1))throw Error('Transcode failed');
 writeFileSync('/tmp/rift35/image-'+i+'.rgba',dst);img.width=w;img.height=h;file.close();file.delete();
}
writeFileSync('/tmp/rift35/rifle-decoded.json',JSON.stringify(g));
