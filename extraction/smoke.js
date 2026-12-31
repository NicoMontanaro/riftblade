// Thin smoke over the houses where somebody cooks. One pool of soft sprites
// serves the closest chimneys; the wind of the hour leans it.
import * as T from 'three';
const PER=9,MOST=8,FAR=170;
export function chimneySmoke(scene){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(.5,'rgba(255,255,255,.32)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);const map=new T.CanvasTexture(c);
 const pool=[];for(let i=0;i<PER*MOST;i++){const m=new T.Sprite(new T.SpriteMaterial({map,transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);pool.push(m)}
 let spots=[],near=[],at=0;
 return {rebuild(list=[]){spots=list;near=[];at=0},
  update(p,time,wind=.3,day=1){
   if(time>at||at>time+3){at=time+1.5;near=spots.map(s=>[Math.hypot(s[0]-p.x,s[2]-p.z),s]).filter(s=>s[0]<FAR).sort((a,b)=>a[0]-b[0]).slice(0,MOST)}
   const tone=.16+.52*day;for(let i=0;i<MOST;i++)for(let k=0;k<PER;k++){const m=pool[i*PER+k],s=near[i];if(!s){m.visible=false;continue}
    const [x,y,z]=s[1],life=6.5,t=((time+k*life/PER+(x*3.1+z)%life)%life+life)%life/life,h=3.9*t,w=(.35+wind*1.9)*h*(.5+.5*t),q=Math.sin(time*.4+k*1.9+x)*.22*t;
    m.visible=true;m.position.set(x+w+q,y+h,z+w*.42-q);m.scale.setScalar(.42+1.9*t);m.material.rotation=k*1.3+t*1.4;m.material.color.setRGB(tone,tone,tone*1.03);m.material.opacity=.5*Math.min(1,t*7)*(1-t)*(1-t*.25)}}};
}

// Lit windows, seen from afar at night: a warm pane in every opening of a house
// with somebody in it. Up close it fades and the real room shows.
export function litWindows(scene){
 const u={night:{value:0},eye:{value:new T.Vector3()}},mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'uniform vec3 eye;varying float a;varying vec2 q;void main(){q=uv;vec4 w=instanceMatrix*vec4(position,1.);float d=distance(w.xyz,eye);a=smoothstep(11.,26.,d)*(1.-smoothstep(170.,260.,d));gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float night;varying float a;varying vec2 q;void main(){float cross=step(.03,abs(q.x-.5))*step(.025,abs(q.y-.52));float g=.55+.45*q.y;gl_FragColor=vec4(vec3(1.,.60,.24)*g*(.35+.65*cross),.62*a*night);}'});
 let mesh=null;
 return {rebuild(list=[]){if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.dispose();mesh=null}if(!list.length)return;
   mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,list.length);const m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
   list.forEach(([x,y,z,hor],i)=>mesh.setMatrixAt(i,m.compose(new T.Vector3(x,y+.61,z),q.setFromAxisAngle(up,hor?0:Math.PI/2),new T.Vector3(1.1,1.22,1))));mesh.frustumCulled=false;mesh.renderOrder=3;scene.add(mesh)},
  update(eye,dark){u.night.value=Math.max(0,Math.min(1,(dark-.35)/.4));u.eye.value.copy(eye);if(mesh)mesh.visible=u.night.value>.01}};
}
