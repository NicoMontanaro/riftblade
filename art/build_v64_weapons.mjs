// Pack the V64 firearms: SMG and pistol (CC0) plus a light carbine for enemies.
import {createRequire} from 'node:module';
const [,,tools,smg,pistol,carbine,out]=process.argv;const req=createRequire(tools+'/package.json');
const {NodeIO,Document}=await import(req.resolve('@gltf-transform/core'));const {flatten,join,weld,simplify,prune,dedup,mergeDocuments,unpartition,transformMesh,quantize}=await import(req.resolve('@gltf-transform/functions'));const {MeshoptSimplifier}=await import(req.resolve('meshoptimizer'));await MeshoptSimplifier.ready;
const ext=await import(req.resolve('@gltf-transform/extensions'));const io=new NodeIO().registerExtensions(ext.ALL_EXTENSIONS),target=new Document(),I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const tris=d=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
for(const [name,file,ratio,error,bare] of [['SMG',smg,.42,.02],['Pistol',pistol,.6,.004],['Carbine_Light',carbine,.24,.02,true]]){
 const doc=await io.read(file),root=doc.getRoot(),a=tris(doc);
 if(bare)for(const m of root.listMaterials())m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null);
 if(bare){const {dequantize}=await import(req.resolve('@gltf-transform/functions'));await doc.transform(dequantize())}
 await doc.transform(flatten());for(const n of root.listNodes())if(n.getMesh()){transformMesh(n.getMesh(),n.getMatrix());n.setMatrix(I)}
 await doc.transform(dedup(),join({keepNamed:false}),weld(),simplify({simplifier:MeshoptSimplifier,ratio,error}));
 const scene=root.listScenes()[0],h=doc.createNode(name);for(const n of scene.listChildren()){scene.removeChild(n);if(n.getMesh())h.addChild(n)}scene.addChild(h);await doc.transform(prune({keepAttributes:true}));console.log(name,a,'->',tris(doc));mergeDocuments(target,doc);
}
const root=target.getRoot(),[first,...rest]=root.listScenes();for(const s of rest){for(const n of s.listChildren())first.addChild(n);s.dispose()}root.setDefaultScene(first);
root.getAsset().copyright='CC0 1.0: SMG (OpenGameArt), pistol and carbine (tevy.dev). Optimized for Riftblade.';
await target.transform(unpartition());await io.write(out,target);
