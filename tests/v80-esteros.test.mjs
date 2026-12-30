import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,blocked,floorAt,createActor,tickActor,lineClear,localSolids} from '../dist/extraction/world.js?v=156';
import {depthAt,basin,trench,wadePace,groundHit,DEEP,pools} from '../dist/extraction/relief.js?v=156';
import {zones,cuts,bridge,roads,world,outerFoes} from '../dist/extraction/expanse.js?v=156';
import {bodies,fires} from '../dist/extraction/war.js?v=156';
import {route,configureEnemy} from '../dist/extraction/enemies.js?v=156';
import {updateNoise,concealed} from '../dist/extraction/stealth.js?v=156';
import {worldHit} from '../dist/extraction/camera.js?v=156';
import {district} from '../dist/extraction/district.js?v=156';
const data=mapData(),{solids,decor}=data,run=(p,n,input)=>{for(let i=0;i<n;i++)tickActor(p,1/60,solids,input)};
test('lo construido queda seco y la laguna es honda',()=>{
 for(const [x,z] of [...district.foes,...district.loot,...district.exits,district.spawn])assert.equal(basin(x,z),0,x+','+z);
 for(const [x,z] of roads)assert.equal(basin(x,z),0);assert.ok(basin(-212,-130)>1);assert.ok(pools.every(p=>p[4]<=1.9));
});
test('vadear frena, hace ruido y agachado oculta; nada queda atrapado en la orilla',()=>{
 const dry=createActor(-32,17),p=createActor(-176,-60);p.yaw=dry.yaw=0;run(dry,38,{z:-1});
 let depth=0;for(let i=0;i<900&&p.x>-194;i++){tickActor(p,1/60,solids,{x:-1});assert.ok(Math.abs(p.y+depthAt(p.x,p.z))<.08||!p.grounded);depth=Math.max(depth,p.wet||0)}
 assert.ok(depth>.8,'profundidad '+depth);assert.ok(p.speed<dry.speed*.62);p.soundCD=0;updateNoise(p,1/60);assert.ok(p.noise>=5);
 tickActor(p,1/60,solids,{crouch:true});run(p,60,{});assert.ok(concealed(p));
 tickActor(p,1/60,solids,{crouch:true});for(let i=0;i<1500&&p.x<-175;i++)tickActor(p,1/60,solids,{x:1});assert.ok(p.x>=-175.1&&p.y>-.3,'vuelve a tierra');
 assert.equal(wadePace(0),1);assert.ok(wadePace(2)>=.44);
});
test('el puente une la colonia y los soldados no cruzan a nado',()=>{
 const p=createActor(bridge.x1+4,bridge.z);let low=9;
 const way=route(solids,p.x,p.z,-263,-90);assert.ok(way.length>80&&way.length<120,'por el puente '+way.length);
 for(const [x,z] of way){low=Math.min(low,floorAt(solids,x,z,.1));assert.ok(!(basin(x,z)>DEEP)||Math.abs(z-bridge.z)<=bridge.w/2,x+','+z)}assert.ok(low>-DEEP);
 const over=way.filter(([x])=>x>bridge.x0&&x<bridge.x1);assert.ok(over.some(([x,z])=>basin(x,z)>1&&floorAt(solids,x,z,.1)>-.01));
});
test('la trinchera se recorre, cubre agachado y deja disparar de pie',()=>{
 for(const [x,z,w,d,h] of cuts){
  const long=w>d,L=long?w:d,p=createActor(long?x-L/2-1:x,long?z:z-L/2-1);assert.ok(!blocked(solids,x,z,-h+.05,.34),'libre '+x+','+z);
  let deep=0;for(let i=0;i<700&&(long?p.x<x+L/2+.6:p.z<z+L/2+.6);i++){tickActor(p,1/60,solids,long?{x:1}:{z:1});deep=Math.min(deep,p.y)}
  assert.ok((long?p.x-x:p.z-z)>L/2,'sale por la rampa '+x+','+z);assert.ok(deep<-h+.05);
  const out=long?[x,z+9]:[x+9,z],clear=y=>lineClear(solids,x,y-h,z,out[0],1.2,out[1]);
  assert.ok(!clear(.8),'agachado queda cubierto '+x);
 }
 assert.ok(cuts.some(([x,z,w,d,h])=>w>d&&[-3,-1,0,1,3].some(k=>lineClear(solids,x+k,1.38-h,z,x+k,1.2,z+9))));
});
test('hay cobertura cerca en cada zona y ningún resto tapa un punto reservado',()=>{
 const low=solids.filter(b=>b.y+b.h/2>.75&&b.y-b.h/2<.3&&b.h>.7&&b.m!=='earth');
 for(const s of zones){let near=0,n=0;for(let x=s.minX+3;x<s.maxX;x+=6)for(let z=s.minZ+3;z<s.maxZ;z+=6){if(blocked(solids,x,z,.1,.3))continue;n++;if(low.some(b=>Math.hypot(Math.max(0,Math.abs(b.x-x)-b.w/2),Math.max(0,Math.abs(b.z-z)-b.d/2))<7))near++}assert.ok(near/n>.85,s.id+' '+(near/n).toFixed(2))}
 const count=decor.filter(v=>v[0] in bodies).length;assert.ok(count>330,'piezas '+count);assert.ok(fires.length>=4);
 for(const k of Object.keys(bodies))assert.ok(decor.some(v=>v[0]===k),k);
 for(const [x,z] of outerFoes)assert.ok(!blocked(solids,x,z,.1,.36));
});
test('las estatuas cuentan el saqueo: una en pie por lugar, el resto caídas o en camiones',()=>{
 assert.equal(decor.filter(v=>v[0]==='Gothic_Statue').length,0);assert.equal(decor.filter(v=>v[0]==='Piramide').length,1);assert.ok(decor.filter(v=>v[0]==='War_Saqueo').length>=2);assert.ok(decor.some(v=>v[0]==='War_Monumento_Caido'));
 assert.ok(!decor.some(v=>v[0]==='Frontier_Ridge'||v[0]==='Frontier_Pine'),'sin montañas ni pinos');
});
test('los tiros y la cámara encuentran el suelo, también bajo el agua',()=>{
 const d=[0,-Math.SQRT1_2,-Math.SQRT1_2];assert.ok(Math.abs(worldHit([-32,1.4,17],d,[],20)-1.4*Math.SQRT2)<.05);
 const t=groundHit([-212,1,-130],d,20);assert.ok(t>2.8&&t<3.4);assert.equal(groundHit([0,1,0],[0,0,-1],20),20);
});
test('ningún árbol crece en el agua ni en una trinchera',()=>{
 for(const [k,x,,z] of decor)if(k==='Frontier_Tree'||k==='Palma'){assert.ok(basin(x,z)<=.43);assert.equal(trench(x,z),0)}
});
