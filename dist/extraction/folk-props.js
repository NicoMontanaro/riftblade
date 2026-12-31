// What makes a neighbour recognisable from afar: a name over the head, a gold
// mark when there is something to talk about, and the tools of the trade.
import * as T from 'three';
import {softBox} from './forms.js?v=165';
import {folkOf} from './folk.js?v=165';
const label=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}))};
export function plate(f){const s=label(512,112,(g,w)=>{g.textAlign='center';g.lineWidth=8;g.strokeStyle='#101a18d0';g.font='700 46px system-ui';g.strokeText(f.name,w/2,50);g.fillStyle='#f4f1e4';g.fillText(f.name,w/2,50);g.font='600 32px system-ui';g.strokeText(f.trade,w/2,94);g.fillStyle='#ffd37c';g.fillText(f.trade,w/2,94)});s.scale.set(1.5,.33,1);return s}
export function mark(text,color){const s=label(96,96,g=>{g.translate(48,48);g.rotate(Math.PI/4);g.fillStyle='#101a18';g.fillRect(-32,-32,64,64);g.fillStyle=color;g.fillRect(-27,-27,54,54);g.rotate(-Math.PI/4);g.fillStyle='#1b1509';g.font='900 46px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(text,0,3)});s.scale.set(.42,.42,1);return s}
export function folkProps(scene){
 const wood=new T.MeshStandardMaterial({color:0x6d4b30,roughness:.9}),iron=new T.MeshStandardMaterial({color:0x4b4f4c,roughness:.6,metalness:.55}),cloth=new T.MeshStandardMaterial({color:0xb9b29c,roughness:.95}),red=new T.MeshStandardMaterial({color:0xa23a2c,roughness:.85}),ember=new T.MeshStandardMaterial({color:0x331008,emissive:0xff6a1f,emissiveIntensity:1.6}),blue=new T.MeshStandardMaterial({color:0x4f7391,roughness:.8});
 const box=(g,m,w,h,d,x,y,z,ry=0,rz=0)=>{const o=new T.Mesh(softBox(w,h,d),m);o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o)},cyl=(g,m,r,h,x,y,z,rx=0,rz=0)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,12),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;g.add(o)};
 const table=g=>{box(g,wood,1.3,.06,.6,0,.78,0);for(const x of [-.56,.56])for(const z of [-.22,.22])box(g,wood,.06,.76,.06,x,.38,z)};
 const kits={
  marks(g){box(g,wood,.05,1.5,.05,0,.75,0);box(g,cloth,.7,.5,.03,0,1.25,.03,0,.04);cyl(g,cloth,.16,.45,.45,.16,.1,0,1.5)},
  forge(g){cyl(g,wood,.24,.55,0,.27,0);box(g,iron,.62,.16,.22,0,.66,0);box(g,iron,.22,.12,.16,0,.55,0);box(g,iron,.6,.55,.5,1.0,.27,0);box(g,ember,.44,.05,.34,1.0,.57,0);box(g,wood,.04,.4,.04,.1,.78,.02,0,1.3)},
  heal(g){table(g);box(g,cloth,.42,.28,.26,-.3,.95,0);box(g,red,.2,.06,.02,-.3,.96,.14);box(g,red,.06,.2,.02,-.3,.96,.14);for(let i=0;i<4;i++)cyl(g,i%2?blue:cloth,.045,.18,.1+i*.13,.9,.05)},
  ammo(g){table(g);box(g,iron,.5,.24,.3,-.3,.93,0);box(g,iron,.05,.05,.8,.28,.84,0,1.2);box(g,wood,.6,.36,.42,.9,.18,.1)},
  wall(g){for(let i=0;i<5;i++)box(g,wood,1.7,.05,.2,0,.06+i*.055,(i%2)*.05);for(const s of [-1,1]){box(g,wood,.06,.8,.06,s*.4+1.4,.36,0,0,s*.35)}box(g,wood,1.0,.07,.12,1.4,.7,0)},
  pass(g){table(g);for(let i=0;i<4;i++)box(g,[red,blue,cloth,wood][i],.26,.05,.34,-.36,.83+i*.05,0,i*.2);box(g,cloth,.34,.01,.24,.25,.815,.02,.2)},
  train(g){box(g,wood,.09,1.7,.09,0,.85,0);box(g,wood,.9,.08,.08,0,1.25,0);cyl(g,cloth,.2,.65,0,1.05,0);cyl(g,cloth,.13,.24,0,1.6,0)},
  meal(g){cyl(g,iron,.26,.30,0,.52,0);box(g,ember,.34,.05,.34,0,.08,0);for(const a of [0,2.1,4.2])box(g,wood,.05,.1,.5,Math.cos(a)*.2,.06,Math.sin(a)*.2,a);for(const s of [-1,1])box(g,wood,.05,1.1,.05,s*.5,.55,0);box(g,wood,1.1,.05,.05,0,1.08,0);for(let i=0;i<3;i++)box(g,cloth,.05,.28,.11,1.0+i*.17,1.0,0);box(g,wood,.7,.04,.04,1.17,1.16,0);box(g,wood,.05,1.16,.05,1.55,.58,0)},
  boat(g){box(g,iron,.34,.42,.26,0,.86,0);cyl(g,iron,.05,.6,0,.45,0);box(g,wood,.7,.08,.4,0,.62,0);for(const x of [-.3,.3])box(g,wood,.06,.6,.3,x,.3,0);cyl(g,red,.16,.34,.65,.17,.1)},
  meeting(g){table(g);box(g,cloth,.9,.012,.46,0,.82,0,.06);box(g,blue,.12,.05,.12,.3,.85,.05);for(const x of [-1.0,1.0])box(g,wood,.4,.42,.4,x,.21,.35)},
  lookout(g){for(const [x,z] of [[-.22,-.14],[.22,-.14],[0,.24]]){const o=new T.Mesh(new T.CylinderGeometry(.018,.024,1.22,8),wood);o.position.set(x*.55,.60,z*.55);o.rotation.set(z*-.75,0,x*.75);o.castShadow=true;g.add(o)}cyl(g,iron,.05,.05,0,1.21,0);cyl(g,iron,.042,.46,0,1.29,0,Math.PI/2-.08);cyl(g,wood,.052,.16,0,1.27,-.24,Math.PI/2-.08);box(g,wood,.62,.05,.44,.95,.62,0);for(const x of [.70,1.20])box(g,wood,.05,.60,.36,x,.30,0);box(g,cloth,.44,.012,.30,.93,.652,0,.12);cyl(g,red,.05,.09,1.16,.69,.10)},
  mill(g){cyl(g,wood,.27,.62,0,.31,0);cyl(g,iron,.275,.04,0,.12,0);cyl(g,iron,.275,.04,0,.52,0);cyl(g,cloth,.21,.02,0,.625,0);cyl(g,wood,.035,1.1,.10,1.02,.02,.10,-.16);for(const [x,y,z,r] of [[.85,.16,0,.1],[1.25,.16,.08,-.2],[1.04,.44,.03,.05]]){const o=new T.Mesh(new T.CapsuleGeometry(.155,.30,6,14),cloth);o.position.set(x,y,z);o.rotation.set(Math.PI/2,0,r);o.castShadow=o.receiveShadow=true;g.add(o)}},
  hull(g){for(const s of [-.55,.55]){box(g,wood,.62,.07,.09,0,.62,s);for(const x of [-.22,.22])box(g,wood,.06,.66,.06,x,.30,s,0,x*.9)}for(let i=0;i<3;i++)box(g,wood,.13,.035,1.75,-.17+i*.17,.675,0);box(g,iron,.05,.05,.20,.02,.72,.32);cyl(g,iron,.13,.26,.85,.13,.25);cyl(g,wood,.018,.42,.88,.36,.25,.12,.2);cyl(g,cloth,.10,.12,.85,.06,-.25)}
 };
 const items=new Map();
 return (friends,time,at,status)=>{
  const seen=new Set();for(const e of friends){if(!e.folk)continue;seen.add(e.folk);let i=items.get(e.folk);const f=folkOf(e.folk);
   if(!i){i={root:new T.Group(),kit:new T.Group(),name:plate(f),offer:mark('!','#ffc94d'),ready:mark('✓','#8fe39a')};kits[f.service]?.(i.kit);i.root.add(i.kit,i.name,i.offer,i.ready);scene.add(i.root);items.set(e.folk,i)}
   const d=Math.hypot(e.x-at.x,e.z-at.z),s=status(e.folk);i.root.visible=d<70;i.root.position.set(e.x,e.y,e.z);const [kx,kz]=e.stall;i.kit.position.set(kx-e.x,0,kz-e.z);i.kit.rotation.y=-e.stand;
   i.name.visible=d<13;i.name.position.y=2.12;const y=(d<13?2.58:2.2)+.05*Math.sin(time*2.6);for(const [m,on] of [[i.offer,s==='offer'],[i.ready,s==='ready']]){m.visible=on;m.position.y=y}
  }
  for(const [id,i] of items)if(!seen.has(id))i.root.visible=false;
 };
}
