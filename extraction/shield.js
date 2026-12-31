// A steel shield held in front. It stops everything that comes from there
// until it is opened (a rising or falling cut, a perfect block, a blast, a
// throw) or worn out. The shins stay uncovered. No imports: world.js asks.
export const SHIELD={cos:.40,open:2.4,shin:.42,turn:1.55};
export const raised=e=>e.craft==='shield'&&e.plate>0&&!(e.open>0)&&!e.down&&!e.launched&&!e.passing&&e.health>0;
export function stops(e,source){
 if(!raised(e)||e.bare)return false;const dx=source.x-e.x,dz=source.z-e.z,d=Math.hypot(dx,dz)||1;
 return (Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz)/d>SHIELD.cos;
}
// Returns true when that blow finished the plate.
export function wear(e,n){e.plate=Math.max(0,e.plate-n);if(e.plate)return false;e.stun=Math.max(e.stun||0,.8);return true}
export function openUp(e,time=SHIELD.open){if(e.craft!=='shield'||!(e.plate>0))return false;const was=!(e.open>0);e.open=Math.max(e.open||0,time);e.stun=Math.max(e.stun||0,.55);e.attack='';return was}
