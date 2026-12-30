// The woods that hide the camp: closed forest between the station road and the
// southern edge, crossed by one winding trail. Seeded, so every visit matches.
import {CAMP,refugeGate} from './safehouse.js?v=151';
export const woods={minX:-72,maxX:72,minZ:25,maxZ:116};
export const trail=[[2,21],[-5,33],[6,46],[12,57],[2,67],[refugeGate.x,refugeGate.z+3]];
// Round the fence and down to the dock on the riacho.
export const toDock=[[refugeGate.x,refugeGate.z-2.5],[16,73],[24,80],[26,96],[20,111],[10,119],[8,124]];
export function toTrail(x,z,trail_=trail){let best=Infinity;for(let i=1;i<trail_.length;i++){const [a,b]=trail_[i-1],[c,d]=trail_[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));best=Math.min(best,Math.hypot(x-a-u*t,z-b-v*t))}return best}
export const clearing=(x,z,pad=0)=>Math.abs(x-CAMP.x)<CAMP.w/2+pad&&Math.abs(z-CAMP.z)<CAMP.d/2+pad;
export const inWoods=(x,z)=>z>26&&z<woods.maxZ+1&&Math.abs(x)<woods.maxX;
export function populateMonte(B,decor){
 let seed=4177;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,D=(...a)=>decor.push(a),trees=[];
 // Trodden earth: overlapping turned strips instead of a drawn rectangle.
 for(const way of [trail,toDock])for(let i=1;i<way.length;i++){const [a,b]=way[i-1],[c,d]=way[i],l=Math.hypot(c-a,d-b);B((a+c)/2,.012+i*.0006,(b+d)/2,2.1,.024,l+1.2,'trail',false,Math.atan2(c-a,d-b)).print=true;for(let k=0;k<l;k+=1.25){const t=k/l;D('Refuge_Huella',a+(c-a)*t+(rnd()-.5)*.5,.022+.0004*(D.n=((D.n||0)+1)%9),b+(d-b)*t,rnd()*6.28,3.1+rnd()*.9,1,3.1+rnd()*.9)}}
 for(const [x,z,w,d,r] of [[1,0,9,8,.3],[-4,1,6,7,-.2],[5.5,-2,7,5,.5],[-6,-4,6,4,.1],[1,6,7,5,-.4]])B(CAMP.x+x,.011+.0007*w,CAMP.z+z,w,.022,d,'trail',false,r).print=true;
 for(const [x,z,s] of [[1,1,11],[-4,1,9],[6,-2,8],[-7,-4.4,6],[1,7,9],[0,-7,8],[7,3,6],[0,-10,6],[7.4,3.4,4],[-6,8.5,6]])D('Refuge_Huella',CAMP.x+x,.024+.0005*s,CAMP.z+z,x*2.3,s,1,s*.86);
 const fits=(x,z,gap)=>!trees.some(([a,b])=>Math.hypot(a-x,b-z)<gap);
 for(let i=0;i<1700&&trees.length<360;i++){
  const x=woods.minX+2+rnd()*(woods.maxX-woods.minX-4),z=woods.minZ+1.5+rnd()*(woods.maxZ-woods.minZ-3),near=toTrail(x,z);
  if(near<2.7||clearing(x,z,1.7)||!fits(x,z,near<16||clearing(x,z,14)?3.1:4.6))continue;trees.push([x,z]);if(toTrail(x,z,toDock)<2.4)continue;
  const s=.95+rnd()*.85,palm=rnd()<.12;D(palm?'Palma':'Frontier_Tree',x,0,z,rnd()*6.28,s*(palm?.8:1),s*(.95+rnd()*.3),s*(palm?.8:1));B(x,.9*s,z,.5*s,1.8*s,.5*s,'wood',true).hidden=true;
  if(rnd()<.5)D('Frontier_Shrub',x+1.3,0,z+(rnd()-.5)*2.4,rnd()*6.28,.7+rnd()*.7,.8+rnd()*.6,.7+rnd()*.7);
 }
 for(let i=0;i<520;i++){const x=woods.minX+rnd()*144,z=woods.minZ+rnd()*90,near=toTrail(x,z);if(near<1.5||clearing(x,z,.3))continue;D(rnd()<.22&&near>3?'Pajonal':'Frontier_Grass',x,.01,z,rnd()*6.28,.7+rnd()*.7,.6+rnd()*.6,.7+rnd()*.7)}
}
