// The new outskirts: a settlement beyond the lagoon, a ranch house and a river
// post, plus what grows and stands in the flooded land between them.
import {kit} from './buildings.js?v=153';
import {spot,movedTools} from './layout.js?v=153';
import {bridge,cuts,crops} from './expanse.js?v=153';
import {basin,trench,X0,Z0,NX,NZ,noise} from './relief.js?v=153';
import {midstream} from './river.js?v=153';
// Boats keep a clean channel, and the landing at the refuge stays usable.
const clear=(x,z)=>midstream(x,z)||Math.hypot(x-10,z-131)<5.5;
const open=(x,z,rnd)=>{if(!clear(x,z))return true;for(let i=0;i<3;i++)rnd();return false};
export function populateEsteros(rawB,cover,decor,signs){
 const raw=decor;let B=rawB;({cover,decor,signs}=movedTools(rawB,cover,decor,signs));
 const K=kit((...a)=>B(...a),spot),D=(...a)=>decor.push(a),S=(...a)=>signs.push(a),ground=(x,z,w,d,m,y=.04)=>B(x,y-.02,z,w,.04,d,m);
 const solid=(x,y,z,w,h,d,m)=>B(x,y,z,w,h,d,m,true),hide=(x,y,z,w,h,d,m='wood')=>{solid(x,y,z,w,h,d,m).hidden=true};
 const table=(x,z,y=0,w=1.5,d=.8)=>{solid(x,y+.76,z,w,.08,d,'wood');for(const a of [-1,1])for(const b of [-1,1])B(x+a*(w/2-.08),y+.36,z+b*(d/2-.08),.08,.72,.08,'wood');hide(x,y+.38,z,w*.9,.7,d*.8)};
 const bed=(x,z,y=0)=>{solid(x,y+.25,z,.95,.3,2,'wood');B(x,y+.46,z,.89,.14,1.94,'contSand');B(x,y+.58,z-.75,.6,.1,.38,'cream')};
 const tree=(x,z,s=1,key='Frontier_Tree')=>{D(key,x,0,z,x*3.3,s,s,s);hide(x,.9*s,z,.52*s,1.8*s,.52*s)};
 const palm=(x,z,s=1)=>{D('Palma',x,0,z,x*2.1,s,s,s);hide(x,.9*s,z,.34*s,1.8*s,.34*s)};
 // Wire fence on uneven posts. It stops nobody who jumps, nor any bullet.
 const wire=(axis,f,a,b)=>{for(let k=a;k<=b+.01;k+=2.6)B(axis==='x'?k:f,.62,axis==='x'?f:k,.11,1.24+.12*Math.sin(k*7),.11,'wood');for(const y of [.35,.72,1.08])B(axis==='x'?(a+b)/2:f,y,axis==='x'?f:(a+b)/2,axis==='x'?b-a:.018,.018,axis==='x'?.018:b-a,'metal')};
 // Deep shaded gallery, the signature of these houses.
 const gallery=(x,z,w,dir,h=2.75)=>{const r=B(x,h+.06,z+dir*1.05,w+.5,.12,2.5,'tile');r.roof=true;for(let k=0,n=Math.round(w/3)|1;k<=n;k++)solid(x-w/2+.15+k*(w-.3)/n,h/2,z+dir*2.1,.2,h,.2,'wood');ground(x,z+dir*1.1,w+.4,2.3,'cobble',.05)};
 const pier=(x,z,w,d)=>{const long=w>d;solid(x,-.15,z,w,.3,d,'wood');for(let k=-(long?w:d)/2+.4;k<(long?w:d)/2;k+=2.4)for(const s of [-1,1])B(x+(long?k:s*(w/2-.1)),-.15,z+(long?s*(d/2-.1):k),.16,1.9,.16,'wood')};
 // ------------------------------------------------- iron bridge
 {const {x0,x1,z,w}=bridge,len=x1-x0,n=Math.round(len/5.5),step=len/n;
  solid((x0+x1)/2,-.15,z,len+3,.3,w,'wood');for(let k=x0;k<x1;k+=1.1)B(k,.012,z,.04,.012,w-.3,'dark');for(const s of [-1,1])B((x0+x1)/2,.03,z+s*.95,len+2,.05,.7,'wood');
  for(let i=0;i<n;i++){const x=x0+(i+.5)*step;for(const s of [-1,1])raw.push(['Puente_Panel',x,0,z+s*(w/2+.02),0,step/5.5,1,1]);if(i%2===0)for(const s of [-1,1])B(x,-.9,z+s*(w/2-.4),.55,1.5,.55,'concrete')}
  for(const s of [-1,1])hide((x0+x1)/2,.56,z+s*(w/2+.02),len,1.12,.18,'metal');}
 // ------------------------------------------------- settlement
 B=movedTools(rawB,cover,decor,signs).B;
 S('COLONIA DEL AGUA',-224.5,2.0,-94.6,Math.PI/2);
 for(const [x,z,w,d,o] of [[-247,-79,12,8,{front:1}],[-230,-79,11,8,{front:1,mat:'stuccoSand'}],[-247,-101.5,12,8.5,{front:-1,mat:'stuccoSand'}],[-230,-101.5,11,8.5,{front:-1}],[-246,-118.5,13,9,{front:1,floors:2}],[-229,-118.5,11,8,{front:1,mat:'stuccoGreen'}]]){
  const f=o.front;K.building({x,z,w,d,mat:'stucco',rise:1.7,...o});if(!o.floors)gallery(x,z+f*d/2,w,f);
  table(x+w*.24,z-d*.2);bed(o.floors?x+w/2-1:x-w/2+.9,z+d/2-1.5);if(o.floors)table(x+3.6,z-2.5,3)}
 ground(-238.5,-110,34,7,'trail',.034);
 for(const [x,z] of [[-255,-86],[-255.5,-94],[-238.6,-79],[-238.5,-104],[-223,-110],[-254,-113]])tree(x,z,1.1,x<-250?'Lapacho':'Frontier_Tree');palm(-223.5,-84);palm(-240,-126);
 pier(-216.5,-111,11,2.2);D('Bote',-211.5,-.12,-113.6,1.2);D('Bote',-214.5,-.12,-108.4,1.75);
 wire('x',-69.4,-257,-224);wire('x',-128.6,-257,-224);
 cover(-238.6,-88);cover(-236,-113);
 // ------------------------------------------------- ranch house
 S('CASCO DEL ESTERO',177.5,2.0,-52,-Math.PI/2);ground(188,-56,28,5,'trail',.034);ground(199,-47.5,22,5,'trail',.034);
 K.building({x:199,z:-57,w:19,d:10,mat:'stucco',rise:2.1,rooms:true,side:true});gallery(199,-52,19,1);gallery(199,-62,19,-1);table(204,-59.5);table(194,-59.5);bed(206.6,-54.6);
 K.hall({x:187,z:-42,w:15,d:14,h:5.2,mat:'siding',base:'rubble',roof:'corrug',gate:3.6});K.watchtower(216.5,-73,1);
 D('Landmark_Tank',217,.05,-40,0,1,1.2,1);hide(217,2.4,-40,2.7,4.8,1.9);hide(217,2.4,-40,1.9,4.8,2.7);
 wire('z',222.6,-78,-34);wire('x',-33.2,176,222);wire('x',-78.8,176,210);wire('z',174.2,-78,-62);
 for(const [x,z,k] of [[182,-68,'Lapacho'],[193,-70,'Frontier_Tree'],[210,-45,'Lapacho'],[219,-58,'Frontier_Tree'],[205,-73,'Frontier_Tree']])tree(x,z,1.25,k);palm(178,-49,1.1);palm(212,-66.5,1.2);cover(192,-49.6);cover(205,-43);
 // ------------------------------------------------- river post
 S('DESTACAMENTO FLUVIAL',177.5,2.0,-150,-Math.PI/2);ground(195,-155,41,42,'gravel',.03);
 K.building({x:185,z:-143,w:15,d:9.5,floors:2,mat:'concrete',trim:'metal',roof:'flat',access:true,shutter:null,bars:true,inner:'paving',front:-1});table(187,-145.4);table(181,-141,3);
 K.hall({x:205,z:-145,w:19,d:18,mat:'corrug',gate:5});K.watchtower(214,-172.5,1);
 [[179,-160,'z',1],[182,-160,'z'],[205,-168,'x',1,1],[211,-164,'z']].forEach(([x,z,a,two,open],i)=>{K.container(x,z,a,0,i+1,!!open);if(two)K.container(x,z,a,1,i+2)});
 pier(190.4,-185,2.6,17);pier(196,-192.2,9,2.4);D('Lancha',198,-.18,-188.6,Math.PI/2);hide(198,.2,-188.6,6,1.3,2.2,'metal');D('Bote',186.6,-.12,-187,.2);
 for(const [a,b] of [[174.6,186.6],[194,216.6]])K.wall('x',-176.6,a,b,0,1.5,.3,'concrete');
 cover(193,-166);cover(186,-173);cover(199,-157);
 // ------------------------------------------------- water plants and reeds
 decor=raw;B=rawB;
 let seed=51713;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let j=1;j<NZ-1;j+=2)for(let i=1;i<NX-1;i+=2){
  const x=X0+i+rnd()*1.6-.8,z=Z0+j+rnd()*1.6-.8,d=basin(x,z);if(d<.1)continue;
  if(Math.abs(z-bridge.z)<bridge.w/2+1.4&&x>bridge.x0-3&&x<bridge.x1+3)continue;
  const n=noise(x/11+70,z/11+70);
  // Bulrush on the margins, floating mats behind it, open water in the middle.
  if(d<.75&&n>.60&&rnd()<.62)D('Juncal',x,0,z,rnd()*6.28,1.05,.9+rnd()*.5,1.05);
  else if(d>.14&&n<.44&&rnd()<.5&&open(x,z,rnd))D('Camalote',x,-.10,z,rnd()*6.28,.8+rnd()*.6,1,.8+rnd()*.6);
 }
 for(const [x,z] of [[-196,-60],[-160,-150],[-188,-140],[206,-212],[184,-200],[-57,-180],[146,-150],[-240,-182]].map(p=>spot(...p)))D('Yacare',x,-.13,z,rnd()*6.28);
}
// Everything rooted in the ground follows it down. Trees do not grow in open
// water, and neither does anything in the floor of a trench.
const rooted=/^(Frontier_|Palma|Tacuru|Pajonal|Lapacho|Juncal)/,limit={Palma:.42,Frontier_Tree:.24,Lapacho:.2,Tacuru:.1,Frontier_Shrub:.12,Frontier_Rock:.5};
export function settle(decor,items,solids){
 const gone=new Set();
 for(let i=decor.length-1;i>=0;i--){
  const v=decor[i];if(!rooted.test(v[0])||v[2]>.05)continue;const d=basin(v[1],v[3]);
  if(trench(v[1],v[3])||d>.1&&midstream(v[1],v[3])||d>(limit[v[0]]??2)){decor.splice(i,1);gone.add(v[1]+','+v[3]);continue}
  if(d)v[2]-=d;
 }
 for(const list of [items,solids])for(let i=list.length-1;i>=0;i--)if(list[i].hidden&&gone.has(list[i].x+','+list[i].z))list.splice(i,1);
}
