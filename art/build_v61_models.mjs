// Build the V61 CC0 Poly Haven props/weapons and the distant operator mesh.
// 1. python3 art/fetch_polyhaven.py SOURCE_DIR   (downloads 1k glTF, resizes textures)
// 2. In a separate tools dir: npm i @gltf-transform/core @gltf-transform/functions meshoptimizer
// 3. RIFT_TOOLS=/path/to/tools node art/build_v61_models.mjs SOURCE_DIR
import {createRequire} from 'node:module';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {readdirSync,statSync} from 'node:fs';
const req=createRequire(process.env.RIFT_TOOLS+'/package.json'),tool=n=>import(pathToFileURL(req.resolve(n)).href);
const {NodeIO,Document}=await tool('@gltf-transform/core');
const {flatten,join,weld,simplify,prune,dedup,mergeDocuments,unpartition,transformMesh}=await tool('@gltf-transform/functions');
const {MeshoptSimplifier}=await tool('meshoptimizer');await MeshoptSimplifier.ready;
const src=process.argv[2],out=new URL('../dist/extraction/',import.meta.url),io=new NodeIO();
const tris=d=>d.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
// Column-major matrices. World units are metres; a weapon grip is the origin
// and its blade follows +Z, ending at z=.97 like the combat sweep expects.
const place=(s,x=0,y=0,z=0)=>[s,0,0,0,0,s,0,0,0,0,s,0,x,y,z,1];
const blade=(s,t)=>[s,0,0,0,0,0,s,0,0,-s,0,0,0,.016,t,1];
const specs={
 armory:[
  ['Katana','antique_katana_01',blade(1.067,.227),.6],
  ['Estoc','antique_estoc',blade(.72,.04),.45],
  ['Shield','kite_shield',place(.72),.4]
 ],
 'field-props':[
  ['Loot_Crate','old_military_crate',place(1,.5),.5,n=>n.endsWith('_a')],
  ['Loot_Gear','wooden_military_crate',place(.86),.3],
  ['Loot_Ammo','ammo_box',place(1.75),.7],
  ['Fuel_Can','metal_jerrycan_green',place(1),.35],
  ['Fuel_Drum','Barrel_01',place(1),.6],
  ['Gothic_Statue','gothic_statue',place(1.25),.3]
 ]
};
for(const [file,parts] of Object.entries(specs)){
 const target=new Document();
 for(const [name,id,matrix,ratio,keep] of parts){
  const doc=await io.read(`${src}/${id}/${id}.gltf`),root=doc.getRoot();
  if(keep)for(const n of root.listNodes())if(n.getMesh()&&!keep(n.getName()))n.dispose();
  const before=tris(doc);
  await doc.transform(prune(),flatten(),dedup());
  for(const n of root.listNodes())if(n.getMesh()){transformMesh(n.getMesh(),n.getMatrix());n.setMatrix(place(1))}
  await doc.transform(join({keepNamed:false}),weld(),simplify({simplifier:MeshoptSimplifier,ratio,error:.004}));
  const scene=root.listScenes()[0],holder=doc.createNode(name);
  for(const n of scene.listChildren()){if(n.getMesh())transformMesh(n.getMesh(),matrix);scene.removeChild(n);holder.addChild(n)}
  scene.addChild(holder);await doc.transform(prune());
  console.log(name,before,'->',tris(doc));
  mergeDocuments(target,doc);
 }
 const root=target.getRoot(),[first,...rest]=root.listScenes();
 for(const s of rest){for(const n of s.listChildren())first.addChild(n);s.dispose()}
 root.setDefaultScene(first);root.getAsset().copyright='Poly Haven, CC0 1.0. Optimized for Riftblade.';
 await target.transform(unpartition());await io.write(fileURLToPath(new URL(file+'.glb',out)),target);
}
// Same body, UVs, weights and binds; no images: the runtime reuses the
// detailed material, so distant actors keep their uniform.
const low=await io.read(fileURLToPath(new URL('field-operator.glb',out)));
for(const m of low.getRoot().listMaterials())m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null);
await low.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio:.22,error:.02}),prune({keepAttributes:true}));
await io.write(fileURLToPath(new URL('field-operator-low.glb',out)),low);console.log('operator low',tris(low));
for(const f of readdirSync(out))if(/armory|field-props|operator-low/.test(f))console.log(f,statSync(new URL(f,out)).size);
