// What every building is for. Each has a trade, and its furniture follows from
// it: bunks in a row where the troop sleeps, a stove and a table where a family
// ate, benches and vices in a workshop. Pure placement: nothing stands in front
// of a door, a window or a stair, and nobody is ever walled in.
import {built,stairs,openings} from './buildings.js?v=161';
import {spot} from './layout.js?v=161';
import {mouthAt} from './under.js?v=161';
// [width along the wall, depth, height]. The back is against the wall.
export const sizes={
 cama:[1,2.05,.6],litera:[1,2.05,1.72],catre:[.8,1.95,.45],camilla:[1.3,2.05,1.0],baul:[.85,.5,.5],ropero:[1.15,.58,1.95],
 comedor:[1.55,2.0,.8],cocina:[1.0,.7,.95],aparador:[1.3,.46,1.85],lavatorio:[.6,.5,1.0],costura:[.95,1.05,1.05],sillon:[.75,.8,1.0],
 taquilla:[1.0,.52,1.88],armero:[1.45,.5,1.55],municion:[1.3,.8,.95],escritorio:[1.4,1.35,.8],archivo:[1.0,.55,1.35],mapas:[2.0,1.15,.92],radio:[1.25,.95,1.35],
 botiquin:[1.0,.42,1.75],mesada:[2.6,1.95,.8],fogon:[1.42,.78,1.1],bolsas:[1.3,.85,.95],barriles:[1.35,.68,.95],estante:[1.48,.46,1.85],
 taller:[1.9,.75,1.0],motor:[1.1,.9,1.05],gomas:[.8,.8,.95],pallet:[1.35,1.15,1.3],fardos:[1.7,1.0,1.35],monturas:[1.4,.62,1.15],
 sierra:[2.3,1.15,1.0],tablas:[2.6,.8,.85],molino:[1.9,1.6,2.4],remos:[1.6,.45,1.95],redes:[1.4,.5,1.7],mostrador:[1.9,.65,1.08],horno:[1.45,1.45,1.6],banco:[1.58,.45,.85],requisa:[1.9,1.2,1.5],
 bote:[2.0,5.2,1.6],banco_motor:[1.5,1.3,1.75],banco_sierra:[1.7,5.2,1.4],tolva:[2.2,2.2,3.2],parva:[3.4,2.0,2.35],parva_bolsas:[2.6,1.7,1.45],estanteria:[3.0,1.0,2.55],maquina:[1.9,1.05,1.45],carro:[1.7,3.0,1.2]};
// On the wall and on the floor: no body.
export const flat={cuadro:[.7,1.55],mapa:[1.3,1.45],repisa:[.9,1.6],herramientas:[1.4,1.45],perchero:[.9,1.55],pizarra:[1.5,1.4],calendario:[.4,1.5]};
// A room is a list of [piece, side, how many]. "fondo" is the wall across from
// the door, "frente" the one with it, "lados" both ends, "medio" the middle.
const R=(...l)=>l;
export const trades={
 casa:R(['cocina','lados',1],['aparador','lados',1],['comedor','medio',1],['cama','fondo',1],['baul','fondo',1],['ropero','fondo',1],['lavatorio','frente',1],['cuadro','fondo',1],['repisa','lados',1],['calendario','frente',1]),
 familia:R(['cocina','lados',1],['mesada','medio',1],['aparador','fondo',1],['bolsas','fondo',1],['lavatorio','lados',1],['sillon','frente',1],['perchero','frente',1],['repisa','fondo',1],['calendario','lados',1]),
 dormitorio:R(['cama','fondo',2],['cama','lados',1],['ropero','fondo',1],['baul','lados',2],['costura','frente',1],['lavatorio','frente',1],['cuadro','fondo',2],['perchero','frente',1]),
 costurera:R(['costura','frente',2],['cama','fondo',1],['ropero','fondo',1],['comedor','medio',1],['cocina','lados',1],['estante','lados',1],['baul','lados',1],['cuadro','fondo',1]),
 pescador:R(['redes','fondo',1],['remos','fondo',1],['cama','fondo',1],['cocina','lados',1],['comedor','medio',1],['barriles','lados',1],['baul','frente',1],['repisa','lados',1]),
 puestero:R(['catre','fondo',3],['cocina','lados',1],['comedor','medio',1],['monturas','lados',1],['perchero','frente',1],['baul','frente',1]),
 cuadra:R(['litera','fondo',6],['litera','frente',3],['taquilla','lados',2],['taquilla','frente',2],['comedor','medio',1],['baul','frente',2],['perchero','frente',1],['calendario','lados',1]),
 rancho:R(['fogon','fondo',2],['bolsas','fondo',1],['estante','fondo',1],['mesada','medio',3],['barriles','lados',1],['estante','lados',1],['pizarra','frente',1],['calendario','lados',1]),
 oficina:R(['escritorio','fondo',2],['archivo','fondo',2],['banco','frente',2],['mapa','fondo',1],['archivo','lados',1],['escritorio','lados',1],['perchero','frente',1],['calendario','lados',1]),
 mando:R(['mapas','medio',1],['radio','fondo',1],['escritorio','fondo',1],['archivo','fondo',2],['mapa','fondo',2],['banco','frente',1],['armero','lados',1],['pizarra','frente',1],['cama','lados',1]),
 arsenal:R(['armero','fondo',3],['armero','lados',2],['municion','lados',2],['municion','frente',2],['estante','fondo',1],['escritorio','frente',1],['pizarra','fondo',1]),
 enfermeria:R(['camilla','fondo',3],['botiquin','fondo',2],['escritorio','frente',1],['botiquin','lados',1],['lavatorio','lados',1],['banco','frente',2],['calendario','frente',1]),
 panaderia:R(['horno','lados',1],['mostrador','medio',1],['bolsas','fondo',2],['estante','lados',2],['fogon','fondo',1],['bolsas','lados',1],['pizarra','frente',1]),
 almacen:R(['mostrador','medio',1],['estante','fondo',3],['bolsas','lados',1],['barriles','lados',1],['estante','lados',2],['bolsas','frente',1],['pizarra','fondo',1]),
 correo:R(['mostrador','medio',1],['estante','fondo',2],['archivo','fondo',2],['escritorio','lados',1],['banco','frente',2],['mapa','fondo',1],['calendario','frente',1]),
 fonda:R(['mesada','medio',2],['fogon','fondo',1],['mostrador','fondo',1],['estante','fondo',1],['barriles','lados',1],['banco','frente',1],['cuadro','lados',2]),
 carpintero:R(['taller','fondo',1],['estante','fondo',1],['cama','fondo',1],['cocina','lados',1],['comedor','medio',1],['ropero','lados',1],['herramientas','fondo',1]),
 garaje:R(['banco_motor','centro',1],['estanteria','centro',1],['maquina','centro',1],['taller','lados',2],['taller','fondo',2],['herramientas','fondo',2],['gomas','fondo',2],['motor','frente',2],['barriles','lados',2],['estante','lados',2],['gomas','frente',1],['herramientas','lados',2]),
 deposito:R(['estanteria','centro',4],['pallet','centro',3],['pallet','lados',6],['barriles','fondo',2],['pallet','fondo',2],['pallet','frente',2],['bolsas','frente',2],['estante','lados',2],['escritorio','frente',1],['pizarra','frente',1]),
 saqueo:R(['estanteria','centro',2],['requisa','centro',3],['carro','centro',1],['requisa','lados',5],['requisa','fondo',2],['ropero','fondo',1],['costura','frente',1],['aparador','lados',1],['requisa','frente',1],['escritorio','frente',1],['pizarra','frente',1]),
 galpon:R(['parva','centro',3],['carro','centro',1],['fardos','fondo',2],['fardos','lados',4],['monturas','lados',2],['bolsas','lados',2],['barriles','frente',1],['taller','frente',1],['herramientas','lados',1],['bolsas','frente',1]),
 aserradero:R(['banco_sierra','centro',2],['tablas','centro',3],['maquina','centro',1],['sierra','lados',2],['tablas','lados',4],['tablas','fondo',2],['taller','frente',1],['barriles','frente',1],['herramientas','lados',1],['herramientas','fondo',1]),
 arrocera:R(['tolva','centro',2],['parva_bolsas','centro',3],['maquina','centro',1],['molino','lados',2],['bolsas','lados',5],['pallet','lados',2],['bolsas','fondo',2],['barriles','frente',1],['taller','frente',1],['pizarra','frente',1]),
 astillero:R(['bote','centro',2],['banco_sierra','centro',1],['maquina','centro',1],['taller','lados',2],['remos','fondo',2],['tablas','lados',3],['redes','fondo',1],['motor','frente',2],['barriles','frente',1],['herramientas','lados',2]),
 lanchas:R(['bote','centro',2],['banco_motor','centro',1],['estanteria','centro',1],['motor','lados',2],['remos','fondo',2],['barriles','lados',2],['taller','lados',1],['redes','fondo',1],['pallet','frente',2],['estante','lados',1],['herramientas','lados',1]),
 estacion:R(['mostrador','medio',1],['banco','fondo',2],['banco','frente',2],['archivo','lados',1],['pizarra','fondo',1],['calendario','lados',1])
};
// [x, z, ground floor, upper floor, what the board over the door says].
const north=[
 [-11,-122.5,'familia'],[13,-122.5,'oficina','mando','MUNICIPALIDAD'],[-27,-122.5,'panaderia','','PANADERÍA'],[29,-122.5,'correo','','CORREO'],
 [-28,-137.5,'almacen','dormitorio','ALMACÉN GENERAL'],[28,-137.5,'enfermeria','dormitorio','SALA DE AUXILIOS'],[-28,-164,'familia','cuadra'],[28,-164,'carpintero','','CARPINTERÍA'],[-29,-180,'costurera'],[29,-180,'fonda','dormitorio','FONDA'],
 [-114.5,-121,'cuadra','','CUADRA 1'],[-114.5,-143.5,'cuadra','','CUADRA 2'],[-85,-126,'oficina','mando','COMANDANCIA'],[-111,-170,'garaje','','TALLER'],[-85,-175,'rancho','cuadra','RANCHO DE TROPA'],
 [115,-130,'deposito','','DEPÓSITO 1'],[84,-130,'garaje','','TALLER DE GRÚAS'],[85,-176,'saqueo','','REQUISA'],
 [-115,-30,'galpon'],[-97,-14,'familia','dormitorio'],[-119,-6,'puestero'],
 [107,-10,'familia','dormitorio'],[121,-10,'costurera'],[112,-29,'casa','cuadra'],[124,-29,'pescador'],[108,-54,'carpintero'],[121.5,-54.5,'casa'],[91,-66,'garaje','','MECÁNICO'],
 [0,-216,'arsenal','mando','DEPÓSITO DE ARMAS'],
 [-247,-79,'pescador'],[-230,-79,'casa'],[-247,-101.5,'costurera'],[-230,-101.5,'pescador'],[-246,-118.5,'fonda','dormitorio'],[-229,-118.5,'casa'],
 [199,-57,'familia'],[187,-42,'galpon'],[185,-143,'oficina','cuadra','DESTACAMENTO'],[205,-145,'lanchas','','LANCHAS'],
 [0,9.2,'estacion','dormitorio'],[-15,11,'casa'],[15,11,'almacen'],[-13,-13,'deposito'],[13,-13,'casa'],[15,-32,'fonda','dormitorio']].map(([x,z,...r])=>[...spot(x,z),...r]);
const south=[[-150,84,'aserradero'],[-129,108,'oficina','dormitorio','ADMINISTRACIÓN'],[-154,114,'puestero'],[177,92,'arrocera','','MOLINO'],[147,105,'oficina','dormitorio','ADMINISTRACIÓN'],[149,66,'rancho','','COMEDOR'],
 [-1,180,'astillero'],[-2,205,'oficina','cuadra','CAPITANÍA'],[41,211,'pescador'],[193,229,'pescador']];
export const roster=[...north,...south];
export const tradeOf=(b,f=0)=>{const r=roster.find(q=>Math.abs(q[0]-b.x)<.6&&Math.abs(q[1]-b.z)<.6);return r?.[2+f]||''};
export const boardOf=b=>roster.find(q=>Math.abs(q[0]-b.x)<.6&&Math.abs(q[1]-b.z)<.6)?.[4]||'';
const G=.25,BODY=.42;
// Lays out one storey. Returns what was put: {kind,x,y,z,yaw,box?}.
export function furnish(b,f,trade,solids,keep=[]){
 const list=trades[trade],out=[];if(!list)return out;
 const H=3,y=f*H+(f?0:.06),t=.18,x0=b.x-b.w/2+t,x1=b.x+b.w/2-t,z0=b.z-b.d/2+t,z1=b.z+b.d/2-t,front=b.front||1,tall=b.hall&&!f?2.7:2.7;
 const near=solids.filter(s=>s.x+s.w/2>x0-.5&&s.x-s.w/2<x1+.5&&s.z+s.d/2>z0-.5&&s.z-s.d/2<z1+.5&&!s.leaf),body=near.filter(s=>s.y+s.h/2>y+.32&&s.y-s.h/2<y+1.7);
 const bar=[],goals=[],door=(x,z,hor,s,w)=>{bar.push(hor?[x-w/2-.15,x+w/2+.15,Math.min(z,z-s*1.5),Math.max(z,z-s*1.5)]:[Math.min(x,x-s*1.5),Math.max(x,x-s*1.5),z-w/2-.15,z+w/2+.15]);goals.push(hor?[x,z-s*.75]:[x-s*.75,z])};
 if(!f){if(b.hall){bar.push([b.x-b.gate/2+.2,b.x+b.gate/2-.2,z0,z1]);goals.push([b.x,z0+.8],[b.x,z1-.8]);door(x1,b.z+b.d*.27,false,1,1.4);if(b.gallery)bar.push([x0+2.7,x0+3.2+4.8,z1-2.7,z1-.8],[x0+7.4,x0+9,z1-2.7,z1])}
  else{const c=b.x+(b.doorAt||0);door(c,front>0?z1:z0,true,front,1.35);if(b.back){door(c,front>0?z0:z1,true,-front,1.35);bar.push([c-.72,c+.72,z0,z1])}if(b.side)door(x1,b.z,false,1,1.35)}}
 else if(b.balcony)for(const k of [-.3,0,.3])door(b.x+k*b.w,front>0?z1:z0,true,front,1.2);
 // The way through the wall of a house with two rooms.
 if(b.rooms){const x=b.x+(f%2?-1:1)*b.w*.17,z=b.z+b.d*.12;bar.push([x-1.3,x+1.3,z-.8,z+.8]);goals.push([x-.7,z],[x+.7,z])}
 for(const s of stairs.values()){if(s.ladder||Math.abs((s.box[0]+s.box[1])/2-b.x)>.6||Math.abs((s.box[2]+s.box[3])/2-b.z)>.6)continue;if(s.y0===f*H){bar.push([s.x-.72,s.x+.72,s.top-.3,s.foot+.75],[s.x-(b.x<s.x?2:.7),s.x+(b.x>s.x?2:.7),s.foot-.75,s.foot+.75]);goals.push([s.x,s.foot+.3])}if(s.y1===f*H){bar.push([s.x-(b.x<s.x?2.1:.8),s.x+(b.x>s.x?2.1:.8),s.top-1.2,s.top+.6],[s.x-.8,s.x+.8,s.top-1.2,s.foot+.3]);goals.push([s.x,s.top-.35])}}
 for(const [x,z,sill,hor] of openings.values())if(sill>y+.4&&sill<y+2&&x>x0-.4&&x<x1+.4&&z>z0-.4&&z<z1+.4){if(hor){const s=z>b.z?1:-1;bar.push([x-.6,x+.6,s>0?z1-1.05:z0,s>0?z1:z0+1.05])}else{const s=x>b.x?1:-1;bar.push([s>0?x1-1.05:x0,s>0?x1:x0+1.05,z-.6,z+.6])}}
 for(const [x,z,k=0] of keep)if(Math.abs(k-f*H)<1.2&&x>x0&&x<x1&&z>z0&&z<z1){bar.push([x-.55,x+.55,z-.55,z+.55]);goals.push([x,z])}
 // Where a body can stand, in squares of thirty centimetres.
 const nx=Math.max(1,Math.floor((x1-x0)/G)),nz=Math.max(1,Math.floor((z1-z0)/G)),grid=new Uint8Array(nx*nz),mark=(g,a,c,e,h)=>{for(let j=Math.max(0,Math.ceil((e-BODY-z0)/G-.5));j<nz&&z0+(j+.5)*G<h+BODY;j++)for(let i=Math.max(0,Math.ceil((a-BODY-x0)/G-.5));i<nx&&x0+(i+.5)*G<c+BODY;i++)g[j*nx+i]=1};
 for(const s of body)mark(grid,s.x-s.w/2,s.x+s.w/2,s.z-s.d/2,s.z+s.d/2);
 const cell=([x,z])=>Math.min(nz-1,Math.max(0,Math.floor((z-z0)/G)))*nx+Math.min(nx-1,Math.max(0,Math.floor((x-x0)/G)));
 const flood=(g,from)=>{const seen=new Uint8Array(nx*nz);if(g[from])return {seen,n:0};const l=[from];seen[from]=1;let n=1;while(l.length){const c=l.pop(),i=c%nx;for(const d of [i>0?c-1:-1,i<nx-1?c+1:-1,c-nx,c+nx])if(d>=0&&d<nx*nz&&!g[d]&&!seen[d]){seen[d]=1;n++;l.push(d)}}return {seen,n}};
 const free=g=>g.reduce((n,v)=>n+!v,0);
 // What could be reached from each point must still be reached from it.
 const spots=[...new Set(goals.map(cell).filter(c=>!grid[c]))],groups=[];for(const c of spots){if(groups.some(q=>q.has.includes(c)))continue;const r=flood(grid,c);groups.push({from:c,has:spots.filter(k=>r.seen[k]),n:r.n})}
 let now=grid;const total=groups.reduce((n,q)=>n+q.n,0),lost=free(grid)-total;
 // Soldiers find their way by whole metres: those points stay joined as well.
 const ax=Math.ceil(x0-1.6),az=Math.ceil(z0-1.6),mx=Math.floor(x1+1.6)-ax+1,mz=Math.floor(z1+1.6)-az+1,metre=new Uint8Array(mx*mz);
 const cross=(g,a,c,e,h)=>{for(let z=Math.max(az,Math.ceil(e-.43));z<=Math.min(az+mz-1,h+.43);z++)for(let x=Math.max(ax,Math.ceil(a-.43));x<=Math.min(ax+mx-1,c+.43);x++)g[(z-az)*mx+x-ax]=1};
 if(!f){for(const s of solids)if(s.y+s.h/2>.44&&s.y-s.h/2<1.77&&!s.leaf&&s.x+s.w/2>ax-1&&s.x-s.w/2<ax+mx&&s.z+s.d/2>az-1&&s.z-s.d/2<az+mz)cross(metre,s.x-s.w/2,s.x+s.w/2,s.z-s.d/2,s.z+s.d/2);
  for(const s of solids)if(s.leaf){const X=s.leaf.hor?.8:.56,Z=s.leaf.hor?.56:.8;for(let z=Math.ceil(s.z-Z);z<=s.z+Z;z++)for(let x=Math.ceil(s.x-X);x<=s.x+X;x++)if(x>=ax&&x<ax+mx&&z>=az&&z<az+mz)metre[(z-az)*mx+x-ax]=1}}
 const pieces=g=>{const seen=new Uint8Array(mx*mz);let n=0;for(let c=0;c<mx*mz;c++){if(g[c]||seen[c])continue;n++;const l=[c];seen[c]=1;while(l.length){const k=l.pop(),i=k%mx;for(const d of [i>0?k-1:-1,i<mx-1?k+1:-1,k-mx,k+mx])if(d>=0&&d<mx*mz&&!g[d]&&!seen[d]){seen[d]=1;l.push(d)}}}return n};
 let walk=metre;const whole=f?0:pieces(metre);
 const solid=(x,Y,z)=>near.some(s=>Math.abs(x-s.x)<=s.w/2+.02&&Math.abs(z-s.z)<=s.d/2+.02&&Math.abs(Y-s.y)<=s.h/2);
 // yaw as the scenery uses it: the piece looks along (sin, cos).
 function put(kind,x,z,yaw,gap=.03){
  const S=sizes[kind],s=Math.abs(Math.sin(yaw))>.5,w=(s?S[1]:S[0])/2,d=(s?S[0]:S[1])/2,A=[x-w,x+w,z-d,z+d];
  if(A[0]<x0-.02||A[1]>x1+.02||A[2]<z0-.02||A[3]>z1+.02||bar.some(q=>A[0]<q[1]&&A[1]>q[0]&&A[2]<q[3]&&A[3]>q[2])||out.some(o=>o.box&&Math.abs(o.x-x)<w+o.box[0]/2+gap&&Math.abs(o.z-z)<d+o.box[2]/2+gap))return false;
  if(near.some(q=>q.y+q.h/2>y+.03&&q.y-q.h/2<y+S[2]+.02&&Math.abs(q.x-x)<w+q.w/2-.02&&Math.abs(q.z-z)<d+q.d/2-.02))return false;
  for(const a of [-w*.7,0,w*.7])for(const c of [-d*.7,0,d*.7])if(mouthAt(x+a,z+c,.9))return false;
  const g=now.slice();mark(g,...A);let n=0;for(const q of groups){const r=flood(g,q.from);if(q.has.some(c=>!r.seen[c]))return false;n+=r.n}if(groups.length&&free(g)-n>lost+10)return false;
  if(!f){const m=walk.slice();cross(m,...A);if(pieces(m)>whole)return false;walk=m}
  now=g;out.push({kind,x,y,z,yaw,box:[w*2,S[2],d*2]});return true;
 }
 // A wall: [fixed, from, to, runs along x, side it stands on].
 const N=[z0,x0,x1,true,-1],S=[z1,x0,x1,true,1],W=[x0,z0,z1,false,-1],E=[x1,z0,z1,false,1],sides={fondo:[front>0?N:S],frente:[front>0?S:N],lados:[W,E]};
 function along(kind,[fix,a,c,hor,s],turn){
  const isFlat=!!flat[kind],[w,dep]=isFlat?flat[kind]:sizes[kind],yaw=hor?(s<0?0:Math.PI):(s<0?Math.PI/2:-Math.PI/2),L=c-a-w,n=Math.max(1,Math.floor(L/.05));if(L<0)return false;
  for(let i=0;i<=n;i++){
   const k=turn%2?n-i:i,u=a+w/2+k*L/n,at=(q,o)=>hor?[q,fix-s*o]:[fix-s*o,q];
   if(isFlat){const Y=y+dep;if(![-w/2+.05,0,w/2-.05].every(q=>solid(...((v)=>[v[0],Y,v[1]])(at(u+q,-.12)))&&!solid(...((v)=>[v[0],Y,v[1]])(at(u+q,.12)))))continue;
    const [x,z]=at(u,.03);if(out.some(o=>o.box?o.box[1]>1.2&&Math.abs(o.x-x)<o.box[0]/2+w/2&&Math.abs(o.z-z)<o.box[2]/2+w/2:Math.hypot(o.x-x,o.z-z)<w+.3))continue;out.push({kind,x,y:Y,z,yaw});return true}
   // Tall pieces need a wall behind them, not a barred window.
   if(sizes[kind][2]>1.2&&![-w*.45,0,w*.45].every(q=>{const [x,z]=at(u+q,-.12);return solid(x,y+1.6,z)}))continue;
   const [x,z]=at(u,dep/2+.02);if(put(kind,x,z,yaw))return true;
  }
  return false;
 }
 function middle(kind){
  const cx=(x0+x1)/2,cz=(z0+z1)/2,tries=[];for(let r=0;r<Math.max(b.w,b.d)/2;r+=.45)for(let i=0;i<(r?14:1);i++){const a=i/14*Math.PI*2;tries.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}
  const yaw=kind==='mostrador'?(front>0?0:Math.PI):b.w>=b.d?0:Math.PI/2;
  for(const [x,z] of tries)if(put(kind,x,z,yaw,.75))return true;for(const [x,z] of tries)if(put(kind,x,z,yaw+Math.PI/2,.75))return true;return false;
 }
 // The floor of a hall: big things in rows on both sides of the lane that runs
 // from gate to gate, long side along it, with room to walk around each one.
 let rowSide=0;
 function row(kind){
  const [W,D]=sizes[kind],yaw=W>D?Math.PI/2:0,w=Math.min(W,D),l=Math.max(W,D),lane=b.gate/2+.15;
  for(let q=0;q<2;q++){const s=(rowSide+q)%2?-1:1;
   for(let u=lane+w/2;u<b.w/2-1.2-w/2;u+=.5)for(let v=0;v<b.d/2-l/2-.4;v+=.6)for(const k of v?[-1,1]:[1])if(put(kind,b.x+s*u,b.z+k*v,s<0&&yaw?-yaw:yaw,.85)){rowSide+=q+1;return true}}
  return false;
 }
 for(const [kind,side,n] of list){if(side==='centro'){for(let i=0;i<n;i++)if(!row(kind))break;continue}let turn=0;for(let i=0;i<n;i++){if(side==='medio'){if(!middle(kind))break;continue}const ways=sides[side];let ok=false;for(let q=0;q<ways.length&&!ok;q++)ok=along(kind,ways[(i+q)%ways.length],side==='lados'?Math.floor(i/2):(kind==='litera'||kind==='cama'||kind==='catre'||kind==='camilla'?0:kind.length+i));if(!ok)break}}
 // A lamp over the middle, and in the houses a mat where the floor is bare.
 const lamps=b.w>13?[-.25,.25]:[0],bare=(x,z,w,d)=>!out.some(o=>o.box&&Math.abs(o.x-x)<w+o.box[0]/2&&Math.abs(o.z-z)<d+o.box[2]/2);
 if(b.hall)for(const k of [-.25,.25])out.push({kind:'lampara',x:b.x+b.w*.13,y:5.3,z:b.z+k*b.d,yaw:0,floor:0});
 else for(const k of lamps)for(const q of [0,.12,-.12,.24]){const x=b.x+(k+q)*b.w,Y=y+2.32;if(solid(x,y+2.9,b.z)&&!solid(x,Y,b.z)&&!body.some(s=>Math.abs(s.x-x)<s.w/2+.2&&Math.abs(s.z-b.z)<s.d/2+.2)){out.push({kind:'farol',x,y:Y,z:b.z,yaw:0,floor:y});break}}
 if(/casa|familia|dormitorio|costurera|mando/.test(trade)){let mat=null;for(let r=0;r<5&&!mat;r+=.5)for(let i=0;i<(r?10:1)&&!mat;i++){const x=b.x+Math.cos(i*.628)*r,z=b.z+Math.sin(i*.628)*r;if(x-1.1>x0&&x+1.1<x1&&z-.8>z0&&z+.8<z1&&bare(x,z,1,.7)&&!body.some(s=>Math.abs(s.x-x)<s.w/2+1&&Math.abs(s.z-z)<s.d/2+.7)&&![...stairs.values()].some(s=>!s.ladder&&s.y1===f*H&&Math.abs(s.x-x)<1.8&&z>s.top-1&&z<s.foot+1))mat={kind:'alfombra',x,y:y+.012,z,yaw:0}}if(mat)out.push(mat)}
 return out;
}
// Inside places where something is asked for (folk.js, campaign.js), and the
// windows from which somebody watches (sentries.js).
export const asked=[[128.8,-62.6],[119,-174],[-138,-174],[221,-44.6],[-262,-117],[-283,-101],[231,-56.5],[-125.2, -13.9, 3],[140.1, -120, 3],[12.8, -118.7, 3],[22.8, -140.4, 3],[-31.7, -159.9, 3]];
// By the door and under the windows of a house: a lamp, and somebody's flowers.
const homes=/^(casa|familia|costurera|pescador|puestero|panaderia|almacen|fonda|estacion|carpintero)$/;
function outsideOf(b,trade,fittings){
 if(b.hall)return;const s=b.front||1,z=b.z+s*(b.d/2+.17),yaw=s>0?0:Math.PI,c=b.x+(b.doorAt||0);
 fittings.push({kind:'farol_pared',x:c-.98,y:2.02,z,yaw,floor:0,out:true});
 if(!homes.test(trade))return;let n=0;
 for(const [x,wz,sill,hor] of openings.values())if(hor&&sill<1.2&&n<3&&Math.abs(wz-(b.z+s*b.d/2))<.2&&Math.abs(x-b.x)<b.w/2){n++;fittings.push({kind:'macetero',x,y:sill-.3,z:z+s*.03,yaw})}
}
export function populateRooms(B,solids,fittings,signs,keep){
 keep=[...keep,...asked];
 let count=0;
 for(const b of [...built])for(let f=0;f<(b.hall?1:b.floors);f++){
  const trade=tradeOf(b,f);if(!trade)continue;
  for(const o of furnish(b,f,trade,solids,keep)){fittings.push({kind:o.kind,x:o.x,y:o.y,z:o.z,yaw:o.yaw,inside:true,trade,...(o.floor!==undefined?{floor:o.floor}:{})});count++;if(o.box)B(o.x,o.y+o.box[1]/2,o.z,o.box[0]-.04,o.box[1],o.box[2]-.04,'wood',true).hidden='prop'}
 if(!f)outsideOf(b,trade,fittings);
  if(!f&&boardOf(b)){const s=b.front||1;signs.push(b.hall?[boardOf(b),b.x,4.35,b.z+s*(b.d/2+.2),s>0?0:Math.PI]:[boardOf(b),b.x+(b.doorAt||0)+(b.w>9?2.7:0),2.62,b.z+s*(b.d/2+.19),s>0?0:Math.PI])}
 }
 return count;
}
