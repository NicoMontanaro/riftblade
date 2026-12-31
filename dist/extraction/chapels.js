// Chapels, the shrine of the Virgin of the Marshes, prayer, and those who come
// to destroy them. The occupiers have no quarrel with the faith: they go for
// the places where people still gather. Pure data and rules over the save.
import {kit} from './buildings.js?v=157';
import {CAMP,CHAPEL} from './safehouse.js?v=157';
const N=0,S=Math.PI;
// "pray": where he kneels and which way he looks. "spot": where the harm is done.
export const sites={
 refugio:{id:'refugio',name:'la capilla del campamento',x:CAMP.x+CHAPEL.x,z:CAMP.z+CHAPEL.z,pray:[CAMP.x+CHAPEL.x+.35,CAMP.z+CHAPEL.z+1.55,S],words:'padre'},
 iglesia:{id:'iglesia',name:'la iglesia de Pueblo Viejo',x:0,z:-177,place:'pueblo',pray:[0,-182.75,N],words:'padre'},
 roque:{id:'roque',name:'la capilla de San Roque',x:-9,z:246,w:6,d:9,h:3.6,pray:[-9,243.75,N],words:'padre',harm:'capilla',spot:[-6.9,252.1],look:[-7.6,250.6],fire:[-7.7,.05,250.95],guards:[[-12.6,253.6],[-8.6,256.2],[-3.9,250.4]]},
 gruta:{id:'gruta',name:'la gruta de la Virgen de los Esteros',x:78,z:30,pray:[78,28.15,S],words:'ave',harm:'virgen',spot:[79.35,28.55],look:[78.3,30.6],guards:[[73.1,28.4],[78.6,24.2],[82.2,28]]}
};
export const REACH=1.5,PRAY=8.5,CALM=600,AGAIN=240,WORK=42,BURN=60,NEAR=95,PAUSE=1500,FIRST=420,MEND=2400,DOUSE=4;
// The opening of two prayers everybody here knows by heart.
export const words={ave:['«Dios te salve, María, llena eres de gracia…»','«…ruega por nosotros, ahora y en la hora de nuestra muerte. Amén.»'],padre:['«Padre nuestro, que estás en el cielo…»','«…y líbranos del mal. Amén.»']};
export const threats={
 capilla:{title:'LA CAPILLA',text:'Van a prender fuego la capilla de San Roque, porque ahí se junta la gente. Llegá antes'},
 virgen:{title:'LA VIRGEN DE LOS ESTEROS',text:'Mandaron romper la imagen de la gruta, para que nadie vuelva a juntarse ahí. Llegá antes'}
};
const num=(v,a,b,d)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):d;
export function normalizeFaith(save){
 const o=save.faith&&typeof save.faith==='object'?save.faith:{},now=save.world?.clock||0,h=o.harm&&typeof o.harm==='object'?o.harm:{};
 save.faith={peace:num(o.peace,0,now+CALM,0),again:num(o.again,0,now+AGAIN,0),next:num(o.next,0,now+PAUSE,now+FIRST),turn:Math.floor(num(o.turn,0,1e6,0)),kept:Math.floor(num(o.kept,0,9999,0)),harm:Object.fromEntries(Object.values(sites).filter(s=>s.harm).map(s=>[s.id,num(h[s.id],0,now+MEND,0)]))};return save;
}
export const harmed=(save,id)=>(save.faith?.harm[id]||0)>save.world.clock;
export const atPeace=save=>(save.faith?.peace||0)>save.world.clock;
export function prayAt(p){for(const s of Object.values(sites))if(Math.hypot(s.pray[0]-p.x,s.pray[1]-p.z)<REACH&&Math.abs(p.y)<.7)return s;return null}
// Prayer steadies the hand and lifts him a little. It is not a dispenser: the
// same calm does not come twice in a row.
export function prayed(save){const f=save.faith,now=save.world.clock;f.peace=now+CALM;if(now<f.again)return 0;f.again=now+AGAIN;return 35}
// ---- Those who come to destroy
export function threat(save,p=null){
 const f=save.faith,now=save.world.clock;if(!f||now<f.next)return null;
 const l=Object.values(sites).filter(s=>s.harm&&!harmed(save,s.id));if(!l.length)return null;
 let s=l[f.turn%l.length];if(p&&l.length>1&&Math.hypot(s.x-p.x,s.z-p.z)>330)s=l.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
 return s;
}
export function settle(save,a,won){const f=save.faith;f.turn++;f.next=save.world.clock+PAUSE;if(won)f.kept++;else f.harm[a.id]=save.world.clock+MEND}
const calm=e=>!e.ai?.seen&&!(e.ai?.memory>0);
export const postOf=(s,i)=>{const [x,z]=i?s.guards[(i-1)%s.guards.length]:s.spot,[u,v]=i?[2*x-s.x,2*z-s.z]:s.look;return {x,z,yaw:Math.atan2(u-x,z-v),act:!i&&s.harm==='virgen'?'drill':'guard',phase:i}};
// One step of the threat. They only work while nobody bothers them; whoever
// falls is replaced by another, so all of them have to be dealt with.
export function tickThreat(a,p,dt,spawn){
 const s=sites[a.id],d=Math.hypot(p.x-s.x,p.z-s.z);
 if(!a.crew){if(d>NEAR)return null;const crew=spawn(s);if(!crew?.length)return null;a.crew=crew;a.time=Math.max(a.time,240);return 'arrive'}
 a.shake=Math.max(0,(a.shake||0)-dt);const up=a.crew.filter(e=>e.health>0&&!e.held),[x,z]=s.spot,doer=up.find(e=>Math.hypot(e.x-x,e.z-z)<1.6&&calm(e));a.doer=doer||null;if(doer?.attack)a.shake=Math.max(a.shake,.22);
 if(a.lit){a.fire=Math.min(1,a.fire+dt/BURN);if(a.fire>=1)return 'lost'}
 else if(!a.crew.some(e=>e.health>0))return 'won';
 if(doer&&!a.lit){
  const was=a.progress;a.progress+=dt/WORK;a.idle=0;
  if(s.harm==='capilla'){if(a.progress>=1){a.lit=true;a.fire=.12;return 'lit'}}
  else{if(a.progress>=1)return 'lost';for(const k of [.35,.7])if(was<k&&a.progress>=k){a.shake=.8;return 'crack'}}
 }else if(!doer&&!a.lit&&up.length&&up.every(calm)&&(a.idle=(a.idle||0)+dt)>7){
  a.idle=0;const e=up.slice().sort((q,r)=>Math.hypot(q.x-x,q.z-z)-Math.hypot(r.x-x,r.z-z))[0];if(e.ai){e.ai.post=postOf(s,0);e.ai.home=[x,z];e.ai.settled=false;e.rest=''}
 }
 return null;
}
export const canDouse=(a,p)=>{const s=a?.lit&&sites[a.id];return !!s&&Math.hypot(s.fire[0]-p.x,s.fire[2]-p.z)<2.4&&p.y<1};
export function douse(a){a.lit=false;a.fire=0;a.progress=0}
export const progressText=a=>!a.crew?'LLEGÁ ANTES':a.lit?'FUEGO '+Math.round(a.fire*100)+' %':a.kind==='capilla'?'POR PRENDERLA '+Math.round(a.progress*100)+' %':'IMAGEN DAÑADA '+Math.round(a.progress*100)+' %';
// ---- Bodies. Everything stands on dry open ground; what grew there is cleared.
export function populateChapels(B,decor){
 const K=kit(B),D=(...a)=>decor.push(a),solid=(x,y,z,w,h,d,m)=>B(x,y,z,w,h,d,m,true),hid=(...a)=>{solid(...a).hidden=true};
 for(const [s,r] of [[sites.roque,6.4],[sites.gruta,3.6]])for(let i=decor.length-1;i>=0;i--){const v=decor[i];if(Math.hypot(v[1]-s.x,v[3]-s.z)<r&&/Frontier|Palma|Pajonal|Juncal|Lapacho|Arbol|Reeds|Weeds|Camalote/.test(v[0]))decor.splice(i,1)}
 {const {x,z,w,d,h}=sites.roque,th=.32,z0=z-d/2,z1=z+d/2;B(x,.03,z,w-.2,.06,d-.2,'paving');B(x,.03,z1+.75,2.6,.06,1.3,'stone');
  K.wall('x',z1,x-w/2-th/2,x+w/2+th/2,0,h,th,'stucco',[{c:x,w:1.8,lo:0,hi:2.5}]);K.wall('x',z0,x-w/2-th/2,x+w/2+th/2,0,h,th,'stucco');
  for(const s of [-1,1])K.wall('z',x+s*w/2,z0+th/2,z1-th/2,0,h,th,'stucco',[-1.9,1.5].map(k=>({c:z+k,w:.7,lo:1.35,hi:2.7})));
  K.gable(x,z,w+th,d+th,h,1.9,'tile','stucco',.4);for(const k of [-2.6,0,2.6])B(x,h-.12,z+k,w-.3,.2,.2,'wood').roof=true;
  for(const s of [-1,1])for(const k of [.2,1.75]){solid(x+s*1.95,.24,z+k,1.6,.48,.4,'wood');B(x+s*1.95,.78,z+k+.22,1.6,.42,.06,'wood')}
  B(x,.10,z0+1.05,w-.3,.12,1.8,'stone');solid(x,.62,z0+.85,1.7,.94,.66,'stucco');D('Fe_Mesa',x,1.09,z0+.85);D('Fe_Crucifijo',x,1.35,z0+th/2+.01);D('Fe_Espadana',x,5.05,z1+.02);D('Fe_Flores',x-2.2,.06,z0+.75);D('Fe_Flores',x+2.2,.06,z0+.75,1.4)}
 {const {x,z}=sites.gruta;D('Fe_Gruta',x,0,z,S);hid(x,1.35,z+1.15,3.1,2.7,.7,'stone');for(const s of [-1,1])hid(x+s*1.25,1.1,z+.55,.6,2.2,1.1,'stone');hid(x,.36,z+.55,1.9,.72,.9,'stone');hid(x,.12,z-1.15,1.3,.24,.35,'wood');
  for(const s of [-1,1]){solid(x+s*2.9,.24,z-3.1,1.8,.48,.4,'wood')}}
 // The church and the chapel of the camp get theirs.
 D('Fe_Mesa',0,1.0,-185.4,0,1.3,1,1.25);D('Fe_Crucifijo',0,2.0,-187.26,0,2.1,2.1,2.1);D('Fe_Hierro',0,10.35,-166.4,0,1.5,1.5,1.5);D('Fe_Flores',-1.9,.24,-185.3,0,1.2,1.2,1.2);D('Fe_Flores',1.9,.24,-185.3,2,1.2,1.2,1.2);
 const r=sites.refugio;D('Fe_Palo',r.x,5.82,r.z-3.7);D('Fe_Crucifijo',r.x,1.25,r.z+3.51,S);
}
