import {waiting} from './stables.js?v=165';
import {places} from './territory.js?v=165';
import {verdict,hues,zoneDanger} from './danger.js?v=165';
import {campSites} from './camps.js?v=165';
import {beds} from './stealth.js?v=165';
import {bounds} from './frontier.js?v=165';
import {sample,NX,NZ,X0,Z0,DEEP} from './relief.js?v=165';
import {refugeStations,refugeGate} from './safehouse.js?v=165';
// The radar turns with the player, like a compass in the hand; the big map stays
// north-up. Tactical atlas: one cached raster for static geometry, then live markers.
const groundColors={earth:'#3a4039',trail:'#77715f',paving:'#626963',asphalt:'#393f43',concrete:'#87908b',wood:'#6d6556',marble:'#8b8a7d',roadPaint:'#a6a7a0',ochre:'#b2a17b',cobble:'#7d7a72',gravel:'#6f6d64',soil:'#5a4a39',water:'#4a7286'};
// What moves on the roads: a truck for the convoy, a wedge for the column.
const hue={convoy:'#f2a65a',column:'#ff6a4a'};
function rolling(ctx,x,y,o,k){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.fillStyle=hue[o.kind];ctx.strokeStyle='#182725';ctx.lineWidth=2;ctx.beginPath();
 if(o.kind==='convoy'){ctx.rect(-10,-6,13,10);ctx.rect(4,-3,7,7);ctx.stroke();ctx.fill();ctx.fillStyle='#182725';for(const q of [-6,7]){ctx.beginPath();ctx.arc(q,5,2.6,0,7);ctx.fill()}}
 else{ctx.rotate(o.yaw);for(const q of [-5,3]){ctx.moveTo(0,q-6);ctx.lineTo(8,q+4);ctx.lineTo(0,q);ctx.lineTo(-8,q+4);ctx.closePath()}ctx.stroke();ctx.fill()}
 ctx.restore();
}
export function heading(yaw){let deg=((Math.round(yaw*180/Math.PI)%360)+360)%360;return {deg,label:['N','NE','E','SE','S','SO','O','NO'][Math.round(deg/45)%8]}}
export function mapMarker(x,z,px,pz,scale,w,h,inset=15){let dx=(x-px)*scale,dy=(z-pz)*scale,ratio=Math.min(1,(w/2-inset)/Math.max(.001,Math.abs(dx)),(h/2-inset)/Math.max(.001,Math.abs(dy)));return {x:w/2+dx*ratio,y:h/2+dy*ratio,off:ratio<1,angle:Math.atan2(dy,dx)}}
// The same, on a round dial turned so that the look points up.
export function dialMarker(dx,dz,yaw,scale,half,inset=12){const c=Math.cos(yaw),s=Math.sin(yaw),x=(dx*c+dz*s)*scale,y=(dz*c-dx*s)*scale,d=Math.hypot(x,y),k=Math.min(1,(half-inset)/Math.max(.001,d));return {x:half+x*k,y:half+y*k,off:k<1,angle:Math.atan2(y,x)}}
// Where a point lies on the strip at the top: -1 and 1 are its ends.
export const STRIP=1.15;
export const onStrip=(bearing,yaw)=>Math.max(-1,Math.min(1,Math.atan2(Math.sin(bearing-yaw),Math.cos(bearing-yaw))/STRIP));
export function strip(canvas,p,lead){
 const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height;g.clearRect(0,0,W,H);g.textAlign='center';const at=v=>W/2+v*(W/2-16);
 for(let d=0;d<360;d+=15){const v=onStrip(d*Math.PI/180,p.yaw);if(Math.abs(v)>=1)continue;const x=at(v),t=d%45?'':heading(d*Math.PI/180).label;g.globalAlpha=1-Math.abs(v)**3*.8;
  if(t){g.font=(d%90?'700 17px':'900 23px')+' system-ui';g.lineWidth=5;g.strokeStyle='#142126b0';g.strokeText(t,x,24);g.fillStyle=d?'#f4f1e4':'#ff8b73';g.fillText(t,x,24)}else{g.fillStyle='#e4eade';g.fillRect(x-1,11,2,10)}}
 g.globalAlpha=1;g.fillStyle='#f4f1e4';g.beginPath();g.moveTo(W/2-5,0);g.lineTo(W/2+5,0);g.lineTo(W/2,6);g.fill();
 if(lead){const v=onStrip(Math.atan2(lead.x-p.x,p.z-lead.z),p.yaw),x=at(v),e=Math.abs(v)>=1;g.fillStyle=lead.color;g.strokeStyle='#142126';g.lineWidth=3;g.beginPath();if(e){const s=Math.sign(v);g.moveTo(x+s*13,39);g.lineTo(x-s*2,31);g.lineTo(x-s*2,47)}else{g.moveTo(x,30);g.lineTo(x+8,39);g.lineTo(x,48);g.lineTo(x-8,39)}g.closePath();g.stroke();g.fill()}
}
export function staticLayers(data){let ground=[],structures=[];for(let b of data.items){if(b.hidden)continue;let top=b.y+b.h/2;if(top<=.22&&b.w*b.d>.06&&groundColors[b.m])ground.push(b);else if((b.solid||b.roof)&&top>.3&&b.w*b.d>.04)structures.push(b)}ground.sort((a,b)=>a.y+a.h/2-b.y-b.h/2);structures.sort((a,b)=>a.y+a.h/2-b.y-b.h/2);return {ground,structures}}
const placeByName=Object.fromEntries(places.map(p=>[p.name,p]));
// Boats: a hull seen from above; ours pale wood, the motor launch red.
function hull(ctx,x,y,yaw,k,color){ctx.save();ctx.translate(x,y);ctx.rotate(yaw||0);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(0,-11);ctx.quadraticCurveTo(6,-3,3.5,9);ctx.lineTo(-3.5,9);ctx.quadraticCurveTo(-6,-3,0,-11);ctx.closePath();ctx.fillStyle=color;ctx.strokeStyle='#182725';ctx.lineWidth=2;ctx.stroke();ctx.fill();ctx.restore()}
// A horseshoe: where the mount is.
function shoe(ctx,x,y,k,color='#f0c890'){ctx.save();ctx.translate(x,y);ctx.scale(k,k);for(const [w,c] of [[5.5,'#182725'],[2.8,color]]){ctx.beginPath();ctx.arc(0,-1,5,.85*Math.PI,.15*Math.PI);ctx.lineTo(3.2,6);ctx.moveTo(-4.4,1.3);ctx.lineTo(-3.2,6);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()}ctx.restore()}
function fish(ctx,x,y,k){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.ellipse(-1.5,0,6,3.3,0,0,7);ctx.moveTo(3,0);ctx.lineTo(8,-3.6);ctx.lineTo(8,3.6);ctx.closePath();ctx.fillStyle='#7fd4e8';ctx.strokeStyle='#182725';ctx.lineWidth=1.5;ctx.stroke();ctx.fill();ctx.restore()}
const waters=[['RIACHO GUAZÚ',62,157],['LAGUNA DE LAS ISLAS',-222,282],['LAGUNA DEL JUNCAL',196,246]];
function diamond(ctx,x,y,r){ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();ctx.fillStyle='#ffe9b0';ctx.strokeStyle='#182725';ctx.lineWidth=2;ctx.fill();ctx.stroke()}
// A map pin: its tip rests on the spot.
function pin(ctx,x,y,r,color,n=0){ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-r*.72,-r*1.05);ctx.arc(0,-r*1.5,r*.85,Math.PI*.84,Math.PI*.16);ctx.closePath();ctx.fillStyle=color;ctx.strokeStyle='#182725';ctx.lineWidth=2.5;ctx.stroke();ctx.fill();if(n){ctx.fillStyle='#101b1a';ctx.font='900 '+Math.round(r*1.25)+'px system-ui';ctx.textAlign='center';ctx.fillText(n,0,-r*1.06)}else{ctx.beginPath();ctx.arc(0,-r*1.5,r*.34,0,7);ctx.fillStyle='#182725';ctx.fill()}ctx.restore()}
const gem=(ctx,x,y,r,color)=>{diamond(ctx,x,y,r);ctx.fillStyle=color;ctx.fill()};
export function createTacticalMap(){
 const atlas=document.createElement('canvas'),g=atlas.getContext('2d');const x0=bounds.minX-4,z0=bounds.minZ-4,x1=bounds.maxX+4,z1=bounds.maxZ+4,ppm=5;atlas.width=(x1-x0)*ppm;atlas.height=(z1-z0)*ppm;let prior;
 function build(data){if(prior===data)return;prior=data;g.setTransform(ppm,0,0,ppm,-x0*ppm,-z0*ppm);g.fillStyle='#222b2c';g.fillRect(x0,z0,x1-x0,z1-z0);let {ground,structures}=staticLayers(data);
  function rect(b,fill,stroke){g.save();g.translate(b.x,b.z);g.rotate(b.ry||0);g.fillStyle=fill;g.fillRect(-b.w/2,-b.d/2,b.w,b.d);if(stroke){g.strokeStyle=stroke;g.lineWidth=.13;g.strokeRect(-b.w/2,-b.d/2,b.w,b.d)}g.restore()}
  for(let b of ground)if(b.terrain)rect(b,groundColors[b.m]);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const d=sample(i,j);if(d>.1){g.fillStyle=d>DEEP?'#3f6f86':'#47625f';g.fillRect(X0+i-.5,Z0+j-.5,1.04,1.04)}}
  for(let b of ground)if(!b.terrain)rect(b,groundColors[b.m]);
  for(let [name,x,y,z,,s=1] of data.decor){if(name==='Frontier_Tree'||name==='Palma'){g.beginPath();g.arc(x,z,.8*s,0,Math.PI*2);g.fillStyle='#293a32';g.fill()}else if(name==='Landmark_Tank'){g.beginPath();g.arc(x,z,1.37,0,Math.PI*2);g.fillStyle='#84928c';g.fill();g.strokeStyle='#374744';g.lineWidth=.13;g.stroke()}else if(name==='Landmark_RadioTower'){rect({x,z,w:2.9,d:2.9,ry:0},'#566464','#263536')}else if(name==='Urban_Car'){rect({x,z,w:1.6,d:3.8,ry:0},'#596567','#283238')}}
  for(const [x,z,w,d] of beds)rect({x,z,w:w*2,d:d*2},'#497954','#9dd99a');
  for(let b of structures){let top=b.y+b.h/2;let fill=top>3?'#a4aaa5':top>1.6?'#7e8885':'#606a65';rect(b,fill,'#343e3d')}
  g.setTransform(1,0,0,1,0,0);
 }
 function background(ctx,W,H,cx,cz,scale,data){build(data);ctx.fillStyle='#222b2c';ctx.fillRect(0,0,W,H);ctx.drawImage(atlas,W/2+(x0-cx)*scale,H/2+(z0-cz)*scale,atlas.width*scale/ppm,atlas.height*scale/ppm);ctx.strokeStyle='#cbd8d418';ctx.lineWidth=1;ctx.beginPath();let gap=10*scale,ax=((W/2-cx*scale)%gap+gap)%gap,az=((H/2-cz*scale)%gap+gap)%gap;for(let x=ax;x<W;x+=gap){ctx.moveTo(x,0);ctx.lineTo(x,H)}for(let z=az;z<H;z+=gap){ctx.moveTo(0,z);ctx.lineTo(W,z)}ctx.stroke()}
 function player(ctx,x,y,yaw,size){ctx.save();ctx.translate(x,y);ctx.rotate(yaw);ctx.fillStyle='#f4f8ef';ctx.strokeStyle='#183038';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(size*.72,size*.72);ctx.lineTo(0,size*.35);ctx.lineTo(-size*.72,size*.72);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 function extract(ctx,m,size){ctx.save();ctx.translate(m.x,m.y);ctx.strokeStyle='#85e8ce';ctx.fillStyle='#163e3c';ctx.lineWidth=2;if(m.off){ctx.rotate(m.angle);ctx.beginPath();ctx.moveTo(size,0);ctx.lineTo(-size,-size*.65);ctx.lineTo(-size,size*.65);ctx.closePath()}else{ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(size,0);ctx.lineTo(0,size);ctx.lineTo(-size,0);ctx.closePath()}ctx.fill();ctx.stroke();ctx.restore()}
 function radar(canvas,state,extracts,rarities){let ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,p=state.p,scale=W/60,R=W/2-3,cs=Math.cos(p.yaw),sn=Math.sin(p.yaw);
  const mapMarker=(x,z,px,pz,k,w,h,inset=12)=>dialMarker(x-px,z-pz,p.yaw,k,W/2,inset);
  ctx.clearRect(0,0,W,H);ctx.save();ctx.beginPath();ctx.arc(W/2,H/2,R,0,7);ctx.clip();ctx.save();ctx.translate(W/2,H/2);ctx.rotate(-p.yaw);ctx.translate(-W/2,-H/2);
  background(ctx,W,H,p.x,p.z,scale,state.data);ctx.restore();
  if(state.mode==='raid'){
   // Your own tracks, while they can still be read.
   if(state.trail?.tier)for(const q of state.trail.marks){const m=mapMarker(q.x,q.z,p.x,p.z,scale,W,H);if(m.off)continue;ctx.globalAlpha=.75*(1-q.age);ctx.fillStyle='#ffcf8a';ctx.beginPath();ctx.arc(m.x,m.y,2.2,0,7);ctx.fill()}ctx.globalAlpha=1;
   for(let c of state.caches){if(c.stash)continue;let m=mapMarker(c.x,c.z,p.x,p.z,scale,W,H);if(m.off)continue;ctx.fillStyle=rarities[c.rarity]?.hex||'#e6b978';let r=c.intel?4:3;ctx.fillRect(m.x-r,m.y-r,r*2,r*2)}
   // Your own noise: how far away it can be heard right now.
   const aware=state.aware;if(aware?.loud){ctx.strokeStyle=aware.loud>12?'#ff8a6b':'#f4f8ef';ctx.globalAlpha=.5;ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(W/2,H/2,Math.min(W*.48,aware.loud*scale),0,7);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1}
   // Heard, not seen: a ring that spreads and fades where the sound came from.
   for(const q of aware?.pings||[]){const m=mapMarker(q.x,q.z,p.x,p.z,scale,W,H,10),shot=q.kind==='shot',t=Math.min(1,q.age/(shot?3:1.9));ctx.strokeStyle=shot?'#ff705b':'#ffd07c';ctx.lineWidth=shot?3:2;ctx.globalAlpha=(1-t)*(.55+.45*q.strength);ctx.beginPath();ctx.arc(m.x,m.y,3+(shot?13:9)*t,0,7);ctx.stroke();ctx.globalAlpha=1}
   for(let e of state.foes){if(!(e.spotted>0||e.tagged>0))continue;let m=mapMarker(e.x,e.z,p.x,p.z,scale,W,H);if(m.off)continue;const color=e.ai?.seen?'#ff705b':e.ai?.memory?'#ffd07c':'#e3afa5';
   ctx.save();ctx.translate(m.x,m.y);ctx.rotate(e.yaw-p.yaw);
   ctx.fillStyle=color;ctx.globalAlpha=.22;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,scale*4,-2.66,-.48);ctx.closePath();ctx.fill();
   ctx.globalAlpha=1;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(4,3.5);ctx.lineTo(-4,3.5);ctx.closePath();ctx.fill();ctx.restore()}
   for(const c of state.friends||[]){const m=mapMarker(c.x,c.z,p.x,p.z,scale,W,H);if(m.off)continue;ctx.fillStyle='#7fd6ff';ctx.strokeStyle='#142126';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(m.x,m.y,4.5,0,Math.PI*2);ctx.fill();ctx.stroke()}
   if(state.horse&&!p.horse){const m=mapMarker(state.horse.x,state.horse.z,p.x,p.z,scale,W,H,12);if(!m.off)shoe(ctx,m.x,m.y,1)}
   if(state.launch?.heard){const l=state.launch,m=mapMarker(l.x,l.z,p.x,p.z,scale,W,H,12);hull(ctx,m.x,m.y,l.yaw-p.yaw,m.off?.7:1.1,'#ff6a4a')}
   for(const v of state.works?.list||[]){if(v.kind==='cajon'||v.built&&!v.sprung)continue;const m=mapMarker(v.x,v.z,p.x,p.z,scale,W,H);if(!m.off)gem(ctx,m.x,m.y,3,'#f2e3b3')}
   for(const [x,z] of state.folkMarks||[]){const m=mapMarker(x,z,p.x,p.z,scale,W,H);if(!m.off)gem(ctx,m.x,m.y,4,'#c6a3f7')}
   let all=[...(state.missions?.active?.captive?.freed?extracts:[]),[refugeGate.x,refugeGate.z]];let near=all.reduce((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)<Math.hypot(b[0]-p.x,b[1]-p.z)?a:b);for(let e of all){let m=mapMarker(...e,p.x,p.z,scale,W,H);if(!m.off||e===near&&!state.targets?.length)extract(ctx,m,8)}
  }
  for(const o of state.marches||[]){const m=mapMarker(o.x,o.z,p.x,p.z,scale,W,H,12);if(!m.off)rolling(ctx,m.x,m.y,{...o,yaw:o.yaw-p.yaw},m.off?.7:.9)}
  // Assigned objectives; the one being followed never leaves the radar.
  (state.targets||[]).forEach((o,i)=>{const m=mapMarker(o.x,o.z,p.x,p.z,scale,W,H,20);if(m.off&&i)return;if(!m.off){pin(ctx,m.x,m.y,i?7:10,o.color);return}
   ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.angle);ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-8,-10);ctx.lineTo(-3,0);ctx.lineTo(-8,10);ctx.closePath();ctx.fillStyle=o.color;ctx.strokeStyle='#182725';ctx.lineWidth=2.5;ctx.stroke();ctx.fill();ctx.restore();
   const text=Math.round(Math.hypot(o.x-p.x,o.z-p.z))+' m',tx=Math.max(26,Math.min(W-26,m.x-26*Math.cos(m.angle))),ty=Math.max(30,Math.min(H-28,m.y-22*Math.sin(m.angle)));ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#142126';ctx.strokeText(text,tx,ty+4);ctx.fillStyle=o.color;ctx.fillText(text,tx,ty+4)});
  if(state.mode==='base'){const near=refugeStations.reduce((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?a:b);for(let s of refugeStations){let m=mapMarker(s.x,s.z,p.x,p.z,scale,W,H);if(m.off)continue;ctx.fillStyle='#b9d1a9';ctx.fillRect(m.x-4,m.y-4,8,8);if(s!==near)continue;ctx.fillStyle='#e4eade';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText(s.tag,m.x,m.y-8)}}
  ctx.restore();
  // The rim carries the points of the compass; the player always looks up.
  ctx.beginPath();ctx.arc(W/2,H/2,R,0,7);ctx.strokeStyle='#e4eadecc';ctx.lineWidth=2.5;ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [t,x,z] of [['N',0,-1],['E',1,0],['S',0,1],['O',-1,0]]){const a=W/2+(x*cs+z*sn)*(R-11),b=H/2+(-x*sn+z*cs)*(R-11);ctx.font=(t==='N'?'900 19px':'800 14px')+' system-ui';ctx.lineWidth=5;ctx.strokeStyle='#142126';ctx.strokeText(t,a,b);ctx.fillStyle=t==='N'?'#ff8b73':'#f4f8ef';ctx.fillText(t,a,b)}
  ctx.textBaseline='alphabetic';player(ctx,W/2,H/2,0,13);
 }
 function full(canvas,state,regions,extracts,all=false){let ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,cx=(bounds.minX+bounds.maxX)/2,cz=(bounds.minZ+bounds.maxZ)/2,scale=Math.min((W-16)/(bounds.maxX-bounds.minX),(H-16)/(bounds.maxZ-bounds.minZ)),placed=[];background(ctx,W,H,cx,cz,scale,state.data);let pt=(x,z)=>[W/2+(x-cx)*scale,H/2+(z-cz)*scale];ctx.font='700 12px system-ui';ctx.textAlign='center';for(let r of [...regions].reverse()){const place=placeByName[r.name];if(!all&&!place&&r.name!=='CAMPAMENTO'&&!r.name.startsWith('PULPER'))continue;const risk=place?zoneDanger[place.id]:0,own=!!risk&&!!state.world?.places[place.id].free,label=(own?'⚑ ':'')+r.name+(risk&&!own&&all?' · '+risk:'');let [x,y]=pt(r.x,r.z),w=ctx.measureText(label).width+10;x=Math.max(w/2+2,Math.min(W-w/2-2,x));
  // Names step aside instead of covering each other.
  for(const step of [0,18,-18,36,-36,54,-54]){if(!placed.some(q=>Math.abs(q[0]-x)<(q[2]+w)/2&&Math.abs(q[1]-y-step)<18)){y+=step;break}}placed.push([x,y,w]);ctx.fillStyle='#182725df';ctx.fillRect(x-w/2,y-10,w,18);ctx.fillStyle=place&&state.world?.attack?.id===place.id?'#ff8a6b':own?'#8fd0f5':risk?hues[verdict(risk,state.p.rank||1)]:'#e4e9de';ctx.fillText(label,x,y+3);}for(let [x,z] of [[refugeGate.x,refugeGate.z],...(state.missions?.active?.captive?.freed?extracts:[])]){let [a,b]=pt(x,z);extract(ctx,{x:a,y:b,off:false},6)}
 if(all)for(const c of state.camps||[]){if(!c.occupied||c.cleared)continue;const s=campSites.find(v=>v.id===c.id),[x,y]=pt(s.x,s.z);ctx.save();ctx.translate(x,y);ctx.fillStyle='#d9553f';ctx.strokeStyle='#182725';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(9,7);ctx.lineTo(-9,7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
 // Whoever was picked out from a guard post.
 if(state.mode==='raid')for(const e of state.foes){if(!(e.tagged>0)||e.health<=0||e.chief)continue;const [x,y]=pt(e.x,e.z);ctx.fillStyle='#ff7a5c';ctx.strokeStyle='#182725';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill();ctx.stroke()}
 // Living chiefs: a crown over the centre of their zone.
 if(all)for(const e of state.mode==='raid'?state.foes:[]){if(!e.chief||e.rival||e.health<=0)continue;const [x,y]=pt(...e.ai.home);ctx.save();ctx.translate(x,y);ctx.fillStyle='#e8b45a';ctx.strokeStyle='#182725';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-9,7);ctx.lineTo(-10,-6);ctx.lineTo(-4,0);ctx.lineTo(0,-9);ctx.lineTo(4,0);ctx.lineTo(10,-6);ctx.lineTo(9,7);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()}
 // Only the shores at hand: fifty of them would read as fifty errands.
 if(all)for(const o of (state.rods||[]).slice().sort((a,b)=>Math.hypot(a.x-state.p.x,a.z-state.p.z)-Math.hypot(b.x-state.p.x,b.z-state.p.z)).slice(0,3))fish(ctx,...pt(o.x,o.z),1.15);
 ctx.font='italic 600 11px system-ui';ctx.textAlign='center';ctx.fillStyle='#a9d3df';if(all)for(const [n,x,z] of waters)ctx.fillText(n,...pt(x,z));
 if(all&&!state.world?.horse)for(const s of waiting(state.world).filter((s,i,l)=>l.findIndex(o=>o.x===s.x&&o.z===s.z)===i))shoe(ctx,...pt(s.x,s.z),1.05,'#ff8b73');
 if(state.horse&&!state.p.horse)shoe(ctx,...pt(state.horse.x,state.horse.z),1.25);
 if(state.mode==='raid'){if(all)for(const b of state.boats||[])if(b!==state.p.boat)hull(ctx,...pt(b.x,b.z),b.yaw,.85,'#e0b878');if(state.launch?.heard)hull(ctx,...pt(state.launch.x,state.launch.z),state.launch.yaw,1.1,'#ff6a4a')}
 for(const [x,z] of state.folkMarks||[])gem(ctx,...pt(x,z),6,'#c6a3f7');
 for(const s of state.world?.stash||[])gem(ctx,...pt(s.x,s.z),8,'#b7d46a');
 if(state.mode==='raid'&&state.world?.pack){const [x,y]=pt(state.world.pack.x,state.world.pack.z);ctx.fillStyle='#c6a3f7';ctx.strokeStyle='#182725';ctx.lineWidth=2;ctx.fillRect(x-7,y-7,14,14);ctx.strokeRect(x-7,y-7,14,14)}
 for(const o of state.marches||[]){
  const c=hue[o.kind];ctx.save();ctx.strokeStyle=c;ctx.lineWidth=2.5;ctx.globalAlpha=.75;ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(...pt(o.x,o.z));for(let i=0;i<o.way.pts.length;i++)if(o.way.at[i]>o.s)ctx.lineTo(...pt(...o.way.pts[i]));ctx.stroke();ctx.restore();
  const [x,y]=pt(o.x,o.z);rolling(ctx,x,y,o,1.15);const name=o.kind==='convoy'?'CONVOY':'COLUMNA';ctx.font='800 11px system-ui';ctx.textAlign='center';const w=ctx.measureText(name).width+10;ctx.fillStyle='#182725df';ctx.fillRect(x-w/2,y-29,w,16);ctx.fillStyle=c;ctx.fillText(name,x,y-17);
 }
 const marks=state.targets||[],[px,py]=pt(state.p.x,state.p.z);
 // The followed one with its way and its name; the rest numbered as in the
 // list beside the map. Those that fall together stand side by side.
 const spots=[];
 marks.forEach((o,k)=>{const [x,y]=pt(o.x,o.z);
  if(!k){
   ctx.save();ctx.setLineDash([9,7]);ctx.strokeStyle=o.color;ctx.lineWidth=3;ctx.globalAlpha=.85;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([]);const r=16+4*Math.sin(performance.now()/260);ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();ctx.restore();
   const name=o.who.split(' ')[0]+' · '+o.label+' · '+Math.round(Math.hypot(o.x-state.p.x,o.z-state.p.z))+' m';ctx.font='800 14px system-ui';ctx.textAlign='center';const w=ctx.measureText(name).width+14,h=23,cx1=Math.max(w/2+2,Math.min(W-w/2-2,x)),y1=y>H-60?y-60:y+20;ctx.fillStyle='#101b1af2';ctx.fillRect(cx1-w/2,y1,w,h);ctx.strokeStyle=o.color;ctx.lineWidth=1.5;ctx.strokeRect(cx1-w/2,y1,w,h);ctx.fillStyle=o.color;ctx.fillText(name,cx1,y1+h/2+5)}
  let a=x;for(const step of [0,26,-26,52,-52,78,-78])if(!spots.some(q=>Math.abs(q[0]-x-step)<24&&Math.abs(q[1]-y)<28)){a=x+step;break}
  spots.push([a,y]);if(a!==x){ctx.strokeStyle=o.color;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,y-3);ctx.stroke()}});
 for(let k=marks.length-1;k>=0;k--)pin(ctx,...spots[k],k?10:13,marks[k].color,k+1);
 // Where he is and where he looks, and which way is north.
 ctx.save();ctx.translate(px,py);ctx.rotate(state.p.yaw);const cone=ctx.createRadialGradient(0,0,4,0,0,58);cone.addColorStop(0,'#f4f8efa0');cone.addColorStop(1,'#f4f8ef00');ctx.fillStyle=cone;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,58,-Math.PI/2-.55,-Math.PI/2+.55);ctx.closePath();ctx.fill();ctx.restore();
 player(ctx,px,py,state.p.yaw,15);
 ctx.save();ctx.translate(W-34,46);ctx.fillStyle='#101b1acc';ctx.beginPath();ctx.arc(0,0,25,0,7);ctx.fill();ctx.fillStyle='#ff8b73';ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(6,-3);ctx.lineTo(-6,-3);ctx.closePath();ctx.fill();ctx.font='900 16px system-ui';ctx.textAlign='center';ctx.fillText('N',0,14);ctx.restore()}
 return {radar,full};
}
