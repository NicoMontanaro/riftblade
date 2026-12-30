// Fires out in the field: which burn, lighting one, putting it out. The save
// keeps, per camp, until when he left it burning; below zero, put out until.
export const BURN=900,OUT=600,LIGHT=3.2,REACH=1.5;
export function normalizeHearth(save){const o=save.world.hearth&&typeof save.world.hearth==='object'?save.world.hearth:{},c=save.world.clock;save.world.hearth=Object.fromEntries(Object.entries(o).filter(([k,v])=>typeof k==='string'&&Number.isFinite(v)&&Math.abs(v)>c&&Math.abs(v)<=c+BURN));return save}
// Whoever lives there keeps it fed; an empty camp is cold until somebody lights it.
export function burning(c,w){const v=w.hearth?.[c.id];if(v){if(v>0&&v>w.clock)return true;if(v<0&&-v>w.clock&&(!c.occupied||c.cleared))return false}return !!(c.occupied||c.cleared)}
export const hostile=c=>!!c.occupied&&!c.cleared;
export const light=(w,id)=>{(w.hearth??={})[id]=w.clock+BURN};
export const quench=(w,id)=>{(w.hearth??={})[id]=-(w.clock+OUT)};
export const lightTime=rain=>LIGHT*(1+(rain||0));
export const fireSpots=sites=>sites.flatMap(c=>c.props.filter(p=>p[0]==='Camp_Fire'||p[0]==='Camp_Barrel').map(p=>({id:c.id,x:c.x+p[1],z:c.z+p[2],barrel:p[0]==='Camp_Barrel'})));
// Close by and looking at it, so that it never competes with the log behind.
export function fireAt(list,p){if(Math.abs(p.y)>.8)return null;let best=null,d=REACH;for(const f of list){const x=f.x-p.x,z=f.z-p.z,k=Math.hypot(x,z);if(k<d&&(x*Math.sin(p.yaw)-z*Math.cos(p.yaw))/(k||1)>.5){d=k;best=f}}return best}
