// The last look round before anybody comes in. What somebody put down stands
// clear of the walls, no crown comes in through a stable or a watchtower, and
// no wire hangs over a hole in the ground.
import {basin} from './relief.js?v=164';
const loose={Fuel_Drum:[.62,.62],Fuel_Can:[.4,.4],SimReady_Crate:[1.2,1.2],SimReady_Box:[.7,.7],Camp_Barrel:[.62,.62],Camp_Pack:[.5,.5],Urban_Car:[2.1,4.5],Urban_Car_B:[2.1,4.5],Urban_Car_C:[2.1,4.5],Urban_Pickup:[2.1,4.9],Urban_Pickup_B:[2.1,4.9],War_Auto:[2.1,4.5],War_Cubiertas:[1.5,1.4],Camp_Sandbags:[2.2,.7]};
export const isWall=b=>!b.hidden&&!b.terrain&&!b.ry&&!b.roof&&!b.shape&&!b.assetKey&&b.h>.7&&Math.min(b.w,b.d)<=.75&&Math.max(b.w,b.d)>.7&&/stucco|rubble|brick|siding|corrug|concrete|stone|cont/.test(b.m);
const span=([w,d],yaw=0)=>{const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));return [w*c+d*s,w*s+d*c]};
// How far it has to move to come out, by the shortest way; null when it is clear.
export function wayOut(walls,x,z,w,d,y=0,h=1){
 for(const b of walls){if(b.y-b.h/2>y+h||b.y+b.h/2<y+.1)continue;const ox=(b.w+w)/2+.05-Math.abs(b.x-x),oz=(b.d+d)/2+.05-Math.abs(b.z-z);if(ox<=.02||oz<=.02)continue;return (Math.min(b.w,b.d)>.75?ox<oz:b.w<b.d)?[Math.sign(x-b.x||1)*ox,0]:[0,Math.sign(z-b.z||1)*oz]}
 return null;
}
export function tidy({items,solids,decor,fittings}){
 const walls=items.filter(isWall),moved=[];
 const bulky=items.filter(b=>isWall(b)||b.solid&&!b.hidden&&!b.assetFallback&&!b.assetKey&&!b.ry&&!b.roof&&!b.shape&&!b.mound&&!b.leaf&&!b.terrain&&b.h>.3&&b.y-b.h/2<1&&b.w<16&&b.d<16);
 const clear=(x,z,w,d,y,h)=>{let X=x,Z=z;for(let i=0;i<5;i++){const v=wayOut(bulky,X,Z,w,d,y,h);if(!v)return [X,Z];X+=v[0];Z+=v[1];if(Math.hypot(X-x,Z-z)>2.6)break}return null};
 const shift=(x,z,X,Z,r=.75)=>{for(const l of [items,solids])for(const b of l)if((b.hidden===true||b.hidden==='prop'||b.assetFallback)&&!b.leaf&&!b.tidied&&Math.abs(b.x-x)<r&&Math.abs(b.z-z)<r&&b.y<1.4&&b.w<5&&b.d<5){b.x+=X-x;b.z+=Z-z;b.tidied=true}for(const b of items)delete b.tidied;for(const b of solids)delete b.tidied};
 for(const o of fittings){if(!o.load)continue;const at=clear(o.x,o.z,1.62,1.42,o.y,1.2);if(at&&at[0]===o.x&&at[1]===o.z)continue;if(at){shift(o.x,o.z,...at,.05);[o.x,o.z]=at;moved.push([o.kind,...at])}}
 for(const o of decor){const size=loose[o[0]];if(!size||o[2]>.4||o[2]<-.4)continue;const [w,d]=span(size,o[4]||0),at=clear(o[1],o[3],w*(o[5]||1)*.96,d*(o[7]||1)*.96,o[2],.9);if(!at||at[0]===o[1]&&at[1]===o[3])continue;
  shift(o[1],o[3],...at,/Car|Pickup|Auto/.test(o[0])?1.7:.06);[o[1],o[3]]=at;moved.push([o[0],...at])}
 for(let i=decor.length-1;i>=0;i--){const [k,x,y,z]=decor[i];
  if(k==='War_Alambre'&&basin(x,z)>.12){decor.splice(i,1);continue}
  const big=/Tree|Arbol|Palma|Pine|Lapacho|Ceibo/.test(k);if(y<-1||y>1||!big&&!/Shrub/.test(k))continue;const m=big?/Palma/.test(k)?.7:2.3:.55;
  const on=!big&&decor.some(o=>/^(Fuel_|SimReady_|Camp_)/.test(o[0])&&Math.abs(o[2])<.5&&Math.hypot(o[1]-x,o[3]-z)<1.1);if(on){decor.splice(i,1);continue}if(!walls.some(b=>b.y+b.h/2>(big?1.6:.4)&&Math.abs(b.x-x)<b.w/2+m&&Math.abs(b.z-z)<b.d/2+m&&!/concrete/.test(b.m)))continue;decor.splice(i,1);
  if(big)for(const l of [items,solids])for(let j=l.length-1;j>=0;j--)if(l[j].hidden===true&&!l[j].leaf&&Math.abs(l[j].x-x)<.05&&Math.abs(l[j].z-z)<.05&&l[j].w<1.6&&l[j].d<1.6)l.splice(j,1)}
 return moved;
}
