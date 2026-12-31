// GunZ-style moves on walls and in the air. Only the player uses them; each one
// starts from a button that already exists and is limited by stamina.
export const CLIMB={time:.52,up:7.4,cost:10,max:2};
export const HANG={time:2.4,cost:6,drain:9};
export const SLAM={cost:20,fall:19,radius:3.3,minHeight:.7,recover:.30};
// Straight into the wall: run up instead of along it.
export function climbs(p,ax,az,[wx,wz]){return !p.enemy&&(p.climbCount||0)<CLIMB.max&&ax*wx+az*wz<-.80&&p.energy>=CLIMB.cost}
// Blade in the wall: hold guard in the air beside it.
export function tryHang(p,wall,pressed){
 if(!pressed||p.enemy||!wall||p.grounded||p.weapon!=='katana'||p.hang>0||p.hangUsed||p.attack||p.dash>0||p.slam||p.energy<HANG.cost)return false;
 p.hang=HANG.time;p.hangUsed=true;p.hangYaw=Math.atan2(-wall[0],wall[1]);p.energy-=HANG.cost;p.wall=p.kick=0;p.airDashed=false;p.vx=p.vy=p.vz=0;return true;
}
export function trySlam(p,pressed,height){
 if(!pressed||p.enemy||p.grounded||p.weapon!=='katana'||p.slam||p.attack||height<SLAM.minHeight||p.energy<SLAM.cost)return false;
 p.slam=true;p.slamFrom=p.y;p.energy-=SLAM.cost;p.hang=p.wall=p.kick=p.dash=0;p.vy=-SLAM.fall;p.vx*=.35;p.vz*=.35;return true;
}
// Called on touching the ground. The game reads "slammed" once.
export function land(p){
 p.hang=0;p.hangUsed=false;p.climbCount=0;p.climbing=false;
 if(p.slam){p.slam=false;p.slammed=Math.min(1.6,1+Math.max(0,p.slamFrom-p.y-1.5)*.12);p.slamRest=SLAM.recover;p.combatLock=Math.max(p.combatLock||0,.5);p.vx=p.vz=0}
}
