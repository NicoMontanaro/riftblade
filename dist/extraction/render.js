import {level} from './relief.js?v=165';
import {report} from './blackbox.js?v=165';
import {feelOf} from './gunfeel.js?v=165';
import {pulperiaProps} from './pulperia-props.js?v=165';
import {SIZE as KID} from './kids.js?v=165';
import {setAgent,setChild,setWoman,setFaces,setLow} from './agent.js?v=165';
import {CAMP,campFire} from './safehouse.js?v=165';
import {refugeAssets} from './refuge-assets.js?v=165';
import {landmarkAssets} from './landmark-assets.js?v=165';
import {makeSky,applyMaterialWeathering,sway} from './environment.js?v=165';
import {updateCutMarks,updateBladeTrail,releaseBladeEffects,hideBladeTrail} from './blade-effects.js?v=165';
import {stainScale} from './feedback.js?v=165';
import {signStyle,paintSign,mountedSign} from './signage.js?v=165';
import {readMotion} from './performance.js?v=165';
import {armoryProps} from './armory-props.js?v=165';
import {tossProps} from './toss-props.js?v=165';
import {createScopeView} from './scope-view.js?v=165';
import {watched,lensOf} from './scope.js?v=165';
import {fallPose,corpseLife} from './balance.js?v=165';
import {animateOperator} from './operator-motion.js?v=165';
import {beginCarry,placeCarry} from './carry.js?v=165';
import {instinctView} from './instinct-view.js?v=165';
import {visualPose,stableShadowCenter} from './presentation.js?v=165';
import {lootBody,lootTag,lootGlow} from './loot-props.js?v=165';
import {newGun,newBlade,fitParts,setArmory,armoryModel,setGuns,setUniforms} from './field-design.js?v=165';
import {buildOperator,refreshBlade,skinPartsFrom,refreshGun,refreshOutfit} from './operator.js?v=165';
import {campAssets,campFires} from './camp-assets.js?v=165';
import {townProps} from './town-props.js?v=165';
import {folkProps} from './folk-props.js?v=165';
import {fishingProps} from './fishing-props.js?v=165';
import {faunaProps} from './fauna-props.js?v=165';
import {worksProps} from './works-props.js?v=165';
import {softBox,seamless,roofSkin,mound,frays,patch,strawMap} from './forms.js?v=165';
import {loadProps} from './load-props.js?v=165';
import {chimneySmoke,litWindows} from './smoke.js?v=165';
import {fittingProps} from './fitting-props.js?v=165';
import {loadModels} from './muebles.js?v=165';
import {barrierProps} from './barrier-props.js?v=165';
import {doorProps} from './door-props.js?v=165';
import {air} from './weather.js?v=165';
import {horseProps} from './horse-props.js?v=165';
import {boatProps,parts} from './boat-props.js?v=165';
import {convoyProps} from './convoy-props.js?v=165';
import {phaseProps} from './phase-props.js?v=165';
import {bowlProps,dogProps,fitAnswers,fitCraft} from './specialist-props.js?v=165';
import {placeProps} from './place-props.js?v=165';
import {errandProps} from './errand-props.js?v=165';
import {heistProps} from './heist-props.js?v=165';
import {waysideProps} from './wayside-props.js?v=165';
import {hideProps} from './hide-props.js?v=165';
import {underProps} from './under-props.js?v=165';
let showUnder=null;
import {operationProps} from './operation-props.js?v=165';
import {campSites} from './camps.js?v=165';
import {weatheringAssets} from './weathering-assets.js?v=165';
import {urbanAssets} from './urban-assets.js?v=165';
import {natureAssets,groundTexture} from './nature.js?v=165';
import {bounds} from './frontier.js?v=165';
import {graphicsController,framePacer,profile} from './graphics.js?v=165';
import {DECK,floorAt,lowerBy} from './world.js?v=165';
import {rarity,gear} from './inventory.js?v=165';
import {district} from './district.js?v=165';
import {cameraPose} from './camera.js?v=165';
import {buildTerrain} from './terrain.js?v=165';
import {marshAssets} from './marsh-assets.js?v=165';
import {faithAssets} from './faith-assets.js?v=165';
import {wildfireProps} from './wildfire-props.js?v=165';
import {scorched,buoyant} from './environment.js?v=165';
import {faithProps} from './faith-props.js?v=165';
import {warAssets} from './war-assets.js?v=165';
import {fires as wreckFires} from './war.js?v=165';
import {createSky} from './sky-dome.js?v=165';
import {createMeadow,leafyTrees,species} from './meadow.js?v=165';
import {createLights} from './lights.js?v=165';
import {DAY} from './weather.js?v=165';
import * as T from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
const palette={stone:0xc9b18b,brick:0xc4a98c,postigoVerde:0x5f8066,postigoAzul:0x5b7d9c,postigoRojo:0x9c5144,paving:0xb8bab0,metal:0x66716f,cream:0xc9b78f,dark:0x26383e,teal:0x417d7a,ochre:0xb07c44,wood:0x8b6644,marble:0xb8b4a6,plaster:0xc1b28d,brass:0xa7814e,lamp:0xffd28b,earth:0x75834e,trail:0x95815e,asphalt:0x505655,concrete:0x929994,roadPaint:0xc8cbc0,urbanGlass:0x35454a,shutter:0x5a6464,
 tile:0xb5714e,cobble:0x8f8a80,corrug:0x8b9698,stucco:0xe3dccb,stuccoOchre:0xdcb478,stuccoRose:0xd2997f,stuccoBlue:0x93aebb,stuccoGreen:0x9aa587,stuccoSand:0xd6c4a0,rubble:0xa79c89,siding:0x8a7a66,contRed:0xa5493a,contBlue:0x3f6480,contGreen:0x577555,contSand:0xc1a673,gravel:0x9a9384,soil:0x6b5239,straw:0xc7a552,water:0x466a72};
// Neutral textures that take the colour of their entry above.
const tinted=/^(stucco|cont|corrug|cream|metal|postigo)/;
const textureKeys={earth:'PH_Pasto',trail:'PH_Huella',plaster:'WeatherPlaster',stone:'T_Concrete',brick:'PH_Brick',paving:'PH_Pavement',metal:'PH_Oxido',marble:'T_MarbleFloor',cream:'PH_Stucco',wood:'PH_Planks',concrete:'WeatherPlaster',asphalt:'WeatherAsphalt',tile:'PH_Tiles',cobble:'PH_Cobble',corrug:'PH_Corrugated',contRed:'PH_Corrugated',contBlue:'PH_Corrugated',contGreen:'PH_Corrugated',contSand:'PH_Corrugated',stucco:'PH_Stucco',stuccoOchre:'PH_Stucco',stuccoRose:'PH_Stucco',stuccoBlue:'PH_Stucco',stuccoGreen:'PH_Stucco',stuccoSand:'PH_Stucco',rubble:'PH_Rubble',siding:'PH_Siding',postigoVerde:'PH_Siding',postigoAzul:'PH_Siding',postigoRojo:'PH_Siding',gravel:'WeatherGravel',soil:'PH_Barro'};
// Trim, posts, beams and slabs have their edges worn; walls are cut in pieces
// around each window, so theirs stay square and the joints do not show.
const worn=b=>b.m==='rubble'?Math.max(b.w,b.h,b.d)<2.2:/^(wood|metal|cream|stone|dark|concrete|marble|siding|cont)/.test(b.m)&&Math.min(b.w,b.h,b.d)>.02&&!(Math.max(b.w,b.d)>7&&Math.min(b.w,b.d)>3)&&!(b.m==='concrete'&&b.h>.9&&Math.min(b.w,b.d)<.4);
// Pitched roofs, their gable ends and spires. The simulation keeps boxes.
function roofGeometry(b){
 const pos=[],uv=[],idx=[],X=b.w/2,Z=b.d/2,lo=-b.h/2,hi=b.h/2;
 const face=(...v)=>{const n=pos.length/3,[a,p,q]=v,u=new T.Vector3(...p).sub(new T.Vector3(...a)).normalize(),w=new T.Vector3(...q).sub(new T.Vector3(...a)),normal=u.clone().cross(w).normalize(),t=normal.clone().cross(u);
  for(const c of v){pos.push(...c);const d=new T.Vector3(...c).sub(new T.Vector3(...a));uv.push(d.dot(u)*.55,d.dot(t)*.55)}
  idx.push(n,n+1,n+2);if(v.length===4)idx.push(n,n+2,n+3)};
 // Local frame: r runs along the ridge, s across it.
 const at=(r,y,s)=>b.along?[r,y,s]:[s,y,-r],R=b.along?X:Z,S=b.along?Z:X;
 if(b.shape==='arch'){const N=12,D=(b.along?b.d:b.w)/2,W=b.along?X:Z,low=k=>lo-.17*Math.abs(k)**2.4,top=k=>hi+.10*(1-k*k);
  for(let i=0;i<N;i++){const k0=-1+2*i/N,k1=-1+2*(i+1)/N,P=(k,y,s)=>b.along?[k*W,y,s*D]:[s*D,y,-k*W];
   face(P(k0,low(k0),1),P(k1,low(k1),1),P(k1,top(k1),1),P(k0,top(k0),1));face(P(k1,low(k1),-1),P(k0,low(k0),-1),P(k0,top(k0),-1),P(k1,top(k1),-1));
   face(P(k0,top(k0),1),P(k1,top(k1),1),P(k1,top(k1),-1),P(k0,top(k0),-1));face(P(k1,low(k1),1),P(k0,low(k0),1),P(k0,low(k0),-1),P(k1,low(k1),-1))}
  for(const s of [1,-1]){const P=(y,q)=>b.along?[s*W,y,q*D]:[q*D,y,-s*W],v=[P(lo-.17,1),P(lo-.17,-1),P(hi,-1),P(hi,1)];face(...(s>0?v:v.reverse()))}}
 else if(b.shape==='pyramid'){const c=[[-X,lo,Z],[X,lo,Z],[X,lo,-Z],[-X,lo,-Z]];for(let i=0;i<4;i++)face(c[i],c[(i+1)%4],[0,hi,0])}
 else if(b.shape==='ends'){face(at(R,lo,S),at(R,lo,-S),at(R,hi,0));face(at(-R,lo,-S),at(-R,lo,S),at(-R,hi,0));
  // Seen from inside as well: no sky through the gable.
  face(at(R,lo,-S),at(R,lo,S),at(R,hi,0));face(at(-R,lo,S),at(-R,lo,-S),at(-R,hi,0))}
 else{const e=lo-(b.eave||0),t=.13,skin=/^(tile|corrug)$/.test(b.m)&&roofSkin(b,at,{R,S,e,hi,t});if(skin){pos.push(...skin.pos);uv.push(...skin.uv);idx.push(...skin.idx)}
  for(const k of [1,-1]){const o=k*R;
   if(!skin)face(at(-o,e+t,k*S),at(o,e+t,k*S),at(o,hi+t,0),at(-o,hi+t,0));
   face(at(o,e,k*S),at(-o,e,k*S),at(-o,hi,0),at(o,hi,0));
   face(at(-o,e,k*S),at(o,e,k*S),at(o,e+t,k*S),at(-o,e+t,k*S));
   for(const q of [1,-1]){const E=q*R,v=[at(E,e,k*S),at(E,hi,0),at(E,hi+t,0),at(E,e+t,k*S)];face(...(q*k>0?v:v.reverse()))}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
const glow=(c)=>new T.MeshBasicMaterial({color:c});
// Only the camp is rebuilt when an upgrade changes it.
const BASE_Z=CAMP.z-CAMP.d/2-2;
export async function createRenderer(canvas,settings={}){
 if(new URLSearchParams(location.search).get('mode')==='2d')return canvasRenderer(canvas);
 let renderer;
 try{let gl=canvas.getContext('webgl2',{alpha:false,antialias:settings.graphics!=='battery',powerPreference:'high-performance',depth:true});if(!gl)return canvasRenderer(canvas);renderer=new T.WebGLRenderer({canvas,context:gl,antialias:settings.graphics!=='battery',powerPreference:'high-performance'})}catch(e){console.warn('WebGL fallback',e);let n=canvas.cloneNode();canvas.replaceWith(n);return canvasRenderer(n)}
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),sky=makeSky();scene.fog=new T.FogExp2(0xa9b4b6,.009);
 const camera=new T.PerspectiveCamera(68,1,.065,150);
 const ambient=new T.HemisphereLight(0xd6e2ee,0x716f60,.83);scene.add(ambient);
 const sun=new T.DirectionalLight(0xfff0d9,3.0);sun.position.set(-18,25,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-22;sun.shadow.camera.right=22;sun.shadow.camera.top=22;sun.shadow.camera.bottom=-22;sun.shadow.camera.near=1;sun.shadow.camera.far=73;sun.shadow.bias=-.0005;sun.shadow.normalBias=.020;scene.add(sun,sun.target);
 // Request independent model and texture groups together: avoid serial
 // texture -> character -> street prop network waterfalls at startup.
 const loader=new GLTFLoader(),assetNames=['Brick_Window_Trim','Prop_Bollard','Street_Asphalt_6x6','SimReady_Crate','SimReady_Box','SimReady_Book','SimReady_Counter','Station_Arch'];
 const originalPromise=loader.loadAsync('./extraction/operative.glb?v=34').then(g=>g.scene).catch(e=>{console.warn('model',e);return null});
 const fieldPromise=loader.loadAsync('./extraction/field-operator.glb?v=54').then(g=>g.scene).catch(e=>{console.warn('field model fallback',e);return null});
 const propPromise=Promise.all(assetNames.filter(key=>key!=='Station_Arch').map(async key=>{try{return [key,(await loader.loadAsync('./extraction/city/'+key+(key.startsWith('SimReady_')?'.glb':'.gltf'))).scene]}catch(err){console.warn('City asset unavailable:',key,err);return null}}));
 const extra=(file,v)=>loader.loadAsync('./extraction/'+file+'.glb?v='+v).then(g=>g.scene).catch(e=>{console.warn(file+' fallback',e);return null});
 const lowPromise=extra('field-operator-low',61),armoryPromise=extra('armory',61),fieldPropsPromise=extra('field-props',61),weaponsPromise=extra('armas',145);
 const agentPromise=loader.loadAsync('./extraction/agent/agent.glb?v=74').then(g=>g.scene).catch(e=>{console.warn('agente',e);return null});
 const womanPromise=Promise.all(['mujer','pelo-mujer'].map(n=>loader.loadAsync('./extraction/agent/'+n+'.glb?v=86').then(g=>g.scene))).catch(e=>{console.warn('mujer',e);return []});
 const childPromise=Promise.all(['chico','pelo-chico'].map(n=>loader.loadAsync('./extraction/agent/'+n+'.glb?v=153').then(g=>g.scene))).catch(e=>{console.warn('chico',e);return []});
 const hairPromise=loader.loadAsync('./extraction/agent/pelo.glb?v=79').then(g=>g.scene).catch(e=>{console.warn('pelo',e);return null});
 const facesPromise=Promise.all(['caras','caras-mujer'].map(n=>fetch('./extraction/agent/'+n+'.json?v=90').then(r=>r.json()).catch(()=>null))),farPromise=fetch('./extraction/agent/bajo.bin?v=90').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null),motionPromise=fetch('./extraction/agent/motion.bin?v=91').then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&readMotion(b)).catch(e=>console.warn('motion',e));
 const uniformPromise=Promise.all(['regular','irregular'].map(name=>new T.TextureLoader().loadAsync('./extraction/uniform-'+name+'.jpg?v=64').catch(()=>null)));
 const modelsPromise=loadModels().catch(e=>{console.warn('muebles',e);return null});
 const mats={},images=new T.TextureLoader(),texCache=new Map();
 async function tex(file,color=false){let k=file+color;if(!texCache.has(k))texCache.set(k,images.loadAsync('./extraction/city/'+file+'.jpg').then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;if(file.startsWith('Weather'))t.image=seamless(t.image);if(file.startsWith('PH_Corrugated'))t.repeat.set(.42,.42);t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t}).catch(()=>null));return texCache.get(k)}
 await Promise.all(Object.entries(palette).map(async([key,col])=>{
  let name=textureKeys[key],map=null,norm=null,orm=null;
  if(name){[map,norm,orm]=await Promise.all([tex(name+'_BaseColor',true),tex((name.startsWith('Weather')?'T_Concrete':name)+'_Normal'),tex((name.startsWith('Weather')?'T_Concrete':name)+'_ORM')])}
  mats[key]=new T.MeshStandardMaterial({color:map?(tinted.test(key)?col:key==='soil'?0xa08468:key==='gravel'?0xc9c6bd:key==='brick'?0xdad0c1:key==='tile'?0xb9aa98:key==='cream'?0xe0d0b5:key==='marble'?0xece6dc:key==='earth'?0xc4c6af:/^(trail|plaster|concrete|asphalt)$/.test(key)?0xffffff:0xd2d1c8):col,map,normalMap:norm,normalScale:new T.Vector2(name==='PH_Pavement'?.72:name?.startsWith('Weather')?.26:/^(PH_(Tiles|Brick|Rubble|Cobble|Barro|Huella|Pasto))$/.test(name)?.8:.55,name==='PH_Pavement'?.72:name?.startsWith('Weather')?.26:/^(PH_(Tiles|Brick|Rubble|Cobble|Barro|Huella|Pasto))$/.test(name)?.8:.55),aoMap:name?.startsWith('Weather')?null:orm,aoMapIntensity:.72,roughnessMap:orm,roughness:key==='water'?.12:key==='urbanGlass'?.35:key==='marble'?.60:.9,metalnessMap:null,metalness:key==='urbanGlass'?.32:key==='metal'?.42:key==='brass'?.48:.02,emissive:key==='lamp'?0xffae54:0x000000,emissiveIntensity:key==='lamp'?1.65:0});applyMaterialWeathering(mats[key],key)
 }));
 const shutterCanvas=document.createElement('canvas');shutterCanvas.width=shutterCanvas.height=128;const sg=shutterCanvas.getContext('2d');for(let y=0;y<128;y+=16){let gr=sg.createLinearGradient(0,y,0,y+16);gr.addColorStop(0,'#282e30');gr.addColorStop(.20,'#858c8b');gr.addColorStop(.70,'#626967');gr.addColorStop(.96,'#3b4342');gr.addColorStop(1,'#202526');sg.fillStyle=gr;sg.fillRect(0,y,128,16)}const shTex=new T.CanvasTexture(shutterCanvas);shTex.colorSpace=T.SRGBColorSpace;shTex.wrapS=shTex.wrapT=T.RepeatWrapping;mats.shutter.map=shTex;mats.shutter.color.set(0xffffff);mats.shutter.metalness=.28;mats.shutter.roughness=.68;
 mats.straw.map=strawMap();mats.straw.color.set(0xe2d3a8);
 if(!mats.earth.map){mats.earth.map=groundTexture();mats.earth.color.set(0xffffff)}if(!mats.trail.map){mats.trail.map=groundTexture(true);mats.trail.color.set(0xffffff)}
 // Subtle warm local fill in the station; no shadowed point lights on mobile.
 const interiors=new T.Group();scene.add(interiors);
 for(let z of [6.5,13.3]){let light=new T.PointLight(0xffbc77,10,8,2);light.position.set(0,4.6,z);interiors.add(light)}
 const bounce=new T.DirectionalLight(0xb9cce8,.22);bounce.position.set(12,7,-12);scene.add(bounce);
 let original=await originalPromise,field=await fieldPromise;
 const [fieldLow,armoryScene,fieldProps,scanned]=await Promise.all([lowPromise,armoryPromise,fieldPropsPromise,modelsPromise]);if(armoryScene)setArmory(armoryScene);setGuns(await weaponsPromise);
 // Downtown City MegaKit (Quaternius, CC0): original modular assets, instanced
 // so the additional facade detail costs only a few draw calls per material.
 const city=new T.Group(),baseDecor=new T.Group();scene.add(city,baseDecor);
 let showToss=null,showArmory=null,showPub=null,showTowns=null,showFaith=null,showBlaze=null,showInstinct=null,showWayside=null,showHeist=null,showErrands=null,showHide=null,showOperation=null,showPhases=null,showDoors,showBarriers=null,showWorks=null,fittings=null,chimneys=null,showLoads=null,panes=null,showTrucks=null,showBoats=null,showHorse=null,showDogs=null,showBowl=null,showFauna,showRods,showFolk,showPlaces=null;
 const cityModels={};const nature=natureAssets();Object.assign(cityModels,nature,urbanAssets(mats),weatheringAssets(mats),landmarkAssets(mats),refugeAssets(),campAssets(mats),marshAssets(),faithAssets());const terrain=buildTerrain(mats,sky);scene.add(terrain.root);
 Object.assign(cityModels,leafyTrees(mats.wood.clone()));for(const [key,amount] of [['Palma',.035],['Pajonal',.10],['Juncal',.10],['Frontier_Shrub',.06],['Frontier_Grass',.12],['Lapacho',.02]])for(const k of [key,key+'_Low'])cityModels[k]?.traverse(m=>{const q=m.material;if(m.isMesh&&!Array.isArray(q)&&!Object.hasOwn(q,'onBeforeCompile'))sway(q,amount,key==='Palma'?1.2:0)});
 for(const k of ['Pajonal','Frontier_Grass','Frontier_Shrub','Reeds'])for(const n of [k,k+'_Low'])cityModels[n]?.traverse(m=>{if(m.isMesh)for(const q of [m.material].flat())scorched(q)});for(const k of ['Camalote','Camalote_Low'])cityModels[k]?.traverse(m=>{if(m.isMesh)for(const q of [m.material].flat())buoyant(q)});
 parts(terrain.water); for(const k of ['Camalote','Camalote_Low','Juncal','Juncal_Low','Reeds'])cityModels[k]?.traverse(m=>{if(m.isMesh)for(const q of [m.material].flat())parts(q,.09)});
 const skyDome=createSky(scene,renderer,{sun,ambient,bounce,water:terrain.water}),meadow=createMeadow(scene),lights=createLights(scene);const updateFires=campFires(scene,[...campSites,campFire],wreckFires);
 for(let entry of await propPromise)if(entry)cityModels[entry[0]]=entry[1];
 // The crates that give cover: planked, as tall as what stops the round.
 {const pile=new T.Group(),list=[],put=(w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++){const f=i>>2,long=f<2?d:w,tall=f>1&&f<4?d:h;uv.setXY(i,uv.getX(i)*long*.55+x+y,uv.getY(i)*tall*.55+z)}list.push(g)},W=1.06;
  put(W-.08,1,W-.08,0,.51,0);for(const s of [-1,1]){for(let k=0;k<5;k++){const y=.115+k*.198;put(W-.02,.178,.03,0,y,s*(W/2-.03));put(.03,.178,W-.02,s*(W/2-.03),y,0)}for(let k=0;s>0&&k<5;k++)put(.19,.03,W,-.424+k*.212,1.02,0);for(const t of [-1,1]){put(.10,1.03,.035,s*(W/2-.05),.515,t*(W/2));put(.035,1.03,.10,t*(W/2),.515,s*(W/2-.05))}}
  const m=new T.Mesh(mergeGeometries(list),mats.wood);for(const g of list)g.dispose();pile.add(m);cityModels.Cajones=pile}
 for(const prop of [...fieldProps?.children||[]]){prop.removeFromParent();cityModels[prop.name]=prop}
 Object.assign(cityModels,warAssets(mats,cityModels.Gothic_Statue,cityModels.Camp_Sandbags?.children[0]?.material));
 // Procedural original station ribs. The arch is decoration above the
 // walkable concourse, built once and instanced like the licensed props.
 function archBand(r,inner,depth,material){let sh=new T.Shape();sh.moveTo(r,0);sh.absarc(0,0,r,0,Math.PI,false);sh.lineTo(-inner,0);sh.absarc(0,0,inner,Math.PI,0,true);sh.closePath();let geo=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false,curveSegments:20});geo.translate(0,0,-depth/2);return new T.Mesh(geo,material)}
 cityModels.Street_Asphalt_6x6?.traverse(m=>{if(m.isMesh)m.material=mats.asphalt});
 const arch=new T.Group();arch.add(archBand(3.48,3.13,.34,mats.stone),archBand(3.18,3.08,.39,mats.brass));cityModels.Station_Arch=arch;assetNames.push(...Object.keys(nature));
 // Batches shown only between two distances from the camera: [mesh, from, to].
 // They hang from sectors, so that whatever is far costs one test and not hundreds.
 const detail=[],LOD=46,SECTOR=48,small=['War_Bolsas','War_Alambre','War_Crater','Yacare','Frontier_Grass','Frontier_Shrub','Reeds','Urban_Weeds','Weather_GravelPatch','SimReady_Box','SimReady_Book','Camp_Pack'];
 // Through a scope everything counts as that much nearer.
 let detailAt=null,closer=1,lensWas='',scopeView=null;
 // Only ahead, though: what is at his back or to the sides keeps its usual reach.
 const ahead=new T.Vector3();let around=false;
 function updateDetail(){
  const {x,z}=camera.position,lens=closer>1;camera.getWorldDirection(ahead);const yaw=Math.atan2(ahead.x,ahead.z);
  if(detailAt&&Math.hypot(x-detailAt[0],z-detailAt[1])<.5&&(!lens||Math.abs(Math.sin((yaw-detailAt[2])/2))<.04))return;detailAt=[x,z,yaw];const fx=Math.sin(yaw),fz=Math.cos(yaw),wide=closer;
  for(const s of detail){
   const sx=s.x-x,sz=s.z-z,closer=lens&&!around&&sx*fx+sz*fz<Math.hypot(sx,sz)*.9-SECTOR*.8?1:wide;
   const near=Math.hypot(Math.max(0,Math.abs(x-s.x)-SECTOR/2),Math.max(0,Math.abs(z-s.z)-SECTOR/2))/closer<s.to;let any=false;
   if(near)for(const [m,from,to,a,b] of s.list){const q=Math.hypot(a-x,b-z)/closer,on=q>=from&&q<to;if(m.visible!==on)m.visible=on;any||=on}
   s.group.visible=any;
  }
 }
 // What never moves places itself once.
 function settled(group){delete group.updateMatrixWorld;group.updateMatrixWorld(true);group.updateMatrixWorld=()=>{}}
 function rebuildCity(data){
  detail.length=0;detailAt=null;
  for(let group of [city,baseDecor]){
   for(let ch of [...group.children]){group.remove(ch);ch.traverse(n=>n.dispose?.())}
   const sectors=new Map(),hang=(m,from,to)=>{const c=m.boundingSphere.center,i=Math.floor(c.x/SECTOR),j=Math.floor(c.z/SECTOR),key=i+','+j;let s=sectors.get(key);if(!s){s={group:new T.Group(),x:(i+.5)*SECTOR,z:(j+.5)*SECTOR,to:0,list:[]};sectors.set(key,s);detail.push(s);group.add(s.group)}s.group.add(m);s.list.push([m,from,to,c.x,c.z]);s.to=Math.max(s.to,to)};
   const placements=new Map();
   for(let [key,x,y,z,rot=0,sx=1,sy=1,sz=1] of data.decor||[]){if((z>BASE_Z)!==(group===baseDecor)||!cityModels[key])continue;if(key==='Frontier_Tree')key=species(x,z);if(key==='SimReady_Crate')key='Cajones';let cell=key+'|'+Math.floor(x/24)+'|'+Math.floor(z/24);if(!placements.has(cell))placements.set(cell,{key,matrices:[]});placements.get(cell).matrices.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rot),new T.Vector3(sx,sy,sz)))}
   const contacts=[];
   for(let [key,x,y,z,ry=0,sx=1,sy=1,sz=1] of data.decor||[]){if((z>BASE_Z)!==(group===baseDecor)||!['Urban_Car','Urban_Car_B','Urban_Car_C','Urban_Pickup','Urban_Pickup_B','Urban_Barrier','SimReady_Crate','Landmark_Tank'].includes(key))continue;
    let width=key==='Landmark_Tank'?3.0:key.startsWith('Urban_Car')||key.startsWith('Urban_Pickup')?2.0:key==='Urban_Barrier'?.9:1.1*sx,depth=key==='Landmark_Tank'?3.0:key.startsWith('Urban_Car')||key.startsWith('Urban_Pickup')?4.4:key==='Urban_Barrier'?2.45:1.05*sz;
    let q=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,ry));contacts.push(new T.Matrix4().compose(new T.Vector3(x,y<-1?y+.012:Math.max(.028,y+.008),z),q,new T.Vector3(width/1.1,depth/.9,1)))}
   if(contacts.length){let batch=new T.InstancedMesh(localShadowGeo,localShadowMat,contacts.length);contacts.forEach((m,i)=>batch.setMatrixAt(i,m));batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();group.add(batch)}
   // Vegetation has a coarse twin for the distance, and grass simply ends.
   for(const {key,matrices} of [...placements.values()])if(cityModels[key+'_Low'])placements.set(key+matrices[0].elements.join(),{key:key+'_Low',matrices});
   for(let {key,matrices} of placements.values()){let src=cityModels[key];src.updateMatrixWorld(true);
    src.traverse(m=>{if(!m.isMesh)return;let batch=new T.InstancedMesh(m.geometry,m.material,matrices.length);matrices.forEach((matrix,i)=>batch.setMatrixAt(i,matrix.clone().multiply(m.matrixWorld)));batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.castShadow=!['Street_Asphalt_6x6','Reeds','Frontier_Pine_Low','Frontier_Tree_Low','Arbol_Timbo_Low','Arbol_Ceibo_Low','Frontier_Rock_Low','Frontier_Grass','Frontier_Shrub','Frontier_Shrub_Low','Frontier_Ridge','Monte','Pajonal','Pajonal_Low','Juncal','Juncal_Low','Camalote','Camalote_Low','Palma_Low','War_Crater','War_Alambre','Urban_Weeds','Weather_GravelPatch','Camp_Ground','Weather_Cable'].includes(key);batch.receiveShadow=key!=='Frontier_Grass';group.add(batch);const low=key.endsWith('_Low');if(low||cityModels[key+'_Low'])hang(batch,low?LOD:0,low?125:LOD);else if(key!=='Monte'&&key!=='Puente_Panel'&&key!=='Landmark_RadioTower'&&!small.includes(key))hang(batch,0,105);else if(small.includes(key))hang(batch,0,58)});
   }
  }
 }
 let staticGroup=new T.Group(),baseStatic=new T.Group();scene.add(staticGroup,baseStatic);
 const actorMap=new Map(),cacheMeshes=new Map(),effects=new T.Group();scene.add(effects);
 const markers=new T.Group(),beacons=[];scene.add(markers);
 for(let [x,z] of district.exits){let ring=new T.Mesh(new T.RingGeometry(2.05,2.2,32),new T.MeshBasicMaterial({color:0x72f2b6,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.075,z);markers.add(ring);let beacon=new T.Mesh(new T.CylinderGeometry(.06,.06,5,8),new T.MeshBasicMaterial({color:0x6ce0b5,transparent:true,opacity:.65}));beacon.position.set(x,2.5,z);markers.add(beacon);beacons.push(beacon)}
 const signMetal=new T.MeshStandardMaterial({color:0x545951,roughness:.87,metalness:.36});
 function sign(args,items){
  let [txt,x,y,z,ry=0]=args,d=mountedSign(args,items);if(!d)return;let cv=document.createElement('canvas');cv.height=192;cv.width=Math.round(192*Math.max(1.4,Math.min(6,d.width/d.height)));paintSign(cv.getContext('2d'),txt,d.type,cv.width,cv.height);
  let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  let group=new T.Group();group.userData.sign=true;group.position.set(d.x,d.y,d.z);group.rotation.y=ry;
  let board=new T.Mesh(softBox(d.width+.05,d.height+.05,.052,.012),/tienda|madera|ruta/.test(d.type)?mats.wood:signMetal);board.receiveShadow=true;group.add(board);
  let face=new T.Mesh(new T.PlaneGeometry(d.width-.01,d.height-.01),new T.MeshStandardMaterial({map:tex,roughness:.89,metalness:.12}));face.position.z=.028;face.receiveShadow=true;group.add(face);
  for(let i=0;i<d.postCount;i++){let h=Math.max(.22,d.centerY-d.height*.18),post=new T.Mesh(new T.BoxGeometry(.065,h,.075),signMetal);post.position.set(d.postCount===1?0:(i?1:-1)*d.width*.33,-d.centerY+h/2,-.065);group.add(post)}
  (z>BASE_Z?baseStatic:staticGroup).add(group)
 }
 function rebuild(data){
  forceShadow=true;rebuildCity(data);try{(fittings||=fittingProps(scene,mats,scanned)).rebuild(data.fittings);(chimneys||=chimneySmoke(scene)).rebuild(data.smoke);(panes||=litWindows(scene)).rebuild(data.panes)}catch(e){fault(e)}meadow.rebuild(data.items);lights.rebuild(data.decor||[]);
  for(let group of [staticGroup,baseStatic]){for(let ch of [...group.children]){group.remove(ch);ch.traverse(n=>{n.geometry?.dispose();if(n.material?.map?.isCanvasTexture){n.material.map.dispose();n.material.dispose()}})}
  let by=new Map();for(let b of data.items){if(b.hidden||b.print||b.terrain||(b.z>BASE_Z)!==(group===baseStatic)||b.assetFallback&&cityModels.SimReady_Crate||b.assetKey&&cityModels[b.assetKey])continue;let g=b.shape?roofGeometry(b):b.mound?mound(b):frays(b)?patch(b):worn(b)?softBox(b.w,b.h,b.d):new T.BoxGeometry(b.w,b.h,b.d);let uv=g.attributes.uv;if(!b.shape&&!b.mound&&!frays(b))for(let i=0;i<uv.count;i++){let f=Math.floor(i/4),u=f<2?b.d:b.w,v=f<2?b.h:f<4?b.d:b.h;const q=/^(concrete|plaster)$/.test(b.m)?.2:.55,o=q<.5?b.x*.37+b.z*.23:0;uv.setXY(i,uv.getX(i)*u*q+o,uv.getY(i)*v*q)}if(b.ry)g.rotateY(b.ry);g.translate(b.x,b.y,b.z);const cell=b.z<-84||Math.abs(b.x)>72?66:24;let key=b.m+'|'+cell+'|'+Math.floor((b.x+33)/cell)+'|'+Math.floor((b.z+16)/cell);if(!by.has(key))by.set(key,[]);by.get(key).push(g)}
  for(let [key,arr] of by){let geo=mergeGeometries(arr);for(let g of arr)g.dispose();let mat=key.split('|')[0];let m=new T.Mesh(geo,mats[mat]);m.receiveShadow=true;m.castShadow=!['paving','earth','trail','asphalt','roadPaint','cobble','gravel','soil','water'].includes(mat);group.add(m)}}
  for(let args of data.signs||[])sign(args,data.items);for(const g of [city,baseDecor,staticGroup,baseStatic])settled(g);
 }
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;let sc=shadowCanvas.getContext('2d'),gradient=sc.createRadialGradient(32,32,1,32,32,31);gradient.addColorStop(0,'rgba(8,11,15,0.66)');gradient.addColorStop(.48,'rgba(8,11,15,0.34)');gradient.addColorStop(1,'rgba(8,11,15,0)');sc.fillStyle=gradient;sc.fillRect(0,0,64,64);
 const localShadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),localShadowGeo=new T.PlaneGeometry(1.1,.9);
 function shadowFor(){let m=new T.Mesh(localShadowGeo,localShadowMat.clone());m.rotation.x=-Math.PI/2;scene.add(m);return m}
 setWoman(...await womanPromise);setChild(...await childPromise);setAgent(await agentPromise,(name,color)=>new T.TextureLoader().loadAsync('./extraction/agent/'+name+'.webp?v=90').then(t=>{t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t}),await hairPromise);setFaces(...await facesPromise);{const far=await farPromise;if(far)setLow(far)}
 const fallbackSkin=skinPartsFrom(original),fieldSkin=skinPartsFrom(field),skinParts=fieldSkin.length?fieldSkin:fallbackSkin;
 // The distant body is the same uniform with fewer triangles and shared maps.
 const lowSkin=fieldSkin.length?skinPartsFrom(fieldLow):[];for(const m of lowSkin)m.material=fieldSkin[0].material;
 {const [regular,irregular]=await uniformPromise,base=fieldSkin[0]?.material.map;
  const fit=t=>{if(!t||!base)return null;t.flipY=base.flipY;t.wrapS=base.wrapS;t.wrapT=base.wrapT;t.channel=base.channel;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
  setUniforms({regular:fit(regular),irregular:fit(irregular)})}
 // Each actor owns only its bones; all vertex/index buffers are shared.
 function setActorShadow(o){o.root.traverse(n=>{if(n.isSkinnedMesh)n.castShadow=!!cfg.dynamicShadow&&!n.userData.flat})}
 function model(p){
  const o=buildOperator(original,skinParts,p,m=>m,p.enemy&&fieldSkin.length?(lowSkin.length?lowSkin:fallbackSkin):[]);
  // The guardian carries a real kite shield on its back: readable from afar.
  const shield=p.role==='boss'&&o.joints.body&&armoryModel('Shield');
  if(shield){shield.position.set(0,1.20,-.25);shield.rotation.set(.06,Math.PI,.10);o.joints.body.add(shield)}
  o.shadow=shadowFor();setActorShadow(o);return o
 }
 // A child is posed in a world as much larger as the body, and then brought
 // down to size, so that steps keep their length and feet stay where they land.
 const scaled=new WeakMap();
 function childPose(o,p,actor,time,solids,dt){
  let q=scaled.get(actor);if(!q)scaled.set(actor,q=Object.create(p));const g=floorAt(solids,p.x,p.z,p.y),k=1/KID;
  Object.assign(q,{x:p.x*k,z:p.z*k,y:Math.max(0,p.y-g)*k,vx:p.vx*k,vz:p.vz*k,speed:(p.speed||0)*k});
  o.root.position.set(q.x,q.y,q.z);o.root.scale.setScalar(1);o.root.updateMatrixWorld(true);const n=animateOperator(o,q,time,DECK0,dt);
  o.root.position.set(p.x,p.y,p.z);o.root.scale.setScalar(KID);if(o.shadow)o.shadow.scale.multiplyScalar(KID);return n;
 }
 const DECK0=Object.assign([],{deck:0});
 function pose(actor,time,solids,alpha,frameDt,viewer=null){
  if(actor.afloat&&actor.enemy&&actor.health>0)solids=DECK;let p=visualPose(actor,alpha);let o=actorMap.get(actor);if(!o){o=model(actor);scene.add(o.root);actorMap.set(actor,o)}
  refreshBlade(o,actor);refreshGun(o,actor);if(!actor.enemy)refreshOutfit(o,actor);
  o.root.position.set(p.x,p.y,p.z);
  if(o.lod&&viewer){let d=Math.hypot(p.x-viewer.x,p.z-viewer.z)/closer,active=o.lowDetail?d<cfg.actorNear:d<cfg.actorFar;o.lowDetail=!active;for(let m of o.lod.high)m.visible=active;for(let m of o.lod.low)m.visible=!active}
  o.root.visible=p.health>0||p.deathAge<corpseLife(p);if(o.shadow){let y=floorAt(solids,p.x,p.z,p.y);o.shadow.position.set(p.x,y+.032,p.z);o.shadow.visible=o.root.visible&&p.y-y<2.7;o.shadow.scale.setScalar(1+Math.min(.55,(p.y-y)*.22));if(p.health<=0){let f=fallPose(p);o.shadow.scale.set(1.35,1+f.angle*.48,1);let d=p.deathProfile?.direction??p.hitDirection??p.yaw;o.shadow.rotation.z=-d;o.shadow.position.x+=Math.sin(d)*f.progress*.35;o.shadow.position.z-=Math.cos(d)*f.progress*.35;}o.shadow.material.opacity=Math.max(.12,1-(p.y-y)*.32);}
  beginCarry(o,p,actor,frameDt);let steps=actor.kid?childPose(o,p,actor,time,solids,frameDt):animateOperator(o,p,time,solids,frameDt);placeCarry(o,p,frameDt);if(actor.craft)fitCraft(o,p);if(actor.enemy)fitAnswers(o,p);updateCutMarks(o,p);updateBladeTrail(o,p,scene);return steps;
 }
 let controller=graphicsController(settings.graphics),cfg=controller.cfg,resolution=1,pacer=framePacer(cfg.peak),resizeDue=false,forceShadow=true,shadowAt=null,shadowMode=null;
 function resize(){let w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,cfg.dpr)*resolution;renderer.setPixelRatio(Math.max(.55,d));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();forceShadow=true}
 let torchMode='auto';
 function configure(s){let next=controller.set(s.graphics);cfg=next.cfg;resolution=next.scale;scene.environment=s.graphics==='quality'?sky:null;scene.environmentIntensity=.24;skyDome.configure(s.graphics==='quality'?.78:.96,cfg.particles);meadow.amount({quality:1,auto:.75,performance:.35,battery:0}[s.graphics]??.75);torchMode=s.torch;sun.castShadow=cfg.shadow>0;renderer.shadowMap.enabled=cfg.shadow>0;if(cfg.shadow&&sun.shadow.mapSize.x!==cfg.shadow){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(cfg.shadow,cfg.shadow)}pacer=framePacer(cfg.peak);forceShadow=true;shadowAt=null;for(let o of actorMap.values())setActorShadow(o);resize()}
 addEventListener('resize',resize);configure(settings);
 const cacheGeo=new T.BoxGeometry(.75,.44,.55),cacheTop=new T.BoxGeometry(.69,.033,.1),cacheMat=new T.MeshStandardMaterial({color:0x507b78,metalness:.55,roughness:.45}),cacheGlow=glow(0xffc169);const cacheRarity=Object.fromEntries(Object.entries(rarity).map(([id,r])=>[id,glow(r.color)]));const caseHandle=new T.BoxGeometry(.22,.10,.12),latchGeo=new T.BoxGeometry(.09,.11,.045),latchMat=new T.MeshStandardMaterial({color:0x9e9d8b,metalness:.55,roughness:.36});
 // Loot reads by silhouette (crate, weapon case, ammunition) and by a low glow
 // in its rarity colour that ripples outwards over the ground.
 const glowOf=lootGlow(rarity);
 function lootModel(item){
  const m=new T.Group(),prop=lootBody(item,cityModels);prop.position.y=-.24;m.add(prop);
  m.add(glowOf(item.rarity,item.x+item.z));
  const tag=m.userData.tag=new T.Sprite();tag.scale.set(1.08,.27,1);tag.position.y=.78;tag.visible=false;tag.renderOrder=5;m.add(tag);return m;
 }
 // Small portraits of the weapons for the menus, drawn once with this renderer.
 const portraits=new Map();
 function portrait(slot,id,plus=0,ex=false,mods=''){
  const key=slot+id+(plus>=3?plus:'')+(ex?'e':'')+mods;if(portraits.has(key))return portraits.get(key);const obj=slot==='rifle'?fitParts(newGun({gun:gear[id].gun,rifleId:id,riflePlus:plus,rifleEx:ex}),{gun:gear[id].gun,rifleId:id,modKey:mods}):newBlade({bladeId:id,bladePlus:plus,bladeEx:ex});if(!obj)return '';
  const W=320,H=128,stage=new T.Scene();stage.add(new T.HemisphereLight(0xffffff,0xa8a493,4.2),obj);const key1=new T.DirectionalLight(0xfff2dc,4.6);key1.position.set(3,5,2);stage.add(key1);
  const b=new T.Box3().setFromObject(obj),c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()),half=Math.max(s.z/2*1.08,s.y/2*1.12*W/H),cam=new T.OrthographicCamera(-half,half,half*H/W,-half*H/W,.01,9);cam.position.copy(c).add(new T.Vector3(3,.5,0));cam.lookAt(c);
  const rt=new T.WebGLRenderTarget(W,H,{samples:4}),px=new Uint8Array(W*H*4),shadow=renderer.shadowMap.needsUpdate,color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
  // Whatever happens, the renderer goes back to drawing on the screen.
  try{renderer.setClearColor(0,0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(stage,cam);renderer.readRenderTargetPixels(rt,0,0,W,H,px)}catch(e){fault(e);return ''}finally{renderer.setRenderTarget(null);renderer.setClearColor(color,alpha);renderer.shadowMap.needsUpdate=shadow;rt.dispose()}
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),im=x.createImageData(W,H);for(let y=0;y<H;y++)for(let i=0;i<W;i++){const a=((H-1-y)*W+i)*4,q=(y*W+i)*4;for(let k=0;k<3;k++)im.data[q+k]=255*Math.pow(px[a+k]/255,1/2.2);im.data[q+3]=px[a+3]}x.putImageData(im,0,0);
  const url=cv.toDataURL();portraits.set(key,url);return url;
 }
 const rays=[glow(0xffe3a6),glow(0xff866a),glow(0xa8f2dc)];let pool=[];// Muzzle flash: a soft additive star drawn at the barrel actually on screen.
 const flashCanvas=document.createElement('canvas');flashCanvas.width=flashCanvas.height=128;{const c=flashCanvas.getContext('2d'),g=c.createRadialGradient(64,64,1,64,64,44);g.addColorStop(0,'rgba(255,252,232,1)');g.addColorStop(.25,'rgba(255,214,130,.8)');g.addColorStop(.6,'rgba(255,138,50,.24)');g.addColorStop(1,'rgba(255,110,30,0)');c.fillStyle=g;c.fillRect(0,0,128,128);c.translate(64,64);c.fillStyle='rgba(255,214,140,.42)';for(let i=0;i<7;i++){c.rotate(Math.PI*2/7+(i%3)*.16);c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(-3,-22,0,-30-(i*37%17));c.quadraticCurveTo(3,-22,7,0);c.fill()}}
 const flashMap=new T.CanvasTexture(flashCanvas);flashMap.colorSpace=T.SRGBColorSpace;const muzzleAt=new T.Vector3();
 const sparkGeo=new T.OctahedronGeometry(1,0);
 // Contact bursts / decals: three instanced particle batches and two decal batches.
 const impactGeo=new T.IcosahedronGeometry(1,0),impactBatches={};
 for(let [kind,color] of [['flesh',0x802423],['armor',0xffca78],['dust',0xbeb3a0]]){let m=new T.MeshBasicMaterial({color,transparent:kind==='dust',opacity:kind==='dust'?.70:1,depthWrite:kind!=='dust'});let batch=new T.InstancedMesh(impactGeo,m,192);batch.count=0;batch.frustumCulled=false;scene.add(batch);impactBatches[kind]=batch}
 function decalTexture(kind){
  let cv=document.createElement('canvas');cv.width=cv.height=128;let g=cv.getContext('2d');
  if(kind==='bullet'){
   let grad=g.createRadialGradient(64,64,2,64,64,38);grad.addColorStop(0,'rgba(13,15,15,.9)');grad.addColorStop(.48,'rgba(20,23,22,.65)');grad.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=grad;g.fillRect(0,0,128,128);
  }else{
   let seed=kind==='pool'?831:7821,rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
   const pool=kind==='pool',cx=61,cy=65;
   const blob=(x,y,rx,ry,alpha)=>{g.beginPath();for(let i=0;i<=24;i++){let a=i/24*Math.PI*2,r=.78+rnd()*.35,X=x+Math.cos(a)*rx*r,Y=y+Math.sin(a)*ry*r;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath();g.fillStyle='rgba(82,10,12,'+alpha+')';g.fill()};
   // Irregular dark wet areas, overlapping fine droplets with long tails.
   blob(cx,cy,pool?37:20,pool?25:12,pool?.82:.61);
   for(let i=0;i<(pool?15:9);i++){let a=rnd()*Math.PI*2,r=rnd()*(pool?28:19);blob(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.68,4+rnd()*9,3+rnd()*5,.35+rnd()*.31)}
   for(let i=0;i<(pool?24:38);i++){let a=rnd()*Math.PI*2,r=(pool?26:14)+rnd()*35,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.8;if(x<4||x>124||y<4||y>124)continue;blob(x,y,.7+rnd()*2.5,.55+rnd()*1.5,.28+rnd()*.38)}
   if(pool){g.fillStyle='rgba(112,24,22,.18)';g.beginPath();g.ellipse(58,59,20,9,-.12,0,Math.PI*2);g.fill()}
  }
  let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return tex;
 }
 // Grenades in flight, and the flash and smoke of their blast.
 const nade=new T.Group();{const body=new T.IcosahedronGeometry(.052,2);body.scale(1,1.25,1);nade.add(new T.Mesh(body,new T.MeshStandardMaterial({color:0x4b5538,roughness:.75,metalness:.25})));const cap=new T.CylinderGeometry(.018,.022,.04,10);cap.translate(0,.075,0);const lever=new T.BoxGeometry(.012,.07,.012);lever.translate(.032,.045,0);const m=new T.MeshStandardMaterial({color:0x8d8f86,roughness:.5,metalness:.7});nade.add(new T.Mesh(cap,m),new T.Mesh(lever,m));nade.traverse(n=>{if(n.isMesh)n.castShadow=true})}
 const nadePool=[],blastPool=[];
 const smokeCanvas=document.createElement('canvas');smokeCanvas.width=smokeCanvas.height=64;{const c=smokeCanvas.getContext('2d'),a=c.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'rgba(92,84,72,.85)');a.addColorStop(.6,'rgba(92,84,72,.4)');a.addColorStop(1,'rgba(92,84,72,0)');c.fillStyle=a;c.fillRect(0,0,64,64)}
 const smokeMap=new T.CanvasTexture(smokeCanvas);
 // Spent brass and a wisp of muzzle smoke, thrown by the weapon on screen.
 const brass=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7),new T.MeshStandardMaterial({color:0xc79a4b,roughness:.35,metalness:.8}),36);brass.count=0;brass.frustumCulled=false;scene.add(brass);
 const shells=[],wisps=Array.from({length:8},()=>{const m=new T.Sprite(new T.SpriteMaterial({map:smokeMap,color:0xc9c6bd,transparent:true,depthWrite:false}));m.visible=false;scene.add(m);return {m,age:9}});let nextWisp=0;
 const shellM=new T.Matrix4(),shellQ=new T.Quaternion(),shellE=new T.Euler(),shellS=new T.Vector3(),shellP=new T.Vector3(),shellV=new T.Vector3();
 function eject(gun,s){
  const by=s.by,f=feelOf(by),mat=gun.rifle.matrixWorld,q=gun.rifle.getWorldQuaternion(shellQ),r=Math.random;
  shellP.set(-.02+(s.off||0),.03,gun.hold.pair?.10:.05).applyMatrix4(mat);shellV.set(-1.5-r()*.9,1.5+r()*.8,-.35-r()*.5).applyQuaternion(q);
  if(shells.length>=36&&f.shell)shells.shift();if(f.shell)shells.push({x:shellP.x,y:shellP.y,z:shellP.z,vx:shellV.x+(by.vx||0),vy:shellV.y,vz:shellV.z+(by.vz||0),floor:by.y+.02,age:0,a:r()*6,b:r()*6,w:14+r()*16,r:f.shell[0]*.28,l:f.shell[1]});
  const e=wisps[nextWisp++%8];e.age=0;e.size=.10+.10*f.flash;e.m.position.fromArray(s.a);
 }
 function renderShells(dt){
  for(const s of shells){s.age+=dt;if(s.still)continue;s.vy-=9.8*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.a+=s.w*dt;if(s.y<s.floor){s.y=s.floor;s.vy*=-.34;s.vx*=.5;s.vz*=.5;s.w*=.5;if(Math.abs(s.vy)<.35){s.still=true;s.a=Math.PI/2}}}
  while(shells.length&&shells[0].age>4)shells.shift();
  brass.count=shells.length;shells.forEach((s,i)=>brass.setMatrixAt(i,shellM.compose(shellP.set(s.x,s.y,s.z),shellQ.setFromEuler(shellE.set(s.a,s.b,0)),shellS.set(s.r,s.l,s.r))));brass.instanceMatrix.needsUpdate=true;
  for(const e of wisps){e.age+=dt;const t=e.age/.5;e.m.visible=t<1;if(t<1){e.m.position.y+=.35*dt;e.m.scale.setScalar(e.size*(1+3*t));e.m.material.opacity=.34*(1-t)**1.5}}
 }
 // A marksman's scope catches the light while he aims.
 const glints=[];
 function renderGlints(state){
  let n=0;for(const e of state.foes){
   if(!(e.glint>.02)||e.health<=0)continue;let m=glints[n];if(!m){m=new T.Sprite(new T.SpriteMaterial({map:flashMap,color:0xfff1d0,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));scene.add(m);glints.push(m)}n++;
   const y=e.y+1.45-lowerBy(e),away=Math.hypot(e.x-camera.position.x,y-camera.position.y,e.z-camera.position.z),k=e.glint;
   m.visible=true;m.position.set(e.x+Math.sin(e.yaw)*.75,y,e.z-Math.cos(e.yaw)*.75);m.scale.setScalar((.012+.055*k*k)*(6+away)*(e.perch?.lock?1.25:1));m.material.opacity=.35+.65*k;m.material.rotation=k*1.4;
  }
  for(;n<glints.length;n++)glints[n].visible=false;
 }
 function renderGrenades(state){
  const list=state.grenadesOut||[];while(nadePool.length<list.length){const m=nade.clone();scene.add(m);nadePool.push(m)}
  nadePool.forEach((m,i)=>{const g=list[i];m.visible=!!g;if(g){m.position.set(g.x,g.y,g.z);m.rotation.set(g.spin,g.spin*.6,0)}});
  const blasts=state.blasts||[];while(blastPool.length<blasts.length){const fire=new T.Sprite(new T.SpriteMaterial({map:flashMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})),smoke=Array.from({length:7},()=>new T.Sprite(new T.SpriteMaterial({map:smokeMap,transparent:true,depthWrite:false})));scene.add(fire,...smoke);blastPool.push({fire,smoke})}
  blastPool.forEach((b,i)=>{const e=blasts[i],t=e?1-e.life/e.max:1;b.fire.visible=!!e&&!e.cloud&&e.age<.16;if(b.fire.visible){b.fire.position.set(e.x,e.y+.5,e.z);b.fire.scale.setScalar(2.4+16*e.age);b.fire.material.opacity=1-e.age/.16}
   b.smoke.forEach((m,k)=>{m.visible=!!e;if(!e)return;const a=k*2.399+e.x,s=1-(1-t)**3;m.position.set(e.x+Math.cos(a)*1.5*s*(k%3+1)/3,e.y+.25+(.4+(k%4)*.45)*s+t*.5,e.z+Math.sin(a)*1.5*s*(k%3+1)/3);m.scale.setScalar(e.cloud?1.2+3.4*Math.min(1,s*1.6):.6+2.1*s);m.material.opacity=e.cloud?.95*(1-t)**.8:.75*(1-t)**1.4})});
 }
 const decalGeo=new T.PlaneGeometry(1,1);
 function decalBatch(kind){let m=new T.MeshBasicMaterial({map:decalTexture(kind),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide});let b=new T.InstancedMesh(decalGeo,m,24);b.count=0;b.frustumCulled=false;scene.add(b);return b}
 const bloodMarks=decalBatch('splash'),poolMarks=decalBatch('pool'),bulletMarks=decalBatch('bullet'),matrix=new T.Matrix4(),rotation=new T.Quaternion(),pos=new T.Vector3(),scaleV=new T.Vector3(),up=new T.Vector3(0,0,1),worldUp=new T.Vector3(0,1,0),stainColor=new T.Color();
 function renderFeedback(state,p){
  let counts={flesh:0,armor:0,dust:0};
  for(let e of state.impacts||[]){if(Math.hypot(e.point[0]-p.x,e.point[2]-p.z)>35)continue;let kind=e.kind==='kill'?'flesh':e.kind,b=impactBatches[kind],t=e.maxLife-e.life;
   let max=cfg.particles?e.particles.length:Math.min(3,e.particles.length);
   for(let i=0;i<max&&counts[kind]<192;i++){let v=e.particles[i],size=v.size*Math.max(.08,e.life/e.maxLife);pos.set(e.point[0]+v.vx*t,e.point[1]+v.vy*t-4.2*t*t,e.point[2]+v.vz*t);scaleV.set(size,size*(kind==='armor'?2.4:kind==='flesh'?1.55:1),size);rotation.setFromEuler(new T.Euler(.4*i,t*6+i,.3*i));matrix.compose(pos,rotation,scaleV);b.setMatrixAt(counts[kind]++,matrix)}
  }
  for(let [k,b] of Object.entries(impactBatches)){b.count=counts[k];b.instanceMatrix.needsUpdate=true}
  let j=0,k=0;for(let e of state.stains||[]){if(Math.hypot(e.x-p.x,e.z-p.z)>32)continue;let b=e.pool?poolMarks:bloodMarks,index=e.pool?k++:j++;if(index>=24)continue;pos.set(e.x,e.y,e.z);rotation.setFromEuler(new T.Euler(-Math.PI/2,0,e.rotation));let size=stainScale(e);scaleV.set(size,size*(e.aspect||.7),1);matrix.compose(pos,rotation,scaleV);b.setMatrixAt(index,matrix);stainColor.setScalar(e.tint||1);b.setColorAt(index,stainColor)}
  for(let [b,count] of [[bloodMarks,j],[poolMarks,k]]){b.count=Math.min(24,count);b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
  j=0;for(let e of state.marks||[]){if(j>=24||Math.hypot(e.point[0]-p.x,e.point[2]-p.z)>32)continue;pos.fromArray(e.point);rotation.setFromUnitVectors(up,new T.Vector3(...e.normal).normalize());scaleV.set(e.size,e.size,1);matrix.compose(pos,rotation,scaleV);bulletMarks.setMatrixAt(j++,matrix)}bulletMarks.count=j;bulletMarks.instanceMatrix.needsUpdate=true
 }
 // One broken piece is left out and written down; the image goes on.
 const faults=new Set();function fault(e){const k=String(e?.message||e);if(faults.has(k)||faults.size>20)return;faults.add(k);console.error(e);report('dibujo',e)}
 function render(state){
  let now=state.renderStamp??performance.now(),elapsed=pacer.frame(now);if(!elapsed)return controller.fps;
  // Resizing clears the canvas: do it right before drawing, never after.
  if(resizeDue){resizeDue=false;resize()}
  const p=state.p,vp=visualPose(p,state.alpha),view=state.camera||cameraPose(vp,state.data.solids);
  camera.position.fromArray(view.eye);camera.lookAt(view.eye[0]+view.dir[0]*12,view.eye[1]+view.dir[1]*12,view.eye[2]+view.dir[2]*12);if(state.jolt?.live){const k=view.glass?.35:1;camera.rotateX(state.jolt.x*k);camera.rotateY(state.jolt.y*k);camera.rotateZ(state.jolt.roll*k)}
  if((view.glass||'')!==lensWas){lensWas=view.glass||'';closer=lensWas?Math.max(1,.75*53/view.fov):1;detailAt=null;camera.fov=lensWas?view.fov:43}
  camera.fov+=(view.fov-camera.fov)*(1-Math.exp(-Math.min(.08,elapsed/1000)*9));camera.updateProjectionMatrix();
  try{skyDome.update(view.fitting?DAY*.17:state.world?.clock||0,state.time,camera,p,state.data.solids,state.mode==='raid'&&!view.fitting?state.gloom||0:0);if(view.glass)scene.fog.density*=.62;if(view.bench){ambient.intensity*=2.3;bounce.intensity*=2.3}meadow.update(p);lights.update(state,p,view,view.fitting?0:skyDome.state.dark,elapsed/1000,torchMode);}catch(e){fault(e)}
  try{updateDetail();{const h=state.horse;if(h){const k=state.alpha??1,q=h.was||h;h.drawn={x:q.x+(h.x-q.x)*k,y:q.y+(h.y-q.y)*k,z:q.z+(h.z-q.z)*k,yaw:q.yaw+Math.atan2(Math.sin(h.yaw-q.yaw),Math.cos(h.yaw-q.yaw))*k}}}{const b=p.boat;if(b){const k=state.alpha??1,s=b.was||b;b.drawn={x:s.x+(b.x-s.x)*k,z:s.z+(b.z-s.z)*k,yaw:s.yaw+Math.atan2(Math.sin(b.yaw-s.yaw),Math.cos(b.yaw-s.yaw))*k}}}{const l=state.launch;if(l){const k=state.alpha??1,q=l.was||l;l.drawn={x:q.x+(l.x-q.x)*k,z:q.z+(l.z-q.z)*k,yaw:q.yaw+Math.atan2(Math.sin(l.yaw-q.yaw),Math.cos(l.yaw-q.yaw))*k};for(const e of l.crew)e.deck=l.drawn}}terrain.update(state.time,[p,...(state.horse?[state.horse]:[]),...(state.studs||[]).filter(h=>Math.hypot(h.x-p.x,h.z-p.z)<60),...state.foes.filter(e=>!e.afloat),...(state.boats||[]),...(state.launch?[state.launch]:[])]);state.playerFootContacts=pose(p,state.time,state.data.solids,state.alpha,elapsed/1000)||0;if(view.safe<.85||view.glass||view.bench){const o=actorMap.get(p);o.root.visible=false;if(view.glass)hideBladeTrail(o)}for(let e of [...state.foes,...state.fallen,...(state.friends||[]),...(state.kids||[])]){if(e.craft==='dog'||e.craft==='mortar')continue;if(!(view.bench&&Math.hypot(e.x-view.eye[0]+.8,e.z-view.eye[2])<2.6)&&Math.hypot(e.x-p.x,e.z-p.z)<(watched(p,e)?150:e.marching?92:(e.perch?56:42)+(lensOf(p)?30:0)))pose(e,state.time,state.data.solids,state.alpha,elapsed/1000,p);else if(actorMap.has(e)){let o=actorMap.get(e);o.root.visible=false;o.shadow.visible=false;hideBladeTrail(o)}}for(let [a,o] of actorMap)if(a!==p&&!state.foes.includes(a)&&!state.fallen.includes(a)&&!state.friends?.includes(a)&&!state.kids?.includes(a)){releaseBladeEffects(o,scene);scene.remove(o.root);if(o.shadow)scene.remove(o.shadow);o.shadow?.material.dispose();o.skeleton?.dispose();actorMap.delete(a)}}catch(e){fault(e)}
  try{renderGlints(state);}catch(e){fault(e)}
  try{if(showBoats||state.boats?.length||state.launch)(showBoats||=boatProps(scene,cityModels))([...(state.mode==='raid'?state.boats||[]:[]),...(state.launch?[state.launch]:[])],p);}catch(e){fault(e)}
  try{{const o=actorMap.get(p),hands=p.horse&&!(p.horse.gun>.02)&&p.horse.k>.9&&o?.joints?.handL?[o.joints.handL.getWorldPosition(new T.Vector3()),o.joints.handR.getWorldPosition(new T.Vector3())]:null;(showHorse||=horseProps(scene))(state.horse,p,state.time,elapsed/1000,hands,state.studs)}}catch(e){fault(e)}
  try{if(showTrucks||state.trucks?.length)(showTrucks||=convoyProps(scene,cityModels))(state.trucks||[],p,air.dark||0);}catch(e){fault(e)}
  try{if(state.data.towns)(showTowns||=townProps(scene,cityModels))(state.mode==='raid'?state.data.towns:null,p,state.time,skyDome.state.dark)}catch(e){fault(e)}
  try{if(showToss||state.toss||state.charges?.length)(showToss||=tossProps(scene))(state,state.time)}catch(e){fault(e)}
  try{(showArmory||=armoryProps(scene))(state,view)}catch(e){fault(e)}
  try{(showPub||=pulperiaProps(scene))(p,skyDome.state.dark)}catch(e){fault(e)}
  fittings?.show(p,state.mode==='raid'?state.world?.places:null);chimneys?.update(p,state.time||0,.35,1-(skyDome.state?.dark||0));panes?.update(camera.position,skyDome.state?.dark||0);
  try{if(state.works||showWorks)(showWorks||=worksProps(scene,cityModels))(state.works?.list,p)}catch(e){fault(e)}
  try{if(state.data.barriers?.length)(showBarriers||=barrierProps(scene,cityModels))(state.data.barriers,p,elapsed/1000);}catch(e){fault(e)}
  try{if(state.data.doors?.length)(showDoors||=doorProps(scene))(state.data.doors,p);}catch(e){fault(e)}
  try{{const z=state.zones||[];if(showPhases||z.length||state.foes.some(e=>e.craft==='mortar'))(showPhases||=phaseProps(scene))(z,state.foes,state.time,p)}}catch(e){fault(e)}
  try{if(state.bowl||showBowl)(showBowl||=bowlProps(scene))(state.bowl)}catch(e){fault(e)}
  try{{const dogs=[...state.foes,...state.fallen,...(state.dog?[state.dog]:[])].filter(e=>e.craft==='dog');if(dogs.length||showDogs)(showDogs||=dogProps(scene))(dogs,state.time,p,e=>visualPose(e,state.alpha),elapsed/1000)}}catch(e){fault(e)}
  try{if(state.fauna&&state.mode==='raid')(showFauna||=faunaProps(scene))(state.fauna,state.time,p);}catch(e){fault(e)}
  try{if(state.rods)(showRods||=fishingProps(scene))(state.rods,state.fishing,state.time,p);}catch(e){fault(e)}
  try{if(state.instinct?.shown||showInstinct){const foes=[...state.foes];foes.me=p;(showInstinct||=instinctView(scene))(state.instinct,foes,actorMap)}}catch(e){fault(e)}
  try{(showFolk||=folkProps(scene))(state.friends||[],state.time,p,state.folkStatus||(()=>'none'));(showLoads||=loadProps(scene))(state.friends||[],actorMap,p);for(const e of state.friends||[])if(e.slim)actorMap.get(e)?.root.scale.setScalar(.955);}catch(e){fault(e)}
  try{(showPlaces||=placeProps(scene))(state.world,state.raise,state.time,state.p,state.raised);}catch(e){fault(e)}
  try{if(showWayside||state.scene||(state.friends||[]).some(e=>e.asker||e.saved||e.keeper))(showWayside||=waysideProps(scene))(state.mode==='raid'?state.scene||null:null,state.friends||[],state.askStatus||(()=>'none'),state.time,p,elapsed/1000)}catch(e){fault(e)}
  try{(showBlaze||=wildfireProps(scene))(state,p,camera,skyDome.state)}catch(e){fault(e)}
  try{(showFaith||=faithProps(scene))(state,p,state.time,air.dark||0)}catch(e){fault(e)}
  try{if(state.fort||showHeist)(showHeist||=heistProps(scene))(state.fort||{},p,state.time,elapsed/1000)}catch(e){fault(e)}
  try{(showErrands||=errandProps(scene))(state.mode==='raid'?state.buoys||[]:[],state.foes,state.time,p,level())}catch(e){fault(e)}
  try{(showUnder||=underProps(scene))(state,p,elapsed/1000);}catch(e){fault(e)}
  try{(showHide||=hideProps(scene))(state.mode==='raid'?state.hideAt:null,state.time);}catch(e){fault(e)}
  try{(showOperation||=operationProps(scene))(state.mode==='raid'?[...(state.opGoals||[]),...(state.missions?.active?.kind==='signal'?[state.missions.active]:[])]:[],state.time);}catch(e){fault(e)}
  glowOf.tick(performance.now()/1000);
  try{for(let item of state.caches){let m=cacheMeshes.get(item);if(!m&&(m=lootModel(item))){scene.add(m);cacheMeshes.set(item,m)}if(!m){m=new T.Group();let b=new T.Mesh(cacheGeo,cacheMat),g=new T.Mesh(cacheTop,cacheRarity[item.rarity]||cacheGlow);g.position.y=.236;let handle=new T.Mesh(caseHandle,latchMat);handle.position.set(0,.28,0);m.add(b,g,handle);for(let x of [-.23,.23]){let latch=new T.Mesh(latchGeo,latchMat);latch.position.set(x,.13,.292);m.add(latch)}if(item.gear&&cityModels.SimReady_Crate){m.remove(b,handle);for(let ch of [...m.children])if(ch!==g)m.remove(ch);let prop=cityModels.SimReady_Crate.clone(true);prop.position.y=-.24;prop.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});m.add(prop);g.position.y=.14}else if(item.gear)m.scale.set(1.25,.85,1.05);if(item.intel)m.scale.set(.72,.4,.82);scene.add(m);cacheMeshes.set(item,m)}{const d=Math.hypot(item.x-p.x,item.z-p.z),tag=m.userData.tag;m.visible=d<48;if(tag){tag.visible=d<9&&Math.abs(item.y-p.y)<2.4;if(tag.visible){const t=lootTag(item);if(tag.userData.id!==t.id){tag.material=t.material;tag.userData.id=t.id}const s=Math.min(1.5,.75+d*.09);tag.scale.set(1.08*s,.27*s,1)}}}m.position.set(item.x,item.y+.24,item.z);m.rotation.y=item.x*1.7%6.28}}catch(e){fault(e)}
  try{for(let [item,m] of cacheMeshes)if(!state.caches.includes(item)){scene.remove(m);cacheMeshes.delete(item)}}catch(e){fault(e)}
  // What lies in a cellar does not shine through the floor above it.
  try{for(const [item,m] of cacheMeshes)if(item.y<-1.2){m.visible=p.y<-.25}}catch(e){fault(e)}
  try{interiors.visible=state.mode==='raid'&&cfg.target!==30&&Math.hypot(p.x,p.z-10)<24;city.visible=staticGroup.visible=baseDecor.visible=baseStatic.visible=true;markers.visible=state.mode==='raid'&&!!state.missions?.active?.captive?.freed;for(let beacon of beacons)beacon.material.opacity=.35+.18*Math.sin(state.time*3);}catch(e){fault(e)}
  try{let i=0;for(let s of state.shots){
   let e=pool[i++];if(!e){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(39),3));let line=new T.Line(geo,new T.LineBasicMaterial({transparent:true}));line.frustumCulled=false;
    let flash=new T.Sprite(new T.SpriteMaterial({map:flashMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})),sparks=[];for(let k=0;k<4;k++)sparks.push(new T.Mesh(sparkGeo,new T.MeshBasicMaterial({color:0xffbc78})));
    effects.add(line,flash,...sparks);e={line,flash,sparks};pool.push(e)}
   const gun=s.by&&actorMap.get(s.by);if(gun?.rifle?.visible&&gun.root.visible&&gun.hold?.muzzle){gun.rifle.updateWorldMatrix(true,false);muzzleAt.copy(gun.hold.muzzle);muzzleAt.x+=s.off||0;muzzleAt.z+=(s.by.silenced?.15:0)+(gun.rifle.userData.reach||0);s.a=muzzleAt.applyMatrix4(gun.rifle.matrixWorld).toArray();if(!s.shell){s.shell=true;eject(gun,s)}}
   s.spin??=Math.random()*6.28;let {line,flash,sparks}=e,attr=line.geometry.attributes.position,life=Math.max(0,s.life),points=s.slash?13:2;
   for(let k=0;k<points;k++){if(s.slash){let angle=s.yaw+(k/12-.5)*2.6,r=1.25+(1-life/.17)*.8;attr.setXYZ(k,s.x+Math.sin(angle)*r,s.y+.13*Math.sin(k/12*Math.PI),s.z-Math.cos(angle)*r)}else attr.setXYZ(k,...(k?s.b:s.a))}
   attr.needsUpdate=true;line.geometry.setDrawRange(0,points);const own=view.glass&&s.by?.actor===undefined&&s.by===p;line.visible=!own;line.material.color.copy(rays[s.kind||0].color);line.material.opacity=Math.min(1,life/(s.slash?.13:.06));
   flash.visible=!own&&!s.slash&&!s.extra&&life>.04;flash.position.fromArray(s.a);flash.scale.setScalar((.20+.26*life/.09)*(s.by?feelOf(s.by).flash:1)*(s.by?.silenced?.25:1));flash.material.rotation=s.spin;
   for(let k=0;k<sparks.length;k++){let m=sparks[k],t=1-life/.09;m.visible=false;m.position.set(s.b[0]+Math.sin(k*2.4)*t*.22,s.b[1]+t*(.12+k*.035),s.b[2]+Math.cos(k*2.4)*t*.22);m.scale.setScalar(.035*Math.max(0,1-t))}
  }
  for(;i<pool.length;i++){let e=pool[i];e.line.visible=e.flash.visible=false;for(let m of e.sparks)m.visible=false}}catch(e){fault(e)}
  try{renderShells(elapsed/1000);renderFeedback(state,p);updateFires(state,state.time,p);renderGrenades(state);}catch(e){fault(e)}
  // A body's shadow must come from the same instant as the body: at a lower
  // rate it trails behind and catches up in steps.
  if(cfg.shadow&&(forceShadow||shadowMode!==state.mode||skyDome.state.turned||!shadowAt||Math.hypot(vp.x-shadowAt[0],vp.z-shadowAt[1])>3.5||cfg.dynamicShadow)){
   const from=skyDome.state.turned?skyDome.takeSun():skyDome.state.dir,center=stableShadowCenter(vp.x,vp.z,cfg.shadow,from);sun.position.set(center[0]+from[0],from[1],center[1]+from[2]);sun.target.position.set(center[0],0,center[1]);renderer.shadowMap.needsUpdate=true;forceShadow=false;shadowAt=[vp.x,vp.z];shadowMode=state.mode;
  }
  // three.js refreshes each skeleton once per frame number, but only advances
  // that number after collecting the scene. A shadow pass therefore marks the
  // bones as done for the NEXT image too, which then drew last image's pose
  // under this image's camera. A fresh number forces the refresh.
  if(!scopeView&&p.glass){scopeView=createScopeView(renderer,scene);const was=closer;closer=3;around=true;detailAt=null;updateDetail();scopeView.warm(camera);closer=was;around=false;detailAt=null;updateDetail()}
  if(view.glass)(scopeView||=createScopeView(renderer,scene)).draw(camera,view,p,actorMap.get(p),elapsed/1000,.35+.65*(1-(skyDome.state.dark||0)));else{scopeView?.close();renderer.info.render.frame++;renderer.render(scene,camera);}
  let update=controller.sample(elapsed,p.speed<.15);if(update){resolution=update.scale;resizeDue=true}return controller.fps;
 }
 return {rebuild,recity(data){forceShadow=true;rebuildCity(data)},render,configure,portrait,stats:()=>({scale:Math.round(resolution*100),draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,mode:cfg.name}),backend:'WebGL 2 · 3D'}
}
function canvasRenderer(canvas){
 const g=canvas.getContext('2d',{alpha:false});let W=0,H=0,D=1;const col={stone:'#b8a07d',brick:'#ad8067',paving:'#9ca39d',metal:'#6a8888',cream:'#d8c5a8',dark:'#26383e',teal:'#417d7a',ochre:'#b67c44',wood:'#896746',marble:'#d0cabb',plaster:'#c1b28d',brass:'#a7814e',lamp:'#ffd28b',asphalt:'#525857',concrete:'#919a95',roadPaint:'#c6c4b1',urbanGlass:'#3c5259',tile:'#b0704f',cobble:'#8a867c',corrug:'#8b9698',stucco:'#ddd5c2',stuccoOchre:'#d3ae74',stuccoRose:'#c9917a',stuccoBlue:'#8ea7b3',stuccoGreen:'#949f81',stuccoSand:'#cdbc99',rubble:'#a09582',siding:'#867661',contRed:'#a04a3b',contBlue:'#3f6480',contGreen:'#577555',contSand:'#bba16f',gravel:'#8d877a',soil:'#6b5239',straw:'#c0a051',water:'#466a72'};
 function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,1.4);canvas.width=W*D;canvas.height=H*D;g.setTransform(D,0,0,D,0,0)}addEventListener('resize',resize);resize();let last=performance.now(),avg=16;
 function render(s){let p=visualPose(s.p,s.alpha),scale=Math.min(W,H)/22,cy=H*.64,cx=W*.5,fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw),rx=Math.cos(p.yaw),rz=Math.sin(p.yaw);
 const pt=(x,y,z)=>{let dx=x-p.x,dz=z-p.z;return [cx+(dx*rx+dz*rz)*scale,cy-(dx*fx+dz*fz)*scale*.66-(y-p.y)*scale*.94]};
 const poly=(a,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...a[0]);a.slice(1).forEach(p=>g.lineTo(...p));g.closePath();g.fill()};
 g.fillStyle='#a5b0a2';g.fillRect(0,0,W,H);let floor=[Math.max(bounds.minX,p.x-35),Math.min(bounds.maxX,p.x+35),Math.max(bounds.minZ,p.z-35),Math.min(bounds.maxZ,p.z+35)];
 poly([pt(floor[0],0,floor[2]),pt(floor[1],0,floor[2]),pt(floor[1],0,floor[3]),pt(floor[0],0,floor[3])],s.mode==='raid'?'#87936f':'#aaa99a');
 g.strokeStyle='#7f898050';g.lineWidth=.7;for(let x=Math.ceil(floor[0]);x<floor[1];x+=2){g.beginPath();g.moveTo(...pt(x,0,floor[2]));g.lineTo(...pt(x,0,floor[3]));g.stroke()}for(let z=Math.ceil(floor[2]);z<floor[3];z+=2){g.beginPath();g.moveTo(...pt(floor[0],0,z));g.lineTo(...pt(floor[1],0,z));g.stroke()}
 for(let [key,x,y,z,rot,sx,sy,sz] of s.data.decor){if(Math.hypot(x-p.x,z-p.z)>27)continue;let a=pt(x,0,z);if(key==='Frontier_Tree'||key==='Frontier_Shrub'||key==='Reeds'){g.fillStyle=key==='Frontier_Tree'?'#526b45':'#698451';let b=pt(x,key==='Frontier_Tree'?3.8*sy:.6,z);g.strokeStyle='#645743';g.lineWidth=scale*.15;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.beginPath();g.ellipse(b[0],b[1],scale*.8*sx,scale*.65*sx,0,0,7);g.fill()}}
 let list=[];for(let b of s.data.items){if(b.hidden&&!b.leaf&&b.hidden!=='prop'||b.roof&&p.y<b.y+b.h/2-.1||b.h<.16&&!['asphalt','roadPaint'].includes(b.m)||b.y<0||Math.hypot(b.x-p.x,b.z-p.z)>25)continue;if((b.x-p.x)*fx+(b.z-p.z)*fz<-.6&&(b.h>3&&(b.w>12||b.d>12)))continue;list.push({type:0,o:b,depth:(b.x-p.x)*fx+(b.z-p.z)*fz})}
 for(let e of [p,...s.foes,...s.fallen])if(e.health>0||e.deathAge<corpseLife(e))list.push({type:1,o:e,depth:(e.x-p.x)*fx+(e.z-p.z)*fz});
 for(let c of s.caches)list.push({type:2,o:c,depth:(c.x-p.x)*fx+(c.z-p.z)*fz});list.sort((a,b)=>b.depth-a.depth);
 for(let item of list){let o=item.o;if(item.type===0){let x=o.x,z=o.z,y=o.y+o.h/2,b=o.y-o.h/2,w=o.w/2,d=o.d/2,base=col[o.m]||'#c0b29a';let top=[pt(x-w,y,z-d),pt(x+w,y,z-d),pt(x+w,y,z+d),pt(x-w,y,z+d)],bottom=[pt(x-w,b,z-d),pt(x+w,b,z-d),pt(x+w,b,z+d),pt(x-w,b,z+d)];poly([top[0],top[1],bottom[1],bottom[0]],'#887b63');poly([top[1],top[2],bottom[2],bottom[1]],'#817969');poly([top[2],top[3],bottom[3],bottom[2]],'#8e8777');poly([top[3],top[0],bottom[0],bottom[3]],'#7e7868');poly(top,base)}
 else if(item.type===1&&o.health<=0){let f=fallPose(o),a=pt(o.x,o.y+.12,o.z),b=pt(o.x+Math.sin(o.deathProfile?.direction??o.hitDirection??o.yaw)*1.1*f.progress,o.y+1.1*(1-f.progress),o.z-Math.cos(o.deathProfile?.direction??o.hitDirection??o.yaw)*1.1*f.progress);g.strokeStyle='#493e37';g.lineCap='round';g.lineWidth=scale*.42;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.fillStyle='#ad927a';g.beginPath();g.arc(b[0],b[1],scale*.19,0,7);g.fill()}
 else if(item.type===1){let a=pt(o.x,o.y,o.z),b=pt(o.x,o.y+1.1,o.z),h=pt(o.x,o.y+1.73,o.z);g.fillStyle='#1e2b324d';g.beginPath();g.ellipse(a[0],a[1],scale*.43,scale*.21,0,0,7);g.fill();g.lineCap='round';g.strokeStyle=o===p?'#264e58':'#6c3834';g.lineWidth=scale*.48;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.fillStyle=o===p?'#c2e0d7':'#e5b48b';g.beginPath();g.arc(h[0],h[1],scale*.26,0,7);g.fill();g.strokeStyle=o.weapon==='katana'||o.attack==='slash'?'#d8f1dc':'#293d42';g.lineWidth=scale*.10;let end=pt(o.x+Math.sin(o.yaw)*.82,o.y+1.17,o.z-Math.cos(o.yaw)*.82);g.beginPath();g.moveTo(...b);g.lineTo(...end);g.stroke();if(o===p){g.strokeStyle='#d4f2ea';g.lineWidth=2;g.beginPath();g.arc(a[0],a[1],scale*.51,0,7);g.stroke()}}
 else{let a=pt(o.x,o.y+.24,o.z);g.fillStyle=rarity[o.rarity]?.hex||'#f9c66a';g.fillRect(a[0]-scale*.31,a[1]-scale*.18,scale*.62,scale*.36)}}
 if(s.mode==='base'){g.font='600 10px Arial';g.textAlign='center';for(let args of s.data.signs.filter(s=>s[3]>25)){let d=mountedSign(args,s.data.items);if(!d)continue;let a=pt(d.x,d.y,d.z);if(a[0]>0&&a[0]<W&&a[1]>0&&a[1]<H){let w=Math.max(32,Math.min(112,d.width*scale)),h=Math.max(11,d.height*scale*.75);g.fillStyle='#4c5146';g.fillRect(a[0]-w/2,a[1]-h/2,w,h);g.fillStyle='#e0ddcb';g.fillText(args[0].split(' / ')[0],a[0],a[1]+3,w-4)}}}
 if(s.missions?.active?.captive?.freed)for(let [x,z] of district.exits){let e=pt(x,0,z);g.strokeStyle='#50f5ba';g.lineWidth=3;g.beginPath();g.ellipse(e[0],e[1],scale*2.1,scale*1.38,0,0,7);g.stroke()}
 for(let e of s.stains||[]){let a=pt(e.x,e.y,e.z);g.fillStyle='#642525b0';g.beginPath();g.ellipse(...a,stainScale(e)*scale*.50,stainScale(e)*scale*(e.aspect||.65)*.45,e.rotation,0,Math.PI*2);g.fill()}
 for(let e of s.impacts||[]){let t=e.maxLife-e.life;g.fillStyle=e.kind==='armor'?'#f9d38c':e.kind==='dust'?'#b5aca1':'#882522';for(let v of e.particles){let a=pt(e.point[0]+v.vx*t,e.point[1]+v.vy*t-4.2*t*t,e.point[2]+v.vz*t);g.fillRect(a[0],a[1],2,2)}}
 for(let shot of s.shots){g.strokeStyle=shot.kind===1?'#ff8c6f':'#ffe2a0';g.lineWidth=2;g.beginPath();g.moveTo(...pt(...shot.a));g.lineTo(...pt(...shot.b));g.stroke()}
 for(const w of s.works?.list||[]){const a=pt(w.x,0,w.z);g.fillStyle=w.built&&!w.sprung?'#b08c55':'#b08c5570';const l=w.kind==='muro'?1.6:w.kind==='alambre'?1.5:.4,q=pt(w.x-w.out[1]*l,.2,w.z+w.out[0]*l),r=pt(w.x+w.out[1]*l,.2,w.z-w.out[0]*l);g.strokeStyle=g.fillStyle;g.lineWidth=w.kind==='alambre'?2:scale*.4;g.beginPath();g.moveTo(...q);g.lineTo(...r);g.stroke()}
 for(const c of s.charges||[]){const a=pt(c.x,c.y,c.z);g.fillStyle='#4a4d33';g.fillRect(a[0]-4,a[1]-3,8,6);g.fillStyle='#e2483a';g.fillRect(a[0]-1,a[1]-2,2,2)}
 for(const n of s.grenadesOut||[]){const a=pt(n.x,n.y,n.z);g.fillStyle='#2f3a28';g.beginPath();g.arc(a[0],a[1],3.5,0,7);g.fill()}
 if(s.toss?.shown&&s.toss.path){const {pts,end}=s.toss.path,c=s.toss.near?'#ff7a5c':'#fff1cf';g.strokeStyle=c;g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();pts.forEach((q,i)=>i?g.lineTo(...pt(...q)):g.moveTo(...pt(...q)));g.stroke();g.setLineDash([]);const e=pt(...end);g.beginPath();g.ellipse(e[0],e[1],scale*.55,scale*.36,0,0,7);g.stroke()}
 let now=performance.now(),ms=now-last;last=now;if(ms<250)avg=avg*.9+ms*.1;return Math.round(1000/avg)}
 return {rebuild(){},render,configure(){},portrait:()=>'',stats:()=>({scale:100,draws:0,triangles:0,mode:'Compatibilidad'}),backend:'Compatibilidad 2.5D'}
}
