// Where each block of the province sits. Places were authored on a tighter grid;
// spot() moves every coordinate of that grid to open country between them.
export const SIDE=34,NORTH=40;
export const spot=(x,z)=>[x+(Math.abs(x)>=73||Math.abs(x)>=67&&z<-84?Math.sign(x)*SIDE:0),z-(z<=-195&&Math.abs(x)<=40?NORTH:0)];
export const moved=list=>list.map(([x,z,...rest])=>[...spot(x,z),...rest]);
export const at=o=>{const [x,z]=spot(o.x,o.z);return {...o,x,z}};
// The same tools a builder uses, standing on the moved ground.
export const movedTools=(B,cover,decor,signs)=>({B:(x,y,z,...r)=>{const [a,b]=spot(x,z);return B(a,y,b,...r)},cover:(x,z,...r)=>cover(...spot(x,z),...r),decor:{push:(...l)=>decor.push(...l.map(([k,x,y,z,...r])=>{const [a,b]=spot(x,z);return [k,a,y,b,...r]}))},signs:{push:(...l)=>signs.push(...l.map(([t,x,y,z,...r])=>{const [a,b]=spot(x,z);return [t,a,y,b,...r]}))}});
