// The southern half of the province, beyond the woods that hide the refuge:
// three places, ten camps, two lakes with islands and the roads that join them.
// Coordinates here are final; layout.js only moves what was drawn before.
import {carAt} from './cars.js?v=153';
import {kit} from './buildings.js?v=153';
import {courses,isles,fords} from './river.js?v=153';
export const southZones=[
 {id:'obraje',name:'EL OBRAJE',x:-141,z:97,minX:-165,maxX:-117,minZ:72,maxZ:122,level:3},
 {id:'arrocera',name:'LA ARROCERA',x:163,z:86,minX:136,maxX:190,minZ:60,maxZ:112,level:4},
 {id:'astillero',name:'ASTILLERO VIEJO',x:18,z:193,minX:-14,maxX:50,minZ:168,maxZ:218,level:4}
];
export const southRoads=[
 [-111,99.5,5,172,'trail'],[111,93.75,5,160.5,'trail'],[-111,231,5,56,'trail'],[111,226.25,5,65.5,'trail'],
 [0,262,227,6,'trail'],[18,238.5,5,41,'trail'],[-145,262,63,5,'trail'],[146,262,65,5,'trail'],
 [-116,97,5,5,'trail'],[124.8,86,22.4,5,'trail']];
export const southFoes=[
 [-124,97],[-130,80],[-148,97],[-156,112],[-136,112],[-160,84],[-128,115],[-143,104],
 [142,86],[157,73],[172,92],[160,104],[182,75],[166,78],[184,104],[148,98],
 [18,214],[4,206],[32,200],[-8,184],[40,182],[11.5,189],[26,190],[44,208],
 [-111,140],[111,130],[-60,262],[70,262],[-160,262],[165,262]];
export const southLoot=[
 [-156,81,0,,'rare'],[-128,104.5,3.0,,'epic'],[-154,117,0],[-121,76,0],
 [180,97,0,,'rare'],[146,103,3.0,,'epic'],[154,66,0],[184,106,0],
 [38,176,0,,'rare'],[-4,206,3.0,,'epic'],[46,214,0],[-10,172,0],
 [-201.5,261,0,,'epic'],[-250,226,0,,'rare'],[184,217,0,,'rare'],[-233,255,0,,'rare'],
 [-268,120,0],[232,60,0],[-20,240,0],[150,285,0],[-190,288,0],[78,140,0],[-50,205,0]];
export const southExits=[[-286,100],[268,112],[-150,291],[150,291]];
// Ponds away from the course, and the two lakes. [x, z, half width, half depth, depth]
export const southPools=[[-222,244,52,36,1.9],[186,222,42,27,1.9],[-182,52,10,13,.6],[-88,120,8,13,.6],[218,48,12,14,.6],[90,125,9,13,.6],[-40,232,16,10,.7],[70,205,8,11,.6],[238,262,17,13,.8],[-268,140,13,18,.8],[-268,30,12,20,.8],[60,287,18,8,.6],[-120,284,15,7,.6],[150,30,11,9,.5]];
export const southPiers=[[8,128.2,2.2,8.6],[36,163.5,2.4,12],[-175.5,262,12,2.4],[150.6,238,2.4,12]];
export function southSector(x,z){
 const isle=isles.findIndex(([a,b,r])=>Math.hypot(x-a,z-b)<r+3);if(isle>=0)return isle===2?'ISLA DEL JUNCAL':'ISLA GRANDE';
 if(Math.hypot((x+222)/52,(z-244)/36)<1.05)return 'LAGUNA DE LAS ISLAS';if(Math.hypot((x-186)/42,(z-222)/27)<1.05)return 'LAGUNA DEL JUNCAL';
 if(x<-196&&z<160)return 'BAÑADO DEL SUR';
 for(const c of courses)for(let i=1;i<c.pts.length;i++){const [a,b,r]=c.pts[i-1],[p,q]=c.pts[i],u=p-a,v=q-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));if(Math.hypot(x-a-u*t,z-b-v*t)<r+4)return c.depth>1.5?'RIACHO GUAZÚ':'ARROYO'}
 return z>240?'CAMINO DEL SUR':z>150?'COSTA DEL RIACHO':x<0?'MONTE DEL OBRAJE':'CAMPOS DE ARROZ';
}
export function populateSouth({B,cover,decor,signs,world,free}){
 const K=kit((...a)=>B(...a)),D=(...a)=>decor.push(a),S=(...a)=>signs.push(a),ground=(x,z,w,d,m,y=.04)=>B(x,y-.02,z,w,.04,d,m);
 const solid=(x,y,z,w,h,d,m)=>B(x,y,z,w,h,d,m,true),hide=(x,y,z,w,h,d,m='wood')=>{solid(x,y,z,w,h,d,m).hidden=true};
 const car=(x,z,ry=0)=>{D(carAt(x,z),x,.05,z,ry);const side=Math.abs(Math.sin(ry))>.7;hide(x,.72,z,side?3.9:1.75,1.4,side?1.75:3.9,'metal')};
 const crate=(x,z,y=0)=>{D('SimReady_Crate',x,y,z,0,1.1,1.1,1.1);const b=solid(x,y+.55,z,1.3,1.1,1.3,'wood');b.assetFallback=true};
 const table=(x,z,y=0,w=1.5,d=.8)=>{solid(x,y+.76,z,w,.08,d,'wood');for(const a of [-1,1])for(const b of [-1,1])B(x+a*(w/2-.08),y+.36,z+b*(d/2-.08),.08,.72,.08,'wood');hide(x,y+.38,z,w*.9,.7,d*.8)};
 const bed=(x,z,y=0)=>{solid(x,y+.25,z,.95,.3,2,'wood');B(x,y+.46,z,.89,.14,1.94,'contSand');B(x,y+.58,z-.75,.6,.1,.38,'cream')};
 const tree=(x,z,s=1,key='Frontier_Tree')=>{D(key,x,0,z,x*3.3,s,s,s);hide(x,.9*s,z,.52*s,1.8*s,.52*s)};
 const palm=(x,z,s=1)=>{D('Palma',x,0,z,x*7.1+z,s,s*(.85+.3*Math.abs(Math.sin(x+z))),s);hide(x,.9*s,z,.34*s,1.8*s,.34*s)};
 const wire=(axis,f,a,b)=>{for(let k=a;k<=b+.01;k+=2.6)B(axis==='x'?k:f,.62,axis==='x'?f:k,.11,1.24+.12*Math.sin(k*7),.11,'wood');for(const y of [.35,.72,1.08])B(axis==='x'?(a+b)/2:f,y,axis==='x'?f:(a+b)/2,axis==='x'?b-a:.018,.018,axis==='x'?.018:b-a,'metal')};
 const pier=([x,z,w,d])=>{const long=w>d;solid(x,-.15,z,w,.3,d,'wood');for(let k=-(long?w:d)/2+.4;k<(long?w:d)/2;k+=2.4)for(const s of [-1,1])B(x+(long?k:s*(w/2-.1)),-.35,z+(long?s*(d/2-.1):k),.16,2.5,.16,'wood')};
 // Sawn boards and logs in stacks: chest-high cover all over the yard.
 const boards=(x,z,along,n=3)=>{for(let i=0;i<n;i++)for(let k=0;k<3;k++)B(x+(along?0:(k-1)*.42),.16+i*.30,z+(along?(k-1)*.42:0),along?4.6-.2*((i+k)%2):.38,.22,along?.38:4.6-.2*((i+k)%2),i%2?'wood':'siding');hide(x,.15*n+.05,z,along?4.6:1.3,.30*n+.1,along?1.3:4.6)};
 for(const [x,z,w,d,m] of southRoads)ground(x,z,w,d,m);
 for(const p of southPiers)pier(p);
 // Posts that mark each ford, so that it is found from the road and the water.
 for(const [x,z,l] of fords)for(const s of [-1,1])for(const q of [-1,1]){const a=l>4?s*3.6:s*9,b=l>4?q*10.5:q*3;B(x+a,.55,z+b,.14,1.5,.14,'wood');B(x+a,1.18,z+b,.16,.16,.16,'cream')}
 // ------------------------------------------------- sawmill
 ground(-141,97,46,48,'soil',.026);ground(-128,97,20,5,'trail',.036);S('EL OBRAJE',-119.5,2.0,101.2,Math.PI/2);
 K.hall({x:-150,z:84,w:22,d:17,h:5.6,mat:'siding',base:'rubble',roof:'corrug',gate:4});K.building({x:-129,z:108,w:13,d:9.5,floors:2,mat:'stuccoSand',side:true});table(-126,105.5);bed(-124.6,111.2,3);table(-130.5,105.4,3,1.2,.7);
 K.building({x:-154,z:114,w:15,d:8,mat:'siding',tiles:'corrug',rise:1.4,shutter:null,front:-1});bed(-160,116);bed(-158.4,116);table(-150,112.5);K.watchtower(-120.6,119,-1);
 for(const [x,z,a,n] of [[-139,86,0,4],[-136.4,86,0,3],[-138,75,1,3],[-131,75,1,4],[-148,102,1,3],[-158,99,0,4],[-122,87,1,3],[-140,115,0,3]])boards(x,z,a,n);
 for(const [x,z] of [[-153,81],[-146,88]]){solid(x,.55,z,1.1,1.1,2.6,'metal');B(x,1.14,z,.05,.62,.62,'metal')}
 car(-133,91,.2);cover(-143,93);cover(-125.5,82);for(const [x,z] of [[-163,74],[-119,111],[-163,104]])tree(x,z,1.2,'Lapacho');
 wire('x',122.4,-166,-117);wire('x',71.6,-166,-117);wire('z',-165.6,72,122);
 // ------------------------------------------------- rice mill
 ground(163,86,52,50,'gravel',.026);S('LA ARROCERA',138.4,2.0,81.6,-Math.PI/2);
 K.hall({x:177,z:92,w:22,d:20,mat:'corrug',gate:5});K.building({x:147,z:105,w:15,d:9.5,floors:2,mat:'stucco',front:-1,side:true});table(150,103);bed(141.6,107.4,3);table(148.6,103,3,1.2,.7);
 K.building({x:149,z:66,w:14,d:8.5,mat:'stuccoGreen'});table(152,64.4);bed(143.8,68);K.watchtower(186.8,66,1);
 for(const [x,z] of [[164,66],[169.5,66],[175,66],[180.5,66]]){D('Landmark_Tank',x,.05,z,0,1.45,2.1,1.45);hide(x,4.2,z,3.9,8.4,2.7,'metal');hide(x,4.2,z,2.7,8.4,3.9,'metal');B(x,.06,z,4.6,.1,4.6,'concrete')}
 B(172.2,8.6,66,20,.35,.6,'metal');for(const x of [164,180.5])B(x,8.0,66,.2,1.2,.2,'metal');
 for(const [x,z,a] of [[160,90,'z'],[163,76,'x']])K.container(x,z,a,0,x);crate(168,88);crate(184,97);crate(172,99);cover(152,78);cover(157,96);cover(170,75);car(142.5,91.5,Math.PI/2);
 wire('x',59.6,137,190);wire('x',112.4,137,190);wire('z',190.4,60,112);for(const [x,z] of [[139,63],[139,109]])palm(x,z,1.1);
 // ------------------------------------------------- old shipyard
 ground(18,194,62,47,'gravel',.026);S('ASTILLERO VIEJO',21.4,2.0,218.6,0);
 K.hall({x:-1,z:180,w:22,d:18,mat:'corrug',gate:6});K.building({x:-2,z:205,w:16,d:9.5,floors:2,mat:'brick',tiles:'corrug',bars:true,side:true});table(1,202.6);bed(-8.4,207.6,3);table(-.5,202.6,3,1.2,.7);
 K.building({x:41,z:211,w:13,d:8,mat:'stuccoBlue',front:-1});table(44,209.6);bed(36.2,213);K.watchtower(47,171.5,1);
 // Hulls on their blocks.
 for(const [k,x,z,r,w,d] of [['Lancha',24,176,0,2.3,6.2],['Lancha',33,190,.0,2.3,6.2],['Bote',16,206,1.57,3.9,1.2],['Bote',-4,192.5,1.3,3.9,1.2]]){const y=k==='Lancha'?.42:.30;D(k,x,y+(k==='Lancha'?.22:.16),z,r);for(const q of [-1.3,1.3])B(x+(d<2?q:0),y/2+.05,z+(d<2?0:q),d<2?.25:1.7,y+.1,d<2?1.0:.25,'wood');hide(x,k==='Lancha'?.75:.4,z,w,k==='Lancha'?1.5:.8,d)}
 for(const [x,z,a,n] of [[14,182,1,3],[42,190,0,3],[28,212,1,3]])boards(x,z,a,n);crate(38,196);crate(39.4,196.6);crate(8,172);cover(20,200);cover(34,204);cover(9,194);car(30,216,Math.PI/2);
 for(const [x,z] of [[45,169.5]])tree(x,z,1.1,'Lapacho');
 // ------------------------------------------------- islands and shores
 // The dock of the refuge, a fisherman's hut on the reed island and a cache of
 // the old smugglers where nobody walks to.
 S('RIACHO GUAZÚ',6.2,1.9,122.6,0);
 K.building({x:193,z:229,w:9,d:7,mat:'siding',shutter:null,tiles:'corrug',rise:1.3,front:-1});bed(196,230.4);table(191,230);
 for(const [x,z] of [[183,227],[198,220]])tree(x,z,1.1,'Lapacho');palm(186,232,1.1);
 for(const [x,z,s] of [[-238,252,1.2],[-219,254,1.1],[-222,237,1.2],[-236,238,1],[-204,265,1.1],[-197,258,1],[-252,229,1.1]])tree(x,z,s,s>1.15?'Lapacho':'Frontier_Tree');palm(-205,259,1.1);palm(-247.6,223,1);palm(-240,245,1.1);
 for(const [x,z] of [[-203,263],[-199,259.6]])crate(x,z);
 for(const [x,z,w,d] of [[-111,122,6,.6],[111,112,.6,6],[-70,257.4,6,.6],[52,266.8,6,.6],[-111,246,.6,5],[108,240,.6,5],[-30,257,5,.6],[165,257.6,6,.6]])solid(x+(w<1?4:0),.85,z,w,1.7,d,'rubble');
 for(const [x,z,r] of [[-111.6,62,.05],[112,48,Math.PI],[-40,263,Math.PI/2],[86,261,Math.PI/2]])car(x,z,r);
 // ------------------------------------------------- open country
 let seed=71933;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const at=()=>[world.minX+2+rnd()*(world.maxX-world.minX-4),23+rnd()*(world.maxZ-25)];
 const woods=Array.from({length:78},()=>[...at(),7+rnd()*12]);
 for(let i=0;i<1380;i++){const [cx,cz,r]=woods[i%woods.length],a=rnd()*6.283,q=Math.sqrt(rnd())*r,x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q,s=.8+rnd()*.7;if(free(x,z,2.2))i%11===0?palm(x,z,s):tree(x,z,s)}
 const stands=Array.from({length:30},()=>at());
 for(let i=0;i<400;i++){const [cx,cz]=stands[i%stands.length],a=rnd()*6.283,q=3+Math.sqrt(rnd())*17,[x,z]=i%4?[cx+Math.cos(a)*q,cz+Math.sin(a)*q]:at();if(free(x,z,1.8))palm(x,z,.8+rnd()*.5)}
 for(let i=0;i<370;i++){const [x,z]=at(),s=.75+rnd()*.7;if(!free(x,z,1.8))continue;D('Tacuru',x,0,z,rnd()*6.28,s,s,s);hide(x,.55*s,z,1.0*s,1.1*s,1.0*s,'earth')}
 for(let i=0;i<520;i++){const [x,z]=at();if(free(x,z))D('Frontier_Shrub',x,0,z,rnd()*6.28,.6+rnd()*.7,.7+rnd()*.4,.7+rnd()*.4)}
 for(let i=0;i<11000;i++){const [x,z]=at();if(free(x,z,.6))D(i%3?'Pajonal':'Frontier_Grass',x,.018,z,rnd()*6.28,.7+rnd()*.8,.6+rnd()*.7,.7+rnd()*.8)}
}
