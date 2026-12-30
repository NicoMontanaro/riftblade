// What moves on the roads: supply trucks between the places the occupier still
// holds, and the columns that walk to take one back. Far away they are a point
// on a path; game.js gives them bodies when the operator comes near.
import {blocked,floorAt} from './world.js?v=156';
import {bounds} from './frontier.js?v=156';
import {roads,outerExits} from './expanse.js?v=156';
import {places,placeOf} from './territory.js?v=156';
export const PACE=2.1,FIRST=240,PAUSE=[420,240],WIDE=1.15,NEAR=92,LOST=132;
const X0=bounds.minX+2,X1=bounds.maxX-2,Z0=bounds.minZ+2,Z1=bounds.maxZ-2,W=X1-X0+1,H=Z1-Z0+1,maps=new WeakMap(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Ground a truck fits on: 0 closed, 1 open country, 2 road.
export function ground(solids){
 let g=maps.get(solids);if(g)return g;const a=new Uint8Array(W*H);
 for(let z=Z0;z<=Z1;z++)for(let x=X0;x<=X1;x++){if(blocked(solids,x,z,.3,WIDE,2.4))continue;const f=floorAt(solids,x,z,.4);if(f<-.45||f>.4)continue;a[(z-Z0)*W+x-X0]=1}
 for(const [x,z,w,d] of roads)for(let j=Math.max(Z0,Math.ceil(z-d/2));j<=Math.min(Z1,z+d/2);j++)for(let i=Math.max(X0,Math.ceil(x-w/2));i<=Math.min(X1,x+w/2);i++){const k=(j-Z0)*W+i-X0;if(a[k])a[k]=2}
 maps.set(solids,g={a,ways:new Map()});return g;
}
function cell(a,x,z){let best=-1,d=Infinity;for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){const u=Math.round(x)+i,v=Math.round(z)+j;if(u<X0||u>X1||v<Z0||v>Z1)continue;const k=(v-Z0)*W+u-X0,n=Math.hypot(u-x,v-z);if(a[k]&&n<d){d=n;best=k}}return best}
const open=(a,x,z)=>{const i=Math.round(x),j=Math.round(z);return i>=X0&&i<=X1&&j>=Z0&&j<=Z1&&a[(j-Z0)*W+i-X0]>0};
const clear=(solids,a,p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*2);for(let i=1;i<=n;i++){const x=p[0]+(q[0]-p[0])*i/n,z=p[1]+(q[1]-p[1])*i/n;if(!open(a,x,z)||blocked(solids,x,z,.3,WIDE,2.4))return false}return true};
let cost,from;
// Cheapest way, roads first (buckets: steps cost 2 to 5).
export function way(solids,p,q){
 const g=ground(solids),key=[...p,...q].map(Math.round).join();if(g.ways.has(key))return g.ways.get(key);
 const {a}=g,start=cell(a,...p),end=cell(a,...q);let out=null;
 if(start>=0&&end>=0&&start!==end){
  cost??=new Int32Array(W*H);from??=new Int32Array(W*H);cost.fill(2e9);const bins=Array.from({length:6},()=>[]);cost[start]=0;bins[0].push(start);let left=1;
  for(let c=0;left>0&&cost[end]===2e9||c<=cost[end]&&left>0;c++){const bin=bins[c%6];for(let n=0;n<bin.length;n++){const k=bin[n];left--;if(cost[k]!==c)continue;const x=k%W,z=(k-x)/W;
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz||x+dx<0||x+dx>=W||z+dz<0||z+dz>=H)continue;const j=k+dx+dz*W;if(!a[j]||dx&&dz&&(!a[k+dx]||!a[k+dz*W]))continue;const v=c+(a[j]>1?2:3)+(dx&&dz?(a[j]>1?1:2):0);if(v<cost[j]){cost[j]=v;from[j]=k;bins[v%6].push(j);left++}}
  }bin.length=0}
  if(cost[end]<2e9){
   const raw=[];for(let k=end;;k=from[k]){raw.push([k%W+X0,Math.floor(k/W)+Z0]);if(k===start)break}raw.reverse();
   // Cut the corners of the grid, but only over short stretches.
   const pts=[raw[0]];for(let i=0;i<raw.length-1;){let j=Math.min(raw.length-1,i+14);while(j>i+1&&!clear(solids,a,raw[i],raw[j]))j--;pts.push(raw[j]);i=j}
   const at=[0];for(let i=1;i<pts.length;i++)at.push(at[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));out={pts,at,len:at.at(-1)};
  }
 }
 g.ways.set(key,out);return out;
}
export function along(w,s){
 s=clamp(s,0,w.len);let lo=0,hi=w.at.length-1;while(hi-lo>1){const m=lo+hi>>1;if(w.at[m]<=s)lo=m;else hi=m}
 const k=(s-w.at[lo])/Math.max(.001,w.at[hi]-w.at[lo]),a=w.pts[lo],b=w.pts[hi];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
}
// Where a body of some length points: from its tail to its nose.
export function pose(w,s,half=2.6){const [x,z]=along(w,s),a=along(w,s-half),b=along(w,s+half);return {x,z,yaw:Math.atan2(b[0]-a[0],a[1]-b[1])}}
const spot=id=>{const p=placeOf(id);return [p.x,p.z]};
export function normalizeRoads(raw,w){
 const c=raw?.convoy,ok=c&&placeOf(c.from)&&placeOf(c.to)&&c.from!==c.to&&Number.isFinite(c.s);
 return {convoy:ok?{from:c.from,to:c.to,s:Math.max(0,c.s)}:null,next:Number.isFinite(raw?.next)?clamp(raw.next,0,w.clock+700):w.clock+FIRST,
  plan:raw?.plan&&placeOf(raw.plan.from)&&placeOf(raw.plan.to)&&raw.plan.from!==raw.plan.to?{from:raw.plan.from,to:raw.plan.to}:null};
}
export const convoyWay=(w,solids)=>{const c=w.road?.convoy;return c?way(solids,spot(c.from),spot(c.to)):null};
const pause=(w,r)=>w.clock+PAUSE[0]+r()*PAUSE[1];
// "held" while bodies exist: then the game moves it, not the clock.
export function tickRoad(w,solids,dt,{held=false,p=null,r=Math.random}={}){
 const q=w.road;
 if(q.convoy){
  const c=q.convoy;if(w.places[c.to].free){q.convoy=null;q.next=pause(w,r);return {type:'turned',...c}}
  if(held)return null;const v=convoyWay(w,solids);if(!v){q.convoy=null;q.next=pause(w,r);return null}
  c.s+=PACE*dt;return c.s>=v.len?arrive(w,r):null;
 }
 if(w.clock<q.next)return null;
 // Somebody already knew about this one.
 if(q.plan){const {from,to}=q.plan;q.plan=null;const v=!w.places[from].free&&!w.places[to].free&&way(solids,spot(from),spot(to));if(v){q.next=pause(w,r);q.convoy={from,to,s:0};return {type:'depart',from,to,len:v.len}}}
 const taken=places.filter(v=>!w.places[v.id].free),far=v=>!p||Math.hypot(v.x-p.x,v.z-p.z)>85,starts=taken.filter(far);q.next=pause(w,r);
 for(let i=0;i<6&&taken.length>1&&starts.length;i++){
  const a=starts[Math.floor(r()*starts.length)%starts.length],b=taken[Math.floor(r()*taken.length)%taken.length];if(a===b)continue;
  const v=way(solids,[a.x,a.z],[b.x,b.z]);if(!v||v.len<110||v.len>560)continue;
  q.convoy={from:a.id,to:b.id,s:0};return {type:'depart',...q.convoy,len:v.len};
 }
 return null;
}
// Arriving stiffens the garrison, up to a point; losing it leaves them short.
export function arrive(w,r=Math.random){const c=w.road.convoy;w.road.convoy=null;w.road.next=pause(w,r);const p=w.places[c.to];if(p.grip<3)p.grip++;return {type:'arrive',...c}}
export function seize(w,r=Math.random){const c=w.road.convoy;w.road.convoy=null;w.road.next=pause(w,r);const p=w.places[c.to];p.grip=Math.max(0,p.grip-1);return {type:'seized',...c}}
// ---- The column that walks to take a place back.
export function muster(w,solids){
 const a=w.attack;if(!a)return null;const t=placeOf(a.id),d=v=>Math.hypot(v[0]-t.x,v[1]-t.z);
 const held=places.filter(v=>!w.places[v.id].free&&v.id!==a.id).map(v=>({at:[v.x,v.z],id:v.id})),doors=outerExits.map(e=>({at:[...e],id:''})).filter(v=>d(v.at)>110);
 for(const o of [...held.sort((x,y)=>d(x.at)-d(y.at)),...doors.sort((x,y)=>d(x.at)-d(y.at))]){const v=way(solids,o.at,[t.x,t.z]);if(!v||v.len<70||v.len>620)continue;a.from=o.at;a.base=o.id;a.cut=false;a.until=Math.max(a.until,w.clock+v.len/PACE+15);return a}
 return a;
}
export const columnWay=(w,solids)=>{const a=w.attack;if(!a?.from||a.cut)return null;return way(solids,a.from,spot(a.id))};
export const columnAt=(w,v)=>v.len-(w.attack.until-w.clock)*PACE;
// Killed on the way: the attack is over, or a great one loses its vanguard.
export function cutColumn(w){const a=w.attack;if(!a.great)return 'over';a.great=false;a.cut=true;a.until=w.clock+120;return 'thinned'}
export const normalizeColumn=a=>({from:Array.isArray(a?.from)&&a.from.length===2&&a.from.every(Number.isFinite)?[...a.from]:null,base:placeOf(a?.base)?a.base:'',cut:!!a?.cut});
// Places in the file: truck at 0, one ahead, the rest behind it.
export const file=(n,truck)=>Array.from({length:n},(_,i)=>truck?[6.2,-5.4,8.2,-7.4,-9.4,10.2][i]:-i*2.1);
export const slotAt=(w,s,i,truck)=>{const [x,z]=along(w,s),{yaw}=pose(w,s,1.5),o=(i%2?1:-1)*(truck?.55:.5);return [x+Math.cos(yaw)*o,z+Math.sin(yaw)*o]};
// The stopped truck as cover: squares along its length.
export const truckBoxes=t=>[-2.2,-.7,.8,2.3].map((k,i)=>({x:t.x+Math.sin(t.yaw)*-k,z:t.z-Math.cos(t.yaw)*-k,y:i?.95:1.15,w:1.9,d:1.9,h:i?1.9:2.3,m:'metal',hidden:true}));
