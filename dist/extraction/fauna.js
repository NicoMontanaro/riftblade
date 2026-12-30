// Wild animals of the marshes. Herds graze, take fright and run to safety;
// caimans keep to the shore and only bite whoever steps too close.
import {blocked,lineClear} from './world.js?v=156';
import {basin,depthAt} from './relief.js?v=156';
import {bounds} from './frontier.js?v=156';
import {outerClear,outside,sheltered} from './expanse.js?v=156';
const TAU=Math.PI*2,turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),direction=(dx,dz)=>Math.atan2(dx,-dz);
export const kinds={
 carpincho:{name:'Carpincho',hp:45,radius:.42,height:.42,walk:.7,run:5.4,wary:8,herd:4,meat:'carpincho',xp:16,hide:1},
 nandu:{name:'Ñandú',hp:38,radius:.42,height:.95,walk:1,run:8.2,wary:13,herd:3,meat:'nandu',xp:22,hide:1},
 yacare:{name:'Yacaré',hp:80,radius:.5,height:.2,walk:.5,run:3.4,wary:0,herd:1,meat:'yacare',xp:34,hide:2,bite:14},
 ciervo:{name:'Ciervo de los pantanos',hp:75,radius:.40,height:.95,walk:.9,run:9.0,wary:15,herd:2,meat:'ciervo',xp:42,hide:3},
 chancho:{name:'Chancho del monte',hp:62,radius:.38,height:.42,walk:.8,run:6.2,wary:7,herd:3,meat:'chancho',xp:28,hide:2,bite:11,charge:true}
};
export const RETURN=480,NEAR=70,CARVE=2;
const wet=(x,z,r)=>{for(let k=0;k<8;k++)if(basin(x+Math.cos(k*.785)*r,z+Math.sin(k*.785)*r)>.3)return [x+Math.cos(k*.785)*r,z+Math.sin(k*.785)*r];return null};
const free=(solids,x,z)=>x>bounds.minX+3&&x<bounds.maxX-3&&z>bounds.minZ+3&&z<bounds.maxZ-3&&!sheltered(x,z)&&!blocked(solids,x,z,.12,.55);
// Same places every day: the province has its own geography of animals.
export function herds(solids){
 let s=90211;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296,out=[],far=(x,z,d)=>out.every(h=>Math.hypot(h.x-x,h.z-z)>d);
 const want={carpincho:16,nandu:12,yacare:19};
 for(let i=0;i<16000&&Object.values(want).some(n=>n>0);i++){
  const x=bounds.minX+6+r()*(bounds.maxX-bounds.minX-12),z=bounds.minZ+6+r()*(bounds.maxZ-6-bounds.minZ-6);
  if(!outside(x,z)||!outerClear(x,z,7)||!free(solids,x,z)||!far(x,z,20))continue;
  const d=depthAt(x,z),shore=wet(x,z,4);
  if(want.yacare&&shore&&d>.02&&d<.3&&out.filter(h=>h.kind==='yacare').length<=out.length/2){want.yacare--;out.push({kind:'yacare',x,z,water:shore})}
  else if(want.carpincho&&shore&&d<.02){want.carpincho--;out.push({kind:'carpincho',x,z,water:shore})}
  else if(want.nandu&&d<.01&&!wet(x,z,9)&&free(solids,x+4,z)&&free(solids,x-4,z)&&free(solids,x,z+4)&&free(solids,x,z-4)){want.nandu--;out.push({kind:'nandu',x,z,water:null})}
 }
 // The deer keep to wet grass and the wild pigs to the woods; added after the
 // others so that nobody's old hunting grounds move.
 const more={ciervo:11,chancho:12};
 for(let i=0;i<16000&&(more.ciervo>0||more.chancho>0);i++){
  const x=bounds.minX+6+r()*(bounds.maxX-bounds.minX-12),z=bounds.minZ+6+r()*(bounds.maxZ-bounds.minZ-12);
  if(!outside(x,z)||!outerClear(x,z,7)||!free(solids,x,z)||!far(x,z,17)||depthAt(x,z)>.02)continue;const shore=wet(x,z,8);
  if(more.ciervo&&shore&&free(solids,x+3,z)&&free(solids,x-3,z)){more.ciervo--;out.push({kind:'ciervo',x,z,water:null})}
  else if(more.chancho&&!shore){more.chancho--;out.push({kind:'chancho',x,z,water:null})}
 }
 return out;
}
export function populateFauna(solids){
 const list=[];herds(solids).forEach((h,i)=>{const k=kinds[h.kind];
  for(let j=0,n=0;j<20&&n<k.herd;j++){const a=j*2.399+i,q=n?1.2+j*.32:0,x=h.x+Math.cos(a)*q,z=h.z+Math.sin(a)*q;if(n&&(!free(solids,x,z)||depthAt(x,z)>.35))continue;
   list.push({id:'fauna-'+i+'-'+n,kind:h.kind,herd:i,home:[x,z],water:h.water,x,z,y:-Math.min(.3,depthAt(x,z)),yaw:a,health:k.hp,maxHP:k.hp,state:'graze',t:1+(j*1.7+i)%4,gait:0,speed:0,size:n%4===3?.72:h.kind==='ciervo'&&n?.90:1,male:h.kind!=='ciervo'||!n,seed:i*7+j,back:0,cd:0});n++}});
 return list;
}
const settle=(a,x,z)=>{a.x=x;a.z=z;a.y=-Math.min(a.kind==='nandu'?.6:.30,depthAt(x,z))};
export function scare(a,x,z){
 if(a.state==='dead'||a.kind==='yacare')return;let yaw=direction(a.x-x,a.z-z);
 if(a.water&&Math.hypot(a.water[0]-x,a.water[1]-z)>3)yaw=direction(a.water[0]-a.x,a.water[1]-a.z);
 a.state='flee';a.t=3.5+a.seed%3*.6;a.goal=yaw+Math.sin(a.seed)*.35;
}
export function hurt(a,n,x,z){
 if(a.state==='dead')return false;a.health=Math.max(0,a.health-n);a.flinch=.18;
 if(a.health<=0){a.state='dead';a.fall=0;a.speed=0;return true}
 if(a.kind==='yacare'){a.state='lunge';a.t=4}else if(kinds[a.kind].charge&&a.size===1&&Math.hypot(a.x-x,a.z-z)<16){a.state='charge';a.t=3.6}else scare(a,x,z);return false;
}
export function tickFauna(list,p,solids,dt,{clock=0,foes=[],bite=()=>{}}={}){
 for(const a of list){
  const k=kinds[a.kind],dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz);a.speed=0;a.flinch=Math.max(0,(a.flinch||0)-dt);a.cd=Math.max(0,a.cd-dt);
  if(a.state==='dead'){a.fall=Math.min(1,(a.fall||0)+dt*2.6);if(a.taken&&!a.back)a.back=clock+RETURN;
   if(a.back&&clock>a.back&&d>55){settle(a,...a.home);Object.assign(a,{state:'graze',health:a.maxHP,taken:false,back:0,fall:0,t:2})}continue}
  if(a.pinned>0){a.pinned=Math.max(0,a.pinned-dt);continue}
  if(d>NEAR)continue;
  const quiet=(p.duck||0)>.6||p.hiddenInGrass;
  if(a.kind!=='yacare'&&a.state!=='flee'&&a.state!=='charge'&&((d<k.wary*(quiet?.42:(p.speed||0)>4?1.25:1))||p.noise>0&&d<p.noise*1.3||foes.some(e=>e.health>0&&Math.hypot(e.x-a.x,e.z-a.z)<3))){
   for(const o of list)if(o.herd===a.herd&&Math.hypot(o.x-a.x,o.z-a.z)<14)scare(o,p.x,p.z)}
  let yaw=a.yaw,speed=0;a.t-=dt;
  if(a.kind==='yacare'){
   const reach=Math.hypot(p.x-a.home[0],p.z-a.home[1]);
   if(a.state!=='lunge'&&d<3.1&&p.y<.6&&p.health>0){a.state='lunge';a.t=2.4}
   if(a.state==='lunge'){
    if(a.t<=0||reach>9||p.y>.8||p.health<=0){a.state='walk';a.t=6;a.goalAt=a.home}
    else{yaw=direction(dx,dz);if(d>1.25)speed=k.run;else if(!a.cd&&Math.abs(turn(a.yaw,yaw))<.6){a.cd=1.7;a.snap=.3;bite(a,k.bite)}}
   }else if(Math.hypot(a.home[0]-a.x,a.home[1]-a.z)>.6){yaw=direction(a.home[0]-a.x,a.home[1]-a.z);speed=k.walk}
   a.snap=Math.max(0,(a.snap||0)-dt);
  }else if(a.state==='charge'){
   // Hurt and close, a boar turns on whoever did it.
   yaw=direction(dx,dz);if(a.t<=0||p.health<=0||p.y>a.y+1.1||d>20)scare(a,p.x,p.z);else if(d>1.05)speed=k.run*1.1;else if(!a.cd&&Math.abs(turn(a.yaw,yaw))<.8){a.cd=1.2;bite(a,k.bite);scare(a,p.x,p.z)}
  }else if(a.state==='flee'){yaw=a.goal;speed=k.run*(.92+a.seed%3*.06);if(a.t<=0){a.state='graze';a.t=3}}
  else if(a.state==='walk'){yaw=direction(a.goalAt[0]-a.x,a.goalAt[1]-a.z);speed=k.walk;if(a.t<=0||Math.hypot(a.goalAt[0]-a.x,a.goalAt[1]-a.z)<.4){a.state='graze';a.t=3+a.seed%5}}
  else if(a.t<=0){const q=(a.seed=(a.seed*13+7)%997)*.731;a.state='walk';a.t=9;a.goalAt=[a.home[0]+Math.cos(q)*3.4,a.home[1]+Math.sin(q)*3.4]}
  a.yaw+=Math.max(-dt*5,Math.min(dt*5,turn(a.yaw,yaw)));
  if(speed){
   let moved=false;for(const s of [0,.6,-.6,1.2,-1.2]){const h=a.yaw+s,x=a.x+Math.sin(h)*speed*dt,z=a.z-Math.cos(h)*speed*dt,ax=a.x+Math.sin(h)*.5,az=a.z-Math.cos(h)*.5;
    if(!free(solids,ax,az)&&free(solids,a.x,a.z)||(a.kind==='nandu'&&depthAt(ax,az)>.5))continue;settle(a,x,z);if(s&&a.state==='flee')a.goal+=s*dt*4;moved=true;break}
   if(!moved){if(a.state==='flee')a.goal+=2.2*dt*(a.seed%2?1:-1)*3;else a.t=0}else{a.speed=speed;a.gait+=speed*dt}
  }
 }
}
// First living animal a bullet meets between two points.
export function animalOnRay(list,a,b){
 const d=b.map((v,i)=>v-a[i]),L=d.reduce((n,v)=>n+v*v,0)||1;let best=null,at=1;
 for(const o of list){if(o.state==='dead')continue;const k=kinds[o.kind],c=[o.x,o.y+k.height*o.size,o.z],t=Math.max(0,Math.min(1,c.reduce((n,v,i)=>n+(v-a[i])*d[i],0)/L));
  if(t<at&&Math.hypot(...c.map((v,i)=>a[i]+d[i]*t-v))<k.radius*o.size+.10){best=o;at=t}}
 return best&&{animal:best,point:a.map((v,i)=>v+d[i]*at)};
}
export const inReach=(list,p,solids)=>list.filter(o=>{const d=Math.hypot(o.x-p.x,o.z-p.z);return o.state!=='dead'&&d<2.2&&Math.abs(o.y-p.y)<1.2&&(d<.7||Math.abs(turn(p.yaw,direction(o.x-p.x,o.z-p.z)))<1)&&lineClear(solids,p.x,p.y+.8,p.z,o.x,o.y+.5,o.z)});
export const carcass=(list,p)=>list.find(o=>o.state==='dead'&&!o.taken&&Math.hypot(o.x-p.x,o.z-p.z)<CARVE&&Math.abs(o.y-p.y)<1.2)||null;
