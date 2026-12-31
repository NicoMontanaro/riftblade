// What lies on the ground, recognisable before picking it up: the weapon itself
// on top of its case, the vest, the backpack, a tin of rounds, scrap, parts or
// provisions. Up close a small tag says it in words.
import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {newGun,newBlade,modPart} from './field-design.js?v=164';
import {gear,rarity} from './inventory.js?v=164';
import {garment} from './agent.js?v=164';
const M=(color,roughness=.8,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});let mats=null;
const box=(m,w,h,d,x,y,z,ry=0,rx=0)=>{const g=new T.Mesh(softBox(w,h,d),m);g.position.set(x,y,z);g.rotation.set(rx,ry,0);return g};
export const unitsOf=c=>Object.values(c.loot||{}).reduce((a,b)=>a+b,0);
export function lootKind(c){
 if(c.quest)return 'encargo';const g=gear[c.gear];if(g)return {rifle:'arma',blade:'machete',armor:'chaleco',pack:'mochila'}[g.slot];if(c.mod)return 'accesorio';
 if(!unitsOf(c))return 'balas';const l=c.loot;return l.circuits>=l.metal&&l.circuits>=l.supplies?'circuitos':l.supplies>=l.metal?'suministros':'metal';
}
const words={metal:'metal',circuits:'circuitos',supplies:'suministros'},head={encargo:'ENCARGO',arma:'ARMA',machete:'MACHETE',chaleco:'CHALECO',mochila:'MOCHILA',accesorio:'ACCESORIO',balas:'MUNICIÓN',circuitos:'COMPONENTES',suministros:'SUMINISTROS',metal:'CHATARRA'};
export function lootWords(c){const own=c.pack||c.stash?[c.name]:c.gear||c.mod||c.quest||!unitsOf(c)?[c.name]:Object.entries(c.loot).filter(([,n])=>n>0).map(([k,n])=>n+' '+words[k]);return [c.stash?'TU ESCONDITE':c.pack?'TU MOCHILA':head[lootKind(c)],own.join(' · ')+(c.ammo?' · '+c.ammo+' balas':'')]}
function materialsOnce(){return mats??={metal:M(0x8a8d8b,.5,.55),rust:M(0x7a4d33,.9,.2),board:M(0x2f5a45,.6,.1),chip:M(0x1d2022,.4,.3),gold:M(0xc7a24a,.35,.7),card:M(0xa88659,.95),sack:M(0xb9ab8a,1),can:M(0xb8bcb8,.35,.7),label:M(0x7f9a54,.8),dark:M(0x2b332c,.8)}}
export function lootBody(c,models){
 const m=materialsOnce(),g=new T.Group(),kind=c.pack?'mochila':c.stash?'zulo':lootKind(c),base=(name,s=1)=>{const src=models[name];if(!src)return 0;const p=src.clone(true);p.scale.multiplyScalar(s);g.add(p);return new T.Box3().setFromObject(p).max.y};
 if(kind==='arma'||kind==='machete'){
  const top=base('Loot_Gear')||.1,w=kind==='arma'?newGun({gun:gear[c.gear].gun,rifleId:c.gear}):newBlade({bladeId:c.gear}),turn=new T.Group();if(w){w.scale.setScalar(1.12);w.rotation.z=kind==='arma'?Math.PI/2:0;turn.add(w);const b=new T.Box3().setFromObject(turn),q=b.getCenter(new T.Vector3());w.position.sub(q);turn.position.y=top+(b.max.y-b.min.y)/2+.01;turn.rotation.y=Math.PI/2;g.add(turn)}
 }else if(kind==='chaleco'){const v=garment('vest_chaleco',c.gear);if(v){v.position.y=.02;g.add(v)}else base('Loot_Gear')}
 else if(kind==='zulo'){
  // Half buried under loose earth and cut branches.
  const pack=new T.Group();base('Camp_Pack',.8);g.children.at(-1)?.position.set(0,-.12,0);const mound=new T.Mesh(new T.SphereGeometry(.42,14,7,0,Math.PI*2,0,Math.PI/2),M(0x4a3b29,1));mound.scale.set(1.25,.32,1);pack.add(mound);
  for(let i=0;i<9;i++){const a=i*2.4,b=new T.Mesh(new T.ConeGeometry(.07,.52,4),i%3?M(0x4d5f33,1):M(0x6b6a3c,1));b.position.set(Math.cos(a)*.24,.17+.02*(i%4),Math.sin(a)*.2);b.rotation.set(Math.PI/2-.25,0,a);b.scale.z=.3;pack.add(b)}g.add(pack);
 }
 else if(kind==='mochila'){if(!base('Camp_Pack',.95))base('Loot_Gear')}
 else if(kind==='accesorio'){const top=base('Loot_Ammo')||.1,p=modPart(c.mod);if(p){p.scale.setScalar(1.9);p.position.y=top+.07;p.rotation.y=.6;g.add(p)}}
 else if(kind==='balas')base('Loot_Ammo');
 else if(kind==='circuitos'){
  g.add(box(m.dark,.44,.16,.30,0,.08,0));for(const [x,z,r] of [[-.09,-.03,.2],[.10,.04,-.3]]){const b=new T.Group();b.add(box(m.board,.19,.012,.15,0,0,0));for(const [a,q,w] of [[-.05,-.03,.05],[.04,.02,.04],[-.03,.045,.03]])b.add(box(m.chip,w,.018,w*.8,a,.014,q));for(let i=0;i<5;i++)b.add(box(m.gold,.010,.004,.020,-.07+i*.03,.008,.072));b.position.set(x,.17+.02*(x>0),z);b.rotation.set(.12,r,.10);g.add(b)}
 }else if(kind==='suministros'){
  g.add(box(m.card,.42,.24,.32,0,.12,0,.08));g.add(box(m.label,.425,.07,.20,0,.13,0,.08));for(const [x,z] of [[-.27,.12],[-.29,-.02],[.28,.10]]){const t=new T.Mesh(new T.CylinderGeometry(.045,.045,.12,12),m.can);t.position.set(x,.06,z);g.add(t);const l=new T.Mesh(new T.CylinderGeometry(.0465,.0465,.07,12,1,true),m.label);l.position.copy(t.position);g.add(l)}
  const s=new T.Mesh(new T.SphereGeometry(.12,10,7),m.sack);s.scale.set(1.1,.75,.9);s.position.set(.02,.30,0);g.add(s);
 }else if(kind==='metal'){
  base('Loot_Crate',.8);const s=new T.Group();for(const [x,y,z,a,b,l] of [[-.12,.03,.02,.4,.1,.46],[.05,.05,-.05,-.5,.05,.40],[.10,.08,.05,1.2,-.1,.34]]){const t=new T.Mesh(new T.CylinderGeometry(.018,.018,l,8),y>.06?m.rust:m.metal);t.position.set(x,y,z);t.rotation.set(Math.PI/2+b,0,a);s.add(t)}
  const top=new T.Box3().setFromObject(g).max.y;s.position.y=top>.05?top:.02;const n=new T.Mesh(new T.CylinderGeometry(.06,.06,.03,8),m.metal);n.position.set(-.02,.09,.08);s.add(n);g.add(s);
 }else base('Loot_Crate');
 g.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});return g;
}
const tags=new Map();
// The tag is redrawn only when its words change.
export function lootTag(c){
 const [title,text]=lootWords(c),color=(rarity[c.rarity]||rarity.common).hex,id=title+'|'+text+'|'+color;
 if(!tags.has(id)){
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;const x=cv.getContext('2d');x.textAlign='center';x.font='700 30px system-ui,sans-serif';const w=Math.min(500,Math.max(x.measureText(title).width,(x.font='600 34px system-ui,sans-serif',x.measureText(text).width))+44);
  x.fillStyle='rgba(12,17,16,.78)';x.beginPath();x.roundRect(256-w/2,8,w,112,14);x.fill();x.fillStyle=color;x.fillRect(256-w/2,14,6,100);x.font='700 27px system-ui,sans-serif';x.fillText(title,256,48);x.fillStyle='#f2efe6';x.font='600 34px system-ui,sans-serif';x.fillText(text,256,94,w-26);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;tags.set(id,new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,toneMapped:false}));
 }
 return {id,material:tags.get(id)};
}
// A soft light around what lies there: two slow rings opening over the ground
// and a faint halo that breathes. The rarer, the wider and the clearer.
const SIZE={common:[.78,.60],rare:[.95,.62],epic:[1.15,.78],excel:[1.4,.95],intel:[1.05,.7]};
export function lootGlow(rarity){
 const time={value:0},mats={},flat=new T.PlaneGeometry(2,2);flat.rotateX(-Math.PI/2);
 const make=(color,power,halo)=>new T.ShaderMaterial({uniforms:{time,color:{value:new T.Color(color)},power:{value:power}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:halo?`varying vec2 v;varying float k;void main(){v=position.xz;vec4 o=modelMatrix*vec4(0.,.12,0.,1.);k=o.x+o.z;float s=length(modelMatrix[0].xyz);vec4 q=viewMatrix*o;q.xy+=vec2(position.x,-position.z)*s*vec2(.72,.52);q.z+=.12;gl_Position=projectionMatrix*q;}`
   :`varying vec2 v;varying float k;void main(){v=position.xz;vec4 o=modelMatrix*vec4(0.,0.,0.,1.);k=o.x+o.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time,power;uniform vec3 color;varying vec2 v;varying float k;void main(){float r=length(v);if(r>1.)discard;float edge=1.-smoothstep(.72,1.,r);${halo?`float a=pow(1.-r,2.)*(.34+.12*sin(time*2.1+k));`:`float a=.34*pow(1.-r,1.6);for(int i=0;i<2;i++){float f=fract(time*.42+k*.13+float(i)*.5),d=(r-f)/.07;a+=exp(-d*d)*(1.-f)*smoothstep(.0,.2,f)*.85;}`}gl_FragColor=vec4(color,a*edge*power);}`});
 const of=id=>{id=SIZE[id]?id:'common';mats[id]??=[make(rarity[id]?.color??0xffc169,SIZE[id][1],false),make(rarity[id]?.color??0xffc169,SIZE[id][1],true)];
  const g=new T.Group(),[ring,halo]=mats[id].map(m=>new T.Mesh(flat,m)),w=SIZE[id][0];ring.position.y=-.20;halo.renderOrder=ring.renderOrder=2;halo.frustumCulled=false;for(const m of [ring,halo])m.scale.setScalar(w);g.add(ring,halo);g.name='Loot / glow';return g};
 of.tick=t=>{time.value=t%1000};return of;
}
