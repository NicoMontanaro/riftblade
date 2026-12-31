import {ladders} from '../dist/extraction/ladders.js?v=161';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mapData,blocked,floorAt,createActor,tickActor} from '../dist/extraction/world.js?v=161';
import {bounds,regions} from '../dist/extraction/frontier.js?v=161';
import {zones,zoneAt,outerLoot,outerFoes,outerExits,outside,crops} from '../dist/extraction/expanse.js?v=161';
import {district,districtSector} from '../dist/extraction/district.js?v=161';
import {kit} from '../dist/extraction/buildings.js?v=161';
import {route} from '../dist/extraction/enemies.js?v=161';
import {campSites,campCrew,openCamps,ACTIVE} from '../dist/extraction/camps.js?v=161';
import {places} from '../dist/extraction/missions.js?v=161';
import {encounterAt} from '../dist/extraction/encounters.js?v=161';
import {makeCaches} from '../dist/extraction/inventory.js?v=161';
import {concealed} from '../dist/extraction/stealth.js?v=161';
const {solids}=mapData();
test('el mundo es siete veces más grande y cada zona tiene nombre',()=>{
 assert.ok((bounds.maxX-bounds.minX)*(bounds.maxZ-bounds.minZ)>144*132*7);assert.equal(zones.length,12);
 for(const z of zones){assert.equal(districtSector(z.x,z.z),z.name);assert.ok(regions.some(r=>r.name===z.name));assert.ok(outerFoes.filter(([x,y])=>zoneAt(x,y)===z).length>=6,z.name);assert.ok(outerLoot.some(([x,y])=>zoneAt(x,y)===z))}
 assert.equal(districtSector(0,10),'LA ESTACIÓN');
});
test('desde el inicio se llega caminando a enemigos, extracciones y misiones',()=>{
 for(const [x,z] of [...outerFoes,...outerExits,...campSites.filter(c=>!c.water).flatMap(c=>campCrew(c).map(e=>[e.x,e.z]))]){assert.ok(!blocked(solids,x,z,.1,.36),x+','+z);const p=route(solids,...district.spawn,x,z);assert.ok(p.length&&Math.hypot(p.at(-1)[0]-x,p.at(-1)[1]-z)<1.8,'route '+x+','+z)}
 for(const q of places){const p=route(solids,...district.spawn,q.x,q.z);assert.ok(p.length,q.id)}
});
test('cada piso con botín se alcanza por escaleras de verdad',()=>{
 const G=.2,seen=new Set(),q=[],K=(i,j,y)=>((i+800)*3000+j+1400)*64+Math.round(y*4),push=(i,j,y)=>{const k=K(i,j,y);if(!seen.has(k)){seen.add(k);q.push(i,j,y)}};
 push(Math.round(district.spawn[0]/G),Math.round(district.spawn[1]/G),0);
 for(let h=0;h<q.length;h+=3)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const i=q[h]+a,j=q[h+1]+b,x=i*G,z=j*G,y=q[h+2];if(blocked(solids,x,z,y+.31,.30))continue;push(i,j,floorAt(solids,x,z,y));for(const l of ladders.values())if(y<.5&&Math.hypot(x-l.x,z-l.z-l.dir*.4)<.3)push(Math.round(l.x/G),Math.round((l.z-l.dir*.9)/G),l.y1)}
 for(const [x,z,y] of outerLoot){let ok=false;for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)for(const e of [0,.25,-.25])ok||=seen.has(K(Math.round(x/G)+a,Math.round(z/G)+b,y+e));assert.ok(ok,[x,z,y].join())}
 // Nothing walkable outside the edges.
 for(let h=0;h<q.length;h+=3){const x=q[h]*G,z=q[h+1]*G;assert.ok(x>bounds.minX-.4&&x<bounds.maxX+.4&&z>bounds.minZ-.4&&z<bounds.maxZ+.4,x+','+z)}
});
test('una ventana sobre una puerta no tapia la puerta',()=>{
 const out=[],B=(x,y,z,w,h,d,m,solid)=>{const o={x,y,z,w,h,d,m,solid};out.push(o);return o};
 kit(B).wall('x',0,-4,4,0,7,.4,'stone',[{c:0,w:2.4,lo:0,hi:3},{c:0,w:1.2,lo:4,hi:6}]);const at=(x,y)=>out.some(b=>b.solid&&Math.abs(x-b.x)<b.w/2&&Math.abs(y-b.y)<b.h/2);
 assert.ok(!at(0,1)&&!at(1,2)&&!at(0,5));assert.ok(at(0,3.5)&&at(.9,5)&&at(0,6.5)&&at(2,1));
});
test('el campanario se sube a pie',()=>{
 const p=createActor(-9,-166.5),way=[[-9,-168.3],[-7.05,-168.05],[-7.05,-171.95],[-10.95,-171.95],[-10.95,-168.05],[-7.05,-168.05],[-7.05,-171.95],[-10.95,-171.95],[-10.4,-169.5],[-8.7,-169.2]];let k=0;
 for(let i=0;i<2400&&k<way.length;i++){const [x,z]=way[k],d=Math.hypot(x-p.x,z-p.z);if(d<.25){k++;continue}tickActor(p,1/60,solids,{x:(x-p.x)/d*.6,z:(z-p.z)/d*.6})}
 assert.equal(k,way.length);assert.ok(p.y>8.9);
});
test('las zonas lejanas son más duras y guardan mejores hallazgos',()=>{
 assert.ok(encounterAt(0,-248,0).hp>encounterAt(-126,-6,0).hp);assert.equal(encounterAt(0,-263,0).title,'Comandante del fuerte');assert.equal(encounterAt(0,0,0).level,1);
 const c=makeCaches(district.loot,3,null),at=([x,z])=>c.find(v=>v.x===x&&v.z===z);for(const l of outerLoot.filter(l=>l[4]))assert.equal(at(l).rarity,l[4]);
 assert.ok(outerFoes.every(([x,z])=>outside(x,z)));
 const [x,z]=crops[0];assert.ok(concealed({grounded:true,y:0,duck:1,x,z}));
 for(let r=0;r<9;r++)assert.equal(openCamps(r).filter(v=>v.occupied).length,ACTIVE);
});
