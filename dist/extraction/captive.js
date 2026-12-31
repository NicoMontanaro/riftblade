// A neighbour held by the occupiers. Seated until freed; then he follows the
// operator on foot, copies his crouch and waits whenever he is left behind.
import {tickActor} from './world.js?v=165';
import {steer} from './enemies.js?v=165';
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const NEAR=2.6,FREE_REACH=2.1,HOME_REACH=5;
const looks=[
 {cara:'criollo',piel:'moreno',top:'remera',topColor:'hueso',bottom:'jean',bottomColor:'gastado',vest:'sin',kit:'sin',head:'pelo',hair:'costado',hairColor:'castano',beard:'dias',face:'sin',shoes:'tenis'},
 {cara:'viejo',piel:'mayor',top:'chomba',topColor:'azul',bottom:'cargo',bottomColor:'caqui',vest:'sin',kit:'sin',head:'gorra',vestColor:'oliva',hair:'rapado',hairColor:'canoso',beard:'completa',face:'sin',shoes:'running'},
 {cara:'pibe',piel:'joven',top:'camisa',topColor:'bordo',bottom:'jean',bottomColor:'negro',vest:'sin',kit:'sin',head:'gorro',vestColor:'coyote',hair:'corto',hairColor:'negro',beard:'candado',face:'sin',shoes:'trekking'}];
export function makeCaptive(actor,i=0){return Object.assign(actor,{captive:true,unarmed:true,weapon:'none',look:looks[i%looks.length],rest:'sit',freed:false,title:'Vecino',ai:{path:[],nextPath:0,index:0}})}
export function free(e){if(e.freed)return false;e.freed=true;e.rest='';e.rising=.7;return true}
export function tickCaptive(e,p,solids,dt){
 if(!e.freed){e.vx=e.vz=0;e.speed=0;return 'held'}
 e.rising=Math.max(0,(e.rising||0)-dt);
 const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz),far=e.walking?NEAR:NEAR+1;e.walking=d>far&&!e.rising;
 let input={x:0,z:0},face=e.yaw;
 if(e.walking){
  const [x,z]=steer(e,[p.x,p.z],solids,dt),pace=Math.min(1,.28+(d-NEAR)*.16);
  if(x||z){input={x:x*pace,z:z*pace};face=Math.atan2(x,-z)}
 }else if(d>.4)face=Math.atan2(dx,-dz);
 e.crouched=(p.duck||0)>.5&&d<9;
 e.yaw+=Math.max(-dt*7,Math.min(dt*7,angle(e.yaw,face)));
 tickActor(e,dt,solids,input);return e.walking?'follow':'wait';
}
export const delivered=(e,pads)=>!!e?.freed&&pads.find(([x,z])=>Math.hypot(x-e.x,z-e.z)<HOME_REACH)||null;
