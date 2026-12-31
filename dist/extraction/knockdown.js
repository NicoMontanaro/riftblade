// Off their feet: thrown on the back, a moment on the ground, then up again.
import {tickActor} from './world.js?v=161';
export const DOWN={land:.30,lie:.75,end:2.15};
export function knockdown(e,direction,push=1){
 if(!e.enemy||e.health<=0||e.role==='boss'||e.role==='machine'||e.chief||e.perch||e.down)return false;
 e.launched=false;e.down={age:0};e.yaw=direction+Math.PI;e.attack='';e.reload=0;e.guard=false;e.crouched=false;e.duck=0;e.rest='';
 e.impactVX=Math.sin(direction)*2.6*push;e.impactVZ=-Math.cos(direction)*2.6*push;return true;
}
// How flat the body is: what the bullets and the camera have to know.
export const flatness=age=>age<DOWN.land?age/DOWN.land:age<1.15?1:Math.max(0,1-(age-1.15)/.8);
export function tickDown(e,dt,solids){
 const a=e.ai;if(a){a.windup=0;a.burst=0;a.seen=true;a.memory=Math.max(a.memory||0,3)}
 e.stun=Math.max(e.stun||0,.1);tickActor(e,dt,solids,{});e.down.age+=dt;e.low=.88*flatness(e.down.age);
 if(e.down.age>=DOWN.end){e.down=null;e.low=0;e.stun=0}
}
