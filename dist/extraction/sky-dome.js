// The visible hour: sky, sun and moon light, haze, rain and wet surfaces, all
// driven by weather.js. One dome drawn behind everything and one batch of rain.
import * as T from 'three';
import {skyAt} from './weather.js?v=161';
import {shine} from './bodywork.js?v=161';
import {weatherUniforms} from './environment.js?v=161';
import {floorAt} from './world.js?v=161';
const C=h=>new T.Color(h),keys={horizon:[C(0xa9b4b6),C(0xe0a274),C(0x18222f)],zenith:[C(0x4d6f91),C(0x47587c),C(0x070c18)],sun:[C(0xfff0d9),C(0xffa765),C(0x9fbbec)],fill:[C(0xd6e2ee),C(0xd9b9a6),C(0x7690c4)],ground:[C(0x716f60),C(0x6c5a4c),C(0x2f3a46)]};
const grey=C(0x99a1a3),tmp=new T.Color(),white=C(0xcfdcf5),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
export function createSky(scene,renderer,{sun,ambient,bounce,water}){
 const u={horizon:{value:C(0)},zenith:{value:C(0)},glow:{value:C(0)},sunDir:{value:new T.Vector3(0,1,0)},cloud:{value:0},night:{value:0},time:{value:0},flash:{value:0},day:{value:1},body:{value:1}};
 const dome=new T.Mesh(new T.SphereGeometry(1,40,20),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position*100.,1.);gl_Position=vec4(p.xy,p.w*.999999,p.w);}`,
  fragmentShader:`varying vec3 d;uniform vec3 horizon,zenith,glow,sunDir;uniform float cloud,night,time,flash,day,body;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float up=max(v.y,0.),s=max(dot(v,sunDir),0.);
   vec3 c=mix(horizon,zenith,pow(up,.52));
   c+=glow*(pow(s,5.)*.22+pow(s,48.)*.45)*(1.-cloud*.8);
   // Stars stay still over a turning world: only the brightest cells light up.
   if(night>.02&&up>.02){vec2 g=vec2(atan(v.x,v.z)*46.,v.y*62.);vec2 k=floor(g),f=fract(g)-.5;float r=h(k);if(r>.955){float b=(r-.955)/.045;c+=vec3(.75,.83,1.)*night*b*smoothstep(.16,.02,length(f))*(1.-cloud)*smoothstep(.02,.25,up)*1.3;}}
   float disc=mix(smoothstep(.9994,.9997,s),smoothstep(.99955,.9997,s),night);c+=glow*disc*(night>.5?1.5:5.)*body*(1.-cloud*.9);
   if(v.y>.0){vec2 p=v.xz/(v.y+.16)*1.25+vec2(time*.006,time*.0024);float m=fbm(p),dens=smoothstep(lerp1(.62,.22,cloud),lerp1(.86,.62,cloud),m)*smoothstep(.0,.16,v.y);
    float shade=fbm(p+sunDir.xz*.22);vec3 lit=mix(horizon*1.18+glow*.12*(1.-cloud),horizon*mix(.80,.52,cloud),smoothstep(.35,.75,shade));
    c=mix(c,lit,dens*mix(.72,.95,cloud));c+=vec3(.75,.82,1.)*flash*(.25+.75*m)*.9;}
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`.replace('float fbm','float lerp1(float a,float b,float t){return a+(b-a)*t;}\n  float fbm')}));
 dome.frustumCulled=false;dome.renderOrder=900;scene.background=null;scene.add(dome);
 // ---- rain: streaks that wrap around the camera and stop on the first roof
 const N=2600,R=13,H=11,pos=new Float32Array(N*6),end=new Float32Array(N*2);
 for(let i=0;i<N;i++){const x=Math.random(),y=Math.random(),z=Math.random();for(let k=0;k<2;k++){pos.set([x,y,z],i*6+k*3);end[i*2+k]=k}}
 const G=36,tops=new Float32Array(G*G),roof=new T.DataTexture(tops,G,G,T.RedFormat,T.FloatType);roof.minFilter=roof.magFilter=T.NearestFilter;
 const ru={roof:{value:roof},corner:{value:new T.Vector2(1e9,0)},time:u.time,wind:{value:new T.Vector2()},rain:{value:0},tint:{value:C(0xbfd0dc)}};
 const head=`attribute float tail;uniform sampler2D roof;uniform vec2 corner,wind;uniform float time,rain;varying float a;
  float topAt(vec2 p){vec2 q=(p-corner)/${G}.;return q.x<0.||q.y<0.||q.x>1.||q.y>1.?-1.:texture2D(roof,q).r;}`;
 const mat=vs=>new T.ShaderMaterial({uniforms:ru,transparent:true,depthWrite:false,fog:false,vertexShader:head+vs,fragmentShader:`uniform vec3 tint;varying float a;void main(){if(a<.004)discard;gl_FragColor=vec4(tint,a);\n#include <colorspace_fragment>\n}`});
 const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(pos,3));rg.setAttribute('tail',new T.BufferAttribute(end,1));
 const drops=new T.LineSegments(rg,mat(`void main(){float sp=13.+5.*fract(position.x*91.);vec3 b=vec3(position.x*${2*R}.,mod(position.y*${H}.-time*sp,${H}.),position.z*${2*R}.);
   vec2 c=cameraPosition.xz;b.xz=c+mod(b.xz-c,${2*R}.)-${R}.;b.y+=cameraPosition.y-4.5;b.xz+=wind*(b.y-cameraPosition.y)*.12;float top=topAt(b.xz);
   b.y+=tail*(.30+.24*rain);b.xz+=tail*wind*.05;float q=distance(b,cameraPosition);
   a=fract(position.y*57.)<rain&&b.y>top?(.05+.20*(1.-tail))*smoothstep(.6,2.2,q)*smoothstep(${R}.,6.,q):0.;gl_Position=projectionMatrix*viewMatrix*vec4(b,1.);}`));
 // Splashes: short crowns where the drops land.
 const M=520,sp=new Float32Array(M*12),st=new Float32Array(M*4);for(let i=0;i<M;i++){const x=Math.random(),y=Math.random(),z=Math.random();for(let k=0;k<4;k++){sp.set([x,y,z],i*12+k*3);st[i*4+k]=[0,1,0,-1][k]}}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('tail',new T.BufferAttribute(st,1));
 const splash=new T.LineSegments(sg,mat(`void main(){float t=time*2.6+position.y*7.,k=floor(t),f=fract(t);vec2 r=fract(position.xz+vec2(k*.381,k*.627))*18.;vec2 c=cameraPosition.xz;r=c+mod(r-c,18.)-9.;float top=topAt(r);
   vec3 b=vec3(r.x+tail*(.02+.07*f),top+.015+abs(tail)*.075*sin(f*3.1416),r.y);a=top>-.9&&top<cameraPosition.y&&fract(position.y*31.)<rain?.34*(1.-f):0.;gl_Position=projectionMatrix*viewMatrix*vec4(b,1.);}`));
 for(const m of [drops,splash]){m.frustumCulled=false;m.renderOrder=6;m.visible=false;scene.add(m)}
 let row=G,next=null;
 function shelter(solids,x,z){
  // A few rows per frame into the same buffer: never a visible hitch.
  if(row>=G&&(!next||Math.hypot(x-next[0]-G/2,z-next[1]-G/2)>4)){next=[Math.round(x-G/2),Math.round(z-G/2)];row=0}
  if(row<G){const buf=shelter.buf??=new Float32Array(G*G);for(let k=0;k<6&&row<G;k++,row++)for(let i=0;i<G;i++)buf[row*G+i]=Math.max(-.12,floorAt(solids,next[0]+i+.5,next[1]+row+.5,60,.1));if(row>=G){tops.set(buf);roof.needsUpdate=true;ru.corner.value.set(...next)}}
 }
 const now={},mix3=(k,s,out)=>out.copy(keys[k][2]).lerp(keys[k][0],s.day).lerp(keys[k][1],s.dusk*.85);
 const light=new T.Vector3(),st8={now,dark:0,changed:false,dir:[-18,25,12]};let baseFill=.83;
 return {state:st8,configure(fill,particles){baseFill=fill;drops.userData.n=particles?N:900;rg.setDrawRange(0,drops.userData.n*2);sg.setDrawRange(0,(particles?M:160)*4)},
  update(clock,time,camera,p,solids,inside=0){
   const s=skyAt(clock,now),over=s.cloud*s.cloud;st8.dark=1-s.day;u.time.value=time%4000;
   mix3('horizon',s,u.horizon.value).lerp(tmp.copy(grey).multiplyScalar(.10+.90*s.day),over*.75);mix3('zenith',s,u.zenith.value).lerp(tmp.copy(grey).multiplyScalar(.06+.62*s.day),over*.8);
   mix3('sun',s,u.glow.value).multiplyScalar(s.up?1:.35*s.moonlit);u.cloud.value=s.cloud;u.night.value=clamp(1-s.day*1.6);u.flash.value=s.flash;u.day.value=s.day;u.body.value=s.up?1:s.moonlit;u.sunDir.value.fromArray(s.sun);
   scene.fog.color.copy(u.horizon.value).lerp(white,s.flash*.25);scene.fog.density=.0085+.0225*s.fog+.004*s.rain+.0015*st8.dark;
   // Sun by day, moon by night; both fade out at the horizon before swapping.
   const rise=clamp((s.sun[1]-.01)/.20);sun.color.copy(mix3('sun',s,tmp));sun.intensity=(s.up?3.05*rise*(1-.76*over):.95*s.moonlit*(1-.55*over))+s.flash*2.2;
   ambient.color.copy(mix3('fill',s,tmp)).lerp(white,s.flash*.5);ambient.groundColor.copy(mix3('ground',s,tmp));ambient.intensity=baseFill*lerp(1.05,1.22,s.day)*(1+.16*over*s.day)+s.flash*1.4;// Light thrown back by the ground and the sky facing the sun: without it the
   // side of the houses that looks south would be black all day.
   bounce.position.set(-s.sun[0]*14,9,-s.sun[2]*14-(s.up?-4:0));bounce.intensity=lerp(.34,.95,s.day)*(1-.4*over);
   scene.environmentIntensity=.24*lerp(.12,1,s.day);renderer.toneMappingExposure=lerp(1.38,1.10,s.day);
   // Under a roof with no lamp the eyes only keep what little there is.
   if(inside>.01){const k=lerp(1,Math.min(1,.27/Math.max(.27,lerp(.45,1,s.day))),inside);ambient.intensity*=k;bounce.intensity*=1-.96*inside;scene.environmentIntensity*=1-.9*inside;scene.fog.color.multiplyScalar(1-.93*inside);renderer.toneMappingExposure=lerp(renderer.toneMappingExposure,1.30,inside)}
   shine(s.day);if(water){water.envMapIntensity=.7*lerp(.07,1,s.day);const k=.04+.10*s.rain+.03*s.wind;water.normalScale.set(k,k)}
   // Shadows follow the sun in steps too small to notice.
   light.fromArray(s.sun);light.y=Math.max(light.y,.42);light.normalize();const old=st8.dir,L=Math.hypot(...old),dot=(old[0]*light.x+old[1]*light.y+old[2]*light.z)/L;st8.turned=dot<.99999;st8.next=[light.x*33,light.y*33,light.z*33];
   const w=weatherUniforms;w.riftTime.value=time%4000;w.riftWind.value=.25+.9*s.wind;const wet=clamp(s.rain*1.7);w.riftWet.value+=(wet-w.riftWet.value)*(wet>w.riftWet.value?.004:.0012);
   ru.rain.value=s.rain;ru.wind.value.set(1.4+1.8*s.wind,.8*s.wind);ru.tint.value.setRGB(.62,.70,.76).multiplyScalar(lerp(.42,1,s.day)+s.flash);
   drops.visible=splash.visible=s.rain>.02;if(drops.visible)shelter(solids,camera.position.x,camera.position.z);
   return s;
  },takeSun(){st8.dir=st8.next;st8.turned=false;return st8.dir}};
}
