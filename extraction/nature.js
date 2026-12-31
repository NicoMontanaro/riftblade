import * as T from 'three';
import {sway} from './environment.js?v=165';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
export function natureAssets(){
 const leaf=new T.MeshStandardMaterial({color:0x607d44,roughness:1}),leaf2=new T.MeshStandardMaterial({color:0x839956,roughness:1}),bark=new T.MeshStandardMaterial({color:0x685744,roughness:1}),stone=new T.MeshStandardMaterial({color:0x8e8b79,roughness:1}),ridgeMat=new T.MeshStandardMaterial({color:0x68766a,roughness:1}),grass=new T.MeshStandardMaterial({color:0x7b8e48,roughness:1,side:T.DoubleSide});
 function merge(parts,mat){let g=mergeGeometries(parts);for(let p of parts)p.dispose();return new T.Mesh(g,mat)}
 function branch(a,b,r1,r2){let v=new T.Vector3(...b).sub(new T.Vector3(...a)),p=new T.Vector3(...a).addScaledVector(v,.5),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());let g=new T.CylinderGeometry(r2,r1,v.length(),7,1);g.applyQuaternion(q);g.translate(p.x,p.y,p.z);return g}
 let fine=2;function lobe(x,y,z,w,h,d,seed=0){let g=new T.IcosahedronGeometry(1,fine),a=g.attributes.position;for(let i=0;i<a.count;i++){let u=a.getX(i),v=a.getY(i),t=a.getZ(i),f=1+.10*Math.sin(u*15+v*8+t*11+seed)+.065*Math.cos(v*21-t*18);a.setXYZ(i,u*f*w,v*f*h,t*f*d)}g.computeVertexNormals();g.translate(x,y,z);return g}
 let tree=new T.Group(),branches=[branch([0,0,0],[.08,4.5,.06],.31,.075)],canopy=[],tips=[];
 for(let i=0;i<9;i++){let a=i*2.399,r=.85+(i%3)*.28,y=2.75+(i%4)*.48,x=Math.cos(a)*r,z=Math.sin(a)*r;branches.push(branch([0,1.65+i*.2,0],[x,y,z],.10,.025));(i%3===0?tips:canopy).push(lobe(x,y+.64,z,1.1,.93,1,i))}
 canopy.push(lobe(.1,4.65,0,1.28,1.15,1.18,11));tips.push(lobe(-.4,4.2,.5,1.01,.94,1,14));tree.add(merge(branches,bark),merge(canopy,leaf),merge(tips,leaf2));
 fine=1;const treeLow=new T.Group(),lowParts=[];for(let i=0;i<9;i+=2){const a=i*2.399,r=.85+(i%3)*.28;lowParts.push(lobe(Math.cos(a)*r,3.39+(i%4)*.48,Math.sin(a)*r,1.3,1.1,1.2,i))}lowParts.push(lobe(-.1,4.5,.1,1.4,1.2,1.3,11));treeLow.add(merge([branch([0,0,0],[.08,4.5,.06],.31,.075)],bark),merge(lowParts,leaf));fine=2;
 let shrub=new T.Group();shrub.add(merge([lobe(-.38,.43,.08,.65,.52,.55),lobe(.35,.5,-.22,.7,.65,.6,8),lobe(0,.63,.2,.65,.65,.66,4)],leaf2));
 // Conifer: a trunk and stacked, slightly uneven skirts.
 const pineLeaf=new T.MeshStandardMaterial({color:0x4d6847,roughness:1,flatShading:true});
 const pine=new T.Group(),pineLow=new T.Group();
 // Drooping branch tips alternate with gaps, tier over tier.
 function needles(tiers,points){const parts=[];for(let i=0;i<tiers;i++){const t=i/(tiers-1),R=1.5*(1-t)**.85+.22,y=1.05+4.5*t,h=.95-.25*t,pos=[],n=points*2;
  const rim=k=>{const a=(k/n)*6.283+i*1.3,w=k%2?.62:1+.12*Math.sin(k*2.3+i);return [Math.cos(a)*R*w,y-(k%2?0:.22),Math.sin(a)*R*w]};
  for(let k=0;k<n;k++){const a=rim(k),b=rim(k+1);pos.push(...b,...a,0,y+h,0,...a,...b,0,y+.12,0)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();parts.push(g)}return parts}
 const trunk=()=>merge([branch([0,0,0],[0,5.6,0],.19,.04)],bark);
 pine.add(trunk(),merge(needles(9,8),pineLeaf));pineLow.add(trunk(),merge(needles(5,5),pineLeaf));
 let rock=new T.Group();rock.add(new T.Mesh(lobe(0,.43,0,.94,.65,.85,18),stone));
 let ridge=new T.Group();let rg=new T.PlaneGeometry(2,2,28,28);rg.rotateX(-Math.PI/2);const ra=rg.attributes.position,rc=[];
 // Eroded massif: ridged value noise over a soft footprint, not a dome.
 const hash=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},ease=t=>t*t*(3-2*t);
 const noise=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=ease(x-i),v=ease(z-j);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
 for(let i=0;i<ra.count;i++){
  const x=ra.getX(i),z=ra.getZ(i),d=Math.hypot(x,z);let sum=0,amp=.5;
  for(let k=0,f=2.1;k<4;k++,f*=2.03,amp*=.5)sum+=amp*(1-Math.abs(2*noise(x*f+7.3*k+20,z*f+3.1*k+20)-1));
  const foot=ease(Math.max(0,1-d)),h=foot*(.16+.62*sum*sum);
  ra.setXYZ(i,x,h-.02,z);const c=.62+.55*sum*(.5+h);rc.push(c*(.92+.25*h),c,c*(.96+.12*h));
 }
 rg.setAttribute('color',new T.Float32BufferAttribute(rc,3));rg.computeVertexNormals();ridgeMat.vertexColors=true;ridge.add(new T.Mesh(rg,ridgeMat));
 let blade=[];for(let i=0;i<10;i++){let a=i*2.4,x=Math.cos(a)*.38,z=Math.sin(a)*.35,h=.27+(i%4)*.1,w=.035;blade.push(x-w,0,z,x+w,0,z,x+.1,h,z+.06)}
 let gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(blade,3));gg.computeVertexNormals();let grasses=new T.Group();grasses.add(new T.Mesh(gg,grass));
 return {Reeds:reeds(),Frontier_Tree:tree,Frontier_Pine:pine,Frontier_Pine_Low:pineLow,Frontier_Tree_Low:treeLow,Frontier_Shrub:shrub,Frontier_Rock:rock,Frontier_Ridge:ridge,Frontier_Grass:grasses};
}
export function groundTexture(trail=false){
 let cv=document.createElement('canvas');cv.width=cv.height=256;let ctx=cv.getContext('2d'),seed=5291;let rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 let im=ctx.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){let n=(rand()-.5)*24+Math.sin(x*.09+y*.047)*4+Math.cos(y*.12-x*.09)*4,i=(x+y*256)*4,base=trail?[133,119,90]:[106,121,75];for(let k=0;k<3;k++)im.data[i+k]=base[k]+n;im.data[i+3]=255}ctx.putImageData(im,0,0);
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}

// One instanced tuft per section. Bend the tips and shade roots independently.
function reeds(){
 const pos=[],colors=[],idx=[];
 let seed=703;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<142;i++){
  const x=rand()*2-1,z=rand()*2-1,a=rand()*6.283,h=(.69+rand()*.71)*(1-.22*x*x);
  const w=.022+.035*rand(),dx=Math.cos(a)*w,dz=Math.sin(a)*w,bx=.32*(rand()-.5),bz=.39*(rand()-.5);
  const k=pos.length/3,c=new T.Color().setHSL(.18+.06*rand(),.32,.28+rand()*.23,T.SRGBColorSpace);
  for(const [t,f] of [[0,-1],[0,1],[.63,-.65],[.63,.65],[1,0]]){
   pos.push(x+dx*f+bx*t*t,t*h,z+dz*f+bz*t*t);
   const light=.32+.88*t;colors.push(c.r*light,c.g*light,c.b*light);
  }
  idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);
 // Shorten blades close to the third-person lens without making the
 // entire patch transparent or adding another render pass.
 // Lit from above like the ground, so the patch follows the hour.
 const flat=new Float32Array(pos.length);for(let i=1;i<flat.length;i+=3)flat[i]=1;g.setAttribute('normal',new T.BufferAttribute(flat,3));
 const mat=sway(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),.09,0,function near(shader){
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
    vec4 rootWorld=modelMatrix*instanceMatrix*vec4(position.x,0.,position.z,1.);
    transformed.y*=mix(.24,1.,smoothstep(1.5,3.15,distance(cameraPosition.xz,rootWorld.xz)));
   #endif`);
  shader.fragmentShader=shader.fragmentShader?.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
 });
 return new T.Mesh(g,mat);
}
