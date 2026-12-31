import {CAMP} from './safehouse.js?v=165';
import {campClear,populateCamps} from './camps.js?v=165';
import {NAME as PULPERIA,X as PX,Z as PZ,inside as atPulperia} from './pulperia.js?v=165';
import {landmarkSites,landmarkFoes,landmarkLoot,landmarkAt,landmarkClear,populateLandmarks} from './landmarks.js?v=165';
import {world,inner,zones,outerSector,outerFoes,outerLoot,outerExits,populateExpanse} from './expanse.js?v=165';
// Original connected frontier: one contiguous world, sized for mobile.
export const bounds={minX:world.minX,maxX:world.maxX,minZ:world.minZ,maxZ:world.maxZ};
export const regions=[{name:PULPERIA,x:PX,z:PZ},{name:'CAMPAMENTO',x:CAMP.x,z:CAMP.z},{name:'MONTE BAJO',x:-47,z:-18},{name:'RUINAS VIEJAS',x:0,z:-59},{name:'VALLE DEL ESTE',x:46,z:-19},{name:'PUESTO DEL CAMINO',x:-43,z:12},{name:'LA ESTACIÓN',x:0,z:10},{name:'CALLE DE LA ESCUELA',x:0,z:-32},...landmarkSites.map(({name,x,z})=>({name,x,z})),...zones.map(({name,x,z})=>({name,x,z}))];
export const frontierFoes=[[-46,-17],[-52,-36],[-32,-45],[-18,-56],[10,-61],[32,-44],[49,-16],[51,9],...landmarkFoes];
export const frontierLoot=[[-41,13,0],[-52,-13,0],[-48,-37,0],[-28,-50,0],[-10,-61,0],[14,-61,0],[38,-46,0],[54,-19,0],[50,9,0],[63,-7,0],[-62,-66,0],...landmarkLoot];
export const frontierExits=[[-63,11],[62,-51],[0,-77]];
export {outerFoes,outerLoot,outerExits};
import {sheds} from './sheds.js?v=165';
export function frontierSector(x,z){return atPulperia(x,z)?PULPERIA:outerSector(x,z)||landmarkAt(x,z)?.name||(z<-39?'RUINAS VIEJAS':x<-24?(z>4?'PUESTO DEL CAMINO':'MONTE BAJO'):x>24?'VALLE DEL ESTE':null)}
export function populateFrontier(place,cover,decor,signs){
 // Camps keep their ground clear; the procedural sequence itself is unchanged.
 const B=(x,y,z,w,...rest)=>w<6&&!campClear(x,z)?{}:place(x,y,z,w,...rest);
 const D=(...a)=>{if(campClear(a[1],a[3]))decor.push(a)},S=(...a)=>signs.push(a);
 B((world.minX+world.maxX)/2,-.21,(world.minZ+world.maxZ)/2,world.maxX-world.minX,.4,world.maxZ-world.minZ,'earth').terrain=true;
 for(let [x,z,w,d] of [[0,-52,7,61],[-45,-1,7,50],[-22,18,45,6],[45,-14,7,66],[43,17,48,6],[0,-42,96,5]])B(x,.013,z,w,.026,d,'trail');
 let seed=61973;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const reserved=[...frontierFoes,...frontierLoot,...frontierExits,[-40,7],[52,-32],[57,4]];
 const clear=(x,z)=>landmarkClear(x,z)&&!reserved.some(([a,b])=>Math.hypot(a-x,b-z)<3.2)&&Math.abs(x+45)>5&&Math.abs(x-45)>5&&Math.abs(z+42)>3.6&&Math.abs(z-18)>3.6;
 function tree(x,z,s){D('Frontier_Tree',x,0,z,rnd()*6.28,s,s,s);B(x,.9*s,z,.52*s,1.8*s,.52*s,'wood',true).hidden=true}
 for(let i=0;i<150;i++){let x=-68+rnd()*40,z=-77+rnd()*95;if(!clear(x,z)||z>4&&x>-51&&x<-34)continue;tree(x,z,.85+rnd()*.8);if(i%4===0)D('Frontier_Shrub',x+1.5,0,z+1.2,rnd()*6.28,.8,.9,.8)}
 for(let i=0;i<86;i++){let x=28+rnd()*40,z=-76+rnd()*95;if(!clear(x,z))continue;if(i%3===0)tree(x,z,.85+rnd()*.65);else if(i%4===0){let s=.6+rnd()*.7;D('Frontier_Rock',x,0,z,rnd()*6.28,s,s,s);B(x,.48*s,z,1.4*s,.96*s,1.4*s,'stone',true).hidden=true}else D('Frontier_Shrub',x,0,z,rnd()*6.28,.6+rnd(),.8,.8)}
 for(let i=0;i<330;i++){let x=-69+rnd()*138,z=-80+rnd()*101;if(!landmarkClear(x,z,.6)||Math.abs(x)<24&&Math.abs(z)<24||Math.abs(x)<4&&z<-24||Math.abs(x+45)<4||Math.abs(x-45)<4||Math.abs(z+42)<3||Math.abs(z-18)<3)continue;D('Frontier_Grass',x,.018,z,rnd()*6.28,.65+rnd()*.75,.55+rnd()*.65,.65+rnd()*.75)}
 function wall(x,z,w,d,h){B(x,h/2,z,w,h,d,'rubble',true);const long=w>d,L=Math.max(w,d),n=Math.floor(L/1.1);for(let i=0;i<n;i++){const u=(i+.5)/n*L-L/2,q=.16+.5*Math.abs(Math.sin(i*2.3+x+z));B(x+(long?u:0),h+q/2,z+(long?0:u),long?L/n:w,q,long?d:L/n,'rubble',true)}}
 for(let [x,z,w,d,h] of [[-15,-64,8,.6,2.7],[-4,-64,5,.6,1.65],[7,-64,4,.6,2.4],[18,-64,8,.6,2.9],[-19,-58,.6,6,2.4],[19,-56,.6,5,1.7],[-15,-51,6,.6,1.7],[15,-51,5,.6,2.15]])wall(x,z,w,d,h);
 for(let [x,z] of [[-9,-58],[8,-55],[0,-69],[13,-58],[-17,-72]]){const h=2.1+1.5*Math.abs(Math.sin(x*1.7+z));B(x,h/2,z,.78,h,.78,'rubble',true);B(x,.16,z,1.2,.32,1.2,'stone');if(h>3)B(x,h+.08,z,.98,.16,.98,'stone')}
 // What is left of the old floors, with grass coming through between them.
 for(const [x,z,w,d] of [[-12,-58,11,9],[1,-60,8,6],[12.5,-57,9,8],[3,-68,7,5],[0,-53,6,5]])B(x,.02,z,w,.04,d,'cobble');S('RUINAS VIEJAS',4.5,2.5,-50,0);
 function shelter(x,z,w,d){B(x,1.45,z-d/2,w,2.9,.24,'brick',true);for(let a of [-1,1]){B(x+a*w/2,1.45,z,.27,2.9,d,'stone',true);B(x+a*w/2,1.45,z+d/2,.24,2.9,.24,'wood',true)}B(x,3.0,z,w+.6,.2,d+.5,'metal',true).roof=true;B(x,2.85,z+d*.5,w+.55,.2,.2,'wood')}
 shelter(-40,7,5,4);shelter(52,-32,7,5);shelter(57,4,5,4);
 for(const [x,z,w,d] of sheds)B(x,.025,z+.2,w-.4,.05,d+.4,'trail');
 for(let [x,z] of [[-33.6,7],[-48,10],[-58,-10],[-34,-37],[-27,-56],[17,-70],[39,-51],[48,-33],[62.4,6]])cover(x,z);
 for(let [x,z] of [[-39,6],[-48,11],[54,-30],[56,5],[-18,-67],[17,-65]])D('SimReady_Box',x,0,z,.27,1.3,1.3,1.3);
 // One monument still stands; war.js shows what became of the others.
 // A sundial, the one thing here that still works.
 {const x=-5.5,z=-49.5;B(x,.09,z,1.9,.18,1.9,'stone');B(x,.72,z,.62,1.1,.62,'rubble',true);B(x,1.32,z,1.1,.12,1.1,'stone',true);B(x,1.46,z-.12,.04,.18,.52,'metal');B(x,1.55,z-.26,.04,.3,.22,'metal')}
 for(let [x,z,n] of [[-42.2,10.4,2],[54.8,-34,3],[59.2,6.8,2]])for(let i=0;i<n;i++){const X=x+(i%2)*.66,Z=z+(i>1?.62:0);D('Fuel_Drum',X,0,Z,i*1.9);B(X,.44,Z,.54,.88,.54,'metal',true).hidden=true}
 for(let [x,z,ry] of [[-41.2,9.5,.4],[56.3,-32.8,1.2],[58.4,6.1,2.1]])D('Fuel_Can',x,0,z,ry);
 S('PUESTO DEL CAMINO',-40,3.4,9.25,0);S('VALLE / DEPÓSITO',57.8,3.4,-29.3,0);
 populateLandmarks(B,cover,decor,signs);populateCamps(place,decor);
 populateExpanse(place,cover,decor,signs,campClear);
}
