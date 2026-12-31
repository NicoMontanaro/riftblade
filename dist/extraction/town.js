// A freed place comes back to life. Level by level the neighbours clear what
// the war left and put up a hearth, washing, two market stalls, lights and a
// long table. This decides what stands, where it fits and at what hours it is
// used; town-props.js draws it.
import {placeSolid,liftSolid,lineClear} from './world.js?v=164';
import {nav} from './enemies.js?v=164';
import {places} from './territory.js?v=164';
import {roads} from './expanse.js?v=164';
import {district} from './district.js?v=164';
import {basin} from './relief.js?v=164';
import {riverDepth} from './river.js?v=164';
import {ID as PULPERIA} from './pulperia.js?v=164';
import {hourAt} from './weather.js?v=164';
// Half sizes of the ground each piece needs, and the boxes a body runs into:
// [x, z, w, h, d], with +z towards the mast.
export const kinds={
 fogon:{level:1,half:[2.7,2.7],box:[[-2.05,0,.42,.36,1.9],[2.05,0,.42,.36,1.9],[0,-2.05,1.9,.36,.42]]},
 ropa:{level:1,half:[2.3,.6],box:[[-2.1,0,.12,1.9,.12],[2.1,0,.12,1.9,.12]]},
 huerta:{level:2,stall:true,half:[1.6,1.7],box:[[0,.35,2.3,.92,.7],[-1.3,-.95,.1,2.2,.1],[1.3,-.95,.1,2.2,.1],[-1.3,.95,.1,2.2,.1],[1.3,.95,.1,2.2,.1]]},
 almacen:{level:3,stall:true,half:[1.6,1.7],box:[[0,.35,2.3,.92,.7],[-1.3,-.95,.1,2.2,.1],[1.3,-.95,.1,2.2,.1],[-1.3,.95,.1,2.2,.1],[1.3,.95,.1,2.2,.1]]},
 luces:{level:3,on:'fogon',half:[2.7,2.7],box:[[-2.6,-2.6,.12,2.7,.12],[2.6,-2.6,.12,2.7,.12],[-2.6,2.6,.12,2.7,.12],[2.6,2.6,.12,2.7,.12]]},
 mesa:{level:4,half:[1.5,1.3],box:[[0,0,2.5,.78,.8],[0,-.82,2.2,.48,.4],[0,.82,2.2,.48,.4]]}};
export const order=Object.keys(kinds),FLAGS=5,CLEAN={1:['War_Alambre','War_Erizo'],2:['War_Escombro','War_Barricada','War_Cubiertas','Weather_Rubble'],4:['War_Muro','War_Red','War_Crater']};
export const steps=['','Sacan los alambrados, prenden el fogón y tienden la ropa','Limpian los escombros, abre el puesto de la huerta y los chicos vuelven a la calle','Luces y guitarra en el fogón, y puesto de almacén','Rellenan los pozos, voltean los muros rotos y ponen la mesa larga','Banderines: el pueblo está de fiesta'];
const turn=(yaw,x,z)=>[x*Math.cos(yaw)-z*Math.sin(yaw),x*Math.sin(yaw)+z*Math.cos(yaw)];
// yaw is a quarter turn: 0 keeps +z, and each step turns it to the left.
export const toWorld=(q,x,z)=>{const [a,b]=turn(q.yaw,x,z);return [q.x+a,q.z+b]};
const soft=/^(Street|Frontier_Grass|Urban_Weeds|Weather_(Gravel|Cable|Crack|Stain|Paper|Leaves))/;
const rect=(q,k,m=0)=>{const [w,d]=kinds[k].half,s=Math.abs(Math.sin(q.yaw))>.5;return [q.x,q.z,(s?d:w)+m,(s?w:d)+m]};
const meet=(a,b)=>Math.abs(a[0]-b[0])<a[2]+b[2]&&Math.abs(a[1]-b[1])<a[3]+b[3];
// All around each piece there is room to walk, so none can close a way.
const WALK=1;
export function plan(data,place,reserved=[]){
 const {solids,items,decor}=data,z=place.zone,out=[],near=(b,r=34)=>Math.abs(b.x-place.x)<r+b.w/2&&Math.abs(b.z-place.z)<r+b.d/2;
 // What has been cleared by the time a piece goes up leaves its place free.
 const clears=d=>+(Object.entries(CLEAN).find(([,l])=>d[2]<.3&&l.includes(d[0]))?.[0]||9),freed=new Map();for(const d of decor)for(const b of d.own||[])freed.set(b,clears(d));
 const hard=[...solids.filter(b=>near(b)&&b.y+b.h/2>.12&&b.y-b.h/2<3),...items.filter(b=>near(b)&&b.y-b.h/2>1.2&&b.w*b.d>.6)].map(b=>[b.x,b.z,b.w/2,b.d/2,freed.get(b)??9]);
 const things=decor.filter(d=>!soft.test(d[0])&&Math.hypot(d[1]-place.x,d[3]-place.z)<38).map(d=>[d[1],d[3],.5,.5,clears(d)]);
 const keep=[...district.loot,...(data.loot||[])].map(q=>Array.isArray(q)?q:[q.x,q.z]).filter(q=>Number.isFinite(q[0])&&Math.hypot(q[0]-place.x,q[1]-place.z)<38).map(q=>[q[0],q[1],.5,.5]);
 const own=reserved.map(q=>[q[0],q[1],1.1,1.1]),mast=[place.x,place.z,2.4,2.4];
 for(const k of order){
  if(kinds[k].on){const o=out.find(o=>o.kind===kinds[k].on);if(o)out.push({...o,kind:k});continue}
  const [hw,hd]=kinds[k].half,at=kinds[k].level,spots=[];
  for(let r=5;r<=30;r+=1)for(let i=0;i<Math.round(r*4);i++){const a=i/Math.round(r*4)*Math.PI*2;spots.push([place.x+Math.cos(a)*r,place.z+Math.sin(a)*r])}
  // Off the tracks if it can be; otherwise on one, with room to go around.
  for(const strict of [true,false]){if(out.some(o=>o.kind===k))break;for(const [x,zz] of spots){
   if(x<z.minX+hw||x>z.maxX-hw||zz<z.minZ+hd||zz>z.maxZ-hd)continue;
   const dx=place.x-x,dz=place.z-zz,yaw=Math.abs(dx)>Math.abs(dz)?dx>0?-Math.PI/2:Math.PI/2:dz>0?0:Math.PI,q={kind:k,x,z:zz,yaw,place:place.id},A=rect(q,k),W=rect(q,k,WALK);
   if(meet(A,mast)||hard.some(b=>b[4]>at&&meet(W,b))||things.some(b=>b[4]>at&&meet(A,b))||keep.some(b=>meet(A,strict?b:[b[0],b[1],.1,.1]))||own.some(b=>meet(A,b))||out.some(o=>meet(W,rect(o,o.kind))))continue;
   if(strict&&roads.some(([a,b,w,d])=>meet(A,[a,b,w/2,d/2])&&Math.min(w,d)<9))continue;
   if([[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].some(([a,b])=>basin(x+a*W[2],zz+b*W[3])>.05||riverDepth(x+a*W[2],zz+b*W[3])>.05))continue;
   if(strict&&k==='fogon'&&!lineClear(solids,place.x+Math.sign(dx)*-.7,1.6,place.z,x,1.6,zz)&&r3(x,zz,place)<12)continue;
   out.push(q);break;
  }}
 }
 return out;
}
const r3=(x,z,p)=>Math.hypot(x-p.x,z-p.z);
export const boxes=q=>kinds[q.kind].box.map(([x,z,w,h,d])=>{const [a,b]=toWorld(q,x,z),s=Math.abs(Math.sin(q.yaw))>.5;return {x:a,y:h/2,z:b,w:s?d:w,h,d:s?w:d,m:'wood',ry:0,solid:true,hidden:true,town:q.place}});
// Brings what stands in a place in line with its level. Returns whether the
// still scenery changed and has to be drawn again.
export function apply(data,place,level,plans){
 const all=data.towns??={},t=all[place.id]??={level:0,built:[],gone:[]};if(t.level===level)return false;const off=[],on=[];
 t.built=t.built.filter(b=>{if(kinds[b.q.kind].level<=level)return true;off.push(...b.boxes);return false});
 for(const q of plans)if(kinds[q.kind].level<=level&&!t.built.some(b=>b.q===q)){const b={q,boxes:boxes(q)};t.built.push(b);on.push(...b.boxes)}
 const before=t.gone.length;
 t.gone=t.gone.filter(g=>{if(g.level<=level)return true;data.decor.push(g.d);on.push(...g.own);return false});let moved=t.gone.length!==before;
 for(const [n,list] of Object.entries(CLEAN))if(+n<=level)for(const d of data.decor.filter(d=>list.includes(d[0])&&d[2]<.3&&inside(place,d[1],d[3]))){data.decor.splice(data.decor.indexOf(d),1);const own=d.own||[];t.gone.push({level:+n,d,own});off.push(...own);moved=true}
 for(const b of off)liftSolid(data.solids,b);for(const b of on)placeSolid(data.solids,b);nav.retouch(data.solids,[...off,...on]);t.level=level;return moved;
}
export const inside=(place,x,z)=>{const q=place.zone;return x>q.minX-6&&x<q.maxX+6&&z>q.minZ-6&&z<q.maxZ+6};
export const built=(data,id)=>(data.towns?.[id]?.built||[]).map(b=>b.q);
// ---- Hours
export const open=clock=>{const h=hourAt(clock);return h>=7.5&&h<18.5};
export const evening=clock=>{const h=hourAt(clock);return h>=19||h<1};
// Where people sit around the hearth, two on each log.
export function seats(q){return [[-2.05,-.5],[-2.05,.5],[2.05,-.5],[2.05,.5],[-.5,-2.05],[.5,-2.05]].map(([a,b])=>{const n=Math.hypot(a,b),u=Math.abs(a)>1?[a-Math.sign(a)*.06,b]:[a,b+.06],[x,z]=toWorld(q,...u);return {x,z,yaw:Math.atan2(...((v)=>[v[0],-v[1]])(turn(q.yaw,...(Math.abs(a)>1?[-Math.sign(a),0]:[0,1])))),top:.38,fire:true,n}})}
// The same logs in the shape the player's own seats are read from.
export const logs=q=>[['Camp_Fire',0,0],['Camp_Log',-2.05,0,1],['Camp_Log',2.05,0,1],['Camp_Log',0,-2.05,0]].map(([k,a,b,t=0])=>{const [x,z]=toWorld(q,a,b);return [k,x,.02,z,(t?Math.PI/2:0)+q.yaw,1,1,1]});
export const keeper=q=>{const [x,z]=toWorld(q,0,-.45);return {x,z,yaw:Math.atan2(...(v=>[v[0],-v[1]])(turn(q.yaw,0,1)))}};
export const counter=q=>{const [x,z]=toWorld(q,0,1.25);return {x,z}};
// ---- The fair. Little of each thing a day: it helps, it does not make rich.
export const PER_DAY=2;
export const stalls={
 huerta:{name:'Puesto de la huerta',trade:'Verduras y pescado',say:['Mandioca de hoy, tierra de anteayer. Mirá sin compromiso.','Antes esta calle era un control. Ahora discutimos el precio de la batata.','Si traés pescado, hay trato.'],deals:[
  {id:'pescado',name:'Te compran 3 pescados',give:{fish:3},get:{supplies:4}},{id:'carne',name:'Te compran 2 cortes de carne',give:{meat:2},get:{metal:4}},{id:'yuyos',name:'Yuyos y trapos limpios',give:{supplies:4},get:{meds:1}}]},
 almacen:{name:'Almacén',trade:'De todo un poco',say:['Lo que dejaron tirado, lo vendemos. Es lo justo.','Balas hay pocas. Preguntas, las menos posibles.','Fiado no. A vos, tal vez.'],deals:[
  {id:'balas',name:'Caja de balas',give:{metal:4},get:{ammo:36}},{id:'granada',name:'Granada que no explotó',give:{metal:5,circuits:1},get:{grenades:1}},{id:'cuero',name:'Te compran 2 cueros',give:{hides:2},get:{circuits:3}}]}};
const today=w=>1+Math.floor(w.clock/1800);
export function normalizeFair(w){const f=w.fair&&typeof w.fair==='object'&&!Array.isArray(w.fair)?w.fair:{},o={};for(const p of [...places,{id:PULPERIA}]){const v=f[p.id];if(!v||v.day!==today(w)||typeof v.used!=='object'||!v.used)continue;o[p.id]={day:v.day,used:Object.fromEntries(Object.entries(v.used).filter(([k,n])=>Number.isInteger(n)&&n>0).map(([k,n])=>[k,Math.min(PER_DAY,n)]))}}w.fair=o;return w}
export const left=(w,id,deal)=>{const v=w.fair?.[id];return PER_DAY-(v?.day===today(w)&&v.used[deal]||0)};
export function used(w,id,deal){const f=w.fair??={};if(f[id]?.day!==today(w))f[id]={day:today(w),used:{}};f[id].used[deal]=(f[id].used[deal]||0)+1}
export const talk=['Anoche soñé que volvían. Hoy me levanté igual.','Mirá la gente que hay. Hace un año éramos tres.','Mañana arreglo el techo. Lo digo desde el invierno.','Mi abuela contaba cuentos en este mismo lugar.','Se escuchan los grillos. Antes se escuchaban camiones.','Si sobra un mate, que venga para este lado.'];
export const lamps=(data,id)=>built(data,id).filter(q=>q.kind==='luces').flatMap(q=>[[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]].map(([a,b])=>{const [x,z]=toWorld(q,a*.5,b*.5);return [x,2.35,z]}));
