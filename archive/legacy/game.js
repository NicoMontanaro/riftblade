'use strict';
const $=id=>document.getElementById(id),c=$('game'),TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),len=Math.hypot;
const MM=window.motionMath;let practice=false,training=0,trainingMove=0,trainingLook=0,trainingShots=0,trainingSlash=0,trainingJump=0,trainingDash=0,trainingHook=0,trainingSwap=0,frameSamples=[],lastFrameSample=0;let joyCenter=null,fireDrag=null;let hudAt=0,navAt=0,roundTime=0,hitTime=0,combo=0,comboTime=0,kills=0,stepClock=0,realFrames=0,frameMS=16,actualFPS=0,gamepadActive=false;let W,H,pitch=0,running=false,paused=false,ended=false,last=0,t=0,score=0,wave=1,best=0,spawnDelay=0,toastTime=0,flash=0,fireHeld=false,drag=null,joyId=null,jx=0,jy=0;
try{best=Number(localStorage.getItem('riftbladeBest'))||0}catch{} $('best').textContent=best;
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;if(!touch){document.body.classList.add('desktop');$('keys').textContent='WASD · mouse para apuntar · clic atacar · E katana · X cambiar arma · espacio salto · Shift impulso · Q tiempo lento · G gancho · R recarga';$('hint').textContent='WASD · E KATANA · X CAMBIAR ARMA · ESPACIO SALTO · SHIFT IMPULSO · G GANCHO · F ATAQUE'}
const blocks=[[-10.8,-2.5,5,19,2.25],[10.8,2.5,5,19,2.25],[-4.85,8.2,2.8,8.3,3.30],[-6.8,-2.3,.55,.78,6.6],[6.8,-2.3,.55,.78,6.6],[-2.35,-5.7,1.6,1.6,1.05],[5.1,-11.4,2.0,1.55,1.55],[5.7,4.5,1.6,1.7,1.35],[-4.7,-12.4,1.25,1.25,.78],[1.8,15.0,2.2,1.5,1.33],[-5,17,1.55,1.6,1.3]];
for(let side of [-1,1])for(let k=0;k<9;k++)blocks.push([side*10.8,side*2.5-9.5-(9-k)*.43,3.9,.43,(k+1)*.25]);
let physics=null,nav=null;let p,foes=[],shots=[],sparks=[],keys={},audio,dead=[],loot=[];
const settings={quality:'auto',sensitivity:1,assist:true,volume:.75,reduceMotion:false,fps:'60'};
try{Object.assign(settings,JSON.parse(localStorage.getItem('riftbladeSettings')||'{}'))}catch{}
let padButtons=[],triggerHeld=false,gx=0,gz=0;
function readSettings(){settings.quality=$('quality').value;settings.sensitivity=Number($('sensitivity').value);settings.assist=$('assist').checked;settings.volume=Number($('volume').value);settings.reduceMotion=$('motion').checked;settings.fps=$('fpsLimit').value;try{localStorage.setItem('riftbladeSettings',JSON.stringify(settings))}catch{}}
function setSettings(){for(let [id,key] of [['quality','quality'],['sensitivity','sensitivity'],['volume','volume'],['fpsLimit','fps']])$(id).value=settings[key];$('assist').checked=settings.assist;$('motion').checked=settings.reduceMotion;document.body.classList.toggle('reduced',settings.reduceMotion);for(let id of ['quality','sensitivity','volume','fpsLimit','assist','motion'])$(id).addEventListener('input',()=>{readSettings();document.body.classList.toggle('reduced',settings.reduceMotion);$('sensVal').textContent=Math.round(settings.sensitivity*100)+'%';$('volVal').textContent=Math.round(settings.volume*100)+'%'})}
$('settingsToggle').onclick=()=>{$('settingsToggle').setAttribute('aria-expanded',$('settingsPane').classList.toggle('open'))};setSettings();$('sensVal').textContent=Math.round(settings.sensitivity*100)+'%';$('volVal').textContent=Math.round(settings.volume*100)+'%';
let master;
function soundOut(){if(!master&&audio){master=audio.createGain();master.connect(audio.destination)}if(master)master.gain.value=settings.volume;return master||audio.destination}
function vibrate(ms){if(navigator.vibrate)try{navigator.vibrate(ms)}catch{}}
function hitmarker(kind='hit'){$('hitmarker').className=kind;hitTime=.15;}
function feed(label,kind=''){let div=document.createElement('div');div.className=kind;div.textContent=label;$('feed').prepend(div);while($('feed').children.length>3)$('feed').lastElementChild.remove();setTimeout(()=>div.remove(),3000)}
function padInput(dt){let pads=navigator.getGamepads?.();let pad=pads&&Array.from(pads).find(x=>x&&x.connected);gx=gz=0;triggerHeld=false;if(!pad){gamepadActive=false;padButtons=[];return}gamepadActive=true;
 const dz=v=>Math.abs(v)<.14?0:Math.sign(v)*(Math.abs(v)-.14)/.86;gx=dz(pad.axes[0]||0);gz=-dz(pad.axes[1]||0);
 p.yaw+=dz(pad.axes[2]||0)*dt*2.8*settings.sensitivity;pitch=cl(pitch-dz(pad.axes[3]||0)*dt*2.15*settings.sensitivity,-1.1,1.1);
 const cmds={0:'jump',1:'dash',2:'reload',3:'swap',4:'slash',5:'hook',6:'slow'};
 pad.buttons.forEach((b,i)=>{if(b.pressed&&!padButtons[i]){if(cmds[i])act(cmds[i]);if(i===9)pauseGame()}padButtons[i]=b.pressed});triggerHeld=pad.buttons[7]?.value>.35
}

let noiseBuffer;
function noise(type){try{
if(!audio)return;
let now=audio.currentTime;
if(!noiseBuffer){noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.7),audio.sampleRate);let n=noiseBuffer.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1}
function burst(freq,lo,volume,decay,offset=0){let src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();src.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.setValueAtTime(freq,now+offset);filter.Q.value=lo;gain.gain.setValueAtTime(.0001,now+offset);gain.gain.linearRampToValueAtTime(volume,now+offset+.004);gain.gain.exponentialRampToValueAtTime(.0001,now+offset+decay);src.connect(filter);filter.connect(gain);gain.connect(soundOut());src.start(now+offset,0,Math.min(.65,decay+.01))}
function tone(from,to,v,d,shape='sine',offset=0){let o=audio.createOscillator(),g=audio.createGain();o.type=shape;o.frequency.setValueAtTime(from,now+offset);o.frequency.exponentialRampToValueAtTime(to,now+offset+d);g.gain.setValueAtTime(v,now+offset);g.gain.exponentialRampToValueAtTime(.0001,now+offset+d);o.connect(g);g.connect(soundOut());o.start(now+offset);o.stop(now+offset+d+.01)}
if(type==='shoot'){burst(1850,.65,.18,.095);burst(200,.7,.14,.15);tone(125,43,.09,.10);burst(700,.7,.026,.23,.055)}
else if(type==='slash'){burst(2700,1.1,.10,.20);tone(1200,320,.028,.17,'triangle')}
else if(type==='reload'){burst(2300,2,.075,.07);burst(1050,1.8,.06,.10,.35)}
else if(type==='hit'){burst(280,.8,.09,.13);tone(90,55,.045,.10)}
else if(type==='kill'){burst(480,.8,.07,.20);tone(640,250,.025,.14)}
else if(type==='step'){burst(370,.7,.019,.11);tone(72,43,.012,.07)}else if(type==='near'){burst(900,.5,.024,.12)}else if(type==='jump'){burst(700,.75,.045,.15);tone(110,50,.035,.12)}
else{burst(900,.6,.075,.30);tone(450,60,.035,.32)}
}catch{}}
function resize(){W=innerWidth;H=innerHeight;renderResize();if(touch&&H>W&&running&&!paused)pauseGame()}
addEventListener('resize',resize);resize();
function reset(){$('toast').textContent='';toastTime=0; $('hitmarker').className='';p={x:0,z:-17.5,y:0,hook:null,vy:0,vx:0,vz:0,yaw:0,hp:100,energy:100,ammo:24,fire:0,slash:0,dash:0,jumpcount:0,reload:0,slow:0,inv:0,moving:0,weapon:'rifle',gait:0,lookX:0,lookY:0,wallCD:0,hookTime:0,bladeCombo:0,bladeReturn:0,dashX:0,dashZ:0,kick:0,kickX:0,kickZ:0,slide:0,wallRun:0,onWall:false,ground:0,eye:1.68,visualRoll:0};foes=[];shots=[];sparks=[];dead=[];loot=[];wave=1;score=0;kills=0;combo=0;comboTime=0;roundTime=0;t=0;hudAt=0;spawnDelay=0;flash=0;ended=false;paused=false;navAt=0;hitTime=0;$('feed').replaceChildren();training=trainingMove=trainingLook=trainingShots=trainingSlash=trainingJump=trainingDash=trainingHook=trainingSwap=0;frameSamples=[];lastFrameSample=0;$('trainingHUD').hidden=!practice;if(practice)trainingHUD();else spawnWave();hud()}
function spawnWave(){const spots=[[0,-2],[-2.5,7],[3,8],[-6,-5],[6,15],[0,19],[-5,-16],[5,-16],[0,3],[7,18],[-7,15],[3,-10]];let count=Math.min(3+wave,10);for(let i=0;i<count;i++){let [x,z]=spots[(i+(wave-1)*2)%spots.length];let tries=0;while((blocked(x,z,.45)||len(x-p.x,z-p.z)<6)&&tries++<12){x=(Math.random()-.5)*20;z=(Math.random()-.5)*34}if(blocked(x,z,.45))continue;foes.push({x,z,y:0,hp:(i+wave)%3===0?48+wave*5:57+wave*6,max:(i+wave)%3===0?48+wave*5:57+wave*6,cd:1.8+Math.random()*2.5,windup:0,yaw:0,phase:Math.random()*6.28,kind:(i+wave)%3===0?'rusher':'gunner',hit:0,speed:0})}message('OLEADA '+wave);feed('OLEADA '+wave+' · '+foes.length+' contactos')}
const drills=['Movete con el joystick izquierdo','Deslizá el lado derecho y girá la cámara','Saltá dos veces seguidas','Usá impulso mientras te movés','Dispará a los dos blancos de práctica','Cambiá a katana y atacá','Apuntá a una pasarela y usá el gancho','Práctica libre · probá todas las acrobacias'];
function trainingHUD(){if(!practice)return;$('trainingStep').textContent=training<7?'ENTRENAMIENTO · '+(training+1)+' / 7':'ENTRENAMIENTO COMPLETO';$('trainingTask').textContent=drills[training]}
function practiceTargets(){
 let spots=[];for(let d of [6,8,10,4,13])for(let off of [-.4,.4,-.65,.65,0,1,-1]){let a=p.yaw+off,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(blocked(x,z,.5)||!sight(p.x,p.z,x,z,p.y+p.eye,1.13)||spots.some(q=>len(q.x-x,q.z-z)<2.2))continue;spots.push({x,z});if(spots.length===2)break}
 if(spots.length<2){p.x=0;p.z=-17.5;p.y=p.ground=0;p.yaw=0;pitch=0;spots=[{x:-2,z:-9},{x:2,z:-9}];message('SECTOR DE PRÁCTICA')}
 for(let {x,z} of spots.slice(0,2))foes.push({x,z,y:0,hp:40,max:40,cd:99,windup:0,yaw:Math.atan2(p.x-x,p.z-z),phase:0,kind:'target',hit:0,speed:0})
}
function trainingUpdate(dt,n){if(!practice)return;let ready=false;
 if(training===0){trainingMove+=n*dt;ready=trainingMove>1.5}
 if(training===1)ready=trainingLook>1.65;
 if(training===2)ready=trainingJump>=2;
 if(training===3)ready=trainingDash>=1;
 if(training===4)ready=kills>=2;
 if(training===5)ready=trainingSwap>0&&trainingSlash>0;
 if(training===6)ready=trainingHook>0;
 if(ready&&training<7){training++;if(training===4)practiceTargets();trainingHUD();noise('kill')}
}
function deviceReport(){const a=frameSamples.slice().sort((a,b)=>a-b),median=a.length?Math.round(1000/a[Math.floor(a.length*.5)]):0,low=a.length?Math.round(1000/a[Math.min(a.length-1,Math.floor(a.length*.95))]):0;return 'Riftblade V7 · '+window.renderBackend+' · '+W+'×'+H+' CSS · DPR '+(devicePixelRatio||1)+' · FPS mediana '+(median||'sin datos')+' · FPS P5 '+(low||'sin datos')+' · '+a.length+' muestras · '+settings.quality+' · objetivo '+settings.fps+' FPS'}
function showReport(){$('diagnostics').hidden=false;$('reportInfo').textContent=deviceReport()}
$('copyReport').onclick=async()=>{try{await navigator.clipboard.writeText(deviceReport());$('copyReport').textContent='Copiado'}catch{$('reportInfo').textContent=deviceReport()+' (copiá el texto)'}};
function message(s){$('toast').textContent=s;toastTime=1.9}
function hud(){
 $('hp').textContent=Math.ceil(p.hp);$('hpbar').style.width=p.hp+'%';$('energy').style.width=p.energy+'%';
 $('wave').textContent=wave;$('score').textContent=score;$('best').textContent=best;
 $('ammo').textContent=p.weapon==='katana'?'FILO':p.reload>0?'RECARGA':String(p.ammo).padStart(2,'0');$('ammo').nextElementSibling.style.display=p.weapon==='katana'||p.reload>0?'none':'';
 $('enemyCount').textContent=foes.length;$('totalKills').textContent=kills;
 $('timeAlive').textContent=String(Math.floor(roundTime/60)).padStart(2,'0')+':'+String(Math.floor(roundTime%60)).padStart(2,'0');
 $('combo').textContent=combo>1?'×'+combo+' RACHA':'';$('hit').style.opacity=flash;
 $('actionState').textContent=p.hook?'GANCHO':p.slide>0?'DESLIZAMIENTO':p.dash>0?'IMPULSO':p.onWall?'EN PARED':p.slow>0?'TIEMPO LENTO':'';
 $('slowEffect').style.opacity=p.slow>0?.65:0;
 $('fireLabel').textContent=p.weapon==='katana'?'CORTE':'FUEGO';
 for(let el of document.querySelectorAll('[data-cost]')){el.classList.toggle('unavailable',p.energy<Number(el.dataset.cost));}
 $('reloadProgress').style.width=(p.reload>0?(1-p.reload/1.15)*100:0)+'%';
}
function blocked(x,z,r=.45,y=0){return Math.abs(x)>13.6-r||Math.abs(z)>21.9-r||blocks.some(([bx,bz,w,d,h])=>y<h-.06&&Math.abs(x-bx)<w/2+r&&Math.abs(z-bz)<d/2+r)}
function move(o,dx,dz,r=.45){const step=(o===p&&!o.hook&&o.jumpcount===0)?.32:0,y=(o.y||0)+step;if(!blocked(o.x+dx,o.z,r,y))o.x+=dx;if(!blocked(o.x,o.z+dz,r,y))o.z+=dz;if(step){for(let [x,z,w,d,h] of blocks)if(h>o.y&&h<=o.y+step&&Math.abs(x-o.x)<w/2+.04&&Math.abs(z-o.z)<d/2+.04){o.y=h;o.vy=0}}}
function sight(x,z,xx,zz,y=1.1,yy=1.1){if(physics)return physics.sight(x,z,xx,zz,y,yy);let d=Math.hypot(xx-x,zz-z,yy-y);for(let i=.32;i<d-.3;i+=.25)if(blocked(x+(xx-x)*i/d,z+(zz-z)*i/d,.025,y+(yy-y)*i/d))return false;return true}
function rayEnd(x,y,z,dx,dy,dz,max=34){if(physics){let q=physics.ray(x,y,z,dx,dy,dz,max);if(q)return q}for(let d=.45;d<max;d+=.35){let xx=x+dx*d,yy=y+dy*d,zz=z+dz*d;if(yy<.02||yy>12||blocked(xx,zz,.012,yy))return {x:xx,y:yy,z:zz,distance:d}}return {x:x+dx*max,y:y+dy*max,z:z+dz*max,distance:max}}
function target(max,angle){let chosen=null,quality=1e9,eye=p.y+p.eye,fx=Math.sin(p.yaw)*Math.cos(pitch),fy=Math.sin(pitch),fz=Math.cos(p.yaw)*Math.cos(pitch),assist=(touch||gamepadActive)&&settings.assist;
 for(let e of foes){if(e.hp<=0)continue;let vx=e.x-p.x,vz=e.z-p.z,vd=Math.max(.001,Math.hypot(vx,vz)),h=e.y+1.13,vy=h-eye;let d=Math.hypot(vx,vy,vz);if(d>max)continue;
 let axial=vx*fx+vy*fy+vz*fz;if(axial<0)continue;let lateral=Math.hypot(vx-axial*fx,vz-axial*fz),vertical=Math.abs(vy-axial*fy);let tolerance=assist?Math.min(1.28,.30+vd*.038):.31;
 if(lateral>tolerance||vertical>(assist?.72:.62)||!sight(p.x,p.z,e.x,e.z,eye,h))continue;
 let q=lateral*4+vertical*2+vd*.06;if(q<quality){chosen=e;quality=q}
 }return chosen}
function sparksAt(x,y,z,color,n=10){for(let i=0;i<n;i++)sparks.push({x,y,z,vx:(Math.random()-.5)*7,vy:Math.random()*5,vz:(Math.random()-.5)*7,life:.3+Math.random()*.45,color})}
function damage(e,d){if(e.hp<=0)return;e.hp-=d;e.hit=.17;hitmarker('hit');sparksAt(e.x,e.y+1.23,e.z,'#ffcd8a',4);if(e.hp<=0){
 kills++;combo=comboTime>0?combo+1:1;comboTime=4.0;
 let gain=(e.kind==='rusher'?150:100)+Math.min(4,combo-1)*25;score+=gain;p.energy=cl(p.energy+14,0,100);p.hp=cl(p.hp+3,0,100);
 dead.push({...e,death:0,fallDir:p.yaw});if(dead.length>12)dead.shift();
 sparksAt(e.x,e.y+1.05,e.z,'#99f0de',10);noise('kill');hitmarker('kill');feed('+'+gain+' · '+(e.kind==='rusher'?'ASALTANTE':'VIGÍA'),'positive');
 if(kills%3===0)loot.push({x:e.x,z:e.z,y:e.y+.3,life:16,kind:p.hp<75?'health':'energy'});
 if(!practice&&score>best){best=score;try{localStorage.setItem('riftbladeBest',best)}catch{}}
 }}
function hurt(n){if(practice)return;if(p.inv>0||p.dash>0||p.slide>0||p.slash>.20)return;p.hp=cl(p.hp-n,0,100);p.inv=.28;flash=.7;noise('hit');vibrate(30);if(!p.hp)end()}
function end(){if(ended)return;showReport();ended=true;running=false;fireHeld=false;triggerHeld=false;hud();show('INFORME DE COMBATE','PUNTOS '+score,'Oleada '+wave+' · '+kills+' bajas · '+String(Math.floor(roundTime/60)).padStart(2,'0')+':'+String(Math.floor(roundTime%60)).padStart(2,'0')+' de combate.','REINTENTAR')}
function show(tag,title,txt,btn){$('practice').hidden=false;$('practice').textContent=practice&&paused?'IR A COMBATE':'ENTRENAR';$('tag').textContent=tag;$('title').textContent=title;$('intro').textContent=txt;$('start').textContent=btn;$('overlay').classList.remove('hidden')}
function act(a){
 if(!running||paused||ended)return;
 if(a==='fire'){shoot();return}
 if(a==='swap'&&p.slash<.1){trainingSwap++;p.weapon=p.weapon==='rifle'?'katana':'rifle';p.bladeReturn=.18;message(p.weapon==='katana'?'KATANA':'CARABINA');noise('reload');return}
 if(a==='hook'&&p.energy>=22&&!p.hook){
  let go=null,q=-1;for(let [x,z,w,d,h] of blocks){if(h<1.7||h>4||w<2.4)continue;let xx=cl(p.x+Math.sin(p.yaw)*11,x-w/2+.62,x+w/2-.62),zz=cl(p.z+Math.cos(p.yaw)*11,z-d/2+.62,z+d/2-.62),dx=xx-p.x,dz=zz-p.z,dy=h+1.15-p.y,dist=len(dx,dz,dy),align=(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/Math.max(.1,len(dx,dz));
   if(dist<23&&h>p.y+.25&&align>.25&&align-dist*.014>q){q=align-dist*.014;go={x:xx,z:zz,y:h+.48,top:h}}
  }
  if(go){trainingHook++;p.hook=go;p.hookTime=1.8;p.energy-=22;p.inv=.5;p.vy=0;message('GANCHO');noise('jump')}else message('APUNTÁ A UNA PASARELA');return
 }
 if(a==='reload'&&!p.reload&&p.ammo<24){p.reload=1.15;noise('reload');return}
 if(a==='slash'&&p.slash<=0){
  trainingSlash++;p.slash=.38;p.bladeCombo=(p.bladeCombo+1)%3;p.inv=.27;noise('slash');vibrate(16);let hit=0;
  for(let e of foes){let dx=e.x-p.x,dz=e.z-p.z,d=len(dx,dz),a=Math.atan2(dx,dz)-p.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));if(d<3.2&&Math.abs(a)<1.25&&Math.abs(e.y-p.y)<1.8&&sight(p.x,p.z,e.x,e.z,p.y+1.1,e.y+1.1)){damage(e,p.bladeCombo===0?68:48+wave*2);hit++}}
  if(hit)message(hit>1?'CORTE MÚLTIPLE':'CORTE CRÍTICO');
  const sign=p.bladeCombo===1?-1:1;for(let i=0;i<8;i++){let a=p.yaw+(i-3)*.18*sign;sparksAt(p.x+Math.sin(a)*1.7,p.y+.95,p.z+Math.cos(a)*1.7,'#c4eee4',1)}return
 }
 if(a==='jump'){
  let wall=MM.wallNormal(p.x,p.z,p.y,blocked),canWall=wall&&p.y>p.ground+.19&&p.wallCD<=0&&p.energy>=10;
  if(p.jumpcount<2||canWall){trainingJump++;p.slide=0;p.dash=0;p.vy=canWall?8.6:p.jumpcount===0?7.5:6.1;p.jumpcount++;p.inv=.20;if(canWall){p.wallCD=.55;p.energy-=10;p.kick=.32;p.kickX=wall.x*8.5;p.kickZ=wall.z*8.5;p.wallRun=0;message('REBOTE DE PARED')}else if(p.jumpcount===2)message('DOBLE SALTO');noise('jump');return}
 }
 if(a==='dash'&&p.energy>=18&&p.dash<=0&&p.slide<=0){trainingDash++;p.energy-=18;p.inv=.35;let ax=jx+gx+(keys.KeyD?1:0)-(keys.KeyA?1:0),az=-jy+gz+(keys.KeyW?1:0)-(keys.KeyS?1:0);if(Math.hypot(ax,az)<.15){ax=0;az=1}let v=MM.worldInput(ax,az,p.yaw),n=Math.hypot(v.x,v.z);p.dashX=v.x/n;p.dashZ=v.z/n;if(p.y>p.ground+.2){p.dash=.26;p.vy=Math.max(p.vy,-1.25);message('IMPULSO AÉREO')}else{p.slide=.38;message('DESLIZAMIENTO')}noise('jump');return}
 if(a==='slow'&&p.energy>=35&&p.slow<=0){p.energy-=35;p.slow=3.4;message('FRACTURA TEMPORAL');noise('slow')}
}
function shoot(){
 if(p.weapon==='katana'){act('slash');return}
 if(p.fire>0||p.reload>0||p.slash>.09||p.bladeReturn>.10)return;
 if(!p.ammo){act('reload');return}
 trainingShots++;p.ammo--;p.fire=.145;noise('shoot');vibrate(10);
 let e=target(33,.115),a=p.yaw,fx=Math.sin(a)*Math.cos(pitch),fy=Math.sin(pitch),fz=Math.cos(a)*Math.cos(pitch),q=rayEnd(p.x,p.y+p.eye,p.z,fx,fy,fz,34);
 if(e){q={x:e.x,y:e.y+1.15,z:e.z};damage(e,20)}else sparksAt(q.x,q.y,q.z,'#ffd78d',4);
 shots.push({x:p.x+Math.cos(a)*.30+Math.sin(a)*.6,y:p.y+p.eye-.26,z:p.z-Math.sin(a)*.30+Math.cos(a)*.6,ex:q.x,ey:q.y,ez:q.z,life:.095,color:'#ffe4ae'});
 p.lookY=Math.min(9,p.lookY+2.0);
}
function update(dt){
 if(!running||paused||ended)return;t+=dt;roundTime+=dt;
 if(touch&&H>W){pauseGame();return}padInput(dt);
 const ed=dt*(p.slow>0?.33:1);
 for(let k of ['fire','slash','dash','slow','inv','wallCD','bladeReturn','slide','kick'])p[k]=Math.max(0,p[k]-dt);
 if(p.reload>0){p.reload-=dt;if(p.reload<=0){p.reload=0;p.ammo=24;noise('reload')}}
 p.energy=cl(p.energy+dt*(p.slow>0?3:8.5),0,100);flash=Math.max(0,flash-dt*2.3);toastTime-=dt;if(toastTime<0)$('toast').textContent='';
 hitTime-=dt;if(hitTime<=0)$('hitmarker').className='';comboTime=Math.max(0,comboTime-dt);if(!comboTime)combo=0;
 let ax=jx+gx+(keys.KeyD?1:0)-(keys.KeyA?1:0),az=-jy+gz+(keys.KeyW?1:0)-(keys.KeyS?1:0);
 if(keys.ArrowLeft)p.yaw-=dt*2.1*settings.sensitivity;if(keys.ArrowRight)p.yaw+=dt*2.1*settings.sensitivity;
 let n=len(ax,az);if(n>1){ax/=n;az/=n;n=1}
 let speed=p.dash>0?16.4:p.slide>0?8+8*p.slide/.38:6.6,v=MM.worldInput(ax,az,p.yaw),dx=v.x,dz=v.z;
 if(p.dash>0||p.slide>0){dx=p.dashX;dz=p.dashZ;n=1}trainingUpdate(dt,n);
 p.moving+=(n-p.moving)*Math.min(1,dt*13);p.gait+=dt*(3+speed*p.moving);
 if(p.hook){p.onWall=false;let k=p.hook,dx=k.x-p.x,dz=k.z-p.z,dy=k.y-p.y,d=Math.hypot(dx,dy,dz);p.hookTime-=dt;
  if(d<.62||p.hookTime<=0){p.hook=null;p.vy=0;if(d<.62)message('PASARELA ALCANZADA')}
  else{const lift=Math.min(Math.max(0,k.y+.3-p.y),dt*14);p.y+=lift;move(p,dx/d*19*dt,dz/d*19*dt);if(p.y>k.y)p.y=Math.max(k.y,p.y-dt*6)}
 }else{
  const f=Math.min(1,dt*(p.dash>0||p.slide>0?42:n>.05?32:60));p.vx+=(dx*speed-p.vx)*f;p.vz+=(dz*speed-p.vz)*f;if(n<.04&&p.dash<=0&&p.slide<=0)p.vx=p.vz=0;let kick=p.kick/.32;move(p,(p.vx+p.kickX*kick)*dt,(p.vz+p.kickZ*kick)*dt);
  let prev=p.y,floor=0;for(let [x,z,w,d,h] of blocks)if(Math.abs(p.x-x)<w/2+.05&&Math.abs(p.z-z)<d/2+.05&&prev>=h-.08)floor=Math.max(floor,h);
  p.ground=floor;
  // Wall running is a bounded air move, not an automatic jump on every obstacle.
  p.onWall=false;let wall=MM.wallNormal(p.x,p.z,p.y,blocked),along=wall?Math.abs(dx*wall.z-dz*wall.x):0;
  if(wall&&along>.55&&p.y>floor+.35&&p.vy<1.5&&p.kick<=0&&p.energy>6&&p.wallCD<=0&&p.wallRun<.9){p.onWall=true;p.wallRun+=dt;p.energy=Math.max(0,p.energy-dt*13);p.vy=Math.max(-.55,p.vy-dt*3);if(p.wallRun<dt*2)message('CARRERA DE PARED')}else p.vy-=(p.dash>0?9:19)*dt;
  p.y=Math.min(8.4,Math.max(floor,p.y+p.vy*dt));if(p.y<=floor+.001){p.y=floor;p.vy=0;p.jumpcount=0;p.wallRun=0}
 }
 p.eye+=( (p.slide>0?1.05:1.68)-p.eye)*Math.min(1,dt*18);p.visualRoll+=( (settings.reduceMotion?0:p.onWall?.065:p.slide>0?.025:p.dash>0?.045:0)-p.visualRoll)*Math.min(1,dt*12);
 if(p.moving>.32&&p.y<.06){stepClock+=dt;if(stepClock>.32){stepClock=0;noise('step')}}else stepClock=0;
 if(fireHeld||triggerHeld||keys.KeyF)shoot();
 if(nav&&t>navAt){nav.rebuild(p.x,p.z);navAt=t+.36}
 for(let e of foes){if(e.hp<=0)continue;e.hit=Math.max(0,e.hit-dt);if(e.kind==='target')continue;
  let dx=p.x-e.x,dz=p.z-e.z,d=Math.max(.1,len(dx,dz)),see=sight(e.x,e.z,p.x,p.z,e.y+1.33,p.y+1.27);e.yaw=Math.atan2(dx,dz);
  let speed=e.kind==='rusher'?4.0+wave*.07:2.6+wave*.045;
  let ux=dx/d,uz=dz/d,desired=e.kind==='rusher'?1.75:7.0,aim=d>desired?1:d<3.4&&e.kind!=='rusher'?-.72:0;
  if(!see&&nav){let q=nav.direction(e.x,e.z,p.x,p.z);if(q){ux=q.x;uz=q.z;aim=1}}
  let str=see&&e.kind!=='rusher'?Math.sin(t*1.4+e.phase)*.45:0,mx=ux*aim+uz*str,mz=uz*aim-ux*str;
  for(let other of foes){if(other===e||other.hp<=0)continue;let dx=e.x-other.x,dz=e.z-other.z,sep=Math.hypot(dx,dz);if(sep>.015&&sep<1.05){mx+=dx/sep*(1.05-sep)*1.5;mz+=dz/sep*(1.05-sep)*1.5}}
  let n=Math.max(1,len(mx,mz)),ox=e.x,oz=e.z;
  if(!e.windup)move(e,mx/n*speed*ed,mz/n*speed*ed,.38);
  e.speed=len(e.x-ox,e.z-oz)/Math.max(.001,ed);
  e.cd-=ed;if(e.windup>0){e.windup-=ed;if(e.windup<=0){e.windup=0;
    if(e.kind==='rusher'){if(d<2.25&&p.y<1.55&&see){hurt(10);sparksAt(p.x,p.y+1,p.z,'#ff997b',4)}e.cd=.8+Math.random()*.25}
    else{if(d<23&&see){let miss=Math.random()<.40+(p.moving>.4?.18:0)+(p.y>.5?.16:0),ex=p.x+(miss?(Math.random()-.5)*4.3:0),ez=p.z+(miss?(Math.random()-.5)*4.3:0);
      shots.push({x:e.x,y:1.30,z:e.z,ex,ey:p.y+1.15,ez,life:.15,color:'#fa7652'});if(!miss)hurt(7+Math.min(wave,4));else noise('near') }e.cd=1.25+Math.random()*.9}
  }}else if(e.cd<=0){if(e.kind==='rusher'&&d<2.1&&p.y<1.5&&see)e.windup=.23;else if(e.kind!=='rusher'&&d<22&&see)e.windup=.26;else e.cd=.20}
 }
 foes=foes.filter(e=>e.hp>0);
 for(let e of dead)e.death+=ed;dead=dead.filter(e=>e.death<1.1);
 for(let item of loot){item.life-=dt;if(Math.hypot(item.x-p.x,item.z-p.z)<.95&&Math.abs(item.y-p.y)<1.2){if(item.kind==='health')p.hp=cl(p.hp+20,0,100);else p.energy=cl(p.energy+28,0,100);message(item.kind==='health'?'+20 VIDA':'+28 ENERGÍA');noise('kill');item.life=0}}
 loot=loot.filter(x=>x.life>0);
 if(!practice&&!foes.length){spawnDelay+=dt;if(spawnDelay>2.0){wave++;spawnDelay=0;p.hp=cl(p.hp+18,0,100);p.ammo=24;spawnWave()}else if(spawnDelay<dt*2)message('SECTOR DESPEJADO')}
 shots=shots.filter(s=>(s.life-=dt)>0);sparks=sparks.filter(s=>{s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.vy-=12*dt;return s.life>0&&s.y>=0});if(sparks.length>180)sparks.splice(0,sparks.length-180);
 $('cross').classList.toggle('lock',!!target(33,.115));p.lookX*=Math.max(0,1-dt*9);p.lookY*=Math.max(0,1-dt*9);if(t-hudAt>.08){hud();hudAt=t}
}
let accumulator=0,lastDraw=0;
function frame(now){const delta=Math.min(.12,Math.max(0,(now-last)/1000||0));last=now;
 if(running&&!paused){accumulator=Math.min(.10,accumulator+delta);let n=0;while(accumulator>=1/60&&n++<6){update(1/60);accumulator-=1/60;if(!running||paused)break}
 let interval=CPU?42:settings.fps==='30'?32:0;
 if(now-lastDraw>=interval&&running&&!paused){let frameDelta=now-lastDraw;lastDraw=now;if(frameDelta<1000&&frameDelta>3&&now-lastFrameSample>90){lastFrameSample=now;frameSamples.push(frameDelta);if(frameSamples.length>360)frameSamples.shift()}if(frameDelta<250){frameMS=realFrames?frameMS*.9+frameDelta*.1:frameDelta;realFrames++;actualFPS=Math.round(1000/frameMS)}try{render()}catch(e){console.error(e);if(!window.fallbackRenderer?.()){pauseGame();message('ERROR DE RENDER')}}}
 }else accumulator=0;
 requestAnimationFrame(frame)
}
function begin(mode){if(!paused)practice=mode;else if(mode!==practice){paused=false;practice=mode} $('diagnostics').hidden=true;$('copyReport').textContent='Copiar diagnóstico';try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}if(!rig||touch&&H>W)return;if(!paused){reset();pitch=0}$('settingsPane').classList.remove('open');$('settingsToggle').setAttribute('aria-expanded','false');running=true;paused=false;lastDraw=0;accumulator=0;$('overlay').classList.add('hidden');last=performance.now();$('practice').hidden=true}
$('start').addEventListener('click',()=>begin(paused?practice:false));$('practice').addEventListener('click',()=>begin(!paused||!practice));
function pauseGame(){if(!running||paused)return;paused=true;fireHeld=false;triggerHeld=false;jx=jy=0;drag=null;fireDrag=null;joyId=null;joyCenter=null;keys={};resetJoy();showReport();$('practice').hidden=false;$('practice').textContent=practice?'IR A COMBATE':'ENTRENAR';show('PAUSA','RIFTBLADE','Terminal 07 está en pausa.','CONTINUAR')}
$('pause').onclick=pauseGame;document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
const joy=$('joy'),knob=$('knob'),zone=$('leftZone');
function resetJoy(){joy.classList.remove('engaged');joy.style.left='';joy.style.top='';joy.style.bottom='';knob.style.transform='';jx=jy=0}
function joystick(e){if(!joyCenter)return;let r=joy.getBoundingClientRect(),x=(e.clientX-joyCenter.x)/(r.width*.37),y=(e.clientY-joyCenter.y)/(r.width*.37),v=MM.radialInput(x,y);jx=v.x;jy=v.y;knob.style.transform='translate('+jx*r.width*.31+'px,'+jy*r.width*.31+'px)'}
zone.addEventListener('pointerdown',e=>{if(!running||paused||joyId!==null)return;e.preventDefault();joyId=e.pointerId;zone.setPointerCapture(e.pointerId);let r=joy.getBoundingClientRect(),half=r.width/2;joyCenter={x:e.clientX,y:e.clientY};joy.style.left=joyCenter.x-half+'px';joy.style.top=joyCenter.y-half+'px';joy.style.bottom='auto';joy.classList.add('engaged');joystick(e)});
zone.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joystick(e)});function releaseJoy(e){if(e.pointerId===joyId){joyId=null;joyCenter=null;resetJoy()}}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(ev,releaseJoy);
function look(e,state){let ddx=e.clientX-state.x,ddy=e.clientY-state.y,v=MM.aimDelta(ddx,ddy,H,settings.sensitivity,touch,settings.assist&&touch&&!!target(33,.115));p.yaw+=v.yaw;pitch=cl(pitch+v.pitch,-1.15,1.15);trainingLook+=Math.abs(v.yaw)+Math.abs(v.pitch);p.lookX=cl(ddx*.15,-9,9);p.lookY=cl(ddy*.15,-8,8);state.x=e.clientX;state.y=e.clientY}
for(let b of document.querySelectorAll('[data-act]')){
 b.addEventListener('pointerdown',e=>{if(!running||paused)return;e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('active');if(b.dataset.act==='fire'){fireHeld=true;if(!drag)fireDrag={id:e.pointerId,x:e.clientX,y:e.clientY};}act(b.dataset.act)});
 b.addEventListener('pointermove',e=>{if(b.dataset.act==='fire'&&fireDrag?.id===e.pointerId&&!drag&&running&&!paused)look(e,fireDrag)});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{b.classList.remove('active');if(b.dataset.act==='fire'){fireHeld=false;fireDrag=null}})
}
c.addEventListener('pointerdown',e=>{if(!running||paused||drag||(touch&&e.clientX<W*.40))return;c.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};if(!touch){fireHeld=true;shoot()}});
c.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId&&running&&!paused)look(e,drag)});
for(let ev of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(ev,e=>{if(drag?.id===e.pointerId){drag=null;if(!touch)fireHeld=false}});
addEventListener('keydown',e=>{if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat)return;let a={Space:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyQ:'slow',KeyE:'slash',KeyR:'reload',KeyG:'hook',KeyX:'swap'}[e.code];if(a)act(a);if(e.code==='Escape')pauseGame()});addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{keys={};fireHeld=false;jx=jy=0});$('start').disabled=true;$('start').textContent='CARGANDO MODELOS…';nav=window.createNavigation(blocked);makeDistrict(blocks);import('./physics.js').then(m=>m.initPhysics(blocks)).then(v=>physics=v).catch(e=>console.warn('Colisiones simplificadas',e));getRig().then(()=>{reset();try{render()}catch(e){console.error('Error de render inicial',e);if(window.fallbackRenderer?.())return;throw e}$('start').disabled=false;$('practice').disabled=false;$('start').textContent='INICIAR COMBATE';requestAnimationFrame(frame)}).catch(e=>{$('intro').textContent='No se pudieron cargar los modelos. Recargá la página.';console.error(e)});
