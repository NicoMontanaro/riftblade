// Original low-resolution sky and world-space material variation.
// No external fetches, screen-space passes or extra material texture maps.
import * as T from 'three';
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export function skyPixels(w=256,h=128){
 const data=new Uint8Array(w*h*4),horizon=[169,180,182],zenith=[77,111,145],ground=[84,87,76],warm=[239,213,173];
 for(let y=0;y<h;y++){
  const latitude=((y+.5)/h-.5)*Math.PI,alt=Math.sin(latitude);
  for(let x=0;x<w;x++){
   let theta=(x+.5)/w*2*Math.PI;
   let sky=smooth(Math.max(0,alt)*1.25),below=smooth(-alt*2),sun=Math.pow(Math.max(0,Math.cos(theta-2.6)),6)*Math.exp(-Math.abs(alt-.31)*4.5)*.30;
   let clouds=(Math.sin(theta*6+Math.sin(alt*12)*2)+Math.sin(theta*11-alt*18)*.55+Math.cos(theta*19+alt*21)*.21);
   let veil=alt>0?smooth((clouds-.15)*.55)*Math.exp(-Math.pow((alt-.30)*2.8,2))*.23:0;
   for(let k=0;k<3;k++){
    let c=lerp(lerp(horizon[k],zenith[k],sky),ground[k],below);
    c=lerp(c,warm[k],sun);c=lerp(c,[205,213,216][k],veil);
    data[(y*w+x)*4+k]=Math.round(clamp(c,0,255));
   }
   data[(y*w+x)*4+3]=255;
  }
 }
 return data;
}
export function makeSky(){
 const tex=new T.DataTexture(skyPixels(),256,128,T.RGBAFormat,T.UnsignedByteType);
 tex.colorSpace=T.SRGBColorSpace;tex.mapping=T.EquirectangularReflectionMapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.wrapS=T.RepeatWrapping;
 tex.needsUpdate=true;return tex;
}
// Shared by every surface and plant: how wet the world is and how it blows.
export const weatherUniforms={riftWet:{value:0},riftTime:{value:0},riftWind:{value:.4},riftRise:{value:0},riftScorch:{value:null},riftField:{value:new T.Vector4(0,0,1,1)}};
const once=(m,tag,f)=>{if(!m||m.userData[tag])return m;m.userData[tag]=true;const inner=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m);m.onBeforeCompile=(sh,r)=>{inner?.call(m,sh,r);Object.assign(sh.uniforms,weatherUniforms);f(sh)};m.customProgramCacheKey=()=>(key?key():'')+'|'+tag;m.needsUpdate=true;return m};
// Plants where the fire went by: a black stubble until it grows again.
export const scorched=m=>once(m,'scorch',sh=>{
 sh.vertexShader='uniform sampler2D riftScorch;uniform vec4 riftField;varying float riftBurn;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec4 at=vec4(0.,0.,0.,1.);
  #ifdef USE_INSTANCING
   at=instanceMatrix*at;
  #endif
  riftBurn=texture2D(riftScorch,((modelMatrix*at).xz-riftField.xy)/riftField.zw).r;transformed.y*=1.-.88*riftBurn;transformed.xz*=1.-.45*riftBurn;}`);
 sh.fragmentShader='varying float riftBurn;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=mix(vec3(1.),vec3(.16,.14,.13),min(1.,riftBurn*1.3));')});
// What floats goes up with the water.
export const buoyant=m=>once(m,'float',sh=>{sh.vertexShader='uniform float riftRise;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y+=riftRise;')});
// The soil: soot, damp and the puddles that a long rain leaves behind.
export const soaked=m=>once(m,'soak',sh=>{
 sh.vertexShader='varying vec2 riftAt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n riftAt=transformed.xz;');
 sh.fragmentShader=`varying vec2 riftAt;uniform sampler2D riftScorch;uniform vec4 riftField;uniform float riftWet,riftRise;float riftPool=0.;
  float soilHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float soilNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(soilHash(i),soilHash(i+vec2(1.,0.)),f.x),mix(soilHash(i+vec2(0.,1.)),soilHash(i+vec2(1.,1.)),f.x),f.y);}
 `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {float full=clamp(riftRise/.085,0.,1.),fine=soilNoise(riftAt*2.3),n=soilNoise(riftAt*.21)*.72+soilNoise(riftAt*.9)*.28;
   riftPool=smoothstep(.80-.24*full,.86-.24*full,n)*clamp(full*2.2+riftWet*.3,0.,1.);
   diffuseColor.rgb*=(1.-.24*riftWet)*mix(vec3(1.),vec3(.46,.50,.50),riftPool);
   float burn=texture2D(riftScorch,(riftAt-riftField.xy)/riftField.zw).r;burn=smoothstep(.10,.75,burn+(fine-.5)*.35*step(.02,burn));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.027,.025)+vec3(.075,.070,.066)*fine*fine,burn*.93);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor-.18*riftWet,.10,riftPool);')});
// Leaves and stalks bend with the gusts, more the higher they stand.
export function sway(material,amount=.05,from=0,inner=null){
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms||={},weatherUniforms);inner?.(shader);
  shader.vertexShader='uniform float riftTime,riftWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec4 swayRoot=vec4(0.,0.,0.,1.);
   #ifdef USE_INSTANCING
    swayRoot=instanceMatrix*swayRoot;
   #endif
   vec2 g=(modelMatrix*swayRoot).xz;float lift=max(0.,position.y-${from.toFixed(2)}),t=riftTime*1.7+g.x*.31+g.y*.23;
   float gust=.55+.45*sin(riftTime*.43+g.x*.05-g.y*.04);
   transformed.x+=${amount.toFixed(4)}*riftWind*lift*gust*(.6+sin(t)+.35*sin(t*2.7+position.z*2.));transformed.z+=${(amount*.6).toFixed(4)}*riftWind*lift*gust*cos(t*.8+position.x*2.);}`);
 };material.customProgramCacheKey=()=>'sway'+amount+'|'+from+(inner?.name||inner?'x':'');return material;
}
// Stable world-space macro variation avoids obvious texture tiling and adds
// low-frequency grime. Each material only carries three float parameters.
export const wearProfiles={
 earth:[.34,0,.31],trail:[.24,0,.36],asphalt:[.26,0,.44],
 paving:[.20,0,.49],plaster:[.24,.24,.51],brick:[.20,.19,.58],
 concrete:[.23,.14,.47],stone:[.21,.19,.43],cream:[.13,.12,.65],
 marble:[.09,0,.62],metal:[.14,.08,.60],wood:[.17,.09,.67]
};
export function applyMaterialWeathering(material,key){
 const p=wearProfiles[key];if(!p)return material;
 material.onBeforeCompile=shader=>{
  shader.uniforms.riftWear={value:new T.Vector3(...p)};shader.uniforms.riftWet=weatherUniforms.riftWet;
  shader.vertexShader='varying vec3 riftWorld;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec4 riftPosition=vec4(transformed,1.0);
   #ifdef USE_INSTANCING
     riftPosition=instanceMatrix*riftPosition;
   #endif
   riftWorld=(modelMatrix*riftPosition).xyz;`);
  shader.fragmentShader=`varying vec3 riftWorld;
   uniform vec3 riftWear;uniform float riftWet;
   float riftHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float riftNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
    return mix(mix(riftHash(i),riftHash(i+vec2(1.,0.)),f.x),mix(riftHash(i+vec2(0.,1.)),riftHash(i+vec2(1.,1.)),f.x),f.y);}
  `+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 riftCoord=(riftWorld.xz+riftWorld.y*vec2(.59,.87))*riftWear.z;
   float riftMacro=riftNoise(riftCoord);
   float riftDamp=(1.0-smoothstep(.10,1.50,max(0.,riftWorld.y)))*riftWear.y;
   float riftTone=1.0+(riftMacro-.55)*riftWear.x-riftDamp*(.48+.52*riftMacro);
   diffuseColor.rgb*=riftTone*mix(vec3(1.0),vec3(.82,.87,.81),riftDamp)*(1.0-.34*riftWet);`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+riftMacro*.12-riftDamp*.18-riftWet*(.34+.30*smoothstep(.45,.75,riftMacro)),.10,1.0);`);
 };
 material.customProgramCacheKey=()=> 'rift-world-weather-92';
 return material;
}
