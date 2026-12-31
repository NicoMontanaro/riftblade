import {catchLadder,tickLadder} from './ladders.js?v=165';
import {parries} from './habits.js?v=165';
import {stops,wear} from './shield.js?v=165';
import {gap} from './danger.js?v=165';
import {plantBeds} from './stealth.js?v=165';
import {settleLoot,growGrass} from './context.js?v=165';
import {district} from './district.js?v=165';
import {populateUnder,loot as cellarLoot} from './under.js?v=165';
import {bottomAt,basin,wading,wadePace} from './relief.js?v=165';
import {FLOAT} from './river.js?v=165';
import {populateEsteros,settle} from './esteros.js?v=165';
import {populateWar} from './war.js?v=165';
import {windowAhead,tickPass} from './windows.js?v=165';
import {advanceAim} from './cover.js?v=165';
import {registerImpact,tickReaction} from './reaction.js?v=165';
import {CLIMB,HANG,climbs,tryHang,trySlam,land} from './moves.js?v=165';
import {populateStables,stables} from './stables.js?v=165';
import {spot} from './layout.js?v=165';
import {populateBase} from './safehouse.js?v=165';
import {populatePulperia} from './pulperia.js?v=165';
import {populateChapels} from './chapels.js?v=165';
import {built,crates,runs,rails,chimneys,openings} from './buildings.js?v=165';
import {stairwork} from './stairwork.js?v=165';
import {tidy} from './tidy.js?v=165';
import {placards} from './placards.js?v=165';
import {LOAD,loadAt,populateYards,dressWalls,dressCamps,furnishSheds} from './yards.js?v=165';
import {populateRooms,tradeOf} from './rooms.js?v=165';
import {populateMonte} from './monte.js?v=165';
export {modules,canBuild,build} from './safehouse.js?v=165';
import {armOf,gapOf,cool} from './cadence.js?v=165';
import {DASH_TIME,SLIDE_TIME,CANCEL_TIME,AIR_DASH_TIME,groundResponse,movementProfile,bufferAction} from './mobility.js?v=165';
import {SLASH} from './timing.js?v=165';
import {populateDistrict} from './district.js?v=165';
import {populateWeathering} from './weathering.js?v=165';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const norm=(x,z)=>{let d=Math.max(.0001,Math.hypot(x,z));return [x/d,z/d]};
export function freshSave(){return {stock:{metal:4,circuits:1,supplies:2},built:{workshop:false,clinic:false,bunker:false},runs:0,extractions:0}}
export function bank(save,bag,success){if(success){for(let k of Object.keys(save.stock))save.stock[k]+=bag[k]||0;save.extractions++}return {metal:0,circuits:0,supplies:0}}
export function phase(p){if(!p.attack)return'idle';let t=p.attackAge;if(p.attack==='slash'){if(t<SLASH.windup)return'windup';if(t<SLASH.activeEnd)return'active';if(t<SLASH.end)return'recovery'}else if(p.attack==='shot'){if(t<Math.min(.075,gapOf(armOf(p))*.55))return'active';if(t<.17)return'recovery'}return'idle'}
// A blade that connected may be cancelled during its active frames. A miss
// stays committed until recovery.
export const hitConfirmed=p=>!p.enemy&&p.attack==='slash'&&!!p.slashHits?.size;
export function canAct(p,next){
 if(p.passing||p.ladder||p.deed||p.holding&&next!=='shot'||p.drag&&next!=='dash')return false;
 if(!p.enemy&&p.low>.2&&['slash','guard','jump'].includes(next))return false;
 if(p.dash>0&&p.evasion==='roll'&&next==='jump')return false;
 if(p.slam||p.slamRest>0||p.hang>0&&next!=='jump'&&next!=='dash')return false;
 const stepping=p.dashCancel&&next==='slash'&&p.dash<=p.dashDuration-.07;
 if((p.swapTime>0||p.dashGround&&p.dash>.08&&!stepping)&&['shot','slash','reload'].includes(next))return false;let st=phase(p);if(st==='active'&&hitConfirmed(p)&&['dash','jump','guard'].includes(next))return true;return st==='idle'||st==='recovery'&&(next!=='shot'||p.attack!=='shot'||(p.shotWait||0)<=1e-6)&&(next!=='slash'||p.attack!=='slash'||p.attackAge>=.46)}
// Two of every three windows of a lived-in floor show light at night.
const litPanes=()=>[...openings.values()].filter(([x,z,sill])=>sill%3<1.3&&Math.abs(Math.round(x*5+z*3+sill))%3&&built.some(b=>!b.hall&&Math.abs(x-b.x)<b.w/2+.3&&Math.abs(z-b.z)<b.d/2+.3&&sill<b.floors*3&&tradeOf(b,Math.floor(sill/3)))).map(([x,z,sill,hor])=>[x,sill,z,hor]);
export function mapData(levels={}){
 const items=[],solids=[],decor=[],signs=[],fittings=[];built.length=crates.length=runs.length=rails.length=chimneys.length=0;
 const B=(x,y,z,w,h,d,m,solid=false,ry=0)=>{let o={x,y,z,w,h,d,m,ry,solid};items.push(o);if(solid)solids.push(o);return o}
 // Something to get behind: what it is depends on whose place it is.
 const cover=(x,z,y=0)=>{B(x,y+LOAD[1]/2,z,...LOAD,'wood',true).hidden='prop';fittings.push({kind:loadAt(x,z),x,y,z,yaw:0,load:true})};
 populateDistrict(B,cover,decor,signs);populateEsteros(B,cover,decor,signs);populateWeathering(decor);settle(decor,items,solids);populateWar(B,decor,signs,solids,items);plantBeds(decor);
 populateStables(B,decor,signs);populateMonte(B,decor);populateChapels(B,decor);populatePulperia(B,decor,signs);const barriers=populateBase(B,decor,levels);
 // Nothing grows through a floor, and no crown comes in through a wall.
 for(let i=decor.length-1;i>=0;i--){const [k,x,y,z]=decor[i],big=/Tree|Arbol|Palma|Pine|Lapacho|Ceibo/.test(k);if(y<-1||y>1||!big&&!/Shrub|Grass|Pajonal|Juncal|Reeds|Weeds|Monte/.test(k))continue;const m=big?/Palma/.test(k)?.9:1.45:.35;
  if(!built.some(b=>Math.abs(x-b.x)<b.w/2+m&&Math.abs(z-b.z)<b.d/2+m))continue;decor.splice(i,1);if(big)for(const l of [items,solids])for(let j=l.length-1;j>=0;j--)if(l[j].hidden===true&&!l[j].leaf&&Math.abs(l[j].x-x)<.05&&Math.abs(l[j].z-z)<.05&&l[j].w<1.6&&l[j].d<1.6)l.splice(j,1)}
 // What can be found leans on something, and tall grass grows by the camps.
 tidy({items,solids,decor,fittings});furnishSheds({B,solids,fittings});const keep=[...district.foes,...district.exits,district.spawn],loot=settleLoot(district.loot,{B,decor,solids,items,keep});growGrass({decor,solids,items,keep:[...keep,...loot]});populateUnder(B,decor,items,fittings);loot.push(...cellarLoot);populateRooms(B,solids,fittings,signs,[...keep,...loot]);populateYards({B,solids,items,fittings,decor,keep:[...keep,...loot]});
 dressWalls({B,solids,items,fittings,decor,keep:[...keep,...loot]});dressCamps({B,solids,items,fittings,decor,keep:[...keep,...loot]});placards({B,signs,solids,items,decor,keep:[...keep,...loot]});
 // Hanging cloth: nobody sees or shoots through it, anybody walks through it.
 solids.veils=solids.filter(b=>b.veil);for(const b of solids.veils)solids.splice(solids.indexOf(b),1);
 // No little roof over a door that already opens under a porch.
 for(const a of items.filter(b=>b.awning))if(items.some(b=>!b.awning&&!a.awning.includes(b)&&!b.shape&&b.y>2&&b.y<3.6&&Math.min(b.w,b.d)>1&&Math.abs(b.x-a.x)<(b.w+1.6)/2&&Math.abs(b.z-a.z)<(b.d+.5)/2&&b.h<.6&&b.m!=='wood'))for(const q of a.awning)items.splice(items.indexOf(q),1);
 // Nor under an eave so low that the hood would come out through the tiles.
 for(const a of items.filter(b=>b.awning))if(items.some(r=>r.shape==='slopes'&&r.y-r.h/2<a.y+.62&&r.y+r.h/2>a.y&&Math.abs(r.x-a.x)<(r.w+.6)/2&&Math.abs(r.z-a.z)<(r.d+1.2)/2))for(const q of a.awning)if(items.includes(q))items.splice(items.indexOf(q),1);
 fittings.push(...stairwork(runs,rails,solids));
 // Light where people pray and where the horses stand.
 for(const [x,z] of [[0,-172.5],[0,-181]]){const [X,Z]=spot(x,z);fittings.push({kind:'farol_rueda',x:X,y:4.1,z:Z,yaw:0,floor:0,inside:true})}
 for(const s of stables)if(!s.of)fittings.push({kind:'farol',x:s.x,y:2.42,z:s.z,yaw:0,floor:0,inside:true});
 return {items,solids,decor,fittings,panes:litPanes(),smoke:chimneys.filter(c=>/casa|familia|costurera|pescador|puestero|panaderia|fonda|rancho|carpintero/.test(tradeOf(built.find(b=>b.x===c[3]&&b.z===c[4])||{},0)||'')).map(c=>c.slice(0,3)),signs,barriers,loot,doors:solids.filter(b=>b.leaf)}
}
const hashes=new WeakMap(),cellSize=8;
function spatial(solids){let h=hashes.get(solids);if(h)return h;h=new Map();for(let b of solids)for(let x=Math.floor((b.x-b.w/2-1)/cellSize);x<=Math.floor((b.x+b.w/2+1)/cellSize);x++)for(let z=Math.floor((b.z-b.d/2-1)/cellSize);z<=Math.floor((b.z+b.d/2+1)/cellSize);z++){let k=x+','+z;if(!h.has(k))h.set(k,[]);h.get(k).push(b)}hashes.set(solids,h);return h}
export function localSolids(solids,x,z){return spatial(solids).get(Math.floor(x/cellSize)+','+Math.floor(z/cellSize))||[]}
// A solid that comes and goes, such as a truck that stops on the road.
const cellsOf=(h,b,f)=>{for(let x=Math.floor((b.x-b.w/2-1)/cellSize);x<=Math.floor((b.x+b.w/2+1)/cellSize);x++)for(let z=Math.floor((b.z-b.d/2-1)/cellSize);z<=Math.floor((b.z+b.d/2+1)/cellSize);z++)f(x+','+z)};
export function placeSolid(solids,b){const h=spatial(solids);if(solids.includes(b))return;solids.push(b);cellsOf(h,b,k=>{if(!h.has(k))h.set(k,[]);h.get(k).push(b)})}
export function liftSolid(solids,b){const i=solids.indexOf(b),h=spatial(solids);if(i<0)return;solids.splice(i,1);cellsOf(h,b,k=>{const l=h.get(k),j=l?l.indexOf(b):-1;if(j>=0)l.splice(j,1)})}
// Query cells touched by the short camera ray or a longer weapon trace. The
// same AABB test is still used; this only avoids scanning the whole map.
export function segmentSolids(solids,x,z,xx,zz,pad=0){
 let hash=spatial(solids),out=new Set(solids.veils);
 let ax=Math.floor((Math.min(x,xx)-pad)/cellSize),bx=Math.floor((Math.max(x,xx)+pad)/cellSize);
 let az=Math.floor((Math.min(z,zz)-pad)/cellSize),bz=Math.floor((Math.max(z,zz)+pad)/cellSize);
 for(let i=ax;i<=bx;i++)for(let j=az;j<=bz;j++)for(let b of hash.get(i+','+j)||[])out.add(b);
 return out;
}

// Height of the visible body: seated and sleeping troops are lower targets.
export const bodyTop=p=>p.craft==='dog'?.86:p.craft==='mortar'?1.15:p.rest==='sleep'?.52:p.rest==='sit'?1.34:1.77-.48*(p.duck||0)-.72*(p.low||0);
// `low` is the way from a crouch to lying on the ground (enemies only).
// Something low right ahead stops a crouched shot and lets a standing one by.
export function overTop(p,solids,reach=1.6){
 const x=p.x+Math.sin(p.yaw)*reach,z=p.z-Math.cos(p.yaw)*reach,at=h=>lineClear(solids,p.x,p.y+h,p.z,x,p.y+h,z);return !at(.90)&&at(1.38);
}
export const lowerBy=p=>.48*(p.duck||0)+.54*(p.low||0)+(p.craft==='dog'?.62:0)+(p.boat?.44:0);
export function blocked(solids,x,z,y,r=.34,height=1.65){
 return localSolids(solids,x,z).some(b=>(b.h>.28||height<1.65)&&y<b.y+b.h/2-.04&&y+height>b.y-b.h/2+.05&&Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)
}
// What a boat's crew stands on: nothing around them and planks underfoot.
export const DECK=Object.assign([],{deck:.02});
export function floorAt(solids,x,z,prior,pad=.06){if(solids.deck!==undefined)return solids.deck;let floor=-bottomAt(x,z);for(let b of localSolids(solids,x,z)){let top=b.y+b.h/2;if(top<=prior+.34&&top>floor&&Math.abs(x-b.x)<b.w/2+pad&&Math.abs(z-b.z)<b.d/2+pad)floor=top}return floor}
// Solids touching a standing body at a position. Same test as blocked().
function touching(solids,x,z,y,r,height){
 return localSolids(solids,x,z).filter(b=>(b.h>.28||height<1.65)&&y<b.y+b.h/2-.04&&y+height>b.y-b.h/2+.05&&Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);
}
const BODY=.34,PUSH=2.6;
export function move(solids,o,dx,dz,dt=1/60){const step=o.grounded?.31:0;
 const contacts=(x,z)=>o.duck?touching(solids,x,z,Math.max(o.y,floorAt(solids,x,z,o.y)),BODY,1.65-lowerBy(o)):touching(solids,x,z,o.y+step,BODY,1.65);
 // Dropping past a ledge leaves the body a few centimetres inside it. Every
 // step used to be refused there. Now a step may leave or slide along a solid
 // that already touches the body, but never go deeper nor enter another one.
 let inside=contacts(o.x,o.z);
 // Out of his depth nobody goes on: that takes a boat.
 const deep=(x,z)=>basin(x,z)>FLOAT&&basin(x,z)>basin(o.x,o.z)&&floorAt(solids,x,z,o.y)<-FLOAT;
 const free=(x,z)=>!(deep(x,z)&&(o.tooDeep=true))&&contacts(x,z).every(b=>{
  if(!inside.includes(b))return false;
  if(x!==o.x)return Math.abs(x-b.x)>=Math.abs(o.x-b.x)||Math.abs(o.z-b.z)>=b.d/2;
  return Math.abs(z-b.z)>=Math.abs(o.z-b.z)||Math.abs(o.x-b.x)>=b.w/2;
 });
 if(free(o.x+dx,o.z)){o.x+=dx;if(inside.length)inside=contacts(o.x,o.z)}
 if(free(o.x,o.z+dz)){o.z+=dz;if(inside.length)inside=contacts(o.x,o.z)}
 // Ease out of what remains, through the nearest open side.
 for(const b of inside){
  const px=b.w/2+BODY-Math.abs(o.x-b.x),pz=b.d/2+BODY-Math.abs(o.z-b.z);if(px<=0||pz<=0)continue;
  const sx=o.x<b.x?-1:1,sz=o.z<b.z?-1:1;
  for(const [x,z,depth] of px<pz?[[sx,0,px],[0,sz,pz]]:[[0,sz,pz],[sx,0,px]]){
   const n=Math.min(depth+1e-4,PUSH*dt),X=o.x+x*n,Z=o.z+z*n;
   if(contacts(X,Z).every(c=>inside.includes(c))){o.x=X;o.z=Z;break}
  }
 }
}
// Exact slab test over the open part of the segment (the ends leave room for the
// actors' own bodies). Point sampling used to skip walls thinner than its step.
export function lineClear(solids,x,y,z,xx,yy,zz){
 const dx=xx-x,dy=yy-y,dz=zz-z,d=Math.hypot(dx,dy,dz);
 if(d<=.65)return true;
 const from=.30/d,to=(d-.35)/d;
 for(const b of segmentSolids(solids,x,z,xx,zz)){
  let near=from,far=to;
  for(const [o,v,c,h] of [[x,dx,b.x,b.w/2],[y,dy,b.y,b.h/2-.02],[z,dz,b.z,b.d/2]]){
   if(Math.abs(v)<1e-9){if(Math.abs(o-c)>=h){near=1;far=0;break}continue}
   const m=(c-h-o)/v,n=(c+h-o)/v;
   near=Math.max(near,Math.min(m,n));far=Math.min(far,Math.max(m,n));
   if(near>=far)break;
  }
  if(near<far)return false;
 }
 return true;
}
// Only what the body itself reaches: not the furniture of the storey above.
export function wallNormal(solids,p){let x=0,z=0;for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(blocked(solids,p.x+dx*.72,p.z+dz*.72,p.y+.85,.11,.75)){x-=dx;z-=dz}return Math.hypot(x,z)>0?norm(x,z):null}
export function createActor(x,z,enemy=false){return {x,z,y:0,vx:0,vz:0,vy:0,yaw:0,duck:0,crouched:false,grounded:true,jumps:0,health:100,maxHP:100,armor:0,energy:100,ammo:18,reserve:54,weapon:'rifle',attack:'',attackAge:0,hitDone:false,guard:false,guardAge:0,dash:0,dx:0,dz:0,wall:0,kick:0,kx:0,kz:0,inv:0,reload:0,enemy,hit:0,stun:0,chain:0,chainTime:0,speed:0,anim:0,cd:1+Math.random(),dodge:1+Math.random()*3,phase:Math.random()*6.28}}
export function replenish(p){let n=Math.min((p.mag||18)-p.ammo,p.reserve);p.ammo+=n;p.reserve-=n}
export function damage(p,n,source,melee=false){if(p.inv>0||p.turning>0||p.health<=0)return 0;if(p.exposed>0)n*=1.5;if(p.holding&&p.soak?.(p,n,source)>=0)return 0;if(p.horse?.soak?.(n,source))return 0;if(!p.enemy)p.hurtBy=source;n*=gap(source,p);if(p.craft&&stops(p,source)){p.blockSerial=(p.blockSerial||0)+1;p.blockPrevented=n;p.blockPerfect=false;p.broke=wear(p,n);registerImpact(p,source,{melee,health:0,armor:0,blocked:true});return 0}let beforeHealth=p.health,beforeArmor=p.armor,blockedHit=false;let [x,z]=norm(source.x-p.x,source.z-p.z),front=Math.sin(p.yaw)*x-Math.cos(p.yaw)*z>.27;if(melee&&p.bracer&&p.enemy&&parries(p,source)){p.bracer=false;p.bracerOff=true;p.blockSerial=(p.blockSerial||0)+1;p.blockPrevented=n;p.blockPerfect=false;p.stun=Math.max(p.stun||0,.22);registerImpact(p,source,{melee,health:0,armor:0,blocked:true});return 0}if(p.guard&&front){blockedHit=true;let incoming=n;n*=melee?(p.guardAge<.115?0:.18):.38;p.blockSerial=(p.blockSerial||0)+1;p.blockPrevented=incoming-n;p.blockPerfect=melee&&n===0;p.energy=Math.max(0,p.energy-(p.enemy?n*.2:Math.max(2,p.blockPrevented*.35)));if(p.energy<5&&!p.enemy)p.guard=false}let absorbed=Math.min(p.armor,n*(source?.pierce?.33:.65));p.armor-=absorbed;n-=absorbed;p.health=Math.max(0,p.health-n);p.hit=.20;registerImpact(p,source,{melee,health:beforeHealth-p.health,armor:beforeArmor-p.armor,blocked:blockedHit});return n}
// Probe the approach, lip and exit. Only shape takeoff, never bypass collisions.
export function hurdleHeight(p,solids,x,z){
 if(p.enemy||!p.grounded||p.aiming||p.guard||Math.hypot(x,z)<.65)return 0;
 const [dx,dz]=norm(x,z);
 let high=0,clear=false;
 for(let i=1;i<=12;i++){
  const X=p.x+dx*i*.2,Z=p.z+dz*i*.2;
  const h=floorAt(solids,X,Z,p.y+.84)-p.y;
  if(h>.36){
   if(clear||(!high&&i>7)||h>1.12)return 0;
   high=Math.max(high,h);
  }else if(high)clear=true;
  if(blocked(solids,X,Z,p.y+Math.max(.31,h),.05))return 0;
 }
 if(!high||!clear)return 0;
 for(let i=0;i<=6;i++)if(blocked(solids,p.x+dx*i*.4,p.z+dz*i*.4,p.y+high+.24))return 0;
 return high;
}
// The window a body could climb through now, towards its input or its gaze.
export function windowFor(p,solids,x=0,z=0){
 // Without pushing towards it only a real window counts: jumping behind a low
 // wall must not carry anybody over his own cover.
 const still=Math.hypot(x,z)<.3;if(still){x=Math.sin(p.yaw);z=-Math.cos(p.yaw)}
 const way=windowAhead(p,x,z,(a,b,y,r,h)=>blocked(solids,a,b,y,r,h),(a,b,y)=>floorAt(solids,a,b,y));
 return way&&(way.bars||way.lintel||!still)?way:null;
}
export function tickActor(p,dt,solids,input){
 tickReaction(p,dt);
 for(let k of ['dash','wall','kick','inv','hit','stun','chainTime','combatLock','swapTime','wallCooldown','dashCooldown','blockPulse','hang','slamRest'])p[k]=Math.max(0,(p[k]||0)-dt);if(!p.chainTime)p.chain=0;
 p.recoil=Math.max(0,(p.recoil||0)-dt*3.5);
 p.energy=clamp(p.energy+dt*(p.guard?-4:20),0,p.maxEnergy||100);if(!p.energy)p.guard=false;if(p.guard)p.guardAge+=dt;else p.guardAge=0;
 cool(p,dt);
 if(p.reload>0&&!(p.dash>0&&!p.enemy)){p.reload-=dt;if(p.reload<=0){p.reload=0;replenish(p)}}
 if(p.attack){p.attackAge+=dt;if(phase(p)==='idle'){p.attack='';p.hitDone=false}}
 if(p.passing){tickPass(p,dt);return}
 p.ladderRest=Math.max(0,(p.ladderRest||0)-dt);if(p.ladder){tickLadder(p,input,dt);return}
 let ax=input.x||0,az=input.z||0,n=Math.max(1,Math.hypot(ax,az));ax/=n;az/=n;if(p.grounded&&(ax||az)&&catchLadder(p,ax,az))return;
 p.edgeTime=p.grounded?.105:Math.max(0,(p.edgeTime||0)-dt);
 if(!p.grounded&&!p.enemy&&!p.edgeTime&&!p.jumps)p.jumps=1;
 let ground=p.grounded,w=!ground?wallNormal(solids,p):null;
 if(p.wall>0&&!w){p.wall=0;p.climbing=false}
 if(p.hang>0){p.energy=Math.max(0,p.energy-HANG.drain*dt-20*dt);if(!w||!p.energy||p.weapon!=='katana')p.hang=0}
 tryHang(p,w,input.hang);
 if(input.crouch&&!ground){if(p.hang>0)p.hang=0;else trySlam(p,true,p.y-floorAt(solids,p.x,p.z,p.y))}
 if(input.crouch&&ground&&!p.dash&&!p.kick&&!p.wall&&!p.stun)p.crouched=!p.crouched;
 // The edge is within reach: the last push of the climb carries onto the roof.
 if(p.climbing&&w&&p.energy>0){
  const X=p.x-w[0]*.75,Z=p.z-w[1]*.75;
  for(const b of localSolids(solids,X,Z)){
   const top=b.y+b.h/2,rise=top-p.y;
   if(rise>.05&&rise<1.05&&Math.abs(X-b.x)<b.w/2&&Math.abs(Z-b.z)<b.d/2&&!blocked(solids,X,Z,top+.05)){p.vy=Math.max(p.vy,Math.sqrt(40*(rise+.20)));p.climbing=false;p.wall=0;p.jumps=1;break}
  }
 }
 const confined=p.duck>0&&localSolids(solids,p.x,p.z).some(b=>
  Math.abs(p.x-b.x)<b.w/2+.34&&Math.abs(p.z-b.z)<b.d/2+.34&&
  b.y-b.h/2>p.y+.35&&b.y-b.h/2<p.y+1.6);
 if(confined){p.crouched=true;p.jumpBuffer=p.dashBuffer=0}
 const jump=!confined&&bufferAction(p,'jump',input.jump,dt)&&canAct(p,'jump');
 const dash=!confined&&bufferAction(p,'dash',input.dash,dt)&&canAct(p,'dash');
 const chain=()=>{p.chain++;p.chainTime=1.35;p.attack='';if(p.enemy)p.reload=0;p.guard=false};
 if(jump&&!(p.wall>0&&p.wallCooldown>0)){
  if(w&&!ground&&!p.wallCooldown&&p.energy>=10){
   p.jumpBuffer=0;p.wallCooldown=.19;
   const [wx,wz]=w;
   p.hang=0;
   if(p.wall<=0&&climbs(p,ax,az,w)){
    p.climbing=true;p.climbCount=(p.climbCount||0)+1;p.wallSide=1;p.wallTravel=0;
    p.wall=CLIMB.time;p.kick=0;p.vy=CLIMB.up;p.energy-=CLIMB.cost;
   }else if(p.wall<=0&&p.kick<=0&&ax*wx+az*wz<-.25){
    p.climbing=false;
    // Resolve intent on the tangent, independently of the wall normal.
    p.wallSide=Math.sign(wx*Math.cos(p.yaw)+wz*Math.sin(p.yaw));
    const tangent=-wz*ax+wx*az,approach=-wz*p.vx+wx*p.vz;
    p.wallTravel=Math.abs(tangent)>.18?Math.sign(tangent)*5.8:clamp(approach,-5.8,5.8);
    p.wall=.40;p.vy=6.5;p.energy-=10;
   }else{
    p.wall=0;p.climbing=false;p.kick=.25;p.airDashed=false;p.dashCooldown=0;
    p.kx=wx*9.5;p.kz=wz*9.5;p.vy=7.2;p.energy-=8;
   }
   p.jumps=1;p.dash=0;chain();
  }else if(p.jumps<2){
   const obstacle=hurdleHeight(p,solids,ax,az),way=!obstacle&&ground&&!p.enemy&&windowFor(p,solids,ax,az);
   if(way&&!way.bars){p.jumpBuffer=0;p.passing=way;p.crouched=p.peeking=p.aiming=false;p.aimPress=null;p.reload=0;p.dash=p.wall=p.kick=0;chain();tickPass(p,dt);return}
   p.jumpBuffer=0;p.vy=obstacle?Math.sqrt(40*(obstacle+.21)):p.jumps===0?7.8:6.6;
   p.hurdle=obstacle;p.takeoff=p.vy;
   p.grounded=false;p.jumps++;p.wall=0;p.dash=0;chain();
  }
 }
 // Check stamina after the jump so two simultaneous inputs cannot overspend.
 if(dash&&p.dash<=0&&!p.dashCooldown&&p.energy>=16&&(p.grounded||!p.airDashed)&&!p.wall&&!p.slam&&!(p.kick>.24)){
  p.hang=0;
  if(Math.hypot(ax,az)<.1){ax=Math.sin(p.yaw);az=-Math.cos(p.yaw)}
  [p.dx,p.dz]=norm(ax,az);
  // Out of a cut the evade is a short step, so the next cut can follow.
  p.dashCancel=!p.enemy&&p.grounded&&p.attack==='slash';
  p.dashBuffer=0;p.dashGround=p.grounded;
  p.evasion=!p.grounded?'dive':p.aiming||p.dashCancel?'slide':'roll';
  p.rollYaw=p.yaw;
  p.dashDuration=!p.grounded?AIR_DASH_TIME:p.dashCancel?CANCEL_TIME:p.aiming?SLIDE_TIME:DASH_TIME;
  p.dash=p.dashDuration;p.dashCooldown=.36;
  if(!p.grounded){p.airDashed=true;p.vy=Math.max(p.vy,-.55)}
  p.wall=0;p.kick=0;p.energy-=p.dashCancel?12:16;p.inv=.12;chain();
 }
 if(p.dash||p.wall||p.kick)p.hurdle=0;
 if(!p.grounded||p.dash||p.wall||p.kick)p.crouched=false;
 advanceAim(p,dt,confined,()=>overTop(p,solids));
 // Brake before either stance. A mid-transition reversal retains velocity
 // rather than snapping the spine and sight to the other direction.
 if(!p.enemy&&!p.villager&&!p.down){
  if(p.prone&&(!p.grounded||p.dash||p.wall||p.kick||!p.crouched||p.peeking||p.drag||p.holding||p.deed||p.wet>.22))p.prone=false;
  p.low=clamp((p.low||0)+(p.prone&&p.duck>.6?dt*2.3:-dt*2.6),0,p.dash||p.deed?.4:1);
 }
 const wantLow=(p.crouched||p.low>.06&&!p.enemy&&p.grounded)&&!p.peeking,remaining=wantLow?1-p.duck:p.duck;
 const accel=p.grounded?74:240;
 const targetRate=(wantLow?1:-1)*Math.min(p.grounded?5:10,Math.sqrt(2*accel*remaining));
 const rate=p.duckRate||0;
 p.duckRate=rate+clamp(targetRate-rate,-accel*dt,accel*dt);
 p.duck=clamp(p.duck+p.duckRate*dt,0,1);
 if(!p.duck||p.duck===1)p.duckRate=0;
 ground=p.grounded;
 let speed=p.enemy?p.pace||3.5:movementProfile(p,ax,az)*(1-.59*(p.peeking?1:p.duck))*(p.enemy?1:1-.48*(p.low||0));if(p.enemy&&p.guard)speed*=p.chief?.8:.53;p.wet=wading(p.x,p.z,p.y);const wade=p.wet?wadePace(p.wet):1;speed*=wade;if(p.snag>0){p.snag=p.dash>0?0:p.snag-dt;speed*=.45}if(p.stun>0||p.slam||p.slamRest>0||p.hang>0)ax=az=0;
 let tx=ax*speed,tz=az*speed;if(p.dash>0){let burst=8+7*Math.sin(Math.PI*Math.min(1,p.dash/(p.dashDuration||DASH_TIME))*.75);if(p.evasion==="roll")burst*=SLIDE_TIME/DASH_TIME;if(p.dashGround)burst*=wade;tx=p.dx*burst;tz=p.dz*burst}else if(p.kick){tx+=p.kx*p.kick/.25;tz+=p.kz*p.kick/.25}else if(p.wall>0&&w){p.vy=Math.max(p.vy,p.climbing?5.6:4.4);tx=-w[0]*1.8-w[1]*p.wallTravel;tz=-w[1]*1.8+w[0]*p.wallTravel}
 let k=1-Math.exp(-dt*(p.enemy?(Math.hypot(ax,az)<.03?7:p.pace>6?15:4.8):p.dash?48:p.hurdle?18:ground?groundResponse(p,ax,az,tx,tz):7.5));p.vx+=(tx-p.vx)*k;p.vz+=(tz-p.vz)*k;if(!p.enemy&&Math.hypot(ax,az)<.03&&ground&&!p.dash&&!p.kick){p.vx*=Math.exp(-dt*9);p.vz*=Math.exp(-dt*9);if(Math.hypot(p.vx,p.vz)<.05)p.vx=p.vz=0;}if(p.enemy&&Math.hypot(p.vx,p.vz)<.025)p.vx=p.vz=0;let ox=p.x,oz=p.z;move(solids,p,(p.vx+(p.impactVX||0))*dt,(p.vz+(p.impactVZ||0))*dt);p.speed=Math.hypot(p.x-ox,p.z-oz)/dt;if(Math.abs(p.x-ox)<.0001)p.vx=0;if(Math.abs(p.z-oz)<.0001)p.vz=0;p.anim+=p.speed*dt*2.55;
 let wasGround=p.grounded;let f=floorAt(solids,p.x,p.z,p.y,p.hurdle?.34:.06);
 if(wasGround&&p.vy<=0&&p.y>f&&p.y-f<=.31)p.y=f;
 if(p.hang>0)p.vy=p.vx=p.vz=0;else p.vy-=dt*(p.dash?8:20);if(p.vy>0){for(let b of localSolids(solids,p.x,p.z)){let under=b.y-b.h/2;if(p.y+1.65<=under+.035&&p.y+p.vy*dt+1.65>under&&Math.abs(p.x-b.x)<b.w/2+.31&&Math.abs(p.z-b.z)<b.d/2+.31){p.y=under-1.65;p.vy=0;break}}}p.y+=p.vy*dt;if(p.y<=f&&p.vy<=0){if(!wasGround){
  p.landingVelocity=Math.max(0,-p.vy);
  p.hurdle=0;
  if(p.evasion==='dive'&&p.dash>0){
   p.dash=0;
   const brake=Math.min(1,7.5/Math.max(.01,Math.hypot(p.vx,p.vz)));
   p.vx*=brake;p.vz*=brake;
  }
 }p.y=f;p.vy=0;p.grounded=true;p.jumps=0;p.airDashed=false;land(p)}else p.grounded=false;if(p.y>12.8){p.y=12.8;p.vy=Math.min(0,p.vy)}p.landing=Math.max(0,(p.landing||0)-dt);if(!wasGround&&p.grounded)p.landing=.2;
}
