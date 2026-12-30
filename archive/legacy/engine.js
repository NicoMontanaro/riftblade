'use strict';
const vec=(a,b)=>a.map((v,i)=>v+b[i]),minus=(a,b)=>a.map((v,i)=>v-b[i]),scale=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>scale(a,1/(Math.hypot(...a)||1)),RGB=h=>[0,2,4].map(i=>parseInt(h.replace('#','').slice(i,i+2),16)/255);
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],RY=a=>[Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1],RX=a=>[1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1],RZ=a=>[Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1,0,0,0,0,1],S=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
function mm(a,b){let o=Array(16).fill(0);for(let r=0;r<4;r++)for(let c=0;c<4;c++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}const mult=(...a)=>a.reduce(mm);function transform(m,x,y,z,w=1){return [m[0]*x+m[4]*y+m[8]*z+m[12]*w,m[1]*x+m[5]*y+m[9]*z+m[13]*w,m[2]*x+m[6]*y+m[10]*z+m[14]*w,m[3]*x+m[7]*y+m[11]*z+m[15]*w]}
function perspective(fov,a,n=.045,f=120){let d=1/Math.tan(fov/2),r=1/(n-f);return[d/a,0,0,0,0,d,0,0,0,0,(f+n)*r,-1,0,0,2*f*n*r,0]}
function view(e,yaw,pitch,roll=0){let f=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],r=[Math.cos(yaw),0,-Math.sin(yaw)],up=unit(cross(f,r)),rr=vec(scale(r,Math.cos(roll)),scale(up,Math.sin(roll))),uu=vec(scale(up,Math.cos(roll)),scale(r,-Math.sin(roll)));return[rr[0],uu[0],-f[0],0,rr[1],uu[1],-f[1],0,rr[2],uu[2],-f[2],0,-dot(rr,e),-dot(uu,e),dot(f,e),1]}
function tri(a,x,y,z,col,m=0){let n=unit(cross(minus(y,x),minus(z,x)));for(let v of [x,y,z])a.push(...v,...n,...col,m)}
function quad(a,x,y,z,w,c,m=0){tri(a,x,y,z,c,m);tri(a,x,z,w,c,m)}
function cub(a,x,y,z,w,h,d,col,m=0){let r=w/2,s=h/2,t=d/2,c=typeof col==='string'?RGB(col):col,v=[[-r,-s,-t],[r,-s,-t],[r,s,-t],[-r,s,-t],[-r,-s,t],[r,-s,t],[r,s,t],[-r,s,t]].map(v=>[x+v[0],y+v[1],z+v[2]]);for(let f of [[1,0,3,2],[4,5,6,7],[0,4,7,3],[5,1,2,6],[3,7,6,2],[0,1,5,4]])quad(a,...f.map(i=>v[i]),c,m)}
function tube(a,x,y,r,c,m=0,n=10){let dir=unit(minus(y,x)),side=unit(cross(dir,Math.abs(dir[1])>.90?[1,0,0]:[0,1,0])),up=unit(cross(side,dir));for(let i=0;i<n;i++){let q=i*Math.PI*2/n,q2=(i+1)*Math.PI*2/n,u=vec(scale(side,Math.sin(q)*r),scale(up,Math.cos(q)*r)),v=vec(scale(side,Math.sin(q2)*r),scale(up,Math.cos(q2)*r));quad(a,vec(x,u),vec(x,v),vec(y,v),vec(y,u),c,m)}}
const TH=window.THREE,cv=document.getElementById('game'),CPU=false,GL={deleteBuffer(){}};
let VW=innerWidth,VH=innerHeight,rig=null,engineReady=false;
const renderer=window.activeRenderer;
renderer.outputColorSpace=TH.SRGBColorSpace;renderer.toneMapping=TH.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;renderer.autoClear=true;
const world=new TH.Scene(),arms=new TH.Scene();
world.background=new TH.Color(0x0c181e);world.fog=new TH.FogExp2(0x101d22,.032);
const camera=new TH.PerspectiveCamera(66,1,.06,100),weaponCamera=new TH.PerspectiveCamera(60,1,.035,10);
function lights(scene,view=false){scene.add(new TH.HemisphereLight(0x94b8cb,0x372318,view?2.5:.83));const key=new TH.DirectionalLight(0xfbe3bb,view?2.8:.85);key.position.set(4,10,-8);scene.add(key);const rim=new TH.DirectionalLight(0x78bed2,view?2.2:.85);rim.position.set(-9,7,13);scene.add(rim)}
lights(world);lights(arms,true);
// Low-cost environment reflection with an original synthetic interior light probe.
function makeAtmosphere(){let cn=document.createElement('canvas');cn.width=512;cn.height=256;let g=cn.getContext('2d');g.fillStyle='#26363a';g.fillRect(0,0,512,256);for(let i=0;i<5;i++){g.fillStyle=i%2?'#b5d5d7':'#e7c793';g.fillRect(30+i*98,56,41,10);g.fillStyle='#52646d';g.fillRect(15+i*98,67,69,26)}let tx=new TH.CanvasTexture(cn);tx.mapping=TH.EquirectangularReflectionMapping;tx.colorSpace=TH.SRGBColorSpace;try{world.environment=arms.environment=tx;world.environmentIntensity=.45;arms.environmentIntensity=.8}catch(e){console.warn(e)}}
makeAtmosphere();
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const sg=shadowCanvas.getContext('2d');const sh=sg.createRadialGradient(32,32,2,32,32,30);sh.addColorStop(0,'rgba(0,0,0,.65)');sh.addColorStop(1,'rgba(0,0,0,0)');sg.fillStyle=sh;sg.fillRect(0,0,64,64);
const shadowGeo=new TH.PlaneGeometry(1.55,1.55);shadowGeo.rotateX(-Math.PI/2);const shadowMesh=new TH.InstancedMesh(shadowGeo,new TH.MeshBasicMaterial({map:new TH.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,opacity:.85}),16);shadowMesh.count=0;shadowMesh.frustumCulled=false;world.add(shadowMesh);
const rainCapacity=240,rainPos=new Float32Array(rainCapacity*6);const rainGeo=new TH.BufferGeometry();rainGeo.setAttribute('position',new TH.BufferAttribute(rainPos,3).setUsage(TH.DynamicDrawUsage));const rain=new TH.LineSegments(rainGeo,new TH.LineBasicMaterial({color:0xa9c4d9,transparent:true,opacity:.24,depthWrite:false}));rain.frustumCulled=false;world.add(rain);

const materialMap=new Map(),batches=new Set();let weaponPass=false,frameCounter=0;
const modelMatrix=new TH.Matrix4(),dummy=new TH.Object3D(),matrix=new TH.Matrix4();
let scaleFactor=1,budgetScale=1,average=16,lastRender=0,adjustAt=0,quality='auto',samples=0;
function getQuality(){return document.getElementById('quality')?.value||'auto'}
function renderResize(){VW=innerWidth;VH=innerHeight;quality=getQuality();const d=Math.min(devicePixelRatio||1,quality==='high'?1.65:quality==='fast'?1:1.40);renderer.setPixelRatio(Math.max(.65,d*budgetScale));renderer.setSize(VW,VH,false);camera.aspect=weaponCamera.aspect=VW/VH;camera.updateProjectionMatrix();weaponCamera.updateProjectionMatrix()}
function monitor(){let now=performance.now();if(lastRender&&running&&!paused){const ms=now-lastRender;if(ms<150){average=samples?average*.94+ms*.06:ms;samples++}}lastRender=now;if(now-adjustAt<1300)return;adjustAt=now;const mode=getQuality();if(mode!==quality){budgetScale=1;renderResize()}else if(mode==='auto'){let b=budgetScale;if(average>(settings.fps==='30'?42:23))b=Math.max(.60,b-.10);else if(average<(settings.fps==='30'?35:17))b=Math.min(1,b+.05);if(b!==budgetScale){budgetScale=b;renderResize()}}let el=document.getElementById('perf');if(el)el.textContent=(samples>12?Math.round(1000/average)+' FPS · ':'')+window.renderBackend}
document.getElementById('quality')?.addEventListener('change',()=>{budgetScale=1;renderResize()});
function textureFrom(im,k,repeat=true){let cn=document.createElement('canvas');const side=512;cn.width=cn.height=side;const g=cn.getContext('2d');g.drawImage(im,(k%2)*im.width/2,Math.floor(k/2)*im.height/2,im.width/2,im.height/2,0,0,side,side);let tx=new TH.CanvasTexture(cn);tx.colorSpace=TH.SRGBColorSpace;tx.anisotropy=Math.min(4,(renderer.getMaxAnisotropy?.()||renderer.capabilities?.getMaxAnisotropy?.()||1));if(repeat)tx.wrapS=tx.wrapT=TH.RepeatWrapping;tx.minFilter=TH.LinearMipmapLinearFilter;return tx}
const mats=[];
for(let k=0;k<10;k++){let mat=k===1?new TH.MeshBasicMaterial({vertexColors:true}):new TH.MeshStandardMaterial({vertexColors:true,roughness:k===4?.52:k===5?.65:.88,metalness:k===5?.22:.03,side:TH.DoubleSide});mats.push(mat)}
function imageFile(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src})}
const impostorMaterial=new TH.MeshBasicMaterial({color:0xe7e1d4,transparent:true,alphaTest:.38,depthWrite:true,side:TH.DoubleSide,toneMapped:false});
const impostors=new TH.InstancedMesh(new TH.PlaneGeometry(1.08,1.98),impostorMaterial,16);impostors.count=0;impostors.frustumCulled=false;world.add(impostors);let impostorReady=false;
function drawImpostor(e,vp){if(!impostorReady||impostors.count>=16)return false;let gait=Math.sin(t*8+e.phase)*.025*Math.min(1,e.speed||0);dummy.position.set(e.x,(e.y||0)+.99+gait,e.z);dummy.rotation.set(0,e.yaw,Math.sin(t*5+e.phase)*.012);dummy.scale.set(1,1,1);dummy.updateMatrix();impostors.setMatrixAt(impostors.count++,dummy.matrix);impostors.instanceMatrix.needsUpdate=true;return true}
async function textures(){const im=await imageFile('terminal-materials.jpg');for(let k=0;k<4;k++){mats[2+k].map=textureFrom(im,k);mats[2+k].needsUpdate=true;}mats[3].metalness=.32;mats[3].roughness=.6;mats[4].metalness=.12;mats[4].roughness=.31;mats[5].roughness=.82;try{let e=await imageFile('enemy.webp'),tx=new TH.Texture(e);tx.colorSpace=TH.SRGBColorSpace;tx.needsUpdate=true;impostorMaterial.map=tx;impostorMaterial.needsUpdate=true;impostorReady=true}catch{}}
function geom(a){let pos=[],norm=[],col=[],uv=[],indices=[],seen=new Map();for(let i=0;i<a.length;i+=10){const k=a.slice(i,i+10).join('/');if(seen.has(k)){indices.push(seen.get(k));continue}seen.set(k,pos.length/3);indices.push(pos.length/3);pos.push(a[i],a[i+1],a[i+2]);norm.push(a[i+3],a[i+4],a[i+5]);let m=a[i+9],c=a.slice(i+6,i+9);let lit=m>=2?.70+Math.min(.28,Math.max(0,a[i+1])*.055):1;let lx=a[i],lz=a[i+2];let pool=Math.max(.40,1-Math.abs(((lz+24)%8)-4)*.11);let ambient=m===1?1:pool;col.push(...c.map(x=>Math.min(1,x*lit*ambient*(m>=2?1.20:1))));let x=a[i],y=a[i+1],z=a[i+2],nx=Math.abs(a[i+3]),ny=Math.abs(a[i+4]);let u=ny>.5?x:nx>.5?z:x,v=ny>.5?z:y;if(m>=6){u*=.19;v*=.19}else{u*=.40;v*=.40}uv.push(u,v)}let g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(pos,3));g.setAttribute('normal',new TH.Float32BufferAttribute(norm,3));g.setAttribute('color',new TH.Float32BufferAttribute(col,3));g.setAttribute('uv',new TH.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeBoundingSphere();return g}
let isDistrict=true;
const facadeMat=[];
function addFacades(blocks){
for(let i=0;i<2;i++)facadeMat.push(new TH.MeshStandardMaterial({color:0xc3c8ca,roughness:.89,metalness:.02,side:TH.DoubleSide}));
for(let [x,z,w,d,h] of blocks){
const floor=Math.min(h*.49,3.1);
for(let [side,axis] of [[-1,'z'],[1,'z'],[-1,'x'],[1,'x']]){
let width=axis==='z'?w:d;
for(let [y,height,k] of [[floor*.5,floor,0],[floor+(h-floor)*.5,h-floor,1]]){
let mesh=new TH.Mesh(new TH.PlaneGeometry(width-.05,height-.04),facadeMat[k]);
mesh.position.set(x,y,z);
if(axis==='z'){mesh.position.z+=side*(d/2+.032);mesh.rotation.y=side===1?0:Math.PI}
else{mesh.position.x+=side*(w/2+.032);mesh.rotation.y=side*Math.PI/2}
world.add(mesh);
}
}
}
}
function addTerminalDetails(){
 // Lighting pools, emissive signage and localized specular panels.
 for(const [x,z,color] of [[-5,-10,0xf1ae67],[5,-1,0x7fcbcf],[-5,8,0xc2d7e4],[5,19,0xe4a55e]]){
 let l=new TH.PointLight(color,34,12,1.8);l.position.set(x,5.9,z);world.add(l)
 }
 for(const [x,y,z,angle,code,label,accent] of [[0,4.6,20.65,Math.PI,'07','NÉBULA / CARGA','#d4bc83'],[-11.4,3.1,-4,Math.PI/2,'A','ACCESO TÉCNICO','#89d7d0'],[11.4,3.1,7,-Math.PI/2,'B','ANDÉN ESTE','#deaa73'],[0,4.1,-20.7,0,'07','SALIDA / RESTRINGIDO','#d4bc83']]){
 let cv=document.createElement('canvas');cv.width=512;cv.height=128;let c=cv.getContext('2d');c.fillStyle='#151e22';c.fillRect(0,0,512,128);c.fillStyle=accent;c.fillRect(0,0,8,128);c.font='900 76px system-ui';c.fillText(code,20,91);c.fillStyle='#e5ddd0';c.font='700 33px system-ui';c.fillText(label,128,77);c.strokeStyle=accent;c.strokeRect(5,5,502,118);
 let tx=new TH.CanvasTexture(cv);tx.colorSpace=TH.SRGBColorSpace;let plane=new TH.Mesh(new TH.PlaneGeometry(3.9,.975),new TH.MeshBasicMaterial({map:tx,side:TH.DoubleSide}));plane.position.set(x,y,z);plane.rotation.y=angle;world.add(plane)
 }
}
function makeMesh(a){if(a.length<30)return null;if(!isDistrict){return {dynamic:true,arr:a}}let by=new Map();for(let i=0;i<a.length;i+=30){let mat=a[i+9],x=(a[i]+a[i+10]+a[i+20])/3,z=(a[i+2]+a[i+12]+a[i+22])/3;let cell=mat===4?'ground':Math.floor(x/13)+':'+Math.floor(z/13),key=cell+':'+mat;if(!by.has(key))by.set(key,{mat,a:[]});let g=by.get(key).a;for(let j=i;j<i+30;j++)g.push(a[j])}let group=new TH.Group();for(let {mat,a} of by.values()){let mesh=new TH.Mesh(geom(a),mats[mat]||mats[0]);group.add(mesh)}world.add(group);isDistrict=false;return {static:true,group}}
const actorMat=new TH.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.34,side:TH.DoubleSide});
const emissiveMat=new TH.MeshBasicMaterial({vertexColors:true,side:TH.DoubleSide});
function rigPart(node){let geometry=[],emission=[];node.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();let c=o.material.color,cs=new Float32Array(g.attributes.position.count*3);for(let i=0;i<cs.length;i+=3){cs[i]=c.r;cs[i+1]=c.g;cs[i+2]=c.b}g.setAttribute('color',new TH.BufferAttribute(cs,3));let arr=o.material.emissive?.getHex()?emission:geometry;arr.push(g)});let parts=[];for(let [arr,mat] of [[geometry,actorMat],[emission,emissiveMat]]){if(!arr.length)continue;let g=mergeGeometries(arr,false);for(let x of arr)x.dispose();if(!g)continue;let inst=new TH.InstancedMesh(g,mat,20);inst.instanceMatrix.setUsage(TH.DynamicDrawUsage);inst.count=0;inst.frustumCulled=false;world.add(inst);let vm=new TH.Mesh(g,mat);vm.visible=false;arms.add(vm);parts.push({inst,vm});}const part={parts,pivot:node.userData.pivot||[0,0,0]};batches.add(part);return part}
async function getRig(){const loader=new window.GLTFLoader().setMeshoptDecoder(window.MeshoptDecoder);const [gltf]=await Promise.all([loader.loadAsync('rig.glb'),textures()]);rig={};for(let node of gltf.scene.children)rig[node.name]=rigPart(node);engineReady=true;return rig}
const FXCAP=12000;
let fxGeo=new TH.BufferGeometry(),fxPos=new Float32Array(FXCAP*3),fxColors=new Float32Array(FXCAP*3);
fxGeo.setAttribute('position',new TH.BufferAttribute(fxPos,3).setUsage(TH.DynamicDrawUsage));fxGeo.setAttribute('color',new TH.BufferAttribute(fxColors,3).setUsage(TH.DynamicDrawUsage));fxGeo.setDrawRange(0,0);
let fxMesh=new TH.Mesh(fxGeo,new TH.MeshBasicMaterial({vertexColors:true,side:TH.DoubleSide}));fxMesh.frustumCulled=false;world.add(fxMesh);
function draw(m,vp,model=I,eye=[0,0,0],fog=1){if(!m)return;if(m.static)return;if(m.dynamic){let a=m.arr,n=Math.min(FXCAP,a.length/10);for(let i=0;i<n;i++){let k=i*10;fxPos.set(a.slice(k,k+3),i*3);fxColors.set(a.slice(k+6,k+9),i*3)}fxGeo.attributes.position.needsUpdate=true;fxGeo.attributes.color.needsUpdate=true;fxGeo.setDrawRange(0,n);return}modelMatrix.fromArray(model);for(let item of m.parts){if(weaponPass){item.vm.matrixAutoUpdate=false;item.vm.matrix.copy(modelMatrix);item.vm.visible=true;item.vm.matrixWorldNeedsUpdate=true}else{let ii=item.inst.count;if(ii<20){item.inst.setMatrixAt(ii,modelMatrix);item.inst.count++;item.inst.instanceMatrix.needsUpdate=true}}}}
function clearFrame(){weaponPass=false;impostors.count=0;shadowMesh.count=Math.min(16,foes.length);for(let i=0;i<shadowMesh.count;i++){const e=foes[i];modelMatrix.makeTranslation(e.x,.025+(e.y||0),e.z);shadowMesh.setMatrixAt(i,modelMatrix)}shadowMesh.instanceMatrix.needsUpdate=true;
rain.visible=false;if(rain.visible){for(let i=0;i<rainCapacity;i++){let px=p.x+Math.sin(i*21.143)*15,pz=p.z+Math.cos(i*13.51)*15,py=p.y+((i*.918-t*9)%13+13)%13;let n=i*6;rainPos[n]=px;rainPos[n+1]=py;rainPos[n+2]=pz;rainPos[n+3]=px+.065;rainPos[n+4]=py+.40;rainPos[n+5]=pz+.04}rainGeo.attributes.position.needsUpdate=true}for(let batch of batches)for(let part of batch.parts){part.inst.count=0;part.vm.visible=false}fxGeo.setDrawRange(0,0);let yaw=p.yaw,eye=[p.x,p.y+p.eye+Math.sin(p.gait)*p.moving*(settings.reduceMotion?0:.012),p.z],f=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];camera.position.set(...eye);camera.up.set(0,1,0);camera.lookAt(eye[0]+f[0],eye[1]+f[1],eye[2]+f[2]);camera.rotateZ(p.visualRoll);const base=VW/VH>1.9?53:60;camera.fov+=(base+((p.dash>0||p.slide>0)&&!settings.reduceMotion?6:0)-camera.fov)*.22;if(renderer.coordinateSystem!==undefined)camera.coordinateSystem=renderer.coordinateSystem;camera.updateProjectionMatrix();camera.projectionMatrix.elements[0]*=-1;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()}
function clearDepth(){weaponPass=true;renderer.render(world,camera)}
function flush(){monitor()}
renderResize();
