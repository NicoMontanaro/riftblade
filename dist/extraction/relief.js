// Ground that is not flat: lagoons, flooded pasture and trenches. One field of
// depths, sampled every metre, drives footing, navigation and the drawn mesh.
import {world,sheltered,zones,roads,cuts,outerFoes,outerLoot,outerExits} from './expanse.js?v=156';
import {campSites} from './camps.js?v=156';
import {landmarkSites} from './landmarks.js?v=156';
import {frontierFoes,frontierLoot,frontierExits} from './frontier.js?v=156';
import {moved} from './layout.js?v=156';
import {southPools} from './south.js?v=156';
import {pitAt} from './under.js?v=156';
import {riverDepth,coursesAt,isles} from './river.js?v=156';
export const SURFACE=-.10,DEEP=.62,X0=world.minX,Z0=world.minZ,NX=world.maxX-world.minX+1,NZ=world.maxZ-world.minZ+1;
// Lagoons and pools: [x, z, half width, half depth, depth].
export const pools=moved([[-178,-100,37,84,1.2],[200,-204,38,23,1.2],[-57,-176,10,15,.8],[-58,-106,11,6,.55],[57,-178,9,16,.8],[60,-109,9,6,.55],[-104,-82,20,6,.6],[118,-86,9,9,.6],
 [-142,-30,9,22,.6],[-150,-206,13,17,.8],[-236,-40,16,16,.8],[-242,-178,15,28,.9],[150,-36,12,24,.7],[146,-160,11,30,.7],[152,-215,9,12,.6],[224,-112,13,17,.9],[232,-46,8,14,.6],[-58,-66,6,7,.5],[34,-8,6,8,.45],[62,-60,6,6,.5]]).concat([[-88,-187,11,13,.65],[90,-190,11,14,.65],[-94,-14,9,13,.55],[96,-20,9,12,.5],[27,-214,14,8,.6],[-28,-212,13,8,.6]],southPools);
const hash=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},ease=t=>t*t*(3-2*t),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=ease(x-i),v=ease(z-j);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
const field=new Float32Array(NX*NZ);
{
 // Whatever people built or walk on every day stays dry.
 const rects=[...zones.map(s=>[(s.minX+s.maxX)/2,(s.minZ+s.maxZ)/2,s.maxX-s.minX,s.maxZ-s.minZ]),...roads,...cuts.map(([x,z,w,d])=>[x,z,w+4,d+4]),...landmarkSites.map(s=>[s.x,s.z,s.maxX-s.minX+2,s.maxZ-s.minZ+2]),
  [0,-18,54,132],[0,70,148,98],[-45,-1,7,50],[-34,18,60,8],[45,-14,7,66],[43,17,48,8],[0,-42,144,5],[-40,7,9,9],[52,-32,11,10],[57,4,9,9]];
 const spots=[...campSites.map(c=>[c.x,c.z,c.r+1]),...[...outerFoes,...outerLoot,...frontierFoes,...frontierLoot].map(([x,z])=>[x,z,2.5]),...[...outerExits,...frontierExits].map(([x,z])=>[x,z,5]),[-43,14,6],[47,-9,6],[-46,-22,6],[33,-20,6],...isles];
 for(let j=0;j<NZ;j++){
  // Only what touches this row: the province has hundreds of places to keep dry.
  const z=Z0+j,ponds=pools.filter(p=>Math.abs(z-p[1])<=1.3*p[3]),flats=rects.filter(([,b,,h])=>Math.abs(z-b)-h/2<3),rounds=spots.filter(([,b,r])=>Math.abs(z-b)-r<3.1),streams=coursesAt(z);
 for(let i=0;i<NX;i++){
  const x=X0+i;let d=0;if(sheltered(x,z))continue;if(streams.length)d=riverDepth(x,z,1.6*(noise(x/8+20,z/8+20)-.5),streams);
  for(const [a,b,rx,rz,h] of ponds){const u=(x-a)/rx,v=(z-b)/rz;if(Math.abs(u)>1.3||Math.abs(v)>1.3)continue;const q=Math.hypot(u,v)+.22*(noise(x/9+40,z/9+40)-.5);if(q<1)d=Math.max(d,h*ease(clamp((1-q)*Math.min(rx,rz)/3.6,0,1)))}
  // Seasonal shallows spread between the high ground.
  if(Math.abs(x)>73||z<-86)d=Math.max(d,.42*ease(clamp((noise(x/17+9,z/17+5)*.72+noise(x/6,z/6)*.28-.60)/.14,0,1)));
  if(!d)continue;let dry=9;
  for(const [a,b,w,h] of flats){const dx=Math.abs(x-a)-w/2,dz=Math.abs(z-b)-h/2;if(dx<3&&dz<3)dry=Math.min(dry,Math.max(dx,dz)>0?Math.hypot(Math.max(0,dx),Math.max(0,dz)):0)}
  for(const [a,b,r] of rounds){const q=Math.hypot(x-a,z-b)-r;if(q<dry)dry=Math.max(0,q)}
  d*=ease(clamp((dry-.4)/2.6,0,1));field[j*NX+i]=d<.03?0:d;
 }}
}
export const sample=(i,j)=>i<0||j<0||i>=NX||j>=NZ?0:field[j*NX+i];
// Depth of the natural bed below the general ground level.
export function basin(x,z){
 const u=x-X0,v=z-Z0,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=NX-1||j>=NZ-1)return 0;
 const k=j*NX+i,a=field[k],b=field[k+1],c=field[k+NX],d=field[k+NX+1];if(!(a||b||c||d))return 0;
 const s=u-i,t=v-j;return (a*(1-s)+b*s)*(1-t)+(c*(1-s)+d*s)*t;
}
export const RAMP=2.6;
export function trench(x,z){
 for(const [a,b,w,d,h] of cuts){
  const dx=Math.abs(x-a),dz=Math.abs(z-b);if(dx>w/2||dz>d/2)continue;
  return h*clamp((w>d?w/2-dx:d/2-dz)/RAMP,0,1);
 }
 return 0;
}
export const depthAt=(x,z)=>Math.max(basin(x,z),trench(x,z));
// The bottom of everything, cellars included; what covers them is a solid.
export const bottomAt=(x,z)=>pitAt(x,z)||depthAt(x,z);
// The water goes up with the rain (tide.js) and everything that floats with it.
export const tide={rise:0},level=()=>SURFACE+tide.rise;
// Water over the feet of a body standing at height y.
export const wading=(x,z,y=0)=>y<level()&&basin(x,z)>-level()?level()-y:0;
export const wadePace=wet=>1-.55*Math.min(1,wet/.9);
// Rays against the ground: distance to it, or the limit.
export function groundHit(o,d,limit){
 if(d[1]>=-1e-5&&o[1]>0)return limit;
 let t=o[1]>0?-o[1]/d[1]:0;if(t>=limit)return limit;
 for(let k=0;k<60&&t<limit;k++){const x=o[0]+d[0]*t,z=o[2]+d[2]*t,gap=o[1]+d[1]*t+bottomAt(x,z);if(gap<=.012)return t;t+=Math.max(.05,Math.min(.5,gap*.7))}
 return limit;
}
