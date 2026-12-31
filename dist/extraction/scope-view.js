// What the shooter sees with the eye at the telescope: the enlarged picture
// lives only inside the glass. Around it are the rifle and the hands that hold
// it, and the world as the bare eye gets it, out of focus.
import * as T from 'three';
import {RIM} from './scope.js?v=165';
const tan=Math.tan,RAD=Math.PI/180;
const quadVS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const quadFS=`varying vec2 u;uniform sampler2D lensMap,outMap,outDepth;uniform vec2 size,shade;uniform float R,near,far,open,blur,dark;
// Both pictures come already toned, as the screen gets them.
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
float away(vec2 p){float z=texture2D(outDepth,p).x*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
vec3 around(vec2 p){
 float d=away(p),k=mix(3.2,8.5,smoothstep(.5,5.,d))*size.y/900.*blur;vec3 c=texture2D(outMap,p).rgb;float w=1.;
 for(int i=1;i<16;i++){float a=float(i)*2.39996,r=sqrt(float(i)/16.);vec2 q=p+vec2(cos(a),sin(a))*r*k/size;
  // What is sharp and near does not bleed over what lies behind it.
  float g=away(q)<d*.5&&d>.8?.25:1.;c+=texture2D(outMap,q).rgb*g;w+=g;}
 return lin(c/w);}
void main(){
 vec2 q=(u-.5)*size;float r=length(q)/R;vec3 c;
 if(r<1.02){
  // A touch of barrel at the rim, and the colours part there.
  float r2=r*r;vec2 n=q/R,e=n*(1.+.05*r2*r2);float ca=.0045*r2*r2;
  c.r=texture2D(lensMap,.5+.5*e*(1.-ca)*.95).r;c.g=texture2D(lensMap,.5+.5*e*.95).g;c.b=texture2D(lensMap,.5+.5*e*(1.+ca)*.95).b;
  c=lin(c);
  // The eye is never dead centre: a soft shadow comes in from one side.
  float s=length(n-shade)+.10*length(shade);c*=1.-smoothstep(.80,1.03,s);
  c*=1.-.30*smoothstep(.35,.95,r);c=max(vec3(0.),(c-.004*dark)*(1.05+.9*(1.-dark)));c*=vec3(.99,1.,.97);
  c+=vec3(.010,.013,.016)*smoothstep(.9,.2,length(n-vec2(-.38,.46)));c*=open;
 }else{c=around(u)*mix(.80,.42,smoothstep(.55,1.1,length(u-.5)*1.25))*dark;c*=smoothstep(1.02,1.12,r)*mix(.4,1.,smoothstep(1.15,1.75,r));}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
// The eyepiece from behind, turned on a lathe; the glass sits at z=0.
function eyepiece(){
 const g=new T.Group(),steel=new T.MeshStandardMaterial({color:0x3a3d40,roughness:.38,metalness:.6}),black=new T.MeshStandardMaterial({color:0x050606,roughness:.85}),lathe=(pts,m)=>{const q=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),128);q.rotateX(Math.PI/2);const o=new T.Mesh(q,m);o.material.side=T.DoubleSide;g.add(o)};
 const wall=[];for(let i=0;i<=10;i++){const z=i*.00042;wall.push([.01180+(i%2?.00010:0)+z*.02,z])}lathe(wall,black);
 lathe([[.01195,.0042],[.01222,.0050],[.01268,.0052],[.01305,.0048],[.01322,.0040],[.01322,.0012],[.01305,.0008],[.01322,-.0002]],steel);
 return g;
}
export function createScopeView(renderer,scene){
 // A plain target makes every material of the world compile again (no tone, no
 // sRGB) and the game froze for seconds the first time he aimed. Declared like
 // this, the pictures are drawn with the very programs the screen already uses.
 const target=(samples,o={})=>{const t=new T.WebGLRenderTarget(8,8,{type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8',samples,...o});t.isXRRenderTarget=true;return t};
 const lensRT=target(4),outRT=target(0,{depthTexture:new T.DepthTexture(8,8)});
 const zoom=new T.PerspectiveCamera(14,1,.12,190),eye=new T.PerspectiveCamera(RIM.fov,1,.02,120);
 const u={lensMap:{value:lensRT.texture},outMap:{value:outRT.texture},outDepth:{value:outRT.depthTexture},size:{value:new T.Vector2()},shade:{value:new T.Vector2()},R:{value:1},near:{value:eye.near},far:{value:eye.far},open:{value:1},blur:{value:1},dark:{value:1}};
 const flat=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,vertexShader:quadVS,fragmentShader:quadFS,depthTest:false,depthWrite:false,toneMapped:false}));quad.frustumCulled=false;flat.add(quad);
 const front=new T.Scene(),ring=eyepiece(),look=new T.PerspectiveCamera(RIM.fov,1,.004,1),sky=new T.HemisphereLight(0xcfdde6,0x4a4436,1.3),sun=new T.DirectionalLight(0xfff0d9,2.2);sun.position.set(-.5,1,.6);front.add(ring,sky,sun);
 const m=new T.Vector3(),q=new T.Quaternion(),turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI),aim=new T.Quaternion(),box=new T.Box3(),inv=new T.Matrix4(),place=new T.Vector3();
 let was=0,kick=0,tilt=0,seen=null,seat=null;
 // Where the eyepiece of this very rifle is, in its own space.
 function seatOf(rifle){
  if(seen===rifle)return seat;seen=rifle;const t=rifle.getObjectByName('telescopio');seat=null;if(!t)return null;
  rifle.updateWorldMatrix(true,true);inv.copy(rifle.matrixWorld).invert();box.makeEmpty();const b=new T.Box3(),k=new T.Matrix4();
  t.traverse(o=>{if(!o.isMesh||o.userData.mount)return;o.geometry.boundingBox||o.geometry.computeBoundingBox();box.union(b.copy(o.geometry.boundingBox).applyMatrix4(k.multiplyMatrices(inv,o.matrixWorld)))});
  return seat=new T.Vector3(t.userData.axis?.[0]??(box.min.x+box.max.x)/2,t.userData.axis?.[1]??(box.min.y+box.max.y)/2,box.min.z);
 }
 return {
  close(){was=0;kick=0},
  // The card gets ready before he looks: a turn all around in tiny pictures of
  // both kinds, when the rifle is taken up and not at the moment of aiming.
  warm(camera){
   const a=renderer.info.autoReset,up=new T.Vector3(0,1,0);renderer.info.autoReset=false;zoom.position.copy(camera.position);zoom.fov=90;zoom.updateProjectionMatrix();
   for(const t of [lensRT,outRT]){t.setSize(16,16);renderer.setRenderTarget(t);for(let i=0;i<4;i++){zoom.quaternion.setFromAxisAngle(up,i*Math.PI/2);zoom.updateMatrixWorld();renderer.render(scene,zoom)}}
   renderer.render(front,look);renderer.setRenderTarget(null);renderer.compile(flat,eye);renderer.compile(front,look);renderer.info.autoReset=a},
  draw(camera,view,p,o,dt,light){
   const dpr=renderer.getPixelRatio(),W=innerWidth,H=innerHeight,R=RIM.r*Math.min(W,H),fresh=was<=0;was=1;
   const side=Math.round(2*R*dpr*1.05);if(lensRT.width!==side)lensRT.setSize(side,side);
   const ow=Math.round(W*dpr*.5),oh=Math.round(H*dpr*.5);if(outRT.width!==ow||outRT.height!==oh)outRT.setSize(ow,oh);
   // The magnified world: same scale on the screen as the mark was drawn for.
   // The head of the horse one rides must not fill the lens.
   zoom.position.copy(camera.position);zoom.quaternion.copy(camera.quaternion);zoom.fov=2*Math.atan(tan(view.fov*RAD/2)*2*R/H)/RAD;zoom.near=p.horse?1.9:.12;zoom.updateProjectionMatrix();zoom.updateMatrixWorld();
   const root=o?.root,shown=root?.visible;if(root)root.visible=false;
   const dim=renderer.info.autoReset;renderer.info.autoReset=false;renderer.info.reset();
   renderer.info.render.frame++;renderer.setRenderTarget(lensRT);renderer.clear();renderer.render(scene,zoom);
   // The rifle in his hands, from where the eye is.
   const at=o?.rifle&&seatOf(o.rifle);kick+=((p.recoil||0)-kick)*(1-Math.exp(-dt*(p.recoil>kick?60:14)));
   const lift=o?.boltPiece?Math.min(1,-o.boltPiece.rotation.z/.95||0):0;tilt+=(lift-tilt)*(1-Math.exp(-dt*12));
   if(at){
    root.visible=true;root.updateMatrixWorld(true);o.rifle.matrixWorld.decompose(m,q,place);q.multiply(turn);
    if(fresh)aim.copy(q);else aim.slerp(q,1-Math.exp(-dt*22));eye.quaternion.copy(aim);
    place.copy(at);place.y+=RIM.up;place.z-=RIM.back-kick*.03;eye.position.copy(place.applyMatrix4(o.rifle.matrixWorld));
   }else{eye.position.copy(camera.position);eye.quaternion.copy(camera.quaternion)}
   // The eye is inside his own head: that one is left out of this picture.
   const head=at&&o.joints?.head;eye.near=head&&head.getWorldPosition(place).distanceTo(eye.position)<.34?.19:.03;u.near.value=eye.near;if(head){head.scale.setScalar(.001);head.updateMatrixWorld(true)}eye.aspect=W/H;eye.fov=RIM.fov;eye.updateProjectionMatrix();eye.updateMatrixWorld();
   renderer.info.render.frame++;renderer.setRenderTarget(outRT);renderer.clear();renderer.render(scene,eye);
   if(head){head.scale.setScalar(1);head.updateMatrixWorld(true)}if(root)root.visible=shown;
   renderer.setRenderTarget(null);
   const s=p.sway||[0,0],k=p.scopeIn??1;u.size.value.set(W,H);u.R.value=R;u.open.value=k*k*light;u.dark.value=light;
   u.shade.value.set(-s[0]*26+tilt*.10,-s[1]*26-kick*.34-(1-k)*.5);
   renderer.render(flat,eye);
   look.aspect=W/H;look.updateProjectionMatrix();const d=.0118/(tan(RIM.fov*RAD/2)*2*R/H);ring.position.set(0,0,-d+kick*.004);ring.rotation.set(s[1]*3-kick*.03,s[0]*3,0);
   sky.intensity=1.3*light;sun.intensity=2.2*light;
   const auto=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(front,look);renderer.autoClear=auto;renderer.info.autoReset=dim;
  }};
}
