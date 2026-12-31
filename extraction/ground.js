// What somebody is standing on, for the sound of his steps.
const cells=new WeakMap(),S=8,key=(x,z)=>Math.floor(x/S)+','+Math.floor(z/S);
function index(items){
 if(cells.has(items))return cells.get(items);const map=new Map();
 for(const b of items){if(b.hidden||b.terrain||b.shape)continue;const r=Math.max(b.w,b.d)*(b.ry?.75:.5);
  for(let x=Math.floor((b.x-r)/S);x<=Math.floor((b.x+r)/S);x++)for(let z=Math.floor((b.z-r)/S);z<=Math.floor((b.z+r)/S);z++){const k=x+','+z;if(!map.has(k))map.set(k,[]);map.get(k).push(b)}}
 cells.set(items,map);return map;
}
export function groundUnder(items,p,rain=0){
 if(p.wet>.02)return 'wet';let best=null,top=-Infinity;
 for(const b of index(items).get(key(p.x,p.z))||[]){const t=b.y+b.h/2;if(t>p.y+.09||t<p.y-.12||t<=top)continue;
  const c=Math.cos(b.ry||0),s=Math.sin(b.ry||0),dx=p.x-b.x,dz=p.z-b.z;if(Math.abs(dx*c-dz*s)<=b.w/2&&Math.abs(dx*s+dz*c)<=b.d/2){top=t;best=b}}
 const m=best?.m;if(!m||m==='earth')return rain>.35?'mud':'grass';
 return m==='wood'||m==='siding'?'wood':m==='soil'||m==='trail'&&rain>.35?'mud':m==='water'?'wet':'stone';
}
// The same ground sounds different running through it, or up to the shins.
export const treadOf=(g,e)=>g==='grass'&&(e.speed||0)>3.6&&!(e.duck>.5)?'grassrun':g==='wet'&&(e.wet||0)>.17?'wade':g;
// A roof overhead: rain sounds outside, and the ears are less covered.
export function roofed(items,p){for(const b of index(items).get(key(p.x,p.z))||[]){if(b.y-b.h/2>p.y+1.7&&b.w*b.d>3&&Math.abs(p.x-b.x)<b.w/2&&Math.abs(p.z-b.z)<b.d/2)return true}return false}
