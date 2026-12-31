// Finding one's way below the ground: the same questions the big map answers
// (is it clear, how do I get there), asked on the half metre grid of one place.
import {blocked,norm} from './world.js?v=161';
import {steer} from './enemies.js?v=161';
import {placeUnder,below,DOWN} from './under.js?v=161';
const Y=.12-DOWN,CELL=.5,NEAR=[[1,0],[-1,0],[0,1],[0,-1]],grids=new WeakMap();
export const inside=(x,z)=>!!placeUnder(x,z);
const free=(solids,x,z,r=.36)=>inside(x,z)&&!blocked(solids,x,z,Y,r);
export function walkClear(solids,x,z,tx,tz){
 const d=Math.hypot(tx-x,tz-z);for(let t=.3;t<d;t+=.3)if(!free(solids,x+(tx-x)*t/d,z+(tz-z)*t/d))return false;return free(solids,tx,tz);
}
// The rooms never change: each place is measured once.
function gridOf(solids,p){
 let all=grids.get(solids);if(!all)grids.set(solids,all=new Map());let g=all.get(p.id);if(g)return g;
 const [x0,x1,z0,z1]=p.box,w=Math.round((x1-x0)/CELL)+1,h=Math.round((z1-z0)/CELL)+1,open=new Uint8Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)open[j*w+i]=free(solids,x0+i*CELL,z0+j*CELL)?1:0;
 all.set(p.id,g={x0,z0,w,h,open});return g;
}
// A door opened or shut: measure again.
export const forget=solids=>grids.delete(solids);
function cell(g,x,z){
 const a=Math.round((x-g.x0)/CELL),b=Math.round((z-g.z0)/CELL);let best=-1,near=Infinity;
 for(let j=b-2;j<=b+2;j++)for(let i=a-2;i<=a+2;i++){if(i<0||j<0||i>=g.w||j>=g.h||!g.open[j*g.w+i])continue;const d=Math.hypot(g.x0+i*CELL-x,g.z0+j*CELL-z);if(d<near){near=d;best=j*g.w+i}}return best;
}
export function route(solids,sx,sz,tx,tz){
 const p=placeUnder(sx,sz);if(!p||placeUnder(tx,tz)!==p)return [];const g=gridOf(solids,p),from=cell(g,sx,sz),to=cell(g,tx,tz);if(from<0||to<0||from===to)return [];
 const back=new Int32Array(g.w*g.h).fill(-1),q=[from];back[from]=from;
 for(let k=0;k<q.length&&back[to]<0;k++){const at=q[k],i=at%g.w,j=(at-i)/g.w;for(const [a,b] of NEAR){const x=i+a,z=j+b,n=z*g.w+x;if(x<0||z<0||x>=g.w||z>=g.h||!g.open[n]||back[n]>=0)continue;back[n]=at;q.push(n)}}
 if(back[to]<0)return [];const out=[];for(let k=to;k!==from;k=back[k])out.push([g.x0+k%g.w*CELL,g.z0+Math.floor(k/g.w)*CELL]);return out.reverse();
}
// One step towards a goal, round the corners.
export function guide(e,goal,solids,dt){
 const a=e.ai,[tx,tz]=goal;if(walkClear(solids,e.x,e.z,tx,tz)){a.path=[];return norm(tx-e.x,tz-e.z)}
 a.nextPath-=dt;if(a.nextPath<=0||!a.path.length&&a.nextPath<.6){a.path=route(solids,e.x,e.z,tx,tz);a.nextPath=.9}
 while(a.path.length&&Math.hypot(a.path[0][0]-e.x,a.path[0][1]-e.z)<.3)a.path.shift();if(!a.path.length)return norm(tx-e.x,tz-e.z);
 let far=0;for(let i=1;i<Math.min(a.path.length,8);i++)if(walkClear(solids,e.x,e.z,...a.path[i]))far=i;a.path.splice(0,far);return norm(a.path[0][0]-e.x,a.path[0][1]-e.z);
}
export const burrow={inside,walkClear,route};
// Following somebody up and down the stairs, at a friend's distance. Returns the
// way to walk, or null to stand still.
export function trail(e,p,solids,dt,near=2.4){
 const under=below(e),want=below(p),c=e.stair;
 if(c){const to=c.up?c.s.top:c.s.foot;if(Math.abs(e.z-to)<.3&&(c.up?e.y>-.15:e.y<-DOWN+.2)||(c.age=(c.age||0)+dt)>9){e.stair=null;e.ai.path=[];e.ai.nextPath=0}else return norm(c.s.x-e.x,to-e.z)}
 if(under!==want){
  const place=under?placeUnder(e.x,e.z):placeUnder(p.x,p.z),s=place?.shafts.filter(s=>s.open).sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z))[0];if(!s)return null;
  const to=[s.x,under?s.foot:s.top];if(Math.hypot(to[0]-e.x,to[1]-e.z)<.35){e.stair={s,up:under};return norm(0,(under?s.top:s.foot)-e.z)}return under?guide(e,to,solids,dt):steer(e,to,solids,dt);
 }
 if(Math.hypot(p.x-e.x,p.z-e.z)<(e.walking?near:near+1))return null;return under?guide(e,[p.x,p.z],solids,dt):steer(e,[p.x,p.z],solids,dt);
}
