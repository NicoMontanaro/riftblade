// La Estación: a stop on a railway that stopped coming. Houses with galleries
// around the old line, a school, an inn and two wagons nobody took away.
import {carAt} from './cars.js?v=150';
import {kit} from './buildings.js?v=150';
export const parajeSpawn=[0,-24.4];
export const parajeBounds={minX:-24,maxX:24,minZ:-40,maxZ:24};
export const parajeCars=[[4.9,-34.6,0],[-20.6,-21.6,Math.PI/2]];
export const track={z:.6,x0:-23.5,x1:23.5};
export const parajeLoot=[[-2,18.5,0],[2,11,0],[-3.6,7,3],[4.7,7,3],[-14,11,0],[14,10,0],[-13,-13,0],[13,-13,0],[-20,-3,0],[20,3.4,0],[3,-17,0],[12,-21,0]];
export const parajeStreetLoot=[[-17,-33.5,0,'Oeste'],[-15,-30.6,0],[17,-34.4,0],[15.5,-31,3,'Este']];
export function parajeSector(x,z){
 if(x<=parajeBounds.minX||x>=parajeBounds.maxX||z<=parajeBounds.minZ||z>=parajeBounds.maxZ)return null;
 if(z<-24)return 'CALLE DE LA ESCUELA';if(Math.abs(x)<8&&z>1&&z<15)return 'LA ESTACIÓN';return 'PARAJE LA ESTACIÓN';
}
export function populateParaje(B,cover,decor,signs){
 const K=kit(B),D=(...a)=>decor.push(a),S=(...a)=>signs.push(a),solid=(x,y,z,w,h,d,m)=>B(x,y,z,w,h,d,m,true),ground=(x,z,w,d,m,y=.03)=>B(x,y-.02,z,w,.04,d,m);
 const table=(x,z,y=0,w=1.4,d=.8)=>{solid(x,y+.76,z,w,.08,d,'wood');for(const a of [-1,1])for(const b of [-1,1])B(x+a*(w/2-.08),y+.36,z+b*(d/2-.08),.08,.72,.08,'wood');solid(x,y+.38,z,w*.9,.7,d*.8,'wood').hidden=true};
 const shelf=(x,z,y=0,side=false)=>{const w=side?.42:1.7,d=side?1.7:.42;for(const h of [.05,.6,1.15,1.7])B(x,y+h,z,w,.05,d,'wood');for(const s of [-1,1])B(x+(side?0:s*.85),y+.9,z+(side?s*.85:0),side?.42:.05,1.8,side?.05:.42,'wood');solid(x,y+.9,z,w,1.8,d,'wood').hidden=true};
 const bed=(x,z,y=0)=>{solid(x,y+.25,z,.95,.3,2,'wood');B(x,y+.46,z,.89,.14,1.94,'contSand');B(x,y+.58,z-.75,.6,.1,.38,'cream')};
 const tree=(x,z,s=1.05)=>{D('Frontier_Tree',x,0,z,x*3.3,s,s,s);solid(x,.9*s,z,.52*s,1.8*s,.52*s,'wood').hidden=true};
 // Gallery: a low tin roof on posts along the front of a house.
 const gallery=(x,z,w,s=1,m='corrug')=>{B(x,2.62,z+s*1.05,w+.3,.10,2.2,m).roof=true;const n=Math.max(2,Math.round(w/3.4));for(let i=0;i<=n;i++){const px=x-w/2+.12+i*(w-.24)/n;if(Math.abs(px-x)>.95)solid(px,1.28,z+s*2.0,.15,2.56,.15,'wood')}ground(x,z+s*1.05,w,2.1,'cobble',.035)};
 // Beaten earth where people walk; the rest is left to the grass.
 ground(0,-9,6.4,33,'trail');ground(0,18.8,6.4,9.6,'trail');ground(0,-4.6,41,4,'trail',.026);ground(0,17.6,38,3.4,'trail',.026);ground(0,-24,41,3.6,'trail',.026);
 // ------------------------------------------------------------- the line
 ground(0,track.z,track.x1-track.x0,2.9,'gravel',.045);
 for(let x=track.x0+.4;x<track.x1;x+=.85)B(x,.055,track.z,.24,.07,2.3,'wood');
 for(const s of [-1,1])B(0,.115,track.z+s*.72,track.x1-track.x0,.07,.08,'metal');
 for(const s of [-1,1])for(const e of [-1,1])solid(s*track.x1,.5,track.z+e*.62,.3,1,.3,'wood');for(const s of [-1,1])solid(s*track.x1,.86,track.z,.24,.26,2.1,'wood');
 function wagon(x,open){
  const L=6.6,W=2.3,z=track.z;solid(x,.74,z,L,.26,W,'dark');for(const a of [-1,1])for(const b of [-1,1])for(const k of [-.55,.55])B(x+a*2.1+k,.42,z+b*.72,.62,.62,.12,'metal');solid(x,.32,z,L*.9,.6,W*.7,'dark').hidden=true;
  for(const a of [-1,1])solid(x+a*(L/2-.06),1.95,z,.12,2.16,W,'siding');
  for(const b of [-1,1])for(const a of open?[-1,1]:[0])solid(x+a*(L/4+.42),1.95,z+b*(W/2-.05),open?L/2-.85:L,2.16,.1,'siding');
  for(let i=-3;i<=3;i++)for(const b of [-1,1])if(!open||Math.abs(i)>1)B(x+i,1.95,z+b*(W/2+.03),.08,2.16,.05,'metal');
  solid(x,3.1,z,L+.2,.14,W+.25,'corrug');
  if(open)for(const b of [-1,1])solid(x,.3,z+b*(W/2+.32),1.3,.5,.55,'wood');
 }
 wagon(-14,false);wagon(13.2,true);
 // ---------------------------------------------------------- the station
 K.building({x:0,z:9.2,w:14,d:8,floors:2,mat:'brick',trim:'cream',rise:2.2,shutter:'siding',step:2.9,leaf:false});gallery(0,5.2,14,-1);
 solid(0,.09,3.1,17,.18,2.0,'stone');for(const x of [-7.6,7.6])B(x,.2,3.1,.12,.04,2,'ochre');
 for(const x of [-4.6,4.6]){solid(x,.42,4.6,1.9,.09,.46,'wood');solid(x,.2,4.6,1.7,.36,.34,'wood').hidden=true;B(x,.78,4.84,1.9,.32,.07,'wood')}
 table(4.6,11.8);shelf(5.6,5.65);table(1.6,11.9,3);bed(6.1,11.6,3);shelf(1.2,5.65,3);
 S('LA ESTACIÓN',-3.2,2.75,13.36,0);S('LA ESTACIÓN',3.2,2.28,5.02,Math.PI);
 // ------------------------------------------------------- houses around it
 K.building({x:-15,z:11,w:10.4,d:8.6,mat:'stucco',rise:2});gallery(-15,15.3,10.4);bed(-19.2,13.9);table(-11.6,8.6);shelf(-18,7.15);
 K.building({x:15,z:11,w:10.4,d:8.6,mat:'stuccoOchre',rise:2,shutter:null,bars:true});gallery(15,15.3,10.4);S('ALMACÉN',12.2,2.75,15.48,0);
 solid(17.4,.52,10.4,.7,1.04,3.6,'wood');B(17.4,1.07,10.4,.86,.06,3.8,'cream');shelf(19.7,10.4,0,true);shelf(18.4,7.15);shelf(11.4,7.15);
 K.building({x:-13,z:-13,w:12,d:9.6,mat:'siding',tiles:'corrug',rise:1.7,shutter:null,bars:true});S('DEPÓSITO',-10,2.65,-8.04,0);for(const [x,z] of [[-17.6,-15.8],[-16.4,-16.6],[-8.3,-9.6]]){D('SimReady_Crate',x,0,z,0,1.1,1.1,1.1);solid(x,.55,z,1.1,1.1,1.1,'wood').assetFallback=true}
 K.building({x:13,z:-13,w:12,d:9.6,mat:'stuccoBlue',rise:2});gallery(13,-8.2,12);table(16.2,-15.8);bed(18.2,-10);shelf(9.4,-17.3);
 // --------------------------------------------- the street of the school
 K.building({x:-15,z:-32,w:12.4,d:10,mat:'stucco',trim:'contBlue',shutter:'contBlue',rise:2.1,side:true});S('ESCUELA RURAL',-12.1,2.65,-26.84,0);
 for(const x of [-19,-17.2,-12.8,-11])for(const z of [-31.8,-29.6]){solid(x,.62,z,.95,.07,.5,'wood');for(const s of [-1,1])B(x+s*.4,.3,z,.06,.6,.42,'metal');solid(x,.32,z,.9,.6,.45,'wood').hidden=true}B(-17,1.55,-36.78,2.6,1.1,.06,'dark');B(-17,1.55,-36.8,2.8,1.3,.04,'wood');solid(-13.2,.4,-35.4,1.4,.8,.7,'wood');
 K.building({x:15,z:-32,w:12.4,d:10,floors:2,mat:'stuccoRose',rise:2.2,balcony:true});S('POSADA',12.2,2.65,-26.84,0);table(18.3,-30.4);table(12.4,-35);bed(20.2,-34.8,3);bed(18.6,-34.8,3);shelf(13.2,-36.6,3);
 // A pump with its trough, benches and shade in front of the school.
 B(-6.6,.5,-28.4,.16,1,.16,'metal');solid(-6.6,.55,-28.4,.3,1.1,.3,'metal').hidden=true;B(-6.6,1.05,-28.15,.08,.08,.55,'metal');solid(-6.6,.24,-27.4,.7,.48,1.4,'rubble');B(-6.6,.44,-27.4,.5,.05,1.2,'water');
 for(const [x,z] of [[-22.2,-24.6],[22.4,-24.8],[-6.4,-37.4],[-21.6,19.4],[21.8,19.2],[-6.6,-19.6],[21.6,-20.6],[-22,-8.6]])tree(x,z,.95+Math.abs(Math.sin(x*3+z))*.3);
 for(const [x,z] of [[-5,20.8],[5.6,16.9],[-6,-10.6],[5.4,-13.6],[-8.6,-3.4],[-7.4,-22],[17,-21],[6.4,-29.6]])cover(x,z);
 for(const [x,z,ry] of parajeCars){D(carAt(x,z),x,.03,z,ry);const side=Math.abs(Math.sin(ry))>.5;solid(x,.8,z,side?4.1:1.8,1.38,side?1.8:4.1,'metal').hidden=true}
 for(const [x,z,ry] of [[-3.9,-25.4,0],[3.9,-39,Math.PI],[-8.4,17.6,0]]){D('Urban_Lamp',x,.03,z,ry);solid(x,1.6,z,.22,3.2,.22,'metal').hidden=true}
}
