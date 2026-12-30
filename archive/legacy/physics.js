import RAPIER from './vendor/rapier.mjs';
export async function initPhysics(blocks){
 await RAPIER.init();
 const world=new RAPIER.World({x:0,y:-19,z:0});
 for(const [x,z,w,d,h] of blocks)world.createCollider(RAPIER.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,h/2,z));
 // Physical perimeter and floor: shots terminate on the arena, not beyond the world.
 for(const [x,y,z,w,h,d] of [[0,-.3,0,28,.5,45],[-14,4,0,.8,8,45],[14,4,0,.8,8,45],[0,4,-22.4,28,8,.8],[0,4,22.4,28,8,.8],[0,12,0,28,.4,45]])world.createCollider(RAPIER.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z));
 world.step();
 function ray(x,y,z,dx,dy,dz,max=40){const d=Math.hypot(dx,dy,dz);if(d<.0001)return null;const v={x:dx/d,y:dy/d,z:dz/d};const r=new RAPIER.Ray({x,y,z},v),hit=world.castRay(r,max,true);if(!hit)return null;const t=hit.timeOfImpact;return {distance:t,x:x+v.x*t,y:y+v.y*t,z:z+v.z*t}}
 function sight(x,z,xx,zz,y=1.1,yy=1.1){const dx=xx-x,dy=yy-y,dz=zz-z,d=Math.hypot(dx,dy,dz);if(d<.65)return true;return !ray(x+dx/d*.22,y+dy/d*.22,z+dz/d*.22,dx,dy,dz,d-.40)}
 return {ray,sight}
}
