// A shared flow field. Every enemy uses a single breadth-first traversal rather than a separate A* per frame.
export function createNavigation(blocked, size=.8, bounds={x:13.4,z:21.7}){
 const nx=Math.ceil(bounds.x*2/size), nz=Math.ceil(bounds.z*2/size), ox=-bounds.x, oz=-bounds.z;
 const cells=nx*nz, obstacle=new Uint8Array(cells), dist=new Int16Array(cells), queue=new Int32Array(cells);
 const index=(x,z)=>z*nx+x;
 const coord=i=>({x:ox+(i%nx+.5)*size,z:oz+(Math.floor(i/nx)+.5)*size});
 const cell=(x,z)=>index(Math.max(0,Math.min(nx-1,Math.floor((x-ox)/size))),Math.max(0,Math.min(nz-1,Math.floor((z-oz)/size))));
 for(let i=0;i<cells;i++){let p=coord(i);obstacle[i]=blocked(p.x,p.z,.44,0)?1:0}
 const neighbors=(i,cb)=>{let x=i%nx,z=(i/nx)|0;if(x>0)cb(i-1);if(x<nx-1)cb(i+1);if(z>0)cb(i-nx);if(z<nz-1)cb(i+nx)};
 function nearest(x,z){let i=cell(x,z);if(!obstacle[i])return i;let best=-1,bd=Infinity;for(let j=0;j<cells;j++){if(obstacle[j])continue;let p=coord(j),d=(p.x-x)**2+(p.z-z)**2;if(d<bd){bd=d;best=j}}return best}
 function rebuild(x,z){dist.fill(-1);let root=nearest(x,z);if(root<0)return;let first=0,last=0;queue[last++]=root;dist[root]=0;while(first<last){let i=queue[first++];neighbors(i,j=>{if(!obstacle[j]&&dist[j]<0){dist[j]=dist[i]+1;queue[last++]=j}})}}
 function direction(x,z,targetX,targetZ){let i=nearest(x,z);if(i<0||dist[i]<0)return null;let b=i;neighbors(i,j=>{if(dist[j]>=0&&dist[j]<dist[b])b=j});let p=b===i?{x:targetX,z:targetZ}:coord(b);let dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);return d>.06?{x:dx/d,z:dz/d}:null}
 return {rebuild,direction,debugDistance:(x,z)=>dist[nearest(x,z)],cells};
}
