'use strict';
let staticScene=null,radar=null,radctx=null;
function makeDistrict(blocks){
let a=[],C=(...p)=>cub(a,...p),P=(x,y,r,col,m=0,n=12)=>tube(a,x,y,r,RGB(col),m,n),Q=(x,y,z,w,c,m)=>quad(a,x,y,z,w,RGB(c),m);
const concrete='9da4a0',steel='606e70',dark='2d3639',tile='c1c2ad',ochre='a87c3a',light='f4db9b',teal='93d9dc';
// A long, enclosed freight hall with textured concrete, recessed track and tile wainscot.
C(0,-.18,0,29,.34,46,'9aa5a0',4);
for(let s of [-1,1]){
 C(s*14.3,3.9,0,.65,7.8,46,concrete,2);
 C(s*13.94,1.0,0,.12,2.0,46,tile,5);
 C(s*13.77,.14,0,.28,.28,46,dark,3);
 C(s*13.77,2.1,0,.26,.16,46,'647a77',3);
 C(s*13.7,6.91,0,.50,.50,46,steel,3);
 // wall service bays, ribbed rolling shutters, steel extrusion, conduit and vent detail
 for(let z of [-17,-8,2,12,20]){
  C(s*13.72,2.02,z,.20,3.3,4.0,dark,3);
  C(s*13.59,2.03,z,.12,2.98,3.62,'7f8e84',3);
  for(let k=0;k<8;k++)C(s*13.51,.65+k*.37,z,.035,.055,3.65,'40504f',0);
  for(let dz of [-1.90,1.90])C(s*13.42,1.95,z+dz,.15,3.25,.14,'656f6d',3);
  C(s*13.42,3.7,z,.27,.20,4.15,'6e7c77',3);
  P([s*13.35,3.9,z-1.65],[s*13.35,4.4,z-1.65],.04,'7a8b89',0);
  C(s*13.41,3.90,z,.22,.13,1.6,z%2===0?teal:light,1);
  C(s*13.29,1.32,z+1.0,.07,.30,.17,'d78d53',1);
 }
 // pipes run around the full room along the ceiling line
 for(let k=0;k<3;k++){let x=s*(13.3-k*.30),y=5.05+k*.33;P([x,y,-22],[x,y,22],.11+k*.018,k===1?'587d7b':'716b58',3,14);
 for(let z=-21;z<=22;z+=3.6)P([x-.14,y,z],[x+.14,y,z],.14,'384547',0,10)}
}
// Dramatic vaulted roof sections. Geometry is inward facing.
const R=14.2,base=4.2;
for(let i=0;i<28;i++){const t0=i*Math.PI/28,t1=(i+1)*Math.PI/28;
 for(let z=-23;z<23;z+=5.75){
  let u=[R*Math.cos(t0),base+R*.59*Math.sin(t0),z],v=[R*Math.cos(t0),base+R*.59*Math.sin(t0),Math.min(23,z+5.75)],w=[R*Math.cos(t1),base+R*.59*Math.sin(t1),Math.min(23,z+5.75)],q=[R*Math.cos(t1),base+R*.59*Math.sin(t1),z];
  Q(u,v,w,q,'727c7d',2);
 }
}
for(let z=-22;z<=22;z+=4.4){
 // Heavy structural arches, repeated ribs, narrower at apex.
 for(let i=0;i<(CPU?14:28);i++){
  let segments=CPU?14:28,aa=i*Math.PI/segments,bb=(i+1)*Math.PI/segments;
  P([13.8*Math.cos(aa),base+8.02*Math.sin(aa),z],[13.8*Math.cos(bb),base+8.02*Math.sin(bb),z],.20,'4b585d',3,8)
 }
 for(let s of [-1,1]){
  C(s*13.47,2.25,z,.55,4.5,.62,'65716e',3);C(s*13.47,.2,z,.77,.40,.84,'343b3b',3);
  P([s*12.95,5.6,z],[s*10.7,6.3,z],.12,'626969',3)
 }
 // cable tray and light housings, bright practicals in alternating temperatures
 C(0,9.70,z,22,.18,.23,'3c4b50',3);
 for(let s of [-1,1]){C(s*5.8,7.1,z,.6,.24,1.9,'333d40',3);C(s*5.8,6.96,z,.39,.045,1.62,(Math.round(z)%3===0)?light:teal,1)}
}
// End cap: actual arched portal and twin service entrances; dark recess adds depth.
for(let s of [-1,1]){
 let z=s*22.63;
 C(0,6.25,z,29,12.5,.62,'727a78',2);
 C(0,1.8,z-s*.37,8.2,3.6,.13,'101c20',0);
 C(0,.18,z-s*.48,8.25,.32,.24,'303e43',3);
 for(let x of [-4.18,4.18]){C(x,2.0,z-s*.42,.38,4,.28,'6c7776',3);C(x,1.0,z-s*.65,.11,.96,.08,'d4a051',1)}
 for(let i=0;i<18;i++){let th=i*Math.PI/18,th2=(i+1)*Math.PI/18;P([4.14*Math.cos(th),3.55+3.0*Math.sin(th),z-s*.47],[4.14*Math.cos(th2),3.55+3.0*Math.sin(th2),z-s*.47],.24,'626e70',3,10)}
 for(let x of [-8.7,8.7]){C(x,1.4,z-s*.45,3.7,2.8,.18,'283739',0);C(x,2.9,z-s*.58,4.0,.20,.25,'7a8583',3);C(x,3.04,z-s*.72,2.4,.085,.04,'a1d2c8',1)}
 for(let x of [-12.5,12.5]){P([x,.3,z-s*.60],[x,4.9,z-s*.60],.12,'8a8171',3)}
}
// Side raised service decks with accessible stairs, real railings and metal bracing.
// Distinct platforms share collision data defined in game.js.
for(let s of [-1,1]){
 let x=s*10.8,z=s*2.5, h=2.25,w=5.0,d=19.0;
 C(x,h/2,z,w,h,d,'949e99',2);C(x,h+.035,z,w,.07,d,'4c5c60',3);
 C(s*8.28,h-.12,z,.18,.24,d,'c8a252',0);
 for(let zz=z-d/2+.6;zz<z+d/2;zz+=2.3){C(s*8.18,.95,zz,.20,1.9,.27,'5f6b6a',3);P([s*8.03,h,zz],[s*8.03,h+.95,zz],.038,'8c9b97',0);}
 for(let yy of [h+.48,h+.93])P([s*8.03,yy,z-d/2+.20],[s*8.03,yy,z+d/2-.20],.04,'84918d',0);
 for(let k=0;k<9;k++){let zz=-s*7.15+s*0;let zz2=z-d/2-(9-k)*.43;let ht=(k+1)*.25;
 C(x,ht/2,zz2,3.9,ht,.43,'8d9690',2);C(x,ht+.028,zz2,3.89,.055,.39,'5e6767',3);C(x,ht+.049,zz2-.13,3.89,.018,.05,'c6a76c',0)}
 // long angled rails on the staircase
 for(let xx of [x-1.98,x+1.98]){P([xx,.95,z-d/2-3.99],[xx,3.22,z-d/2],.038,'a4aaa6',0);for(let k=0;k<4;k++){let zz=z-d/2-3.95+k*1.2;P([xx,.27+k*.65,zz],[xx,1.14+k*.65,zz],.036,'777f7d',0)}}
}
// Original freight pod: curved roof and folded steel surfaces, wheels, vents and panels.
const podX=-4.85,podZ=8.2,podW=2.8,podD=8.3;
C(podX,.36,podZ,podW-.15,.30,podD,'394247',3);
C(podX,1.63,podZ,podW,2.28,podD,'788783',3);
for(let i=0;i<16;i++){let aa=i*Math.PI/16,bb=(i+1)*Math.PI/16;Q([podX+1.40*Math.cos(aa),2.77+.52*Math.sin(aa),podZ-podD/2],[podX+1.40*Math.cos(aa),2.77+.52*Math.sin(aa),podZ+podD/2],[podX+1.40*Math.cos(bb),2.77+.52*Math.sin(bb),podZ+podD/2],[podX+1.40*Math.cos(bb),2.77+.52*Math.sin(bb),podZ-podD/2],'6e7e7d',3)}
for(let s of [-1,1]){let x=podX+s*podW/2;
 C(x+s*.025,.76,podZ,.08,.20,podD,'bc9251',0);C(x+s*.045,2.65,podZ,.09,.13,podD,'48585b',0);
 for(let z=podZ-podD/2+.45;z<podZ+podD/2;z+=.92){C(x+s*.035,1.71,z,.08,1.4,.64,'4c5b5e',3);C(x+s*.07,1.84,z,.07,.68,.49,'182a31',0)}
 for(let zz of [podZ-2.8,podZ+2.8]){P([x-s*.39,.34,zz],[x+s*.02,.34,zz],.34,'283338',0,16);P([x-s*.41,.34,zz],[x+s*.045,.34,zz],.17,'798180',3,16)}
}
for(let z of [podZ-podD/2-.08,podZ+podD/2+.08]){C(podX,2.0,z,2.27,1.25,.12,'23353b',0);C(podX,1.37,z,2.43,.10,.18,'6c7e79',3);for(let s of [-1,1])C(podX+s*.95,.89,z,.27,.17,.10,'c8703c',1)}
// Track beds, sleepers and worn safety lines.
for(let xc of [-4.85,4.85]){
 C(xc,.012,0,3.5,.024,44,'525a57',4);
 for(let s of [-1,1]){let x=xc+s*.91;C(x,.06,0,.12,.12,44,'626f70',3);C(x,.127,0,.095,.018,44,'9fa3a1',0);
 C(xc+s*1.83,.021,0,.14,.018,44,'cca352',0)}
 for(let z=-21;z<21;z+=1.03)C(xc,.024,z,2.7,.035,.19,'55524a',2)
}
// Crate set, industrial utility nodes, real geometry integrated into collision footprint.
for(let [x,z,w,d,h] of blocks){if(h<.3||h>2.15||w>3.1||d>3.1)continue;
 C(x,h/2,z,w,h,d,'7b8984',3);
 for(let s of [-1,1]){C(x+s*(w/2-.09),h/2,z,.13,h+.04,d+.06,'b7a17c',3);C(x,h*.12,z+s*(d/2+.02),w,.13,.07,'6c7774',3);C(x,h*.87,z+s*(d/2+.02),w,.13,.07,'687572',3)}
 C(x,h+.055,z,w+.08,.11,d+.08,'4c5d61',3);
 for(let s of [-1,1])C(x+s*.30,h*.60,z-d/2-.055,.21,.11,.055,'d0a24c',0);
}
// distinctive central loading gantry and service console
for(let s of [-1,1]){let x=s*6.8;C(x,3.3,-2.3,.29,6.6,.44,'84918e',3);C(x,.25,-2.3,.65,.5,.82,'495456',3);P([x,5.5,-2.3],[s*3.3,7.2,-2.3],.12,'7e8d8b',3);C(x,1.25,-2.3,.36,.70,.60,'434f54',3);C(x-.14,1.31,-2.66,.17,.30,.04,'76bfc4',1)}
C(0,6.65,-2.3,14.2,.38,.65,'687674',3);C(0,6.38,-2.3,4.6,.075,.20,'eebc78',1);
for(let x of [-6.6,6.6])for(let z=-17;z<=18;z+=7){C(x,.02,z,.60,.02,.13,'d7c3a3',0);C(x+.24,.02,z+.20,.10,.02,.50,'d7c3a3',0)}
staticScene=makeMesh(a);if(typeof addTerminalDetails==='function')addTerminalDetails();
radar=document.createElement('canvas');radar.width=144;radar.height=144;radar.style.cssText='position:absolute;width:69px;height:69px;top:max(58px,calc(env(safe-area-inset-top) + 49px));right:max(15px,env(safe-area-inset-right));border:1px solid #a4c4c17d;border-radius:50%;pointer-events:none;z-index:1';document.body.appendChild(radar);radctx=radar.getContext('2d')
}
function joint(vp,root,name,angle=0){let r=rig[name];if(!r)return root;let m=mult(root,T(...r.pivot),RX(angle));draw(r,vp,m,sceneEye);return m}
let sceneEye=[0,0,0];
function actor3D(e,vp){if(e.death===undefined&&(CPU||len(e.x-p.x,e.z-p.z)>7.5)&&typeof drawImpostor==='function'&&drawImpostor(e,vp))return;let gait=Math.sin(t*(e.kind==='rusher'?10:7)+e.phase),pace=gait*Math.min(.63,(e.speed||.4)*.17);let root=mult(T(e.x,(e.y||0)+Math.abs(gait)*.038,e.z),RY(e.yaw),RX(e.death===undefined?0:-Math.min(1,e.death/.32)*1.52),S(.91,1.02,.94));
for(let name of ['body','head'])joint(vp,root,name,name==='head'?-.03:0);
for(let [s,k] of [[-1,'L'],[1,'R']]){let u=rig['arm'+k],f=rig['fore'+k],th=rig['thigh'+k],sh=rig['shin'+k];let shoulder=mult(root,T(...u.pivot),RX(-.99+pace*.14*s-(e.windup>0?.27:0)));draw(u,vp,shoulder,sceneEye);let elbow=mult(shoulder,T(...minus(f.pivot,u.pivot)),RX(-.67));draw(f,vp,elbow,sceneEye);let hip=mult(root,T(...th.pivot),RX(pace*s));draw(th,vp,hip,sceneEye);let knee=mult(hip,T(...minus(sh.pivot,th.pivot)),RX(Math.max(0,-pace*s)*.90));draw(sh,vp,knee,sceneEye)}
draw(rig.rifle,vp,mult(root,T(.20,1.18,.44),RX(Math.PI*.045)),sceneEye)
}
function minimap(){if(!radctx)return;let g=radctx;g.fillStyle='#19242be8';g.fillRect(0,0,144,144);g.save();g.translate(72,72);g.rotate(p.yaw);g.translate(-p.x*3,p.z*3);g.fillStyle='#73858b';for(let [x,z,w,d] of blocks)g.fillRect((x-w/2)*3,-(z+d/2)*3,w*3,d*3);g.fillStyle='#ee9362';for(let e of foes){g.beginPath();g.arc(e.x*3,-e.z*3,3.4,0,6.283);g.fill()}g.restore();g.fillStyle='#d7f2ed';g.beginPath();g.moveTo(72,65);g.lineTo(66,78);g.lineTo(78,78);g.fill()}
function render(){if(!p||!staticScene||!rig)return;let y=p.y+p.eye,roll=p.visualRoll,eye=[p.x,y+Math.sin(p.gait)*p.moving*(settings.reduceMotion?0:.012),p.z];sceneEye=eye;let aspect=VW/VH,pr=perspective((aspect>1.9?.925:1.047)+(p.dash>0&&!settings.reduceMotion?.10:0),aspect);let vp=mm(pr,view(eye,p.yaw,pitch,roll));clearFrame();draw(staticScene,vp,I,eye);for(let e of foes){if(len(e.x-p.x,e.z-p.z)<34)actor3D(e,vp)}for(let e of dead.slice(-5)){if(!CPU&&len(e.x-p.x,e.z-p.z)<13)actor3D(e,vp)}
let fx=[];for(let item of loot){let y=item.y+.1*Math.sin(t*3+item.x),co=RGB(item.kind==='health'?'a1e6b2':'f0c47b');cub(fx,item.x,y,item.z,.32,.20,.32,co,1);tube(fx,[item.x,y+.15,item.z],[item.x,y+.65,item.z],.018,co,1,5)}for(let shot of shots)tube(fx,[shot.x,shot.y,shot.z],[shot.ex,shot.ey,shot.ez],.014,RGB(shot.color),1,5);for(let s of sparks)cub(fx,s.x,s.y,s.z,.035,.035,.035,RGB(s.color),1);if(p.hook)tube(fx,[p.x+.2,p.y+1.18,p.z],[p.hook.x,p.hook.y,p.hook.z],.018,RGB('e9ad63'),1,6);if(fx.length){let m=makeMesh(fx);draw(m,vp,I,eye);if(!CPU)GL.deleteBuffer(m.buf)}
clearDepth();flush();updateViewmodel();if(frameMap++%3===0)minimap()}
let frameMap=0;
const rifleView=document.getElementById('rifleView'),swordView=document.getElementById('swordView'),muzzle=document.getElementById('muzzle');
function updateViewmodel(){
let kat=p.weapon==='katana'||p.slash>0;
let bow=Math.sin(p.gait||t*10)*p.moving*(settings.reduceMotion?0:1),bx=bow*5-p.lookX,by=Math.abs(bow)*4+p.lookY;
let rec=p.fire>0?p.fire/.145:0;
let rr=p.reload>0?Math.sin(Math.PI*p.reload/1.15):0;let swap=p.bladeReturn>0?Math.sin(Math.PI*p.bladeReturn/.18)*55:0;by+=swap+(p.slide>0?8:0);
rifleView.style.display=kat?'none':'block';swordView.style.display=kat?'block':'none';
rifleView.style.transform='translate3d('+((bx+rec*4))+'px,'+(by+rec*10+rr*83)+'px,0) rotate('+(bow*.65+rec*2.2+rr*21)+'deg)';
let cut=p.slash>0?Math.sin((1-p.slash/.38)*Math.PI):0;
swordView.style.transform='translate3d('+(bx-Math.min(220,innerHeight*.57)*cut*(p.bladeCombo===1?-1:1))+'px,'+(by+24*cut)+'px,0) rotate('+(-50*cut*(p.bladeCombo===1?-1:1)+bow*.7)+'deg)';
muzzle.style.opacity=!kat&&rec>.65?String((rec-.65)*1.8):'0';
}
