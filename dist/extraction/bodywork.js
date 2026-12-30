// Car bodies: one curved skin of pressed sheet with real wheel openings, a
// glasshouse one can see through and a cabin inside. Every model has its own
// painted sheet: seams, sun-bleached roof, road dirt, chips and rust.
// Original shapes: nobody's badge or outline is copied. Front looks to -z.
import * as T from 'three';
import {toCreasedNormals} from '../vendor/BufferGeometryUtils.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const along=(k,x)=>{let i=0;while(i<k.length-2&&x>k[i+1][0])i++;const p=k[Math.max(0,i-1)],a=k[i],b=k[i+1],n=k[Math.min(k.length-1,i+2)],h=b[0]-a[0],t=clamp((x-a[0])/h),m0=i?(b[1]-p[1])/(b[0]-p[0])*h:b[1]-a[1],m1=i<k.length-2?(n[1]-a[1])/(n[0]-a[0])*h:b[1]-a[1],t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*m0+(3*t2-2*t3)*b[1]+(t3-t2)*m1};
// ---- The models
const base={W:.835,R:.325,arch:.395,Z:[-1.27,1.24],z0:-2.02,z1:2.05,sill:.27,belt:.925,wb:.725,wt:.585,roof:1.375,front:[-.86,-.36],rear:[1.34,.86],tub:[-.80,1.22],doors:[-.80,.235,1.02],post:.22,crown:.055,rust:1,
 top:[[-2.02,.735],[-1.75,.775],[-1.2,.845],[-.80,.905],[0,.925],[1.2,.925],[1.75,.885],[2.05,.835]]};
export const models={
 Urban_Car:{...base,paint:'#ab9d7a',seed:11,lamps:'square',trim:'chrome'},
 Urban_Car_B:{...base,paint:'#5d7885',seed:29,lamps:'round',trim:'chrome',wagon:true,rear:[1.96,1.70],tub:[-.80,1.86],post:.20,z1:2.06,top:[[-2.02,.735],[-1.75,.775],[-1.2,.845],[-.80,.905],[0,.925],[1.4,.925],[2.06,.915]]},
 Urban_Car_C:{...base,paint:'#6c7752',seed:47,lamps:'round',trim:'black',rust:1.8,W:.82,roof:1.40,front:[-.74,-.34],rear:[1.98,1.08],tub:[-.70,1.80],doors:[-.70,.42],post:.40,hatch:true,z0:-1.90,z1:2.02,Z:[-1.24,1.24],top:[[-1.90,.72],[-1.65,.79],[-1.2,.865],[-.70,.92],[0,.93],[1.3,.93],[2.02,.90]]},
 Urban_Pickup:{...base,paint:'#a2683a',band:'#b8ac8f',seed:63,lamps:'round',trim:'chrome',truck:true,W:.86,R:.36,arch:.44,Z:[-1.24,1.20],z0:-2.0,z1:2.06,sill:.36,belt:1.03,wb:.745,wt:.615,roof:1.505,front:[-.80,-.44],rear:[.60,.52],tub:[-.72,.60],bed:[.70,2.00],doors:[-.72,.44],post:2,top:[[-2.0,.86],[-1.7,.925],[-1.1,.985],[-.72,1.02],[0,1.03],[2.06,1.03]]},
 Urban_Pickup_B:{...base,paint:'#a3a294',seed:81,lamps:'square',trim:'black',truck:true,rust:1.5,W:.86,R:.36,arch:.44,Z:[-1.24,1.20],z0:-2.0,z1:2.06,sill:.36,belt:1.03,wb:.745,wt:.625,roof:1.52,front:[-.84,-.42],rear:[.60,.54],tub:[-.74,.60],bed:[.70,2.00],doors:[-.74,.44],post:2,top:[[-2.0,.89],[-1.7,.945],[-1.1,.995],[-.74,1.02],[0,1.03],[2.06,1.03]]}
};
// ---- Painted sheet. Three bands: the flanks, the decks seen from above, and
// nose and tail side by side.
const X=z=>(z+2.2)/4.4,SIDE=y=>.02+clamp(y/1.12)*.40,DECK=x=>.44+(x+.95)/1.9*.32,END=(x,y,tail)=>[(tail?.5:0)+.02+(x+.95)/1.9*.46,.78+clamp(y/1.12)*.21];
function livery(d,burnt){
 if(typeof document==='undefined')return {map:null,rough:null};
 const N=1024,sheet=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c.getContext('2d')},g=sheet(),q=sheet();let s=d.seed*7919;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
 const px=(z,v)=>[X(z)*N,(1-v)*N],both=(c,k,f)=>{g.fillStyle=g.strokeStyle=c;q.fillStyle=q.strokeStyle=k;f(g);f(q)},rough=v=>{const n=v*255|0;return `rgb(${n},${n},${n})`};
 g.fillStyle=burnt?'#6b5145':d.paint;g.fillRect(0,0,N,N);q.fillStyle=rough(burnt?.95:.36);q.fillRect(0,0,N,N);
 if(burnt){for(let i=0;i<2600;i++){const c=['120,66,38','146,88,52','52,44,40','96,84,76','70,48,38'][r()*5|0];g.fillStyle=`rgba(${c},.20)`;g.beginPath();g.ellipse(r()*N,r()*N,3+r()*34,3+r()*18,r()*3,0,7);g.fill()}}
 else{
  if(d.band){const [,a]=px(0,SIDE(.86)),[,b]=px(0,SIDE(.62));g.fillStyle=d.band;g.fillRect(0,a,N,b-a)}
  // Sun on roof and bonnet: the lacquer goes chalky in clouds.
  const [,t0]=px(0,DECK(.95)),[,t1]=px(0,DECK(-.95));for(let i=0;i<90;i++){const x=r()*N,y=lerp(t0,t1,r()),R=20+r()*80,a=g.createRadialGradient(x,y,0,x,y,R);a.addColorStop(0,'rgba(236,230,214,.13)');a.addColorStop(1,'rgba(236,230,214,0)');g.fillStyle=a;g.fillRect(x-R,Math.max(t0,y-R),2*R,Math.min(t1,y+R)-Math.max(t0,y-R));q.fillStyle='rgba(190,190,190,.10)';q.beginPath();q.arc(x,y,R*.7,0,7);q.fill()}
 }
 // Seams between panels: a dark gap with a lit edge.
 const line=(pts,w=2.6)=>{for(const [c,k,o] of [['rgba(255,252,240,.30)','rgba(120,120,120,.4)',1.8],['rgba(16,13,11,.88)',rough(.9),0]]){both(c,k,z=>{z.lineWidth=w;z.lineJoin='round';z.beginPath();pts.forEach(([a,b],i)=>i?z.lineTo(a+o,b+o*.6):z.moveTo(a+o,b+o*.6));z.stroke()})}};
 const D=d.doors,yb=d.sill+.07,yt=d.belt;D.forEach((z,i)=>line([px(z,SIDE(yt)),px(z+(i===D.length-1&&!d.truck?-.02:0),SIDE(.62)),px(z+(i===D.length-1&&!d.truck?-.13:0),SIDE(yb))]));line([px(D[0],SIDE(yb)),px(D[D.length-1]-(d.truck?0:.13),SIDE(yb))]);
 if(d.truck)line([px(.655,SIDE(1.1)),px(.655,SIDE(.2))],6);const hood=d.z0+.10,cowl=d.tub[0]-.07;line([px(hood,DECK(-.68)),px(cowl,DECK(-.70)),px(cowl,DECK(.70)),px(hood,DECK(.68)),px(hood,DECK(-.68))]);
 if(!d.truck&&!d.wagon&&!d.hatch)line([px(d.tub[1]+.12,DECK(-.66)),px(d.z1-.06,DECK(-.66)),px(d.z1-.06,DECK(.66)),px(d.tub[1]+.12,DECK(.66)),px(d.tub[1]+.12,DECK(-.66))]);
 const E=(x,y,t)=>{const [a,b]=END(x,y,t);return [a*N,(1-b)*N]};line([E(-.66,d.sill+.30,1),E(-.66,1.1,1),E(.66,1.1,1),E(.66,d.sill+.30,1),E(-.66,d.sill+.30,1)]);
 if(!burnt){const [a,b]=px(1.62,SIDE(.72));line([[a-15,b-13],[a+15,b-13],[a+15,b+13],[a-15,b+13],[a-15,b-13]],1.8)}
 // Dirt thrown up by the wheels, then rain that ran through it.
 const dirt=(a,b,c,e)=>{const m=g.createLinearGradient(0,b,0,a);m.addColorStop(0,`rgba(136,98,66,${c})`);m.addColorStop(.35,`rgba(146,110,78,${c*.55})`);m.addColorStop(1,'rgba(150,116,84,0)');g.fillStyle=m;g.fillRect(0,a,N,b-a);const n=q.createLinearGradient(0,b,0,a);n.addColorStop(0,`rgba(240,240,240,${c})`);n.addColorStop(1,'rgba(240,240,240,0)');q.fillStyle=n;q.fillRect(0,a,N,b-a)};
 {const [,b]=px(0,SIDE(.2)),[,a]=px(0,SIDE(.92));dirt(a,b,.95)}g.fillStyle='rgba(150,122,88,.16)';g.fillRect(0,0,N,N);{const [,b]=E(0,.2),[,a]=E(0,.80);dirt(a,b,.75)}
 for(const z of d.Z)for(let i=0;i<150;i++){const a=r()*3.14,k=d.arch+.02+r()*r()*.30,[x,y]=px(z+Math.cos(a)*k*1.1,SIDE(d.R+Math.sin(a)*k));g.fillStyle=`rgba(${120+r()*30|0},${84+r()*24|0},56,${.10+r()*.25})`;g.beginPath();g.ellipse(x,y,2+r()*9,1.5+r()*5,r()*3,0,7);g.fill()}
 for(let i=0;i<150;i++){const [x,y]=px(-2+r()*4,SIDE(.35+r()*.6)),l=14+r()*60;g.fillStyle=r()>.45?'rgba(92,64,42,.10)':'rgba(255,250,238,.08)';g.fillRect(x,y,1+r()*2.5,l)}
 for(let i=0;i<5200;i++){g.fillStyle=r()>.5?'rgba(70,52,38,.10)':'rgba(255,252,240,.09)';g.fillRect(r()*N,r()*N,1+r()*3,1+r()*2)}
 // Rust: it starts at sills, arches, seams and water traps, blisters and weeps.
 const bloom=(x,y,R)=>{const n=16+R*1.6|0;for(let i=0;i<n;i++){const a=r()*6.3,k=R*Math.sqrt(r()),e=.22*R*(1.15-k/R)+1;both(['rgba(118,62,32,.75)','rgba(148,84,44,.65)','rgba(78,42,26,.75)','rgba(168,104,60,.5)'][r()*4|0],'rgba(248,248,248,.8)',c=>{c.beginPath();c.ellipse(x+Math.cos(a)*k*1.25,y+Math.sin(a)*k,e*1.3,e,r()*3,0,7);c.fill()})}const m=g.createLinearGradient(0,y,0,y+R*4.5);m.addColorStop(0,'rgba(126,68,34,.34)');m.addColorStop(1,'rgba(126,68,34,0)');g.fillStyle=m;g.fillRect(x-R*.5,y,R,R*4.5)};
 const K=burnt?.4:d.rust;for(let i=0;i<16*K;i++){const [x,y]=px(-1.9+r()*3.8,SIDE(d.sill+.02+r()*r()*.16));bloom(x,y,3+r()*11*K**.4)}for(const z of d.Z)for(let i=0;i<7*K;i++){const a=.25+r()*2.6,[x,y]=px(z+Math.cos(a)*(d.arch+.025),SIDE(d.R+Math.sin(a)*(d.arch+.025)));bloom(x,y,3+r()*8)}
 for(let i=0;i<9*K;i++){const [x,y]=px(D[r()*D.length|0]+(r()-.5)*.05,SIDE(.4+r()*.5));bloom(x,y,2+r()*4)}for(let i=0;i<10*K;i++){const [x,y]=px(-1.9+r()*3.8,DECK((r()-.5)*1.5));bloom(x,y,2+r()*r()*13)}for(let i=0;i<9*K;i++){const [x,y]=E((r()-.5)*1.6,.35+r()*.5,r()>.5);bloom(x,y,2+r()*6)}
 const tex=(c,srgb)=>{const t=new T.CanvasTexture(c.canvas);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};return {map:tex(g,true),rough:tex(q)};
}
// A small sky to be mirrored in lacquer, chrome and glass.
let mirror=null;export const shiny=[];
export function reflect(m,k){if(typeof document==='undefined')return m;if(!mirror){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d'),a=g.createLinearGradient(0,0,0,256);for(const [t,v] of [[0,'#7d95a8'],[.30,'#b9c8d0'],[.47,'#eef0ea'],[.495,'#d8d8c8'],[.505,'#565b45'],[.60,'#7c7458'],[1,'#4b4436']])a.addColorStop(t,v);g.fillStyle=a;g.fillRect(0,0,512,256);g.fillStyle='#737a64';for(let i=0;i<70;i++){const x=(i*97)%512,h=5+(i*31)%15;g.beginPath();g.ellipse(x,128,9+(i*13)%16,h,0,Math.PI,0);g.fill()}g.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<9;i++){g.beginPath();g.ellipse((i*151)%512,46+(i*37)%50,50,7,0,0,7);g.fill()}mirror=new T.CanvasTexture(c);mirror.mapping=T.EquirectangularReflectionMapping;mirror.colorSpace=T.SRGBColorSpace}
 m.envMap=mirror;m.envMapIntensity=k;m.userData.shine=k;shiny.push(m);return m}
export const shine=day=>{for(const m of shiny)m.envMapIntensity=m.userData.shine*lerp(.05,1,day)};
let dust=null;function grime(){if(dust||typeof document==='undefined')return dust;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='rgba(20,28,30,.50)';g.fillRect(0,0,256,256);let s=5;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;for(let i=0;i<5200;i++){const x=r()*256,y=r()*256,wipe=Math.min(Math.abs(Math.hypot(x-70,y-262)-70),Math.abs(Math.hypot(x-168,y-262)-70))<62?.25:1,k=Math.hypot((x-128)/128,(y-128)/128);g.fillStyle=`rgba(172,152,120,${(.05+.10*k*k)*wipe})`;g.beginPath();g.arc(x,y,1+r()*5,0,7);g.fill()}{const a=g.createLinearGradient(0,256,0,150);a.addColorStop(0,'rgba(160,138,104,.42)');a.addColorStop(1,'rgba(160,138,104,0)');g.fillStyle=a;g.fillRect(0,0,256,256)}dust=new T.CanvasTexture(c);dust.colorSpace=T.SRGBColorSpace;return dust}
let paneMat=null,cabinMat=null;
const pane=()=>paneMat||=reflect(new T.MeshStandardMaterial({map:grime(),color:0xffffff,transparent:true,roughness:.07,metalness:.0,side:T.DoubleSide,depthWrite:false}),.55),cabin=()=>cabinMat||=new T.MeshStandardMaterial({color:0x4d443a,roughness:.95,side:T.DoubleSide});
const lens=new Map(),ribbed=(c,k='x')=>{if(lens.has(c))return lens.get(c);let map=null;if(typeof document!=='undefined'){const v=document.createElement('canvas');v.width=v.height=64;const g=v.getContext('2d');g.fillStyle=c;g.fillRect(0,0,64,64);for(let i=0;i<64;i+=8){g.fillStyle='rgba(255,255,255,.28)';k==='x'?g.fillRect(i,0,3,64):g.fillRect(0,i,64,3);g.fillStyle='rgba(0,0,0,.24)';k==='x'?g.fillRect(i+4,0,2,64):g.fillRect(0,i+4,64,2)}map=new T.CanvasTexture(v);map.colorSpace=T.SRGBColorSpace}const m=reflect(new T.MeshStandardMaterial({map,color:map?0xffffff:c,roughness:.16}),.7);lens.set(c,m);return m};
// ---- Building
export function makeCar(name,{kit,wheel,m,burnt=null}){
 const d=models[name],k=kit(),skin=livery(d,!!burnt),dead=!!burnt,B=burnt||m,paint=new T.MeshStandardMaterial({map:skin.map,roughnessMap:skin.rough,color:skin.map?0xffffff:d.paint,roughness:1,metalness:dead?.15:.10,side:T.DoubleSide});if(!dead)reflect(paint,.42);
 const chrome=dead?B.chrome:m.chrome,trim=d.trim==='black'&&!dead?m.black:chrome,black=B.black,inside=dead?B.soot:cabin(),[tz0,tz1]=d.tub,bed=d.bed;
 // Width by length, and how a flank leans in above and below.
 const ends=(z,r)=>{const e=Math.min(z-d.z0,d.z1-z);return e>=r?0:1-Math.sqrt(Math.max(0,1-((r-e)/r)**2))};
 const wide=z=>d.W*(1-.075*Math.max(0,(Math.abs(z)-1.15)/.9)**2)-.085*ends(z,.13);
 const top=z=>along(d.top,z)-.055*ends(z,.09),low=z=>d.sill+.085*ease(.5,1,Math.abs(z)/2.02)+.03*ends(z,.08);
 const flank=(z,y)=>{let x=wide(z);const c=(y-.60)/.40;x-=c>0?.030*c*c:.055*c*c;x+=.010*Math.exp(-(((y-(d.belt-.17))/.028)**2));for(const w of d.Z){const k=Math.hypot(z-w,y-d.R)-d.arch;x+=.020*Math.exp(-((k/.055)**2))}return x};
 const S=15,Q=5,DK=7,half=S+Q+DK;
 const section=z=>{const b=low(z),t=top(z),r=.055,o=[];for(let i=0;i<S;i++){const y=lerp(b,t-r,i/(S-1));o.push([flank(z,y),y])}const x=o[S-1][0];for(let i=1;i<=Q;i++){const a=i/Q*Math.PI/2;o.push([x-r+Math.cos(a)*r,t-r+Math.sin(a)*r])}
  const well=z>tz0&&z<tz1?(z>.86&&!d.truck?.60:.42):bed&&z>bed[0]&&z<bed[1]?.62:0,e=x-r;
  if(well){const n=e-(bed&&z>=bed[0]?.03:.02);[[n,t],[n-.004,t-.02],[n-.01,lerp(well,t,.5)],[n-.012,well+.02],[n-.05,well],[n*.45,well],[0,well]].forEach(p=>o.push(p))}
  else for(let i=1;i<=DK;i++){const f=1-i/DK;o.push([e*f,t+.028*(1-f*f)*(z<tz0||z>tz1&&!bed?1:0)+(z<tz0-.05?.012*Math.exp(-(((e*f-.33)/.05)**2)):0)])}return o};
 const zs=[],n=66;for(let i=0;i<=n;i++)zs.push(lerp(d.z0,d.z1,i/n));for(const e of [.015,.04,.07,.105])zs.push(d.z0+e,d.z1-e);for(const c of [tz0,tz1,...(bed||[])])zs.push(c-.001,c+.001);zs.sort((a,b)=>a-b);
 const L=zs.length,rows=zs.map(section),pos=[[],[],[]],uv=[[],[],[]],inA=(z,y)=>d.Z.some(w=>Math.hypot(z-w,y-d.R)<d.arch),snap=(z,y)=>{for(const w of d.Z){const a=z-w,b=y-d.R,k=Math.hypot(a,b);if(k<d.arch){const f=d.arch/Math.max(k,.001);return [w+a*f,d.R+b*f]}}return [z,y]};
 const vert=(i,j,s)=>{let [x,y]=rows[i][j],z=zs[i];if(j<S){[z,y]=snap(z,y);x=flank(z,y)}return [s*x,y,z]};
 const tri=(b,P,U)=>{pos[b].push(...P[0],...P[1],...P[2]);uv[b].push(...U[0],...U[1],...U[2])};
 const face=(b,p,map,flip)=>{const u=p.map(map),o=flip?[[0,2,1],[0,3,2]]:[[0,1,2],[0,2,3]];for(const t of o)tri(b,t.map(i=>p[i]),t.map(i=>u[i]))};
 const sideUV=([x,y,z])=>[X(z),SIDE(y)],deckUV=([x,y,z])=>[X(z),DECK(x)];
 for(let i=0;i<L-1;i++)for(let j=0;j<half-1;j++){
  if(j<S-1&&inA(zs[i],rows[i][j][1])&&inA(zs[i+1],rows[i+1][j][1])&&inA(zs[i],rows[i][j+1][1])&&inA(zs[i+1],rows[i+1][j+1][1]))continue;
  const mid=(zs[i]+zs[i+1])/2,b=j>=S+Q-1&&mid>tz0-.002&&mid<tz1+.002?1:0;for(const s of [1,-1]){const p=[vert(i,j,s),vert(i+1,j,s),vert(i+1,j+1,s),vert(i,j+1,s)];face(b,p,j<S+1?sideUV:deckUV,s>0)}}
 // Nose and tail plates.
 for(const [i,t] of [[0,0],[L-1,1]])for(let j=0;j<half-1;j++){const a=rows[i][j],b=rows[i][j+1],z=zs[i];face(0,[[a[0],a[1],z],[b[0],b[1],z],[-b[0],b[1],z],[-a[0],a[1],z]],([x,y])=>END(x,y,t),!!t)}
 [paint,inside].forEach((M,b)=>{if(!pos[b].length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos[b],3));g.setAttribute('uv',new T.Float32BufferAttribute(uv[b],2));k.add(M,toCreasedNormals(g,.62))});
 // Wheel wells and floor.
 for(const z of d.Z)for(const s of [-1,1]){const g=new T.CylinderGeometry(d.arch+.004,d.arch+.004,.34,26,1,true,-.12,Math.PI+.24);g.rotateZ(Math.PI/2);g.scale(-1,1,1);g.translate(s*(flank(z,d.R+d.arch)-.19),d.R,z);const i=g.index.array;for(let a=0;a<i.length;a+=3)[i[a],i[a+1]]=[i[a+1],i[a]];k.add(B.dirt,g)}
 k.box(B.dirt,1.20,.09,d.z1-d.z0-.5,0,d.sill+.05,0);for(const z of d.Z)k.rod(B.dirt,[-.7,d.R,z],[.7,d.R,z],.045);
 // ---- Glasshouse: four bent panes; posts and rubbers are strips over them.
 const [fb,ft]=d.front,[rb,rt]=d.rear,by=d.belt-.012,ry=d.roof,W=v=>lerp(d.wb,d.wt,v),Y=v=>lerp(by,ry,v),bow=.075,bowR=d.truck?.012:.05;
 const P={front:(u,v)=>[(2*u-1)*W(v),Y(v),lerp(fb,ft,v)-bow*(1-(2*u-1)**2)],back:(u,v)=>[(1-2*u)*W(v),Y(v),lerp(rb,rt,v)+bowR*(1-(2*u-1)**2)],right:(u,v)=>[W(v)+.022*Math.sin(Math.PI*v),Y(v),lerp(lerp(fb,ft,v),lerp(rb,rt,v),u)],left:(u,v)=>[-W(v)-.022*Math.sin(Math.PI*v),Y(v),lerp(lerp(rb,rt,v),lerp(fb,ft,v),u)]};
 const away=(f,u,v,o)=>{const p=f(u,v),a=f(Math.min(1,u+.02),v),b=f(Math.max(0,u-.02),v),c=f(u,Math.min(1,v+.05)),e=f(u,Math.max(0,v-.05)),A=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],C=[c[0]-e[0],c[1]-e[1],c[2]-e[2]],n=[A[1]*C[2]-A[2]*C[1],A[2]*C[0]-A[0]*C[2],A[0]*C[1]-A[1]*C[0]],h=Math.hypot(...n)||1,g=n[0]*p[0]+n[2]*(p[2]-.3)<0?-1:1;return p.map((x,i)=>x+n[i]/h*o*g)};
 const sheet=(M,f,[u0,u1,v0,v1],o,i,nu=10,nv=6,own=false)=>{const g=new T.BufferGeometry(),p=[],t=[],id=[],w=nu+1,all=(nu+1)*(nv+1);for(const e of i===null?[o]:[o,i])for(let a=0;a<=nv;a++)for(let b=0;b<=nu;b++){const q=away(f,lerp(u0,u1,b/nu),lerp(v0,v1,a/nv),e);p.push(...q);t.push(...(own?[b/nu,a/nv]:[X(q[2]),DECK(clamp(q[0]/.95,-1,1)*.95)]))}
  const quad=(a,b,c,e)=>id.push(a,b,c,a,c,e);for(let a=0;a<nv;a++)for(let b=0;b<nu;b++){const q=a*w+b;quad(q,q+1,q+w+1,q+w);if(i!==null)quad(all+q+1,all+q,all+q+w,all+q+w+1)}
  if(i!==null){for(let b=0;b<nu;b++){quad(all+b,all+b+1,b+1,b);const q=nv*w+b;quad(q,q+1,all+q+1,all+q)}for(let a=0;a<nv;a++){const q=a*w;quad(q,q+w,all+q+w,all+q);const e=q+nu;quad(all+e,all+e+w,e+w,e)}}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setIndex(id);k.add(M,toCreasedNormals(g,.7))};
 if(!dead)for(const f of Object.values(P))sheet(pane(),f,[.02,.98,.02,.98],0,null,14,6,true);
 const tail=d.wagon?.045:d.hatch?.12:d.truck?.10:.13,strips=[['front',[0,.045,0,1]],['front',[.955,1,0,1]],['front',[0,1,.93,1]],['back',[0,d.truck?.07:.06,0,1]],['back',[d.truck?.93:.94,1,0,1]],['back',[0,1,.90,1]]];
 for(const [f,a] of strips)sheet(paint,P[f],a,.013,-.014,a[1]-a[0]>.5?14:2,a[3]-a[2]>.5?6:2);
 const flip=(a,s)=>s?a:[1-a[1],1-a[0],a[2],a[3]];for(const [f,s] of [['right',1],['left',0]]){const span=(z,v=0)=>(z-lerp(fb,ft,v))/(lerp(rb,rt,v)-lerp(fb,ft,v));
  const posts=[[0,.040,0,1],[1-tail,1,0,1],[0,1,.92,1]];if(d.post<1.9)posts.push([span(d.post,.5)-.022,span(d.post,.5)+.022,0,1]);if(d.wagon)posts.push([span(1.03,.5)-.022,span(1.03,.5)+.022,0,1]);for(const a of posts)sheet(paint,P[f],flip(a,s),.013,-.014,a[1]-a[0]>.5?14:3,a[3]-a[2]>.5?6:2);
  if(!dead)sheet(m.rubber,P[f],flip([.03,1-tail,0,.035],s),.017,-.004,12,1);if(!dead&&!d.truck&&!d.hatch)sheet(m.black,P[f],flip([1-tail-.10,1-tail-.088,0,.93],s),.010,-.004,1,6)}
 if(!dead)for(const f of ['front','back']){sheet(m.rubber,P[f],[.04,.96,0,.03],.017,-.004,14,1);sheet(m.rubber,P[f],[.04,.96,.915,.932],.017,-.004,14,1);for(const a of [[.045,.056,0,.93],[.944,.955,0,.93]])sheet(m.rubber,P[f],a,.017,-.004,1,6)}
 // Roof: crowned both ways, rolled at the gutter.
 {const nu=16,nv=16,p=[],t=[],id=[];for(let a=0;a<=nv;a++)for(let b=0;b<=nu;b++){const s=2*b/nu-1,q=a/nv,x=s*(d.wt+.014),z=lerp(ft-bow*(1-s*s)-.012,rt+bowR*(1-s*s)+.012,q),y=ry-.012+d.crown*Math.pow(Math.max(0,(1-Math.abs(s)**3.4)*(1-Math.abs(2*q-1)**4)),.62);p.push(x,y,z);t.push(X(z),DECK(x))}for(let a=0;a<nv;a++)for(let b=0;b<nu;b++){const q=a*(nu+1)+b;id.push(q,q+nu+1,q+1,q+1,q+nu+1,q+nu+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setIndex(id);g.computeVertexNormals();k.add(paint,g);const h=g.clone();h.translate(0,-.03,0);k.add(inside,h)}
 if(!dead)for(const s of [-1,1])k.rod(trim,[s*(d.wt+.018),ry-.012,ft+.02],[s*(d.wt+.018),ry-.012,rt-.02],.008,.008,6);
 // ---- Cabin
 const seat=(x,z,w,y=.42)=>{if(dead){for(let i=0;i<5;i++)k.box(B.rust,.02,.46,.03,x+(i/4-.5)*w*.8,y+.36,z+.23,-.2);k.box(B.rust,w*.9,.03,.42,x,y+.14,z);return}k.slab(cabinSeat(),s=>{s.moveTo(z-.26,y+.05);s.lineTo(z+.20,y+.03);s.lineTo(z+.24,y+.16);s.quadraticCurveTo(z-.05,y+.17,z-.27,y+.20);s.closePath()},w,{bevel:.03,seg:2});k.slab(cabinSeat(),s=>{s.moveTo(z+.13,y+.12);s.lineTo(z+.25,y+.10);s.lineTo(z+.40,y+.64);s.quadraticCurveTo(z+.36,y+.70,z+.30,y+.66);s.closePath()},w,{bevel:.03,seg:2})};
 if(d.truck)seat(0,.02,1.26,.44);else{for(const s of [-1,1])seat(s*.34,-.02,.50);seat(0,.72,1.18,.44)}
 k.slab(inside,s=>{s.moveTo(tz0-.02,.62);s.lineTo(tz0+.24,.66);s.lineTo(tz0+.27,d.belt-.06);s.quadraticCurveTo(tz0+.15,d.belt+.02,tz0-.02,d.belt-.01);s.closePath()},1.38,{bevel:.02,seg:1});{const g=new T.TorusGeometry(.175,.013,7,24);g.rotateX(-.42);g.translate(-.34,d.belt+.03,tz0+.40);k.add(black,g);k.rod(black,[-.34,d.belt-.08,tz0+.22],[-.34,d.belt+.03,tz0+.40],.018);k.box(black,.33,.018,.03,-.34,d.belt+.028,tz0+.40,-.42)}
 // ---- Trim, always lying on the skin
 const rail=(M,pts,h,t)=>{const p=[],id=[],N8=10,V=pts.map(a=>new T.Vector3(...a));V.forEach((c,i)=>{const T0=V[Math.max(0,i-1)],T1=V[Math.min(V.length-1,i+1)],x=T1.x-T0.x,z=T1.z-T0.z,l=Math.hypot(x,z)||1,nx=z/l,nz=-x/l;for(let j=0;j<N8;j++){const a=j/N8*Math.PI*2,cx=Math.cos(a),sy=Math.sin(a),o=Math.sign(cx)*Math.abs(cx)**.55*t/2,y=Math.sign(sy)*Math.abs(sy)**.55*h/2;p.push(c.x+nx*o,c.y+y,c.z+nz*o)}});for(let i=0;i<V.length-1;i++)for(let j=0;j<N8;j++){const a=i*N8+j,b=i*N8+(j+1)%N8;id.push(a,b,a+N8,b,b+N8,a+N8)}for(const [i,e] of [[0,1],[V.length-1,0]]){const c=i*N8;for(let j=1;j<N8-1;j++)e?id.push(c,c+j+1,c+j):id.push(c,c+j,c+j+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(id);k.add(M,toCreasedNormals(g,.7))};
 const span=(z0,z1,y,o,s,n=26)=>Array.from({length:n+1},(_,i)=>{const z=lerp(z0,z1,i/n);return [s*(flank(z,y)+o),y,z]}),noseY=d.truck?.545:.475;
 for(const s of [-1,1]){
  const y=d.truck?.60:.56;for(const [a,b] of [[d.Z[0]+d.arch+.03,d.Z[1]-d.arch-.03]])rail(dead?B.rust:d.trim==='black'?m.rubber:chrome,span(a,b,y,.004,s),.030,.016);
  for(const z of d.doors.slice(1)){const h=z-.14,yy=d.belt-.115,x=flank(h,yy);k.box(black,.012,.040,.17,s*(x+.001),yy,h);k.rod(trim,[s*(x+.022),yy+.004,h-.07],[s*(x+.022),yy+.004,h+.07],.010,.010,8);for(const e of [-.07,.07])k.rod(trim,[s*(x-.005),yy+.004,h+e],[s*(x+.022),yy+.004,h+e],.009,.009,6)}
  if(!dead){const z=lerp(fb,ft,.12)+.10,x=W(.1)+.02;k.rod(black,[s*x,d.belt+.03,z],[s*(x+.13),d.belt+.09,z-.02],.010);k.slab(d.trim==='black'?m.black:chrome,e=>{e.moveTo(z-.05,d.belt+.05);e.lineTo(z-.005,d.belt+.045);e.lineTo(z-.005,d.belt+.165);e.lineTo(z-.04,d.belt+.155);e.closePath()},.17,{bevel:.012,seg:2,at:s*(x+.20)});k.box(mirrorGlass(),.145,.095,.004,s*(x+.20),d.belt+.105,z-.001)}
  for(const z of d.Z)wheel(k,s*(d.W-.128),d.R,z,d.R,d.truck?.21:.185,s,{rim:dead?B.steel:m.steel,holes:d.truck?8:6,m:B});
 }
 // Nose: recessed mouth, slats, lamps; bumpers wrap the corners.
 const zn=d.z0,zt=d.z1,yl=d.truck?.745:.625,lx=.60,gw=.94;
 k.box(black,gw,d.truck?.20:.165,.02,0,yl,zn-.004);for(let i=0;i<(d.lamps==='square'?7:5);i++){const N0=d.lamps==='square'?7:5,h=d.truck?.17:.135;k.box(trim,gw-.02,.009,.022,0,yl-h/2+h*i/(N0-1),zn-.012)}for(const s of [-1,1])k.box(trim,.014,d.truck?.21:.175,.026,s*gw/2,yl,zn-.010);for(const s of [-1,1])k.box(trim,gw,.012,.026,0,yl+s*(d.truck?.104:.087),zn-.010);
 for(const s of [-1,1]){
  if(d.lamps==='square'){k.box(trim,.235,.165,.03,s*.598,yl,zn+.004);k.box(dead?B.soot:ribbed('#e9e6da'),.205,.135,.03,s*.598,yl,zn-.006)}
  else{k.disc(trim,.098,.05,s*.592,yl,zn+.012);if(!dead){const g=new T.SphereGeometry(.16,20,8,0,Math.PI*2,0,.56);g.rotateX(-Math.PI/2);g.translate(s*.592,yl,zn+.122);k.add(ribbed('#e9e6da'),g)}else k.disc(B.soot,.08,.03,s*.592,yl,zn-.006)}
  if(!dead){k.box(ribbed('#c9822e'),.17,.045,.02,s*.60,yl-.125,zn+.002);
   if(d.truck||d.wagon||d.hatch){const y=d.truck?.80:.70;k.box(black,.105,.27,.02,s*.70,y,zt+.004);k.box(ribbed('#96271d'),.085,.15,.028,s*.70,y+.045,zt+.006);k.box(ribbed('#c9822e'),.085,.045,.028,s*.70,y-.058,zt+.006);k.box(ribbed('#d8d4c8'),.085,.04,.028,s*.70,y-.105,zt+.006)}
   else{k.box(black,.39,.145,.02,s*.525,.70,zt+.004);k.box(ribbed('#96271d'),.215,.12,.028,s*.46,.70,zt+.006);k.box(ribbed('#c9822e'),.07,.12,.028,s*.608,.70,zt+.006);k.box(ribbed('#d8d4c8'),.06,.12,.028,s*.678,.70,zt+.006)}}
 }
 const bump=(z,e)=>{const p=[];const w=d.W-.015,c=.30;p.push([-w-.02,noseY,z-e*c]);for(let i=0;i<=22;i++){const s=2*i/22-1;p.push([s*w,noseY,z+e*(.075+.022*(1-s*s)-.060*Math.abs(s)**14)])}p.push([w+.02,noseY,z-e*c]);return p};
 for(const [z,e] of [[zn,-1],[zt,1]]){const M=dead?B.rust:d.trim==='black'?m.black:chrome;rail(M,e<0?bump(z,e):bump(z,e).reverse(),.125,.055);if(!dead){rail(m.rubber,(e<0?bump(z,e):bump(z,e).reverse()).slice(1,-1).map(([x,y,q])=>[x,y+.005,q+e*.026]),.032,.022);k.box(m.plate,.34,.11,.010,0,e<0?noseY-.012:d.truck?noseY:.60,e<0?z-.142:d.truck?z+.142:z+.010);k.box(black,.27,.05,.004,0,e<0?noseY-.012:d.truck?noseY:.60,e<0?z-.148:d.truck?z+.148:z+.016)}for(const s of [-1,1])k.box(black,.05,.05,.12,s*.5,noseY-.02,z+e*.02)}
 // A skirt under each bumper closes the view of the floor.
 k.rod(B.steel,[-.45,d.sill-.02,1.5],[-.45,d.sill-.03,zt+.05],.024);
 if(!dead){for(const x of [-.30,.22]){const a=away(P.front,.5+x/(2*W(.05)),.03,.022),b=away(P.front,.5+(x+.36)/(2*W(.5)),.42,.020);k.rod(m.black,a,b,.007,.005,6);k.disc(m.black,.016,.03,...a,'y',8)}k.box(m.black,1.20,.016,.07,0,top(tz0-.07)+.022,tz0-.10,.10);k.rod(m.steel,[.70,top(-1)-.01,-.98],[.78,top(-1)+.72,-.80],.005,.003,5)}
 if(d.truck&&!dead){for(let i=0;i<6;i++)k.box(B.steel,.05,.016,1.24,-.60+i*.24,.63,1.35);k.box(m.wood,.52,.30,.40,-.34,.78,1.02,0,.18);k.box(m.wood,.54,.03,.42,-.34,.94,1.02,0,.18);{const g=new T.TorusGeometry(.24,.085,10,22);g.rotateX(Math.PI/2);g.translate(.32,.72,1.45);k.add(m.rubber,g)}k.rod(m.rope,[-.10,.66,1.62],[.22,.66,1.80],.05,.05,8);for(const s of [-1,1])for(const z of [.80,1.88])k.rod(chrome,[s*.70,1.03,z],[s*.70,1.07,z],.012)}
 if(d.wagon&&!dead){for(const s of [-1,1]){k.rod(trim,[s*.46,ry+.085,ft+.25],[s*.46,ry+.085,rt-.2],.012);for(const z of [ft+.3,.6,rt-.25])k.rod(trim,[s*.46,ry+.02,z],[s*.46,ry+.085,z],.010)}for(const z of [ft+.32,.62,rt-.27])k.rod(trim,[-.46,ry+.085,z],[.46,ry+.085,z],.010);k.box(m.canvas,.72,.17,.62,-.02,ry+.18,.66,0,.06);for(const z of [.50,.82])k.rod(m.rope,[-.42,ry+.10,z],[-.36,ry+.275,z],.008);for(const z of [.50,.82]){k.rod(m.rope,[-.38,ry+.272,z],[.34,ry+.272,z],.008);k.rod(m.rope,[.34,ry+.272,z],[.42,ry+.10,z],.008)}}
 if(dead)k.settle(-.075,.018);else k.settle(0,d.seed%2?.004:-.006);
 return k.done();
}
let cs=null,mg=null;const cabinSeat=()=>cs||=new T.MeshStandardMaterial({color:0x6d5a44,roughness:.9}),mirrorGlass=()=>mg||=reflect(new T.MeshStandardMaterial({color:0x8a9296,roughness:.04,metalness:.9}),1);
