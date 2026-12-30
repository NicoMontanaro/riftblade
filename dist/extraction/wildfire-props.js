// The fire in the straw as it is seen: flames that lean with the wind, smoke
// that shows from far away, black ground, and the lightning of the storms.
import * as T from 'three';
import {weatherUniforms} from './environment.js?v=156';
import {X0,Z0,tide} from './relief.js?v=156';
import {W,H,CELL,WIND,HEAL,centre,force} from './wildfire.js?v=156';
const FLAMES=6,SMOKES=110,NOISE=`
 float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
 float fbm(vec2 p){return n(p)*.5+n(p*2.1+3.7)*.3+n(p*4.3+9.1)*.2;}`;
export function wildfireProps(scene){
 const soot=new Uint8Array(W*H),map=new T.DataTexture(soot,W,H,T.RedFormat,T.UnsignedByteType);map.minFilter=map.magFilter=T.LinearFilter;map.unpackAlignment=1;map.needsUpdate=true;
 weatherUniforms.riftScorch.value=map;weatherUniforms.riftField.value.set(X0,Z0,W*CELL,H*CELL);
 const u={time:{value:0},lean:{value:new T.Vector2()},day:{value:1}};
 const sheet=(max,vertex,fragment,blending)=>{
  const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  const at=new T.InstancedBufferAttribute(new Float32Array(max*4),4),k=new T.InstancedBufferAttribute(new Float32Array(max),1);at.setUsage(T.DynamicDrawUsage);k.setUsage(T.DynamicDrawUsage);g.setAttribute('at',at);g.setAttribute('k',k);g.instanceCount=0;
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending,side:T.DoubleSide,vertexShader:'attribute vec4 at;attribute float k;uniform float time,day;uniform vec2 lean;varying vec2 v;varying float a,s;'+vertex,fragmentShader:'uniform float time,day;varying vec2 v;varying float a,s;'+NOISE+fragment}));m.frustumCulled=false;scene.add(m);return {m,g,at,k};
 };
 const flames=sheet(64*FLAMES,`void main(){v=uv;a=k;s=at.w;vec3 to=cameraPosition-at.xyz;to.y=0.;to=normalize(to+vec3(.001));vec3 side=vec3(to.z,0.,-to.x);
   float w=.80+.65*fract(s*7.3),t=(1.0+1.25*fract(s*3.1))*(.45+.55*k);vec3 p=at.xyz+side*position.x*w+vec3(0.,uv.y*t,0.);p.xz+=lean*uv.y*uv.y*t*.7;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  `void main(){vec2 p=vec2((v.x-.5)*2.,v.y);float g=fbm(vec2(p.x*1.1+s*31.,p.y*1.3-time*1.5-s*17.)),f=fbm(vec2(p.x*2.6+s*11.+g,p.y*2.1-time*2.6-s*7.));
   p.x+=(g-.5)*1.5*p.y;float body=.62*pow(max(0.,1.-p.y),.62)*smoothstep(-.22,.22,p.y),edge=body*(.45+1.05*f)-abs(p.x)*(.62+.5*p.y);
   float m=smoothstep(.0,.20,edge)*smoothstep(0.,.07,p.y)*(1.-smoothstep(.70,1.,p.y));float core=smoothstep(.14,.46,edge);
   vec3 c=mix(vec3(.78,.10,.01),vec3(1.,.36,.04),smoothstep(.02,.24,edge));c=mix(c,vec3(1.,.80,.36),core);gl_FragColor=vec4(c,m*a*(.55+.45*core));
   #include <colorspace_fragment>
  }`,T.NormalBlending);
 const smoke=sheet(SMOKES,`void main(){v=uv;s=at.w;float t=fract(time*(.055+.02*fract(s*5.))+s);vec3 c=at.xyz;c.y+=.8+13.*t;c.xz+=lean*(1.+t)*11.*t+vec2(sin(s*40.+time*.3),cos(s*61.+time*.23))*1.2*t;
   float size=1.3+6.2*t;a=k*smoothstep(0.,.10,t)*(1.-t)*(1.-t)*1.5;vec4 e=viewMatrix*vec4(c,1.);float r=s*6.283+t*.8;vec2 q=position.xy*size;e.xy+=vec2(q.x*cos(r)-q.y*sin(r),q.x*sin(r)+q.y*cos(r));a*=smoothstep(1.,5.,-e.z);gl_Position=projectionMatrix*e;}`,
  `void main(){vec2 p=v-.5;float r=length(p)*2.,f=fbm(v*2.6+s*23.+vec2(0.,-time*.10));float m=1.-smoothstep(.15,1.,r+(f-.5)*.9);gl_FragColor=vec4(mix(vec3(.045,.05,.06),vec3(.150,.140,.130),day)*(.72+.5*f),m*a*.62);
   #include <colorspace_fragment>
  }`,T.NormalBlending);
 smoke.m.renderOrder=4;flames.m.renderOrder=5;
 // One jagged ribbon with two short branches, redrawn for each strike.
 const PTS=22,ribbon=new T.BufferGeometry(),verts=new Float32Array((PTS*2+16)*6*3);ribbon.setAttribute('position',new T.BufferAttribute(verts,3));
 const flash=new T.MeshBasicMaterial({color:0xe6ecff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide,toneMapped:false}),bolt=new T.Mesh(ribbon,flash);bolt.frustumCulled=false;bolt.visible=false;bolt.renderOrder=901;scene.add(bolt);let drawn=null;
 function strike(s,camera){
  drawn=s.id;let seed=s.id*7919+13;const r=()=>(seed=seed*16807%2147483647)/2147483647-.5,dx=s.x-camera.position.x,dz=s.z-camera.position.z,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,wide=.10+l*.0016;let o=0;
  const seg=(a,b,w)=>{for(const [p,q] of [[a,-1],[b,-1],[b,1],[a,-1],[b,1],[a,1]]){verts[o++]=p[0]+nx*w*q;verts[o++]=p[1];verts[o++]=p[2]+nz*w*q}};
  const run=(from,to,n,w)=>{let a=from;const path=[a];for(let i=1;i<=n;i++){const t=i/n,j=i<n?1:0,q=(to[1]-from[1])*.10;const b=[from[0]+(to[0]-from[0])*t+r()*q*j,from[1]+(to[1]-from[1])*t,from[2]+(to[2]-from[2])*t+r()*q*j];seg(a,b,w*(1-.4*t));path.push(b);a=b}return path};
  verts.fill(0);const main=run([s.x+r()*40,95,s.z+r()*40],[s.x,0,s.z],PTS,wide);for(const i of [7,12]){const a=main[i];run(a,[a[0]+nx*30*Math.sign(r()),a[1]*.45,a[2]+nz*30*Math.sign(r())],8,wide*.45)}ribbon.attributes.position.needsUpdate=true;
 }
 let serial=-1,size=-1,slow=0;
 return (state,p,camera,sky)=>{
  weatherUniforms.riftRise.value=tide.rise;
  const f=state.blaze,now=sky.now,clock=state.world?.clock||0;u.time.value=state.time%2000;u.day.value=now.day??1;const w=now.wind??.4;u.lean.value.set(WIND[0],WIND[1]).multiplyScalar(.35+.9*w);
  const s=state.strike;bolt.visible=!!(s&&now.bolt&&now.bolt.id===s.id&&now.flash>.04);if(bolt.visible){if(drawn!==s.id)strike(s,camera);flash.opacity=Math.min(1,now.flash)}
  if(!f)return;
  if(f.serial!==serial||state.burnt.size!==size||state.time>slow){
   serial=f.serial;size=state.burnt.size;slow=state.time+(f.on.size?.4:12);soot.fill(0);
   for(const [k,until] of state.burnt)soot[k]=Math.round(255*Math.max(0,Math.min(1,(until-clock)/(HEAL*.55))));
   for(const [k,c] of f.on)soot[k]=Math.max(soot[k],Math.round(255*Math.min(1,c.t/c.life*1.25)));map.needsUpdate=true;
  }
  let i=0,j=0;const list=[...f.on],every=Math.max(1,Math.ceil(list.length*2/SMOKES));
  list.forEach(([k,c],q)=>{const [x,z]=centre(k),n=force(c);
   for(let e=0;e<FLAMES;e++){const a=(c.seed*13.7+e*.381)%1,b=(c.seed*29.3+e*.727)%1;flames.at.setXYZW(i,x+(a-.5)*2.1,-.03,z+(b-.5)*2.1,(a+b*.37)%1);flames.k.setX(i++,n*(.65+.35*a))}
   if(q%every===0)for(let e=0;e<2&&j<SMOKES;e++){smoke.at.setXYZW(j,x,0,z,(c.seed*7.1+e*.47)%1);smoke.k.setX(j++,n)}});
  // What is left keeps smoking for a while.
  for(const [k,until] of state.burnt){if(j>=SMOKES)break;const left=until-clock-(HEAL-50);if(left<=0||k%5)continue;const [x,z]=centre(k);smoke.at.setXYZW(j,x,0,z,(k*.618)%1);smoke.k.setX(j++,.32*left/50)}
  flames.g.instanceCount=i;smoke.g.instanceCount=j;flames.m.visible=i>0;smoke.m.visible=j>0;if(i){flames.at.needsUpdate=flames.k.needsUpdate=true}if(j){smoke.at.needsUpdate=smoke.k.needsUpdate=true}
 };
}
