// Decode a tevy.dev GLB (meshopt + KTX2) to a plain GLB with JPEG maps.
import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';
const [,,tools,basisDir,src,out,size]=process.argv;const req=createRequire(tools+'/package.json');
const {NodeIO}=await import(req.resolve('@gltf-transform/core'));const ext=await import(req.resolve('@gltf-transform/extensions'));const {MeshoptDecoder}=await import(req.resolve('meshoptimizer'));const {dequantize,prune}=await import(req.resolve('@gltf-transform/functions'));const sharp=req('sharp');
await MeshoptDecoder.ready;const BASIS=createRequire(import.meta.url)(basisDir+'/basis_transcoder.js');const basis=await BASIS({wasmBinary:readFileSync(basisDir+'/basis_transcoder.wasm')});basis.initializeBasis();
const io=new NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});const doc=await io.read(src);
for(const t of doc.getRoot().listTextures()){const f=new basis.KTX2File(new Uint8Array(t.getImage()));f.startTranscoding();const w=f.getWidth(),h=f.getHeight(),d=new Uint8Array(f.getImageTranscodedSizeInBytes(0,0,0,13));if(!f.transcodeImage(d,0,0,0,13,0,-1,-1))throw Error('ktx');f.close();f.delete();
 const j=await sharp(Buffer.from(d),{raw:{width:w,height:h,channels:4}}).removeAlpha().resize(Math.min(w,+size),Math.min(h,+size)).jpeg({quality:88}).toBuffer();t.setImage(new Uint8Array(j)).setMimeType('image/jpeg').setURI('');console.log(t.getName(),w,h,'->',j.length)}
for(const e of doc.getRoot().listExtensionsUsed())if(!/unlit/.test(e.extensionName))e.dispose();
await doc.transform(dequantize());await io.write(out,doc);console.log(doc.getRoot().listNodes().map(n=>n.getName()).join(' '));
