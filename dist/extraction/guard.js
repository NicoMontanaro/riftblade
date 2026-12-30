// Tap-to-toggle defensive stance for the player. No pointer hold or sticky
// input is required; the simulation owns the stance and cancels conflicts.
export const GUARD_MIN_ENERGY=5;
export function cancelGuard(p){p.guard=false;p.guardAge=0;p.hang=0}
export function toggleGuard(p,allowed=true){
 if(p.guard){cancelGuard(p);return 'off'}
 if(p.weapon!=='katana'||!allowed||!p.grounded||p.dash>0||p.swapTime>0||p.reload>0||p.health<=0)return 'unavailable';
 if(p.energy<GUARD_MIN_ENERGY)return 'energy';
 p.guard=true;p.guardAge=0;p.aiming=false;p.fireBuffer=0;return 'on';
}
export function maintainGuard(p){
 if(!p.guard)return false;
 if(p.weapon!=='katana'||p.energy<GUARD_MIN_ENERGY||!p.grounded||p.dash>0||p.attack||p.swapTime>0||p.health<=0){p.guard=false;p.guardAge=0;return false}
 return true;
}
