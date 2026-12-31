// Short grass around the player and new crowns for the trees. The grass is one
// batch of tufts that wraps around the camera; a map of the province with one
// value per metre says where it may grow.
import * as T from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {X0,Z0,NX,NZ,sample,noise} from './relief.js?v=165';
import {weatherUniforms,sway} from './environment.js?v=165';
export function meadowMask(items){
 const m=new Uint8Array(NX*NZ*2);
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i,z=Z0+j,h=sample(i,j),k=(j*NX+i)*2,n=noise(x/23+3,z/23+3),b=noise(x/6+50,z/6);
  m[k]=h>.03?0:Math.round(255*Math.max(0,Math.min(1,1.15-Math.max(0,b-.52)*3.2)));m[k+1]=Math.round(255*Math.min(1,Math.max(0,(n-.35)*2.2)))}
 for(const b of items){if(b.terrain||b.slab||b.m==='earth'&&b.h<.2)continue;const top=b.y+b.h/2,low=b.y-b.h/2;if(low>.9||top<-.3)continue;
  const c=Math.abs(Math.cos(b.ry||0)),s=Math.abs(Math.sin(b.ry||0)),w=(b.w*c+b.d*s)/2+.35,d=(b.w*s+b.d*c)/2+.35,thin=b.m==='trail'?70:0;
  for(let z=Math.max(Z0,Math.ceil(b.z-d));z<=Math.min(Z0+NZ-1,b.z+d);z++)for(let x=Math.max(X0,Math.ceil(b.x-w));x<=Math.min(X0+NX-1,b.x+w);x++){const k=((z-Z0)*NX+x-X0)*2;m[k]=Math.min(m[k],thin)}}
 return m;
}
export const grassAt=(mask,x,z)=>{const i=Math.round(x-X0),j=Math.round(z-Z0);return i<0||j<0||i>=NX||j>=NZ?0:mask[(j*NX+i)*2]/255};
const AREA=34;
export function createMeadow(scene){
 let s=9127;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296,pos=[],at=[],MAX=9000,BLADES=5;
 for(let i=0;i<MAX;i++){const x=r()*AREA,z=r()*AREA,size=.65+.7*r();
  for(let b=0;b<BLADES;b++){const a=r()*6.283,q=.13*Math.sqrt(r()),bx=Math.cos(a)*q,bz=Math.sin(a)*q,f=r()*6.283,w=.011+.008*r(),h=size*(.13+.16*r()),lean=.03+.10*r(),cx=Math.cos(f)*w,cz=Math.sin(f)*w,lx=Math.cos(a)*lean,lz=Math.sin(a)*lean;
   const v=(X,Y,Z)=>{pos.push(X,Y,Z);at.push(x,z,r())},m=.55;const tone=r();
   for(const [X,Y,Z] of [[bx-cx,0,bz-cz],[bx+cx,0,bz+cz],[bx+lx*.4+cx*m,h*.6,bz+lz*.4+cz*m],[bx-cx,0,bz-cz],[bx+lx*.4+cx*m,h*.6,bz+lz*.4+cz*m],[bx+lx*.4-cx*m,h*.6,bz+lz*.4-cz*m],[bx+lx*.4-cx*m,h*.6,bz+lz*.4-cz*m],[bx+lx*.4+cx*m,h*.6,bz+lz*.4+cz*m],[bx+lx,h,bz+lz]]){pos.push(X,Y,Z);at.push(x,z,tone)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('tuft',new T.Float32BufferAttribute(at,3));const up=new Float32Array(pos.length);for(let i=1;i<up.length;i+=3)up[i]=1;g.setAttribute('normal',new T.BufferAttribute(up,3));
 const u={mask:{value:null},walker:{value:new T.Vector3()}},mat=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});let mask=null;
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u,weatherUniforms);
  sh.vertexShader=`attribute vec3 tuft;uniform sampler2D mask,riftScorch;uniform vec4 riftField;uniform vec3 walker;uniform float riftTime,riftWind;varying vec3 blade;\n`+sh.vertexShader.replace('#include <begin_vertex>',`
   vec2 root=cameraPosition.xz+mod(tuft.xy-cameraPosition.xz,${AREA}.)-${AREA/2}.;
   vec2 field=texture2D(mask,(root-vec2(${X0}.,${Z0}.)+.5)/vec2(${NX}.,${NZ}.)).rg;
   float far=distance(root,cameraPosition.xz),grow=step(.30+.35*tuft.z,field.r)*(.45+.75*field.r)*smoothstep(${AREA/2}.,${AREA/2-6}.,far)*smoothstep(.5,1.5,far);
   grow*=1.-smoothstep(.15,.55,texture2D(riftScorch,(root-riftField.xy)/riftField.zw).r);
   vec3 transformed=position*vec3(1.,grow*(.8+.6*field.g),1.);float lift=max(0.,transformed.y);
   vec2 away=root-walker.xz;float near=1.-smoothstep(.15,.62,length(away));transformed.xz+=normalize(away+.001)*near*lift*1.1;transformed.y*=1.-.62*near;
   float w=riftTime*2.1+root.x*.55+root.y*.4;transformed.xz+=vec2(.8,.45)*riftWind*lift*(.35+.45*sin(w)+.25*sin(w*2.3));
   transformed.xz+=root;transformed.y-=grow>0.?.012:.4;
   blade=mix(mix(vec3(.36,.30,.115),vec3(.17,.24,.065),field.g),vec3(.50,.42,.18),tuft.z*.55)*(.42+3.3*lift);`);
  sh.fragmentShader='varying vec3 blade;\n'+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=blade;').replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
 const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.visible=false;scene.add(mesh);
 return {rebuild(items){mask=meadowMask(items);u.mask.value?.dispose();const t=new T.DataTexture(mask,NX,NZ,T.RGFormat,T.UnsignedByteType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;u.mask.value=t},
  amount(n){g.setDrawRange(0,Math.round(MAX*n)*BLADES*9);mesh.userData.on=n>0},update(p){mesh.visible=!!mesh.userData.on&&!!mask&&!(p.y<-1.9);u.walker.value.set(p.x,p.y,p.z)},at:(x,z)=>mask?grassAt(mask,x,z):0};
}
// ---- Crowns made of leaf clusters instead of solid lumps.
function leafMap(kind){
 const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d');let s=kind*977+31;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
 const leaf=(x,y,a,l,w,tone)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=tone;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.45,-w,l,0);c.quadraticCurveTo(l*.45,w,0,0);c.fill();c.strokeStyle='rgba(255,255,220,.16)';c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.lineTo(l*.9,0);c.stroke();c.restore()};
 for(let i=0;i<13;i++){const a=r()*6.283,L=52+r()*56,x=N/2+(r()-.5)*70,y=N/2+(r()-.5)*70;c.strokeStyle='#5d5040';c.lineWidth=2.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);c.stroke();
  const fine=kind===1,n=fine?22:11;for(let k=0;k<n;k++){const t=(k+.6)/n,v=.62+.38*r(),side=k%2?1:-1,flower=kind===3?r()<.86:kind===2&&r()<.30,tone=flower&&kind===3?`rgb(${214+38*r()|0},${104+52*r()|0},${158+40*r()|0})`:flower?`rgb(${205+40*r()|0},${30+30*r()|0},${34+24*r()|0})`:`rgb(${150*v|0},${178*v|0},${104*v|0})`;leaf(x+Math.cos(a)*L*t,y+Math.sin(a)*L*t,a+side*(fine?1.15:.75+.4*r()),fine?17:30+9*r(),fine?3.4:9,tone)}}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function leafyTrees(bark){
 const out={};let s=4177;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
 const limb=(a,b,r1,r2,n=6)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),g=new T.CylinderGeometry(r2,r1,v.length(),n,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()));g.translate(...new T.Vector3(...a).addScaledVector(v,.5).toArray());return g};
 const crown=(lobes,cards,size,color,map)=>{const list=[],center=lobes.reduce((c,l)=>c.add(new T.Vector3(...l)),new T.Vector3()).multiplyScalar(1/lobes.length);
  for(const [x,y,z,R,flat=.8] of lobes)for(let i=0;i<cards;i++){const t=Math.acos(1-2*(i+.5)/cards),f=i*2.399+x*3,n=new T.Vector3(Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)),q=size*(.8+.45*r()),g=new T.PlaneGeometry(q,q),k=.62+.38*r();
   const turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),n.clone().add(new T.Vector3(r()-.5,r()-.5,r()-.5).multiplyScalar(1.1)).normalize());g.rotateZ(r()*6.283);g.applyQuaternion(turn);g.translate(x+n.x*R*k,y+n.y*R*flat*k,z+n.z*R*k);
   const p=g.attributes.position,N=g.attributes.normal,col=[];for(let j=0;j<4;j++){const v=new T.Vector3().fromBufferAttribute(p,j).sub(center);v.y*=1.25;const deep=Math.min(1,v.length()/2.1);v.normalize();v.y+=.35;v.normalize();N.setXYZ(j,v.x,v.y,v.z);const l=(.46+.60*deep)*(.88+.24*((v.y+1)/2));col.push(l,l,l*.95)}g.setAttribute('color',new T.Float32BufferAttribute(col,3));list.push(g)}
  const m=new T.MeshStandardMaterial({color,map,alphaTest:.42,side:T.DoubleSide,vertexColors:true,roughness:.92});
  sway(m,.030,2,sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')});
  const g=mergeGeometries(list);list.forEach(x=>x.dispose());return new T.Mesh(g,m)};
 const tree=(name,trunk,lobes,cards,size,color,map)=>{const wood=[trunkOf([[0,-.2,0,trunk[2]],[...trunk[0],trunk[2]*.72],[...trunk[1],trunk[2]*.4]]),...lobes.map(l=>limb([trunk[1][0],Math.min(trunk[1][1],l[1]-.5),trunk[1][2]],[l[0]*.92,l[1],l[2]*.92],trunk[2]*.33,.02,5))];
  for(const [key,k,q] of [[name,1,1],[name+'_Low',.34,1.55]]){const g=new T.Group(),w=mergeGeometries((k===1?wood:wood.slice(0,1)).map(x=>x.clone()));g.add(new T.Mesh(w,bark),crown(lobes,Math.max(4,Math.round(cards*k)),size*q,color,map));out[key]=g}};
 const ring=(n,R,y,q,wave=.35,turn=0)=>Array.from({length:n},(_,i)=>{const a=i*6.283/n+turn;return [Math.cos(a)*R*(.85+.3*r()),y+wave*Math.sin(i*2.3),Math.sin(a)*R*(.85+.3*r()),q*(.88+.24*r())]});
 const broad=leafMap(0),fine=leafMap(1),red=leafMap(2),pink=leafMap(3);
 tree('Frontier_Tree',[[.10,1.9,.05],[.05,3.2,.02],.27],[...ring(5,1.05,3.25,.98),...ring(3,.62,4.35,.92,.2,.6),[0,4.95,0,.72]],13,1.12,0xb9cf8c,broad);
 tree('Arbol_Timbo',[[-.12,2.0,.08],[.1,3.0,0],.34],[...ring(7,1.75,3.75,1.0,.22).map(l=>[...l,.55]),...ring(3,.7,4.35,1.0,.12).map(l=>[...l,.55])],13,1.18,0x9fbd74,fine);
 tree('Arbol_Ceibo',[[.22,1.5,-.1],[-.05,2.5,.1],.25],[...ring(5,1.0,2.9,.85,.4),...ring(3,.5,3.75,.8,.15,.9)],13,1.0,0xb2c684,red);
 // The pink trumpet tree of the wetlands, in full bloom.
 tree('Lapacho',[[.08,1.7,-.04],[-.04,2.7,.06],.24],[...ring(6,1.25,3.5,.95,.3),...ring(3,.6,4.45,.9,.2,.6),[0,5.0,0,.7]],13,1.1,0xffe2ee,pink);
 // Closed woods along the edge of the map: the same leaves around a dark heart,
 // so nothing shows through and no flat facet is left to see.
 {const lobes=Array.from({length:14},(_,i)=>[-12+i*1.85,1.6+r()*1.0,r()*2.6-1.3,1.75+r()*.75,.95]),heart=mergeGeometries(lobes.map(([x,y,z,R])=>{const g=new T.SphereGeometry(R*.70,12,8);g.scale(1,1.02,1);g.translate(x,y-.15,z);return g})),g=new T.Group();
  g.add(new T.Mesh(heart,new T.MeshStandardMaterial({color:0x33461f,roughness:1})),crown(lobes,44,1.95,0x9db877,broad));out.Monte=g}
 // Undergrowth: the same leaves, low and round, with a few stems showing.
 for(const [key,cards,q] of [['Frontier_Shrub',13,.62],['Frontier_Shrub_Low',5,.95]]){const lobes=[[-.34,.30,.10,.44,.85],[.36,.36,-.18,.48,.85],[.02,.62,.12,.44,.85],[.06,.22,.42,.36,.8],[-.12,.24,-.40,.36,.8]],g=new T.Group(),stems=mergeGeometries(lobes.slice(0,key.endsWith('Low')?2:5).map(l=>limb([l[0]*.2,-.1,l[2]*.2],[l[0]*.9,l[1],l[2]*.9],.028,.010,5)));g.add(new T.Mesh(stems,bark),crown(lobes,cards,q,0xc6d69a,broad));out[key]=g}
 return out;
}
// One bent tube through every [x,y,z,radius]: rings are shared, so no slit can
// open at the elbow, whichever way the trunk leans.
export function trunkOf(points,sides=8,steps=3){
 const rings=[],P=i=>points[Math.max(0,Math.min(points.length-1,i))];
 for(let i=0;i<points.length-1;i++)for(let j=0;j<steps;j++){const t=j/steps,a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);rings.push(b.map((q,k)=>k===1||k===3?q+(c[k]-q)*t:.5*(2*q+(c[k]-a[k])*t+(2*a[k]-5*q+4*c[k]-d[k])*t*t+(3*q-a[k]-3*c[k]+d[k])*t*t*t)))}
 const end=P(points.length-1);rings.push(end,[end[0],end[1]+end[3]*.6,end[2],.001]);
 const g=new T.CylinderGeometry(1,1,1,sides,rings.length-1,true),p=g.attributes.position,n=g.attributes.normal,row=sides+1;
 for(let v=0;v<p.count;v++){const [x,y,z,r]=rings[rings.length-1-Math.floor(v/row)],a=n.getX(v),b=n.getZ(v);p.setXYZ(v,x+a*r,y,z+b*r)}
 return g;
}
// The same place always grows the same tree.
export const species=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453,h=v-Math.floor(v);return h<.22?'Arbol_Timbo':h<.31?'Arbol_Ceibo':'Frontier_Tree'};
