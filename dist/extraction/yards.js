// What stands outside, by the place it is in: a stack of rounds at the fort,
// firewood by the houses, sacks at the mill. And the yard of each place, laid
// out by hand: the well, the oven, the sentry box at the gate. Pure placement.
import {zoneAt,roads} from './expanse.js?v=164';
import {spot} from './layout.js?v=164';
import {built,openings} from './buildings.js?v=164';
import {tradeOf,sizes as inside,flat} from './rooms.js?v=164';
import {basin,depthAt} from './relief.js?v=164';
import {parajeSector} from './paraje.js?v=164';
import {sheds,huts} from './sheds.js?v=164';
import {beds} from './stealth.js?v=164';
import {mouthAt} from './under.js?v=164';
import {campSites} from './camps.js?v=164';
export const LOAD=[1.55,1.22,1.35];
export const loads={pueblo:['mercado','lena'],cuartel:['cajones'],fuerte:['cajones'],puerto:['carga'],fluvial:['carga','cajones'],estancia:['fardo','lena'],casco:['fardo','lena'],colonia:['lena','mercado'],barrio:['lena','mercado'],obraje:['troncos'],arrocera:['arpillera'],astillero:['carga','troncos'],paraje:['equipaje']};
export const loadAt=(x,z)=>{const id=zoneAt(x,z)?.id||(parajeSector(x,z)?'paraje':''),l=loads[id]||['cajones','lena'];return 'bulto_'+l[Math.abs(Math.round(x*3+z*5))%l.length]};
// [width, depth, height of the body].
export const sizes={garita:[1.3,1.3,2.35],canon:[1.4,2.3,1.1],aljibe:[1.6,1.6,.95],lenera:[1.9,.8,1.15],gallinero:[2.1,1.3,1.25],carro:[1.7,3.0,1.2],horno:[1.6,1.45,1.6],banco_plaza:[1.7,.6,.85],bebedero:[1.9,.7,.55],tanque:[1.6,1.6,3.0],letrina:[1.15,1.15,2.15],redes:[1.5,.6,1.7],pallet:[1.35,1.15,1.3],barriles:[1.35,.68,.95],toneles:[1.35,.68,1.0],municion:[1.3,.8,.95],mesada:[2.6,1.95,.8],gomas:[.8,.8,.95],blanco:[.9,.5,1.8],
 bicicleta:[1.75,.5,1.05],tacho:[.62,.62,.95],macetas:[1.3,.42,.8],tendedero:[3.0,.5,1.85],remos:[1.6,.45,1.95],banco:[1.58,.45,.85],cajonada:[1.5,.8,1.15]};
const Q=Math.PI/2,P=Math.PI;
export const north={
 fuerte:[['garita',4.4,-203,P],['canon',-7.5,-210.5,P],['canon',7.5,-210.5,P],['aljibe',-14.5,-213,0],['horno',15.6,-204.6,P],['lenera',17.6,-207.4,-Q],['mesada',11.6,-213.6,0],['bebedero',-15.5,-222.5,0],['carro',13,-224,Q],['letrina',-17.6,-218,Q],['municion',-3.9,-223.4,P],['municion',4,-223.4,P]],
 cuartel:[['garita',-92.6,-116.2,0],['garita',-73.6,-155.2,-Q],['tanque',-124,-131.4,0],['letrina',-125.4,-160,Q],['letrina',-125.4,-158.2,Q],['banco_plaza',-117.6,-116,0],['banco_plaza',-111,-116,0],['lenera',-73.8,-171,-Q],['blanco',-74,-136,-Q],['blanco',-74,-138.6,-Q],['blanco',-74,-141.2,-Q],['gomas',-97.6,-172,0],['municion',-90,-133.6,P]],
 pueblo:[['tendedero',-36,-130,0],['tendedero',37,-158,0],['banco_plaza',0,-144.6,P],['banco_plaza',-6,-150,Q],['banco_plaza',6,-150,-Q],['aljibe',-20.4,-157.6,0],['horno',-35.6,-123,Q],['lenera',-35.4,-140,Q],['gallinero',-37,-177,Q],['lenera',36.2,-163,-Q],['carro',21,-130.6,.2],['gallinero',36.6,-183,-Q],['banco_plaza',-20.6,-141,Q]],
 puerto:[['garita',73.6,-145,Q],['pallet',95,-140,0],['pallet',96.8,-140,0],['barriles',126.6,-146,-Q],['banco_plaza',99,-115,0],['letrina',126.8,-184.6,-Q],['gomas',73.4,-138,0]],
 estancia:[['aljibe',-104.4,-11,0],['gallinero',-125,-13.6,Q],['horno',-88.4,-9,-Q],['lenera',-89.4,-20.4,0],['bebedero',-107,-44.6,0],['carro',-107,-19,.3],['letrina',-125.6,-1.4,Q],['banco_plaza',-100,-8.4,0]],
 barrio:[['tendedero',116,-17,0],['tendedero',118,-37,0],['gallinero',126.6,-17,-Q],['lenera',100.2,-8,Q],['horno',116.4,-60,P],['banco_plaza',99.6,-15.6,-Q],['letrina',127,-36,-Q],['lenera',104.4,-34,Q],['gomas',98.6,-64,0],['gallinero',102,-51,Q]],
 colonia:[['tendedero',-238,-71,0],['redes',-219.6,-114.6,0],['redes',-222,-114.6,0],['horno',-254.6,-90,Q],['gallinero',-255.4,-107,Q],['aljibe',-222.8,-91.6,0],['lenera',-254.8,-79,Q],['lenera',-222.6,-121,-Q],['banco_plaza',-247,-95.4,P]],
 casco:[['aljibe',190.6,-52,0],['horno',210.4,-51.4,P],['gallinero',212,-61.6,-Q],['lenera',187.6,-61,Q],['carro',178.6,-41,0],['bebedero',196.6,-39,0],['banco_plaza',203,-49.6,P]],
 fluvial:[['garita',175.8,-158.4,Q],['tanque',196.2,-135.4,0],['letrina',175.8,-172.6,Q],['banco_plaza',186.4,-151.4,P],['barriles',189,-175,P],['redes',195.4,-175,0]]};
export const south={
 obraje:[['lenera',-162.8,95,Q],['lenera',-162.8,97.4,Q],['carro',-135.4,101.4,.2],['horno',-120.6,106,-Q],['aljibe',-137.6,107,0],['bebedero',-145.6,119,0],['letrina',-163.4,119,Q]],
 arrocera:[['carro',156,86,Q],['tanque',139.4,97,0],['letrina',139,111,Q],['aljibe',156.6,68,0],['garita',138,89.4,Q]],
 astillero:[['redes',14,170.6,0],['redes',16.6,170.6,0],['lenera',49,205,-Q],['letrina',48.6,180,-Q],['tanque',-12.4,195.4,0],['banco_plaza',41,205.4,P],['aljibe',8,212,0]],
 paraje:[['gallinero',-21.6,5.4,Q],['lenera',-21.8,10.6,Q],['horno',21.6,8.4,-Q],['aljibe',7.4,-7.6,0],['lenera',21,-13,-Q]]};
// The masts: the same points as in territory.js, which cannot be read from here.
export const masts=[[0,-144],[-99,-148],[103,-156],[-101,-32],[105,-40],[0,-207],[-239,-96],[198,-47],[192,-153]].map(p=>spot(...p)).concat([[-135,97],[156,86],[20,204]]);
export function populateYards({B,solids,items,fittings,decor,keep=[]}){
 const wide=roads.filter(r=>Math.min(r[2],r[3])>=5),out=[];
 // Nothing is left on a doorstep.
 const steps=built.flatMap(b=>{const c=b.x+(b.doorAt||0),r=(b.gate||1.4)/2+.5;return [[c,b.z-b.d/2-1.3,r,1.3],[c,b.z+b.d/2+1.3,r,1.3],...(b.side||b.hall?[[b.x+b.w/2+1.2,b.z+(b.hall?b.d*.27:0),1.2,1.2]]:[])]});
 const fits=(x,z,w,d)=>!steps.some(([a,b,p,q])=>Math.abs(a-x)<p+w/2&&Math.abs(b-z)<q+d/2)&&basin(x,z)<.03&&depthAt(x,z)<.05&&!mouthAt(x,z,1.6)&&!beds.some(([a,b,p,q])=>Math.abs(a-x)<p+w/2+.3&&Math.abs(b-z)<q+d/2+.3)&&!masts.some(([a,b])=>Math.hypot(a-x,b-z)<5)&&!wide.some(([a,b,p,q])=>Math.abs(x-a)<p/2+w/2-.6&&Math.abs(z-b)<q/2+d/2-.6)&&!keep.some(([a,b,k=0])=>k<1&&Math.abs(a-x)<w/2+.9&&Math.abs(b-z)<d/2+.9)&&
  !solids.some(b=>b.y+b.h/2>.3&&b.y-b.h/2<2.6&&Math.abs(b.x-x)<(b.w+w)/2+.82&&Math.abs(b.z-z)<(b.d+d)/2+.82)&&!items.some(b=>b.roof&&b.y<5&&Math.abs(b.x-x)<(b.w+w)/2&&Math.abs(b.z-z)<(b.d+d)/2)&&!decor.some(v=>/^War_(Red|Alambre)/.test(v[0])&&Math.abs(v[1]-x)<w/2+2.2&&Math.abs(v[3]-z)<d/2+1.8);
 for(const [set,move] of [[north,spot],[south,(x,z)=>[x,z]]])for(const [place,list] of Object.entries(set))for(const [kind,a,b,yaw] of list){
  const [X,Z]=move(a,b),s=Math.abs(Math.sin(yaw))>.7,[W,D,H]=sizes[kind],w=s?D:W,d=s?W:D;let at=null;
  for(let r=0;r<=4.2&&!at;r+=.6)for(let i=0;i<(r?12:1);i++){const x=X+Math.cos(i*.5236)*r,z=Z+Math.sin(i*.5236)*r;if(fits(x,z,w,d)){at=[x,z];break}}
  if(!at)continue;fittings.push({kind,x:at[0],y:.03,z:at[1],yaw,place});B(at[0],H/2,at[1],w-.06,H,d-.06,'wood',true).hidden='prop';out.push([kind,...at]);
 }
 return out;
}
export function furnishSheds({B,solids,fittings}){
 for(const [kind,x,z,yaw] of huts){if(flat[kind]){fittings.push({kind,x,y:flat[kind][1],z,yaw});continue}const [W,D,H]=sizes[kind]||inside[kind];fittings.push({kind,x,y:.06,z,yaw});B(x,H/2+.06,z,W-.06,H,D-.04,'wood',true).hidden='prop'}
 for(const [x,z,w,d,list] of sheds){fittings.push({kind:'farol',x,y:2.12,z,yaw:0,floor:0,inside:true});const back=z-d/2+.14;let u=x-w/2+.24;for(const kind of list){const [W,D,H]=sizes[kind]||inside[kind];
  for(;u+W<x+w/2-.2;u+=.2){const X=u+W/2,Z=back+D/2+.04;if(solids.some(b=>b.y+b.h/2>.2&&b.y-b.h/2<2&&Math.abs(b.x-X)<(b.w+W)/2+.04&&Math.abs(b.z-Z)<(b.d+D)/2))continue;fittings.push({kind,x:X,y:.05,z:Z,yaw:0});B(X,H/2+.05,Z,W-.06,H,D-.04,'wood',true).hidden='prop';u+=W+.12;break}}}
}
// What each trade leaves against its own walls, outside: [piece, how many].
const L=(...l)=>l,house=L(['macetas',1],['banco',1],['lenera',1],['tacho',1],['bicicleta',1],['toneles',1]);
export const against={casa:house,familia:house,costurera:L(['macetas',2],['banco',1]),pescador:L(['redes',1],['remos',1],['toneles',1]),puestero:L(['lenera',1],['banco',1],['toneles',1]),
 cuadra:L(['tacho',1],['municion',1],['barriles',1]),rancho:L(['tacho',2],['cajonada',1],['barriles',1]),oficina:L(['bicicleta',1],['banco',1],['tacho',1]),arsenal:L(['municion',1],['cajonada',1]),enfermeria:L(['banco',1],['tacho',1],['macetas',1]),panaderia:L(['lenera',1],['cajonada',1],['bicicleta',1]),
 almacen:L(['cajonada',2],['toneles',1],['bicicleta',1]),correo:L(['bicicleta',2],['banco',1]),fonda:L(['banco',2],['toneles',1],['macetas',1]),carpintero:L(['lenera',1],['cajonada',1]),estacion:L(['banco',2],['macetas',1],['tacho',1]),
 garaje:L(['gomas',2],['barriles',2],['cajonada',1]),deposito:L(['cajonada',2],['barriles',1],['pallet',1]),saqueo:L(['cajonada',2],['tacho',1]),galpon:L(['barriles',1],['lenera',1]),aserradero:L(['lenera',2],['barriles',1]),arrocera:L(['barriles',1],['cajonada',1]),astillero:L(['remos',1],['redes',1],['barriles',1]),lanchas:L(['redes',1],['remos',1],['gomas',1])};
export function dressWalls({B,solids,items,fittings,decor,keep=[]}){
 // The street of the colony is no road, but trucks use it.
 const lanes=[...roads.filter(r=>Math.min(r[2],r[3])>=3),[-271.5,-108,5,30]],wins=[...openings.values()],out=[];
 for(const b of built){
  const trade=tradeOf(b,0),held=/^(cuartel|fuerte|puerto|fluvial)$/.test(zoneAt(b.x,b.z)?.id||''),own=Math.abs(Math.round(b.x*3+b.z*5));let list=against[trade];if(!list)continue;
  // Three things of the six a house may have, and nothing cosy where the troop is.
  if(list===house)list=[0,2,3].map(k=>house[(own+k)%6]);if(held)list=[...list.filter(([k])=>!/banco|bicicleta|macetas/.test(k)),['cajonada',1]];const s=b.front||1,x0=b.x-b.w/2-.2,x1=b.x+b.w/2+.2,z0=b.z-b.d/2-.2,z1=b.z+b.d/2+.2,c=b.x+(b.doorAt||0),half=(b.gate?b.gate+.4:1.35/2);
  // [fixed, from, to, runs along x, side it looks to]
  const F=s>0?[z1,x0,x1,true,1]:[z0,x0,x1,true,-1],K=s>0?[z0,x0,x1,true,-1]:[z1,x0,x1,true,1],E=[x1,z0,z1,false,1],W=[x0,z0,z1,false,-1],near=/^(banco|macetas|bicicleta)$/;let turn=Math.abs(Math.round(b.x+b.z*3));
  const doors=[[c,z1],[c,z0]];const sideDoor=b.side?b.z:b.hall?b.z+b.d*.27:null;
  const free=(kind,x,z,w,d,h,[fix,,,hor])=>{
   if(basin(x,z)>=.03||depthAt(x,z)>=.05||mouthAt(x,z,1.7))return false;
   if(hor&&Math.abs(x-c)<half+w/2+.75||!hor&&sideDoor!==null&&fix===x1&&Math.abs(z-sideDoor)<d/2+1.5)return false;
   if(h>.5&&fittings.some(f=>f.kind==='macetero'&&Math.abs(f.x-x)<w/2+.75&&Math.abs(f.z-z)<d/2+.75&&f.y<2.2))return false;
   if(h>.95&&wins.some(([a,q,sill,along])=>sill<2&&along===hor&&Math.abs((along?q:a)-fix)<.5&&Math.abs((along?a:q)-(along?x:z))<(along?w:d)/2+.7))return false;
   if(lanes.some(([a,q,p,r])=>Math.abs(x-a)<p/2+w/2+.9&&Math.abs(z-q)<r/2+d/2+.9)||masts.some(([a,q])=>Math.hypot(a-x,q-z)<5)||beds.some(([a,q,p,r])=>Math.abs(a-x)<p+w/2+.2&&Math.abs(q-z)<r+d/2+.2)||keep.some(([a,q,k=0])=>k<1&&Math.abs(a-x)<w/2+1&&Math.abs(q-z)<d/2+1))return false;
   if(solids.some(o=>o.y+o.h/2>.3&&o.y-o.h/2<2.4&&!(Math.abs(o.x-b.x)<b.w/2+.3&&Math.abs(o.z-b.z)<b.d/2+.3)&&Math.abs(o.x-x)<(o.w+w)/2+1.95&&Math.abs(o.z-z)<(o.d+d)/2+1.95))return false;
   if(solids.some(o=>o.y+o.h/2>.12&&o.y-o.h/2<h&&Math.abs(o.x-x)<(o.w+w)/2-.02&&Math.abs(o.z-z)<(o.d+d)/2-.02))return false;
   if(items.some(o=>o.m==='metal'&&o.h>2&&o.w<.12&&Math.abs(o.x-x)<w/2+.05&&Math.abs(o.z-z)<d/2+.08))return false;
   return !decor.some(v=>v[2]<1&&!/^(Weather_|Street_|Frontier_Grass|Urban_Weeds)/.test(v[0])&&Math.abs(v[1]-x)<w/2+.7&&Math.abs(v[3]-z)<d/2+.7);
  };
  for(const [kind,n] of list)for(let i=0;i<n;i++){
   const [W0,D,H]=sizes[kind],walls=(near.test(kind)?[F,E,W,K]:[K,W,E]).map((q,j,l)=>near.test(kind)?q:l[(j+turn)%l.length]);turn++;let ok=false;
   for(const q of walls){const [fix,a,e,hor,o]=q,L0=e-a-W0-.7;if(L0<0)continue;const steps=Math.max(1,Math.round(L0/.35));
    for(let k=0;k<=steps&&!ok;k++){const j=(k*7+turn*5)%(steps+1),u=a+.35+W0/2+L0*j/steps,v=fix+o*(D/2+.06),x=hor?u:v,z=hor?v:u,w=hor?W0:D,d=hor?D:W0;if(!free(kind,x,z,w,d,H,q))continue;
     fittings.push({kind,x,y:.03,z,yaw:hor?(o>0?0:Math.PI):o*Math.PI/2,wall:true});B(x,H/2,z,w-.06,H,d-.06,'wood',true).hidden='prop';out.push([kind,x,z]);ok=true}
    if(ok)break}
  }
  // On the wall itself: an order of the occupation by the door, a creeper behind.
  const front=(x,y,kind)=>fittings.push({kind,order:zoneAt(b.x,b.z)?.id||'',x,y,z:s>0?z1-.03:z0+.03,yaw:s>0?0:Math.PI,wall:true});
  if(held&&(b.hall||/oficina|cuadra|arsenal|rancho|saqueo/.test(trade)))fittings.push({kind:'insignia',order:zoneAt(b.x,b.z)?.id||'',x:b.hall?c+half+1.5:c-1.75,y:1.75,z:s>0?z1-.03:z0+.03,yaw:s>0?0:Math.PI,wall:true});
  if(!b.hall&&(/oficina|correo|estacion/.test(trade)||/almacen|fonda|panaderia/.test(trade)&&own%2))front(c+1.02,1.5,'bando');
  if(!b.hall&&/casa|familia|costurera|fonda|estacion|oficina|panaderia/.test(trade)&&turn%2)fittings.push({kind:'enredadera',x:turn%4<2?x1-.04:x0+.04,y:.05,z:b.z-s*b.d*.36,yaw:turn%4<2?Math.PI/2:-Math.PI/2,wall:true});
 }
 return out;
}

export function dressCamps({B,solids,items,fittings,decor,keep=[]}){
// Each piece goes where the camp was laid out for it, or as near as it fits.
 const out=[],full={...inside,...sizes};for(const c of campSites)for(const [kind,dx,dz,yaw] of c.kit){const [w0,d0,H]=full[kind],s=Math.abs(Math.sin(yaw))>.7,w=s?d0:w0,d=s?w0:d0,near=Math.max(w,d)/2;let done=false;
  for(const r of [0,.5,1,1.6,2.4,3.4])for(let i=0;i<(r?12:1)&&!done;i++){
   const x=c.x+dx+Math.sin(i*.5236)*r,z=c.z+dz+Math.cos(i*.5236)*r;if(Math.hypot(x-c.x,z-c.z)>c.r+1.2)continue;
   if(basin(x,z)>=.03||depthAt(x,z)>=.05||mouthAt(x,z,1.7)||beds.some(([p,q,m,n])=>Math.abs(p-x)<m+w/2+.3&&Math.abs(q-z)<n+d/2+.3)||roads.some(([p,q,m,n])=>Math.abs(x-p)<m/2+w/2+.4&&Math.abs(z-q)<n/2+d/2+.4)||keep.some(([p,q,k=0])=>k<1&&Math.abs(p-x)<w/2+1&&Math.abs(q-z)<d/2+1))continue;
   if(Math.hypot(c.chest[0]+c.x-x,c.chest[1]+c.z-z)<near+.7||c.fire&&Math.hypot(c.x+c.fire[0]-x,c.z+c.fire[1]-z)<near+1)continue;
   // Nobody's back is against it, and no guard has it in front of his eyes.
   if(c.posts.some(([dx,dz,[lx,lz],act])=>{const px=c.x+dx,pz=c.z+dz,L=Math.hypot(lx-dx,lz-dz)||1,u=(lx-dx)/L,v=(lz-dz)/L,k=(x-px)*u+(z-pz)*v;return Math.hypot(px-x,pz-z)<near+1||/guard|drill/.test(act)&&k>0&&k<9&&Math.abs((x-px)*v-(z-pz)*u)<near+.6}))continue;
   if(solids.some(o=>o.y+o.h/2>.12&&o.y-o.h/2<2.6&&Math.abs(o.x-x)<(o.w+w)/2+.22&&Math.abs(o.z-z)<(o.d+d)/2+.22)||items.some(o=>o.roof&&o.y<5&&Math.abs(o.x-x)<(o.w+w)/2&&Math.abs(o.z-z)<(o.d+d)/2)||decor.some(v=>v[2]<1&&!/^(Weather_|Street_|Camp_|Frontier_Grass|Urban_Weeds)/.test(v[0])&&Math.abs(v[1]-x)<w/2+.6&&Math.abs(v[3]-z)<d/2+.6))continue;
   fittings.push({kind,x,y:.03,z,yaw,camp:c.id});B(x,H/2,z,w-.06,H,d-.06,'wood',true).hidden='prop';out.push([c.id,kind,x,z]);done=true}
 }return out;
}
