// The drawn ground: a mesh that follows relief.js, and the water over it.
import * as T from 'three';
import {soaked,weatherUniforms} from './environment.js?v=151';
import {X0,Z0,NX,NZ,SURFACE,level,sample,noise,trench} from './relief.js?v=151';
import {cuts} from './expanse.js?v=151';
import {places,mouthAt} from './under.js?v=151';
const CELL=28;
export function buildTerrain(mats,sky){
 const root=new T.Group(),cut=new Uint8Array(NX*NZ);
 for(const [x,z,w,d] of cuts)for(let j=Math.ceil(z-d/2-Z0);j<=z+d/2-Z0;j++)for(let i=Math.ceil(x-w/2-X0);i<=x+w/2-X0;i++)cut[j*NX+i]=1;
 for(const p of places)for(const s of p.shafts)for(let z=s.z0;z<=s.z1;z++)for(let x=s.x0;x<=s.x1;x++)cut[(z-Z0)*NX+x-X0]=1;
 const soil=mats.earth.clone();soil.vertexColors=true;soil.color.set(0xffffff);soaked(soil);
 const water=new T.MeshStandardMaterial({color:0x55604f,vertexColors:true,transparent:true,depthWrite:false,roughness:.16,metalness:.05,envMap:sky,envMapIntensity:.7,normalMap:ripples()});water.normalScale.set(.04,.04);
 // Its shore is wherever the bed comes out of it today.
 water.onBeforeCompile=sh=>{sh.uniforms.riftRise=weatherUniforms.riftRise;sh.vertexShader='attribute float bed;uniform float riftRise;varying float riftDeep;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y+=riftRise;riftDeep=bed-.10+riftRise;');
  sh.fragmentShader='varying float riftDeep;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a=clamp(riftDeep/.025,0.,1.)*(.42+.46*min(1.,max(0.,riftDeep)/.5));')};water.customProgramCacheKey=()=>'estero';
 const tone=new T.Color(),pasture=new T.Color(1.32,1.24,.66),green=new T.Color(.86,1.06,.50),bare=new T.Color(1.12,.92,.68),mud=new T.Color(0x5b503c),bed=new T.Color(0x2f3125);
 for(let cz=0;cz<NZ-1;cz+=CELL)for(let cx=0;cx<NX-1;cx+=CELL){
  const w=Math.min(CELL,NX-1-cx),d=Math.min(CELL,NZ-1-cz);let wet=false,dug=false;
  for(let j=0;j<=d;j++)for(let i=0;i<=w;i++){if(sample(cx+i,cz+j)>0)wet=true;if(cut[(cz+j)*NX+cx+i])dug=true}
  // Dry cells only need enough vertices for the colour of the pasture.
  const step=wet||dug?1:4,nx=w/step,nz=d/step,pos=[],uv=[],col=[],idx=[],wp=[],wc=[],wu=[],wb=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const a=cx+Math.min(w,i*step),b=cz+Math.min(d,j*step),x=X0+a,z=Z0+b,h=sample(a,b),t=cut[b*NX+a]?trench(x,z):0;
   pos.push(x,-Math.max(h,t)-.01,z);uv.push(x*.55,z*.55);
   const n=noise(x/23+3,z/23+3),m=noise(x/6+50,z/6);
   tone.copy(pasture).lerp(green,Math.min(1,Math.max(0,(n-.35)*2.2))).lerp(bare,Math.max(0,m-.62)*1.7);
   if(h>0){tone.lerp(mud,Math.min(1,h/.16));tone.lerp(bed,Math.min(1,Math.max(0,h-.2)/.5))}
   col.push(tone.r,tone.g,tone.b);
   const deep=Math.min(1,Math.max(0,h+SURFACE)/.5);wp.push(x,SURFACE,z);wb.push(h);wu.push(x*.071+.6*noise(x/13,z/13),z*.083+.6*noise(x/11+9,z/11));wc.push(1-.35*deep,1-.28*deep,1-.25*deep,h>.012?1:0);
  }
  const W=Math.floor(nx)+1;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*W+i;if(step===1&&mouthAt(X0+cx+i+.5,Z0+cz+j+.5))continue;idx.push(k,k+W,k+1,k+1,k+W,k+W+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new T.Mesh(g,soil);m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m);
  if(!wet)continue;const wi=[];for(let k=0;k<idx.length;k+=3)if(wc[idx[k]*4+3]||wc[idx[k+1]*4+3]||wc[idx[k+2]*4+3])wi.push(idx[k],idx[k+1],idx[k+2]);if(!wi.length)continue;
  const f=new T.BufferGeometry(),up=new Float32Array(wp.length);for(let i=1;i<up.length;i+=3)up[i]=1;
  f.setAttribute('position',new T.Float32BufferAttribute(wp,3));f.setAttribute('normal',new T.BufferAttribute(up,3));f.setAttribute('uv',new T.Float32BufferAttribute(wu,2));f.setAttribute('color',new T.Float32BufferAttribute(wc,4));f.setAttribute('bed',new T.Float32BufferAttribute(wb,1));f.setIndex(wi);
  const s=new T.Mesh(f,water);s.receiveShadow=true;s.matrixAutoUpdate=false;s.renderOrder=1;root.add(s);
 }
 // Pasture goes on beyond the last place a body can reach.
 const x1=X0+NX-1,z1=Z0+NZ-1,far=soil.clone();far.vertexColors=false;far.color.copy(pasture).lerp(green,.4);
 for(const [x,z,w,d] of [[(X0+x1)/2,Z0-60,x1-X0+240,120],[(X0+x1)/2,z1+60,x1-X0+240,120],[X0-60,(Z0+z1)/2,120,z1-Z0],[x1+60,(Z0+z1)/2,120,z1-Z0]]){const g=new T.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w*.55,u.getY(i)*d*.55);const m=new T.Mesh(g,far);m.position.set(x,-.01,z);root.add(m)}
 // Rings left by whoever wades.
 const ringGeo=new T.RingGeometry(.94,1,40);ringGeo.rotateX(-Math.PI/2);const rings=[];
 for(let i=0;i<14;i++){const m=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xdfe9e2,transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.renderOrder=2;m.life=0;root.add(m);rings.push(m)}
 let next=0,last=0;const clocks=new WeakMap();
 function update(time,actors){
  const dt=Math.min(.1,Math.max(0,time-last));last=time;water.normalMap.offset.set(time*.011,time*.007);
  for(const p of actors){if(!(p.wet>.02)||!(p.speed>.4))continue;const c=(clocks.get(p)||0)-dt;clocks.set(p,c);if(c>0)continue;clocks.set(p,.42-.03*Math.min(6,p.speed));const m=rings[next++%rings.length];m.life=1;m.size=.35+.12*p.speed;m.position.set(p.x,level()+.012,p.z)}
  for(const m of rings){if(m.life<=0){m.visible=false;continue}m.life-=dt*.95;m.visible=true;m.scale.setScalar(m.size*(1+2.2*(1-m.life)));m.material.opacity=.20*Math.max(0,m.life)}
 }
 return {root,update,water};
}
// Tileable ripples as a normal map.
function ripples(){
 const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N),waves=[[2,5,.7],[5,-3,.62],[-7,4,.5],[9,8,.42],[-12,13,.34],[17,-9,.28],[-21,-16,.22],[27,11,.18],[8,-31,.16]];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let u=0,v=0;for(const [a,b,h] of waves){const c=Math.cos((a*x+b*y)/N*6.2832+a*b)*h;u+=c*a*.16;v+=c*b*.16}const k=(y*N+x)*4,n=Math.hypot(u,v,1);im.data[k]=128+127*u/n;im.data[k+1]=128+127*v/n;im.data[k+2]=128+127/n;im.data[k+3]=255}
 g.putImageData(im,0,0);const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
