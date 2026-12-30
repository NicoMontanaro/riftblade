// Fire in the straw. It walks from patch to patch with the wind, stops at
// water, roads and bare ground, and dies with the rain. What burned stays black
// until it grows again. Rules only: wildfire-props.js draws it.
import {X0,Z0,NX,NZ,noise,depthAt} from './relief.js?v=151';
import {sheltered,zones} from './expanse.js?v=151';
import {campSites} from './camps.js?v=151';
import {beds} from './stealth.js?v=151';
import {sites} from './chapels.js?v=151';
import {CAMP} from './safehouse.js?v=151';
export const CELL=2,W=Math.ceil(NX/CELL),H=Math.ceil(NZ/CELL),LIFE=11,HEAL=1500,RANGE=36,MOST=64,KEEP=700,BITE=.045;
// The gusts always come from the same side, as the drawn grass shows.
export const WIND=[.87,.49];
export const keyOf=(x,z)=>{const i=Math.floor((x-X0)/CELL),j=Math.floor((z-Z0)/CELL);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
export const centre=k=>[X0+(k%W+.5)*CELL,Z0+(Math.floor(k/W)+.5)*CELL];
const wild=/^(Pajonal|Frontier_Grass|Frontier_Shrub|Reeds)/;
export function fuelMap(items,decor){
 const m=new Float32Array(W*H);
 for(let k=0;k<m.length;k++){const [x,z]=centre(k);if(sheltered(x,z)||depthAt(x,z)>.10)continue;m[k]=.40*Math.max(0,Math.min(1,1.15-Math.max(0,noise(x/6+50,z/6)-.52)*3.2))}
 for(const [key,x,,z] of decor){if(!wild.test(key))continue;const k=keyOf(x,z);if(k>=0&&m[k])m[k]=Math.min(1,m[k]+.28)}
 const wipe=(x,z,w,d)=>{for(let j=Math.floor((z-d-Z0)/CELL);j<=Math.floor((z+d-Z0)/CELL);j++)for(let i=Math.floor((x-w-X0)/CELL);i<=Math.floor((x+w-X0)/CELL);i++)if(i>=0&&j>=0&&i<W&&j<H)m[j*W+i]=0};
 // Where people live the grass is kept short: no fire gets among the houses.
 for(const s of zones)wipe((s.minX+s.maxX)/2,(s.minZ+s.maxZ)/2,(s.maxX-s.minX)/2+3,(s.maxZ-s.minZ)/2+3);
 for(const c of campSites)wipe(c.x,c.z,c.r+2,c.r+2);for(const s of Object.values(sites))wipe(s.x,s.z,8,8);wipe(CAMP.x,CAMP.z,46,48);
 for(const b of items){if(b.terrain||b.m==='earth'&&b.h<.2||b.w*b.d<1.2)continue;if(b.y-b.h/2>.9||b.y+b.h/2<-.3)continue;const c=Math.abs(Math.cos(b.ry||0)),s=Math.abs(Math.sin(b.ry||0));wipe(b.x,b.z,(b.w*c+b.d*s)/2+.3,(b.w*s+b.d*c)/2+.3)}
 for(const [x,z,w,d] of beds)if(!sheltered(x,z))for(let u=x-w;u<=x+w;u+=1)for(let v=z-d;v<=z+d;v+=1){const k=keyOf(u,v);if(k>=0&&m[k])m[k]=.95}
 return m;
}
export const freshFire=()=>({on:new Map(),from:null,step:0,serial:0});
// The save keeps what is black, not what is burning.
export function normalizeBurns(save){const c=save.world?.clock||0;save.burns=(Array.isArray(save.burns)?save.burns:[]).filter(v=>Array.isArray(v)&&Number.isInteger(v[0])&&v[0]>=0&&v[0]<W*H&&Number.isFinite(v[1])&&v[1]>c&&v[1]<=c+HEAL).slice(-KEEP);return save}
export const burntMap=list=>new Map(list);
export const canCatch=(fuel,burnt,x,z)=>{const k=keyOf(x,z);return k>=0&&fuel[k]>.25&&!burnt.has(k)};
export function ignite(f,fuel,burnt,x,z){
 if(!canCatch(fuel,burnt,x,z)||f.on.size>=MOST)return false;const k=keyOf(x,z);if(f.on.has(k))return false;
 if(!f.on.size)f.from=[x,z];f.on.set(k,{t:0,life:LIFE*(.7+.6*fuel[k]),seed:(k*.618)%1});f.serial++;return true;
}
const round=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
// Returns the patches that finished burning in this step.
export function tickFire(f,fuel,burnt,dt,{wind=.4,rain=0,dry=1}={},r=Math.random){
 if(!f.on.size)return [];const out=[];f.step+=dt;const spread=f.step>=.5;if(spread)f.step-=.5;
 for(const [k,c] of [...f.on]){
  c.t+=dt*(1+5*rain);if(c.t>=c.life){f.on.delete(k);out.push(k);f.serial++;continue}
  if(!spread||c.t<1.8||rain>.3||dry<.25)continue;
  const i=k%W,j=Math.floor(k/W);
  for(const [a,b] of round){
   const u=i+a,v=j+b;if(u<0||v<0||u>=W||v>=H)continue;const n=v*W+u;if(fuel[n]<.12||f.on.has(n)||burnt.has(n)||f.on.size>=MOST)continue;
   const l=Math.hypot(a,b),along=(a*WIND[0]+b*WIND[1])/l,[x,z]=centre(n);if(Math.hypot(x-f.from[0],z-f.from[1])>RANGE)continue;
   if(r()<.16*fuel[n]*dry*Math.max(.05,.55+1.5*wind*along)/l){f.on.set(n,{t:0,life:LIFE*(.7+.6*fuel[n]),seed:(n*.618)%1});f.serial++}
  }
 }
 return out;
}
export const force=c=>Math.min(1,c.t/1.6)*Math.min(1,(c.life-c.t)/2.5);
const around=(f,x,z,reach,use)=>{const n=Math.ceil(reach/CELL),i=Math.floor((x-X0)/CELL),j=Math.floor((z-Z0)/CELL);for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++){if(i+a<0||i+a>=W)continue;const c=f.on.get((j+b)*W+i+a);if(c)use(c,...centre((j+b)*W+i+a))}};
// How much it burns whoever stands there, 0 to 1.
export function heatAt(f,x,z){let n=0;if(f.on.size)around(f,x,z,2,(c,a,b)=>{if(Math.max(Math.abs(a-x),Math.abs(b-z))<1.25)n=Math.max(n,force(c))});return n}
// Which way to step back from it, or null when it is far enough.
export function shun(f,x,z,reach=4){if(!f.on.size)return null;let u=0,v=0;around(f,x,z,reach,(c,a,b)=>{const d=Math.hypot(x-a,z-b);if(d<reach){const q=(1-d/reach)/(d||.1);u+=(x-a)*q;v+=(z-b)*q}});const l=Math.hypot(u,v);return l>.02?[u/l,v/l]:null}
// Smoke stands between two people when the line crosses several burning patches.
export function screened(f,ax,az,bx,bz){
 if(f.on.size<4)return false;const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1;let n=0;
 for(const [k,c] of f.on){if(force(c)<.4)continue;const [x,z]=centre(k),t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/l));if(Math.hypot(ax+dx*t-x,az+dz*t-z)<1.6&&++n>1)return true}return false;
}
// A dry patch big enough to be seen from afar, never near what people keep.
export function outbreak(fuel,burnt,p,homes,r=Math.random){
 for(let i=0;i<40;i++){const a=r()*6.283,d=85+r()*55,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(homes.some(([u,v])=>Math.hypot(u-x,v-z)<48))continue;
  let n=0;for(let b=-3;b<=3;b++)for(let c=-3;c<=3;c++)if(canCatch(fuel,burnt,x+b*CELL,z+c*CELL))n++;if(n>36&&canCatch(fuel,burnt,x,z))return [x,z]}return null;
}
export const bearing=(p,x,z)=>['norte','noreste','este','sudeste','sur','sudoeste','oeste','noroeste'][((Math.round(Math.atan2(x-p.x,p.z-z)/(Math.PI/4))%8)+8)%8];
