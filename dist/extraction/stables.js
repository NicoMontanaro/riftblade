import {freshBond} from './bond.js?v=164';
// Where the invaders keep horses. Nobody gives him one: the first is stolen,
// and so is the next when that one dies. Better horses stand in worse places.
// Pure data and rules; horse.js moves them and horse-props.js draws them.
export const REST=900,HUSH=6.5,LOUD=4.1,EAR=36,LOOSEN=1.3;
export const stables=[
 {id:'estancia',place:'LA ESTANCIA',x:-123,z:-57,f:0,coat:'bay',names:['LUCERO','CHURRINCHE','MALACARA'],top:12,lungs:100,life:170,nerve:70,trait:'MANSO'},
 {id:'barrio',place:'BARRIO ESTE',x:145,z:-67,f:0,coat:'chestnut',names:['TIZÓN','COLORADO','FOSFORITO'],top:12.4,lungs:105,life:180,nerve:72,trait:'LIGERO'},
 {id:'casco',place:'CASCO DEL ESTERO',x:218,z:-74,f:0,coat:'grey',names:['PAMPERO','NIEBLA','PLATEADO'],top:13.1,lungs:130,life:210,nerve:78,trait:'PAREJO'},
 {id:'arrocera',place:'LA ARROCERA',x:148,z:81,f:3,coat:'dun',names:['CHAMAMÉ','GATEADO','TRIGUERO'],top:12.7,lungs:125,life:250,nerve:88,trait:'AGUANTADOR'},
 {id:'cuartel',place:'CUARTEL NORTE',x:-150,z:-129,f:0,coat:'black',names:['AZABACHE','CARANCHO','TORMENTA'],top:13.8,lungs:145,life:280,nerve:105,trait:'EL MÁS RÁPIDO'},
 // The stall next door: another kind of horse, for whoever would rather choose.
 {id:'estancia2',of:'estancia',coat:'tobiano',names:['PINTADO','TOBA','GUARANÍ'],top:12.1,lungs:150,life:160,nerve:95,trait:'CRIOLLO · NO SE CANSA',wide:1.04},
 {id:'barrio2',of:'barrio',coat:'palomino',names:['TRIGAL','RUBIO','SOLCITO'],top:13.3,lungs:95,life:145,nerve:58,trait:'VELOZ Y ASUSTADIZO',wide:.95},
 {id:'casco2',of:'casco',coat:'moteado',names:['ESTRELLERO','CHISPA','GRANIZO'],top:13.5,lungs:112,life:180,nerve:70,trait:'CORREDOR',wide:.96},
 {id:'arrocera2',of:'arrocera',coat:'rosillo',names:['QUEBRACHO','ROSILLO','ÑANDUBAY'],top:12,lungs:110,life:340,nerve:125,bags:4,trait:'DE TIRO · CARGA MÁS',wide:1.10},
 {id:'cuartel2',of:'cuartel',coat:'calzado',names:['CUATRO MEDIAS','CENTELLA','ZAINO'],top:13.3,lungs:175,life:250,nerve:92,trait:'DE GRAN ALIENTO',wide:1}
];
for(const s of stables)if(s.of){const {place,x,z,f}=stables.find(o=>o.id===s.of);Object.assign(s,{place,x,z,f,dx:-3})}
export const placeOf=id=>stableOf(id)?.of||id;
export const stableOf=id=>stables.find(s=>s.id===id);
const YAW=[0,Math.PI/2,Math.PI,-Math.PI/2];
// Local plan, front to the north, turned by quarters.
const turnTo=(f,x,z)=>f===0?[x,z]:f===1?[-z,x]:f===2?[-x,-z]:[z,-x];
export const stallOf=s=>{const [x,z]=turnTo(s.f,s.dx||0,-.15);return {x:s.x+x,z:s.z+z,yaw:YAW[s.f]}};
const num=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;
export function normalizeStuds(raw,clock=0){const o=raw&&typeof raw==='object'?raw:{};return Object.fromEntries(stables.map(s=>{const v=o[s.id]||{};return [s.id,{n:Math.round(num(v.n,0,1e4,0)),back:num(v.back,0,clock+REST,0)}]}))}
export const nameOf=(id,n)=>{const l=stableOf(id).names;return l[n%l.length]};
// A stall stands empty while he rides that horse, and for a while after.
export const waiting=w=>stables.filter(s=>w?.studs&&w.horse?.from!==s.id&&!(w.studs[s.id].back>w.clock));
export function lose(w){const h=w.horse;if(!h)return '';const s=w.studs[h.from],name=nameOf(h.from,h.n);s.n=h.n+1;s.back=w.clock+REST;w.horse=null;return name}
export function claim(w,id,at){const s=w.studs[id];if(!s||s.back>w.clock||w.horse?.from===id)return null;lose(w);return w.horse={...at,from:id,n:s.n,hp:stableOf(id).life,...freshBond()}}
export function populateStables(B,decor,signs){
 for(const s of stables){
  if(s.of)continue;const at=(x,y,z,w,h,d,m,solid=false)=>{const [a,b]=turnTo(s.f,x,z);return B(s.x+a,y,s.z+b,s.f%2?d:w,h,s.f%2?w:d,m,solid)};
  at(0,.03,.1,9,.05,5,'trail');at(0,1.25,2.45,9.1,2.5,.14,'siding',true);
  for(const q of [-1,1]){at(q*4.5,.68,.35,.12,1.35,4.2,'wood',true);at(q*4.5,1.62,.35,.10,.10,4.2,'wood');at(q*1.5,.62,1.05,.11,1.24,2.7,'wood',true);for(const x of [1.5,4.5])at(q*x,1.42,-2.3,.17,2.84,.17,'wood',true)}
  at(0,2.80,-2.3,9.3,.16,.14,'wood');for(const [shape,m,w,d] of [['slopes','corrug',9.9,5.9],['ends','siding',9.2,5]]){const r=at(0,3.10,.1,w,.76,d,m);r.shape=shape;r.along=s.f%2===0;r.roof=true}at(0,2.80,2.45,9.3,.16,.14,'wood');at(0,2.96,.1,9.9,.12,5.6,'corrug',true).hidden=true;
  // Hay in the empty stalls, a trough and a rail in front.
  for(const [x,z,y] of [[-3.7,1.85,0],[-2.5,1.9,0],[-3.1,1.85,.46],[3.6,1.85,0]])at(x,.25+y,z,1.05,.46,.62,'contSand',!y);
  at(3.2,.34,-1.6,1.7,.10,.6,'wood');for(const q of [-1,1])at(3.2,.44,-1.6+q*.28,1.7,.32,.06,'wood');at(3.2,.30,-1.6,1.7,.55,.6,'wood',true).hidden=true;at(3.2,.50,-1.6,1.6,.02,.48,'water');
  at(-3,2.46,-2.42,1.7,.5,.05,'wood');const [a,b]=turnTo(s.f,-3,-2.45);signs.push(['CABALLERIZA',s.x+a,2.46,s.z+b,[Math.PI,Math.PI/2,0,-Math.PI/2][s.f]]);
 }
}
