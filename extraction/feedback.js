// Feedback is driven by confirmed simulation hits, never by the animation alone.
export const hitSnapshot=a=>({health:a.health,armor:a.armor,blockSerial:a.blockSerial||0});
export function hitResult(before,after){
 if(after.health<=0&&before.health>0)return 'kill';
 let health=before.health-after.health,armor=before.armor-after.armor;
 return armor>health?'armor':health>0?'flesh':armor>0?'armor':'none';
}
export function shotSpread(p){
 if(p.weapon!=='rifle')return 0;
 let walk=Math.min(1,(p.horse?p.horse.speed*.6:p.speed||0)/6.5),r=p.recoil||0,air=p.agile?0:1;
 return ((p.aiming?p.scope>=.7?.0007:.0028:.008)+walk*(p.aiming?.009:.017)*(p.agile?.55:1)+(!p.grounded?((p.dash||p.wall||p.kick) ? .007 : .016)*air:0)+r*.015)*(p.gunSpread||1)*(p.steady||1)*(1-.35*(p.low||0))*(p.cover?.out||p.cover?.up?.8:1);
}
// Short weapons lose damage past their effective distance, never below 45 %.
export function rangeDamage(p,distance){
 return p.falloff?Math.max(.45,1-Math.max(0,distance-p.falloff)*.045):1;
}
export function spreadPose(p,pose,rng=Math.random){
 let r=Math.sqrt(rng())*shotSpread(p),angle=rng()*Math.PI*2,x=Math.cos(angle)*r,y=Math.sin(angle)*r;
 let v=[pose.dir[0]+Math.cos(p.yaw)*x,pose.dir[1]+y,pose.dir[2]+Math.sin(p.yaw)*x],length=Math.hypot(...v);
 return {...pose,dir:v.map(a=>a/length)};
}
export function scatter(pose,yaw,cone,rng=Math.random){
 const r=Math.sqrt(rng())*cone,a=rng()*Math.PI*2,x=Math.cos(a)*r,v=[pose.dir[0]+Math.cos(yaw)*x,pose.dir[1]+Math.sin(a)*r,pose.dir[2]+Math.sin(yaw)*x],l=Math.hypot(...v);return {...pose,dir:v.map(q=>q/l)};
}
export function reticleGap(p,height,fov=60){
 return p.weapon==='katana'?4:Math.max(4,Math.min(p.cone?46:23,(shotSpread(p)+(p.cone||0)*(p.aiming?.75:1))*height/(2*Math.tan(fov*Math.PI/360))+3));
}
export const effectLimit=24,stainLimit=24;
export function addImpact(state,{kind,point,origin,melee=false,normal=null,rng=Math.random}){
 if(kind==='none')return;
 let d=point.map((a,i)=>a-origin[i]),n=Math.hypot(...d)||1;d=d.map(v=>v/n);
 let blood=kind==='flesh'||kind==='kill',count=blood?(melee?12:9):kind==='dust'?5:7;let life=blood?.46:kind==='dust'?.30:.38;
 let particles=Array.from({length:count},()=>{let a=rng()*Math.PI*2,h=blood?.25+rng()*1.15:.6+rng()*1.6,r=blood?.15+rng()*.9:.4+rng()*1.6,carry=blood?1.2+rng()*1.5:-.6;return {vx:d[0]*carry+Math.cos(a)*r,vy:h+d[1]*(blood?carry*.35:0),vz:d[2]*carry+Math.sin(a)*r,size:blood?.012+rng()*.023:kind==='dust'?.027+rng()*.04:.018+rng()*.022}});
 if(kind==='dust'&&state.marks){normal=normal||d.map(v=>-v);state.marks.push({point:point.map((v,i)=>v+normal[i]*.02),normal,life:18,size:.08+rng()*.07});if(state.marks.length>stainLimit)state.marks.shift()}
 state.impacts.push({kind,point,d,particles,life,maxLife:life,melee});if(state.impacts.length>effectLimit)state.impacts.shift();
}
export function addStain(state,x,y,z,rng=Math.random,{pool=false,direction=null,melee=false}={}){
 let life=pool?47:32;
 state.stains.push({x,y,z,rotation:direction??rng()*Math.PI*2,size:pool?.57+rng()*.31:melee?.28+rng()*.2:.17+rng()*.17,aspect:pool?.7+rng()*.2:.46+rng()*.26,pool,tint:.72+rng()*.28,life,maxLife:life});
 if(state.stains.length>stainLimit)state.stains.shift()
}
export function stainScale(e){let age=(e.maxLife||e.life)-e.life;return e.size*(e.pool?.35+.65*Math.min(1,Math.max(0,age)/2.8):1)}

export function updateFeedback(state,dt){
 state.impacts=state.impacts.filter(e=>(e.life-=dt)>0);state.stains=state.stains.filter(e=>(e.life-=dt)>0);if(state.marks)state.marks=state.marks.filter(e=>(e.life-=dt)>0)
}
