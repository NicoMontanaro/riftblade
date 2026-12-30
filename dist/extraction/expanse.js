// The outer territory: six authored places around the first frontier, joined
// by roads. Pure data and collision; no import, so any module can ask for it.
import {carAt} from './cars.js?v=153';
import {kit} from './buildings.js?v=153';
import {spot,moved,movedTools} from './layout.js?v=153';
import {southZones,southRoads,southFoes,southLoot,southExits,southPiers,southSector,populateSouth} from './south.js?v=153';
export const world={minX:-296,maxX:276,minZ:-272,maxZ:300};
export const inner={minX:-72,maxX:72,minZ:-84,maxZ:116};
export const zones=[
 {id:'pueblo',name:'PUEBLO VIEJO',x:0,z:-150,minX:-44,maxX:44,minZ:-192,maxZ:-108,level:3},
 {id:'cuartel',name:'CUARTEL NORTE',x:-100,z:-150,minX:-129,maxX:-70,minZ:-186,maxZ:-112,level:4},
 {id:'puerto',name:'PUERTO SECO',x:101,z:-150,minX:71,maxX:129,minZ:-188,maxZ:-112,level:3},
 {id:'estancia',name:'LA ESTANCIA',x:-106,z:-34,minX:-129,maxX:-82,minZ:-68,maxZ:4,level:2},
 {id:'barrio',name:'BARRIO ESTE',x:106,z:-34,minX:83,maxX:129,minZ:-72,maxZ:6,level:2},
 {id:'fuerte',name:'FUERTE DEL PASO',x:0,z:-213,minX:-26,maxX:26,minZ:-229,maxZ:-198,level:5},
 {id:'colonia',name:'COLONIA DEL AGUA',x:-239,z:-98,minX:-257,maxX:-221,minZ:-128,maxZ:-70,level:4},
 {id:'casco',name:'CASCO DEL ESTERO',x:199,z:-56,minX:174,maxX:223,minZ:-79,maxZ:-33,level:3},
 {id:'fluvial',name:'DESTACAMENTO FLUVIAL',x:195,z:-155,minX:174,maxX:217,minZ:-177,maxZ:-133,level:5}
].map(s=>{const [x,z]=spot(s.x,s.z),a=x-s.x,b=z-s.z;return {...s,x,z,minX:s.minX+a,maxX:s.maxX+a,minZ:s.minZ+b,maxZ:s.maxZ+b}}).concat(southZones);
// The quiet woods around the refuge: nothing hostile is ever sent there.
export const sheltered=(x,z)=>z>18&&z<121&&Math.abs(x)<74;
// Trenches: [x, z, width, depth, how deep]. The long side ends in ramps.
export const cuts=moved([[-16,-89.4,17,1.9,.78],[16,-89.4,17,1.9,.78],[-14.5,-195.6,16,1.9,.78],[14.5,-195.6,16,1.9,.78],[-70.4,-60,1.9,17,.78],[70.4,-62,1.9,16,.78],
 [-218.4,-78.6,1.9,13,.78],[-218.4,-101.6,1.9,13,.78],[-112,-84,17,1.9,.78],[148,-99.4,17,1.9,.78],[173,-122,1.9,15,.78]]);
// The iron bridge over the big lagoon: from, to, z, width. Its deck is level.
export const bridge={x0:-251,x1:-174,z:-90,w:5};
export const zoneAt=(x,z)=>zones.find(s=>x>=s.minX&&x<=s.maxX&&z>=s.minZ&&z<=s.maxZ)||null;
export const outside=(x,z)=>x<inner.minX||x>inner.maxX||z<inner.minZ||z>inner.maxZ;
export function outerSector(x,z){const s=zoneAt(x,z);if(s)return s.name;if(!outside(x,z))return null;if(z>24)return southSector(x,z);if(x<-166)return z<-196?'MALEZAL DEL NORTE':x<-250?'BAÑADO DEL OESTE':'LAGUNA GRANDE';if(x>166)return z<-178?'LAGUNA DEL ESTE':'ESTERO DEL ESTE';return z<-196?'PASO NORTE':z<-84||Math.abs(x)>72?(x<-50?'MONTE DEL OESTE':x>50?'MONTE DEL ESTE':'CAMINO NORTE'):x<0?'CAMPOS DEL OESTE':'LOMAS DEL ESTE'}
// Roads: [x, z, width, depth, material]. Crossings are cut, never stacked.
export const roads=[[-145,-90,59,7,'asphalt'],[-270.5,-90,39,7,'trail'],[168,-105.5,65,6,'trail'],[203.5,-98,6,122,'trail'],[0,-97,7,30,'asphalt'],[0,-214,6,48,'trail'],[-66,-98,125,7,'asphalt'],[66,-98,125,7,'asphalt'],
 [-112,-40.5,7,108,'asphalt'],[112,-40.5,7,108,'asphalt'],[-78.2,-42,60.6,5,'trail'],[78.2,-42,60.6,5,'trail'],[-87.7,18,41.6,6,'trail'],[87.7,18,41.6,6,'trail'],
 [-132,-107,7,11,'asphalt'],[132,-107,7,11,'asphalt'],[-74,-150,60,6,'trail'],[74.5,-150,61,6,'trail'],[-62,-212,5,118,'trail'],[62,-212,5,118,'trail']].filter(r=>r[2]).concat(southRoads);
export const outerFoes=moved([
 [-6,-128],[6,-134],[-21,-150],[21,-146],[-9,-160],[9,-160],[-33,-150],[33,-156],[-20,-171],[23,-172],[0,-116],
 [-98,-119],[-93,-131],[-105.5,-131],[-84,-146],[-100,-150],[-112.5,-149.4],[-86,-165],[-103,-168],[-118,-172],[-78,-150],
 [98,-119],[90,-128],[110,-130],[84,-146],[101,-147],[117,-150],[91,-163.5],[107,-171],[120,-178],
 [-92,-6],[-98,-24],[-88,-36],[-108,-50],[-95,-58],[-120,-10],
 [90,-10],[104,-20],[92,-34],[108,-37],[119,-46],[95,-56],[104,-65],
 [-8,-203],[8,-203],[-11,-214],[11,-214],[0,-223],[-3,-210],
 [-229,-86],[-242,-94],[-250,-86],[-238,-110],[-226,-110],[-252,-110],[-238.5,-124],[-234,-94],
 [186,-64],[199,-68],[212,-60],[199,-44],[178,-60],[208,-38],[190,-73],
 [180,-137],[193.5,-140],[186,-158],[200,-164],[212,-159],[178,-170],[190,-173],[193,-152],
 [-150,-90],[-136,-92],[140,-106],[160,-104],[169,-70],[169,-128],
 [-78,-70],[78,-78],[-44,-98],[44,-98],[-62,-176],[62,-190],[-62,-216]]).concat(southFoes);
// [x, z, y, relay, tier]. Upper floors and the belfry hold the best finds.
export const outerLoot=moved([
 [-26.5,-124,0],[27,-137.5,3.0,,'rare'],[-27,-166,3.0,,'rare'],[25,-165,0],[4,-184.6,0,,'rare'],[-8.7,-169.2,9,,'epic'],[14,-124,0],
 [-116,-120.6,0],[-116,-143.1,0],[-86,-126,3.0,,'epic'],[-104,-176,0],[-88,-176,3.0,,'rare'],[-126,-116.7,4.2,,'rare'],
 [118,-124,0],[105.6,-132,3.0,,'epic'],[82,-126,0],[104,-158,0],[118,-168,0,,'rare'],[85,-176,0],
 [-118,-30,0],[-120.6,-29,3.0,,'rare'],[-94,-14,3.0,,'rare'],[-90,-62,0],
 [108,-8.5,3.0,,'epic'],[113,-30,3.0,,'rare'],[106,-53,0],[94.8,-64.6,0],
 [-15,-220,0],[0,-216,3.0,,'epic'],[20.9,-214,3.6,,'rare'],[-60,-222,0],[62,-222,0],
 [-249,-80,0],[-228,-77.5,0,,'rare'],[-249,-102,0],[-228,-119,0],[-248,-119,3.0,,'epic'],[195,-57,0,,'rare'],[204,-55,0],[187,-46,0],[181,-145,3.0,,'epic'],[204,-150,0,,'rare'],[210,-172,0],[190.4,-190,0,,'rare']]).concat(southLoot);
export const outerExits=moved([[-244,-14],[222,-16],[222,-160],[-122,-98],[122,-98],[-104,14],[104,14],[-42,-222],[42,-222]]).concat(southExits);
// Tall crops where a crouched body disappears: [x, z, half width, half depth].
export const crops=moved([-3,1,5].map(k=>[-118,-57+k*1.0,8,.9]).concat([[-100,-52,1.1,9],[-96,-52,1.1,9],[-92,-48,1.1,5]]));
const near=(x,z,[a,b,w,d],pad)=>Math.abs(x-a)<w/2+pad&&Math.abs(z-b)<d/2+pad;
// Jetties: [x, z, width, depth]. Nothing takes root on their planks.
export const piers=moved([[190.4,-185,2.6,17],[196,-192.2,9,2.4],[-216.5,-111,11,2.2]]).concat(southPiers);
export const outerClear=(x,z,pad=1.5)=>!piers.some(r=>near(x,z,r,pad))&&!zones.some(s=>x>s.minX-pad&&x<s.maxX+pad&&z>s.minZ-pad&&z<s.maxZ+pad)&&!roads.some(r=>near(x,z,r,pad))&&!cuts.some(r=>near(x,z,r,pad+1.4))&&!(Math.abs(z-bridge.z)<bridge.w/2+pad+1&&x>bridge.x0-2&&x<bridge.x1+2);
export function populateExpanse(rawB,rawCover,rawDecor,rawSigns,campClear=()=>true){
 let {B,cover,decor,signs}=movedTools(rawB,rawCover,rawDecor,rawSigns);
 const K=kit(B,spot),D=(...a)=>decor.push(a),S=(...a)=>signs.push(a),ground=(x,z,w,d,m,y=.04)=>B(x,y-.02,z,w,.04,d,m);
 const solid=(x,y,z,w,h,d,m)=>B(x,y,z,w,h,d,m,true),car=(x,z,ry=0)=>{D(carAt(x,z),x,.05,z,ry);const side=Math.abs(Math.sin(ry))>.7;const b=solid(x,.72,z,side?3.9:1.75,1.4,side?1.75:3.9,'metal');b.hidden=true};
 const lamp=(x,z,ry=0)=>{D('Urban_Lamp',x,.04,z,ry);solid(x,1.6,z,.22,3.2,.22,'metal').hidden=true};
 const crate=(x,z,y=0)=>{D('SimReady_Crate',x,y,z,0,1.1,1.1,1.1);const b=solid(x,y+.55,z,1.3,1.1,1.3,'wood');b.assetFallback=true},box=(x,z,y=0,r=.3)=>D('SimReady_Box',x,y,z,r,1,1,1);
 const table=(x,z,y=0,w=1.5,d=.8)=>{solid(x,y+.76,z,w,.08,d,'wood');for(const a of [-1,1])for(const b of [-1,1])B(x+a*(w/2-.08),y+.36,z+b*(d/2-.08),.08,.72,.08,'wood');const c=solid(x,y+.38,z,w*.9,.7,d*.8,'wood');c.hidden=true};
 const bed=(x,z,y=0,ry=0)=>{const w=ry?2:.95,d=ry?.95:2;solid(x,y+.25,z,w,.3,d,'wood');B(x,y+.46,z,w-.06,.14,d-.06,'contSand');B(x-(ry?.75:0),y+.58,z-(ry?0:.75),ry?.38:.6,.1,ry?.6:.38,'cream')};
 const shelf=(x,z,y=0,side=false)=>{const w=side?.42:1.7,d=side?1.7:.42;for(const h of [.05,.6,1.15,1.7])B(x,y+h,z,w,.05,d,'wood');for(const s of [-1,1])B(x+(side?0:s*.85),y+.9,z+(side?s*.85:0),side?.42:.05,1.8,side?.05:.42,'wood');solid(x,y+.9,z,w,1.8,d,'wood').hidden=true};
 const pine=(x,z,s)=>{D('Frontier_Pine',x,0,z,x*7.1+z,s,s*(.9+.25*Math.abs(Math.sin(x+z))),s);solid(x,.9*s,z,.42*s,1.8*s,.42*s,'wood').hidden=true};
 const palm=(x,z,s)=>{D('Palma',x,0,z,x*7.1+z,s,s*(.85+.3*Math.abs(Math.sin(x+z))),s);solid(x,.9*s,z,.34*s,1.8*s,.34*s,'wood').hidden=true};
 const tree=(x,z,s)=>{D('Frontier_Tree',x,0,z,x*3.3,s,s,s);solid(x,.9*s,z,.52*s,1.8*s,.52*s,'wood').hidden=true};
 const fence=(axis,fixed,a,b)=>{for(const y of [.45,.85])B(axis==='x'?(a+b)/2:fixed,y,axis==='x'?fixed:(a+b)/2,axis==='x'?b-a:.06,.1,axis==='x'?.06:b-a,'wood');for(let k=a;k<=b+.01;k+=2)B(axis==='x'?k:fixed,.5,axis==='x'?fixed:k,.12,1,.12,'wood');solid(axis==='x'?(a+b)/2:fixed,.46,axis==='x'?fixed:(a+b)/2,axis==='x'?b-a:.1,.92,axis==='x'?.1:b-a,'wood').hidden=true};
 B=rawB;for(const [x,z,w,d,m] of roads){if(southRoads.some(r=>r[0]===x&&r[1]===z))continue;ground(x,z,w,d,m);if(m!=='asphalt')continue;const v=d>w;for(let k=-(v?d:w)/2+2;k<(v?d:w)/2-1;k+=4)B(x+(v?0:k),.046,z+(v?k:0),v?.13:1.5,.012,v?1.5:.13,'ochre')}
 B=movedTools(rawB,rawCover,rawDecor,rawSigns).B;
 // ---------------------------------------------------------------- town
 ground(0,-150,27,28,'cobble',.05);ground(0,-124,6.4,24,'cobble',.045);ground(-29,-150,31,6.4,'cobble',.045);ground(29,-150,31,6.4,'cobble',.045);ground(0,-110.5,7,3,'cobble',.045);ground(-18,-180,5,34,'trail');ground(18,-180,5,34,'trail');ground(0,-191,40,5,'trail',.036);
 for(const [x,z,w,d,o] of [
  [-11,-122.5,10,9,{floors:1,mat:'stuccoOchre'}],[13,-122.5,11,9,{floors:2,mat:'stuccoRose',side:true}],[-27,-122.5,11,9,{floors:1,mat:'stucco'}],[29,-122.5,11,9,{floors:1,mat:'stuccoBlue'}],
  [-13,-137.5,0,0],[-28,-137.5,12,9.5,{floors:2,mat:'stuccoOchre',front:-1}],[28,-137.5,12,9.5,{floors:2,mat:'stucco',front:-1}],
  [-28,-164,12,9.5,{floors:2,mat:'stuccoRose'}],[28,-164,12,9.5,{floors:1,mat:'stuccoOchre'}],[-29,-180,11,9,{floors:1,mat:'stuccoBlue',side:true}],[29,-180,11,9,{floors:2,mat:'stuccoRose'}]]){
  if(!w)continue;const b=K.building({x,z,w,d,rise:2.1,...o});
  table(x+w*.22,z-d*.22);shelf(x+w/2-1.4,z0(b)+.45);if(o.floors>1){bed(x+w/2-.9,z+d/2-1.5,3);table(x-w*.05,z-d*.3,3,1.2,.7);shelf(x+w*.1,b.z0+.45,3)}else bed(x-w/2+.8,z+d/2-1.45);
 }
 function z0(b){return b.z0}
 // Fountain and market in the square.
 for(const [dx,dz,w,d] of [[0,-2.1,4.6,.4],[0,2.1,4.6,.4],[-2.1,0,.4,3.8],[2.1,0,.4,3.8]])solid(dx,.36,-150+dz,w,.72,d,'rubble');
 B(0,.32,-150,3.8,.08,3.8,'water');solid(0,.55,-150,1.3,1.1,1.3,'rubble');D('Piramide',0,1.1,-150,0);solid(0,2.1,-150,.8,2,.8,'stone').hidden=true;
 for(const [x,z] of [[-8.5,-141],[8.5,-141],[-9,-157]]){for(const a of [-1.4,1.4])for(const b of [-.9,.9])solid(x+a,1.15,z+b,.1,2.3,.1,'wood');const r=B(x,2.36,z,3.3,.1,2.4,x<0?'contRed':'contSand');r.roof=true;table(x,z,0,2.3,.9);box(x+.6,z,.8);box(x-.7,z+.1,.8,1.1)}
 for(const [x,z] of [[-11.5,-138.5],[11.5,-138.5],[-11.5,-161],[11.5,-161]])lamp(x,z);
 for(const [x,z] of [[9,-155],[-10.5,-146]])cover(x,z);for(const [x,z] of [[-17.5,-131],[17.5,-131],[-36,-171],[37,-172],[-37,-131],[37,-130],[20,-157.5]])tree(x,z,1.05);
 car(-3.2,-131,.05);car(36,-148,Math.PI/2);
 // Church: a tall nave with pews and the stair tower beside it.
 {const x=0,z=-177,w=11,d=21,h=7,th=.45,z1=z+d/2,z2=z-d/2;B(x,.03,z,w-.3,.06,d-.3,'cobble');
  K.wall('x',z1,x-w/2-th/2,x+w/2+th/2,0,h,th,'rubble',[{c:0,w:2.4,lo:0,hi:3.3},{c:0,w:1.7,lo:4.3,hi:6}]);K.wall('x',z2,x-w/2-th/2,x+w/2+th/2,0,h,th,'rubble',[{c:-2.4,w:.8,lo:2.3,hi:5.4},{c:2.4,w:.8,lo:2.3,hi:5.4}]);
  for(const s of [-1,1])K.wall('z',x+s*w/2,z2+th/2,z1-th/2,0,h,th,'rubble',[{c:-184,w:1.4,lo:0,hi:2.4},...[-180,-176,-172].map(c=>({c,w:.9,lo:2.3,hi:5.4}))]);
  K.gable(x,z,w+th,d+th,h,3.4,'tile','rubble');
  for(let i=0;i<6;i++)for(const s of [-1,1]){const zz=-170.5-i*1.8;solid(s*2.9,.25,zz,3,.5,.45,'wood');solid(s*2.9,.6,zz+.24,3,.75,.08,'wood')}
  for(const zz of [-171,-175,-179,-183])B(0,6.6,zz,w-.4,.24,.24,'wood').roof=true;
  solid(0,.5,-185.4,2.4,1,.9,'marble');B(0,.14,-184.9,6,.2,3.2,'stone',true);
  {const top=K.tower({x:-9,z:-170,w:5.4,h:9});D('Fe_Hierro',-9,top+7.5,-170,0,1.7,1.7,1.7)}}
 S('PUEBLO VIEJO',-11,2.72,-117.8,0);
 // ------------------------------------------------------------ barracks
 ground(-99.5,-149,56,72,'gravel',.03);ground(-98,-141,7,56,'asphalt',.05);
 const X0=-127.5,X1=-71.5,Z0=-184.5,Z1=-113.5,W=(axis,f,a,b,holes)=>{K.wall(axis,f,a,b,0,2.7,.34,'concrete',holes.map(c=>({c,w:6.5,lo:0,hi:2.7,plain:true})));};
 W('x',Z1,X0,X1,[-98]);W('x',Z0,X0,X1,[-98]);W('z',X1,Z0+.2,Z1-.2,[-150]);W('z',X0,Z0+.2,Z1-.2,[]);
 for(let k=X0+1;k<X1;k+=4)if(Math.abs(k+98)>4)for(const z of [Z0,Z1])B(k,2.78,z,.5,.16,.5,'metal');
 for(const z of [-121,-143.5]){K.building({x:-114.5,z,w:16,d:6.6,mat:'stuccoGreen',trim:'metal',shutter:null,bars:true,tiles:'corrug',rise:1.3,inner:'concrete',front:1,leaf:false});for(let i=0;i<4;i++)bed(-121.1+i*3.2+(i>1?1.6:0),z-1.9);shelf(-109,z+1.7)}
 K.building({x:-85,z:-126,w:15,d:11,floors:2,mat:'concrete',trim:'metal',roof:'flat',access:true,shutter:null,bars:true,rooms:true,inner:'paving',front:-1});table(-82,-128,0,2.2,1.1);table(-85,-128,3,2.4,1.2);shelf(-79,-121.2,3);D('Landmark_RadioTower',-75.4,.03,-118.5);for(const a of [-1.2,1.2])for(const b of [-1.2,1.2])solid(-75.4+a,.95,-118.5+b,.2,1.9,.2,'metal').hidden=true;
 K.hall({x:-111,z:-170,w:22,d:19,mat:'corrug',gate:7});car(-111,-170,.3);car(-104,-164.5,Math.PI/2);crate(-119,-178);crate(-118,-163.8);
 K.building({x:-85,z:-175,w:15,d:9.5,floors:2,mat:'stuccoGreen',trim:'metal',roof:'flat',access:true,shutter:null,bars:true,inner:'paving'});for(let i=0;i<3;i++)bed(-83+i*2.2,-178.3,3);table(-84,-177);
 K.watchtower(-125.5,-117.2,-1);K.watchtower(-74.8,-181,1);K.watchtower(-124,-153.5,-1);
 for(const [x,z] of [[-101.5,-117],[-94.5,-117],[-94,-145],[-103,-150],[-90,-154],[-76,-146]])D('Camp_Sandbags',x,.03,z,0),solid(x,.46,z,2.1,.92,.62,'wood').hidden=true;
 B(-98,3.6,-160,.1,7.2,.1,'metal');for(const [x,z] of [[-88,-143],[-106,-156],[-80,-161]])cover(x,z);S('CUARTEL / 04',-90,2.05,Z1+.18,0);
 // ------------------------------------------------------------ dry port
 ground(100,-150,57,75,'asphalt',.03);
 K.hall({x:115,z:-130,w:22,d:26});K.hall({x:84,z:-130,w:20,d:18,mat:'brick'});K.hall({x:85,z:-176,w:20,d:17,mat:'corrug'});
 for(const [x,z] of [[118,-126],[110,-138],[119,-139],[88,-134],[80,-125],[89,-180],[81,-172]]){crate(x,z);box(x+1.3,z+.4)}
 [[98,-150,'z'],[98,-157,'z'],[104,-150,'z',1],[104,-164.5,'z'],[110,-150,'z'],[110,-157,'z',1],[110,-164.5,'z',1],[118,-152,'x',1],[118,-158,'x'],[118,-164,'x',1,1],[121,-172,'z'],[115,-175,'z',1],[103,-175,'x'],[103,-181,'x',1],[97,-168,'z'],[84,-154,'x',1],[84,-160,'x']].forEach(([x,z,a,two,open],i)=>{K.container(x,z,a,0,i,i===13||i===8);if(two)K.container(x,z,a,1,i+1+i%3)});
 for(const [x,z] of [[99.8,-153.6],[108.2,-153.6],[114.2,-159],[100.6,-178.2],[86.8,-157]])cover(x,z);
 for(const x of [94,113.6])for(const z of [-146,-168])solid(x,5.2,z,.5,10.4,.5,'ochre');for(const z of [-146,-168])B(103.8,10.2,z,21,.7,.6,'ochre');B(103,10.3,-157,1.6,.6,22.6,'metal');B(103,8.4,-155,.08,3.4,.08,'dark');
 for(const [a,b,f] of [[71.8,94,-112.6],[102,128.4,-112.6],[71.8,128.4,-187.4]])K.wall('x',f,a,b,0,2.4,.2,'corrug');K.wall('z',128.4,-187.3,-112.7,0,2.4,.2,'corrug');K.wall('z',71.8,-187.3,-153.4,0,2.4,.2,'corrug');K.wall('z',71.8,-146.6,-112.7,0,2.4,.2,'corrug');
 S('PUERTO SECO',115,3.4,-116.85,0);car(91,-145,Math.PI/2);car(106,-119,0);
 // ---------------------------------------------------------------- farm
 ground(-101,-16,24,26,'trail',.03);ground(-86.5,-18,14,5,'trail',.034);ground(-113,-56.5,30,18,'soil',.026);
 K.hall({x:-115,z:-30,w:15,d:20,h:5.6,mat:'siding',base:'rubble',roof:'tile',gate:3.6});crate(-110,-24);crate(-110,-36.5);for(const [x,z] of [[-118.6,-36.6],[-109.6,-31]])solid(x,.5,z,1.6,1,1.1,'straw');for(const [x,z,y] of [[-120.8,-37,3],[-120.8,-34.8,3]])solid(x,y+.5,z,1.6,1,1.1,'straw');
 K.building({x:-97,z:-14,w:13,d:9.5,floors:2,mat:'stucco',rise:2.4,rooms:false,side:true});K.building({x:-119,z:-6,w:9,d:6,mat:'siding',shutter:null,tiles:'corrug',rise:1.2});table(-95,-16.5);shelf(-92,-18.2);bed(-92.2,-10.8,3);bed(-95,-10.8,3);table(-118,-7.4);
 B(-101.5,2.82,-8.1,0,0,0,'wood').hidden=true;for(const k of [-102.6,-97,-91.4])solid(k,1.35,-7.4,.18,2.7,.18,'wood');{const r=B(-97,2.76,-8.3,13.2,.12,2.2,'siding');r.roof=true}
 for(const [x,z] of [[-104.6,-37],[-104.6,-33.4]]){D('Landmark_Tank',x,.05,z,0,1.05,1.5,1.05);solid(x,3,z,2.8,6,1.9,'metal').hidden=true;solid(x,3,z,1.9,6,2.8,'metal').hidden=true}
 fence('x',-66.8,-128,-84);fence('z',-128.4,-66,2);fence('x',2.8,-128,-92);fence('z',-83,-66,-46);fence('z',-83,-36,-24);fence('x',-46.6,-128,-104);
 for(const [x,z] of [[-90,-25],[-107,-3],[-124,-20],[-86,-3]])tree(x,z,1.15);for(const [x,z] of [[-93,-27],[-100.6,-41],[-111,-14]])cover(x,z);for(const x of [-122,-117,-112])solid(x,.6,-43,1.6,1.2,1.6,'straw');car(-88.5,-14,.2);
 // ------------------------------------------------- low houses to the east
 ground(95,-32,6.4,62,'cobble',.045);ground(110,-19.5,30,3.4,'trail',.036);ground(110,-43,30,3.4,'trail',.034);
 for(const [x,z,w,d,o] of [[107,-10,13,9,{floors:2,mat:'stuccoOchre',balcony:true}],[121,-10,10,8.5,{mat:'stucco'}],[112,-29,12,9,{floors:2,mat:'stuccoRose',balcony:true}],[124,-29,8.5,8.5,{mat:'stuccoSand',tiles:'corrug',rise:1.5}],
  [108,-54,11,8.6,{mat:'stuccoBlue'}],[121.5,-54.5,10,9,{mat:'stuccoGreen',leaf:false}],[91,-66,12,8,{mat:'brick',tiles:'corrug',rise:1.5,shutter:null,bars:true}]]){
  const b=K.building({x,z,w,d,rise:2,...o});table(x+w*.22,z-d*.2);shelf(x+w/2-1.4,b.z0+.45);
  if(o.floors>1){bed(x+w/2-.9,z+d/2-1.5,3);table(x+1.6,z-2.6,3,1.2,.7)}else{if(!o.bars)bed(x-w/2+.8,z+d/2-1.45);
   // Shaded front, as in every house of the province.
   if(!o.bars){B(x,2.62,z+d/2+1.05,w+.3,.10,2.2,'corrug').roof=true;for(const k of [-1,-.36,.36,1])solid(x+k*(w/2-.12),1.28,z+d/2+2,.15,2.56,.15,'wood');ground(x,z+d/2+1.05,w,2.1,'cobble',.035)}}}
 K.watchtower(101.2,-67.6,1);
 // Washing lines, a well and yard fences.
 for(const [x,z] of [[115.2,-46.5],[121,-19]]){for(const k of [-2,2])solid(x+k,1,z,.1,2,.1,'wood');B(x,1.9,z,4,.02,.02,'cream');for(const [k,m] of [[-1.3,'cream'],[-.3,'contBlue'],[.8,'contRed']])B(x+k,1.55,z,.7,.68,.03,m)}
 solid(102.6,.42,-39,1.5,.84,1.5,'rubble');for(const k of [-.62,.62])B(102.6+k,1.2,-39,.1,1.6,.1,'wood');B(102.6,2,-39,1.5,.1,.1,'wood');
 fence('z',128.6,-60,-6);fence('x',-61.4,104,128);
 for(const [x,z,r] of [[93,-8,0],[97,-47,Math.PI]])car(x,z,r);for(const [x,z] of [[99.8,-20.5],[99.8,-43.5]])lamp(x,z);
 for(const [x,z] of [[86.5,-12],[86.5,-34],[104,-22],[126,-20.6],[114.6,-39.6],[125,-40],[114.4,-61]])tree(x,z,1.05);palm(101,-3,1);palm(126.6,-3.4,1.1);for(const [x,z] of [[101,-26],[92,-28],[110,-45.4],[99,-60.6]])cover(x,z);
 S('BARRIO ESTE',94.2,2.66,-61.8,0);
 // ---------------------------------------------------------------- fort
 {const x0=-22,x1=22,z1=-200,z2=-227,h=3.6,t=2.2;ground(0,-213.5,42,25,'cobble',.03);
  for(const [a,b] of [[x0,-2.4],[2.4,x1]])for(const z of [z1,z2])solid((a+b)/2,h/2,z,b-a,h,t,'rubble');for(const z of [z1,z2]){solid(0,3.25,z,4.8,.7,t,'rubble');for(const s of [-1,1])B(s*2.5,1.45,z,.24,2.9,t+.2,'cream')}
  // Two weak points: a drain with a grille to the east, mended stone to the west.
  for(const [x,c,w,top] of [[x0+t/2,-208,2.4,2.5],[x1-t/2,-218,1.5,2.1]]){const a=z1-t/2,b=z2+t/2,u=c+w/2,v=c-w/2;solid(x,h/2,(a+u)/2,t,h,a-u,'rubble');solid(x,h/2,(b+v)/2,t,h,v-b,'rubble');solid(x,(h+top)/2,c,t,h-top,w,'rubble')}
  Object.assign(solid(x0+t/2,1.25,-208,t,2.5,2.4,'rubble'),{hidden:true,plug:'muro'});Object.assign(solid(21.6,1.05,-218,.16,2.1,1.5,'metal'),{hidden:true,plug:'reja'});Object.assign(solid(3.2,.5,-212.6,2.4,1,.7,'wood'),{hidden:true,plug:'armas'});
  for(const [z,s] of [[z1,1],[z2,-1]])for(let k=x0+.6;k<x1;k+=1.7)solid(k,h+.45,z+s*(t/2-.2),1,.9,.4,'rubble');
  for(const [x,s] of [[x0,-1],[x1,1]])for(let k=z2+1.6;k<z1-1;k+=1.7)solid(x+(s<0?.2:-.2),h+.45,k,.4,.9,1,'rubble');
  for(const x of [x0,x1])for(const z of [z1,z2]){solid(x,2.6,z,4.6,5.2,4.6,'rubble');const open=(x>0)===(z===z1),q=x>0?-1:1;for(const s of [-1,1])solid(x,5.6,z+s*2.2,4.8,.8,.4,'rubble');solid(x-q*2.2,5.6,z,.4,.8,4,'rubble');open?[-1,1].forEach(s=>solid(x+q*2.2,5.6,z+s*1.4,.4,.8,1.2,'rubble')):solid(x+q*2.2,5.6,z,.4,.8,4,'rubble');}
  // Two flights up to the walkway and short ones onto the corner towers.
  for(const s of [-1,1]){K.flight('z',s*(x1-t-.62),-212.5+s*3,0,12,s,1.2,'stone');
   // A landing at the head of the flight: straight on there was only air.
   const X=s*(x1-t-.62),Z=-212.5+s*(3+11.5*.46+.7);solid(X,h-.1,Z,1.3,.2,1.42,'stone');solid(X,h+.45,Z+s*.75,1.3,.9,.1,'wood');solid(X-s*.62,h+.45,Z,.1,.9,1.5,'wood');for(const k of [-1,1])B(X-s*.5,h/2-.1,Z+k*.55,.16,h-.2,.16,'wood')}
  for(const s of [-1,1]){const z=s>0?z1:z2;for(let i=0;i<5;i++)solid(s*(x1-2.3-.23-(4-i)*.46),h+(i+1)*.15+.0,z,.48,(i+1)*.3,1.2,'stone')}
  K.building({x:0,z:-216,w:11,d:10,floors:2,mat:'rubble',roof:'flat',access:true,shutter:null,bars:true,inner:'wood',side:true});table(1.5,-219);bed(3.8,-213,3);shelf(-1,-220.4);
  for(const [x,z] of [[-9,-206],[9,-206],[-12,-218],[13,-220],[-8,-222]])cover(x,z);for(const [x,z] of [[-5,-207.5],[5,-207.5]])D('Camp_Sandbags',x,.03,z,0),solid(x,.46,z,2.1,.92,.62,'wood').hidden=true;
  S('FUERTE DEL PASO',-6,2.4,z1+1.13,0);}
 // ------------------------------------------------------------------ wild
 B=rawB;cover=rawCover;decor=rawDecor;signs=rawSigns;
 let seed=90217;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const keep=[...outerFoes,...outerLoot,...outerExits],free=(x,z,pad=1.5)=>outside(x,z)&&outerClear(x,z,pad)&&campClear(x,z)&&!keep.some(([a,b])=>Math.hypot(a-x,b-z)<3.4)&&x>world.minX+1&&x<world.maxX-1&&z>world.minZ+1&&z<22;
 const at=()=>[world.minX+1+rnd()*(world.maxX-world.minX-2),world.minZ+1+rnd()*(21-world.minZ)];
 // Woods grow in patches instead of an even sprinkle.
 const woods=Array.from({length:84},()=>[...at(),7+rnd()*11]);
 for(let i=0;i<1430;i++){const [cx,cz,r]=woods[i%woods.length],a=rnd()*6.283,q=Math.sqrt(rnd())*r,x=cx+Math.cos(a)*q,z=cz+Math.sin(a)*q,s=.8+rnd()*.7;if(free(x,z,2.2))i%13===0?palm(x,z,s):tree(x,z,s)}
 // Caranday palms stand alone or in loose stands; anthills dot the pasture and
 // are the only natural cover out there.
 const stands=Array.from({length:34},()=>at());
 for(let i=0;i<440;i++){const [cx,cz]=stands[i%stands.length],a=rnd()*6.283,q=3+Math.sqrt(rnd())*17,[x,z]=i%4?[cx+Math.cos(a)*q,cz+Math.sin(a)*q]:at();if(free(x,z,1.8))palm(x,z,.8+rnd()*.5)}
 for(let i=0;i<400;i++){const [x,z]=at(),s=.75+rnd()*.7;if(!free(x,z,1.8))continue;D('Tacuru',x,0,z,rnd()*6.28,s,s,s);solid(x,.55*s,z,1.0*s,1.1*s,1.0*s,'earth').hidden=true}
 for(let i=0;i<560;i++){const [x,z]=at();if(free(x,z))D('Frontier_Shrub',x,0,z,rnd()*6.28,.6+rnd()*.7,.7+rnd()*.4,.7+rnd()*.4)}
 for(let i=0;i<11600;i++){const [x,z]=at();if(free(x,z,.6))D(i%3?'Pajonal':'Frontier_Grass',x,.018,z,rnd()*6.28,.7+rnd()*.8,.6+rnd()*.7,.7+rnd()*.8)}
 // Old walls and stopped cars give cover along the open roads.
 for(const [x,z,w,d] of [[-60,-91,6,.6],[-34,-104,.6,5],[36,-105,6,.6],[60,-90,.6,6],[-52,-140,5,.6],[55,-142,.6,5],[-54,-168,.6,6],[53,-172,6,.6],[-74,-206,6,.6],[74,-206,6,.6],[-98,-206,.6,6],[98,-208,.6,6]].map(([x,z,...r])=>[...spot(x,z),...r])){if(!campClear(x,z))continue;solid(x,.85,z,w,1.7,d,'rubble')}
 for(const [x,z,r] of [[-79.6,-60,0],[79.6,-26,Math.PI],[-28,-99.6,Math.PI/2],[24,-96.3,Math.PI/2],[1.7,-104,.05]])car(...spot(x,z),r);
 // Edge of the world: unseen walls, and massifs that explain them.
 const edge=(x,z,w,d)=>solid(x,6.5,z,w,13,d,'earth').hidden=true,{minX,maxX,minZ,maxZ}=world;
 edge((minX+maxX)/2,minZ-.5,maxX-minX+2,1);edge((minX+maxX)/2,maxZ+.5,maxX-minX+2,1);edge(minX-.5,(minZ+maxZ)/2,1,maxZ-minZ+2);edge(maxX+.5,(minZ+maxZ)/2,1,maxZ-minZ+2);
 // No hills in this province: a low line of woods closes the horizon.
 for(let x=minX-20;x<=maxX+20;x+=22){D('Monte',x,0,minZ-9-rnd()*7,rnd()*.5-.25,1,.8+rnd()*.5,1);D('Monte',x,0,maxZ+9+rnd()*7,rnd()*.5-.25,1,.8+rnd()*.5,1)}
 for(let z=minZ;z<=maxZ+8;z+=22)for(const s of [-1,1])D('Monte',(s<0?minX:maxX)+s*(9+rnd()*7),0,z,Math.PI/2+rnd()*.5-.25,1,.8+rnd()*.5,1);
 populateSouth({B:rawB,cover:rawCover,decor:rawDecor,signs:rawSigns,world,free:(x,z,pad=1.5)=>z>22.5&&!sheltered(x,z)&&outerClear(x,z,pad)&&campClear(x,z)&&!keep.some(([a,b])=>Math.hypot(a-x,b-z)<3.4)&&x>minX+1&&x<maxX-1&&z<maxZ-1});
}
