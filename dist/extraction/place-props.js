// A mast in every place tells from afar who holds it: the Argentine flag with
// its sun once it is ours; rust and black for the occupier, an invented faction
// whose only mark is the wire fence it puts around other people's land.
import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {places,MAST,mastAt} from './territory.js?v=164';
const W=512,H=320;
function paint(draw){const c=document.createElement('canvas');c.width=W;c.height=H;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function ours(g){
 g.fillStyle='#74acdf';g.fillRect(0,0,W,H);g.fillStyle='#f6f6f2';g.fillRect(0,H/3,W,H/3);
 g.save();g.translate(W/2,H/2);g.fillStyle='#f6b40e';g.strokeStyle='#85340a';g.lineWidth=1.2;
 // Thirty-two rays, straight and wavy in turn.
 for(let i=0;i<32;i++){g.save();g.rotate(i*Math.PI/16);g.beginPath();g.moveTo(-4,-18);if(i%2){g.quadraticCurveTo(-9,-30,-1,-38);g.quadraticCurveTo(3,-43,0,-49);g.quadraticCurveTo(9,-38,4,-30);g.quadraticCurveTo(2,-24,4,-18)}else{g.lineTo(0,-50);g.lineTo(4,-18)}g.closePath();g.fill();g.stroke();g.restore()}
 g.beginPath();g.arc(0,0,21,0,7);g.fill();g.stroke();g.lineWidth=1.8;
 for(const s of [-1,1]){g.beginPath();g.arc(s*7.5,-4,3.6,Math.PI,0);g.stroke();g.beginPath();g.arc(s*7.5,-3,1.5,0,7);g.stroke()}
 g.beginPath();g.moveTo(0,-4);g.lineTo(-2,5);g.lineTo(2,5);g.stroke();g.beginPath();g.arc(0,7,5.5,.4,Math.PI-.4);g.stroke();g.restore();
}
function theirs(g){
 g.fillStyle='#7d2f1c';g.fillRect(0,0,W,H);g.fillStyle='#1b1917';g.fillRect(0,H*.62,W,H*.38);
 g.strokeStyle='#d8c9a4';g.lineCap='round';g.lineWidth=16;for(const x of [-78,0,78]){g.beginPath();g.moveTo(W/2+x,H*.24);g.lineTo(W/2+x,H*.80);g.stroke()}
 g.lineWidth=6;for(const y of [.36,.50,.64]){g.beginPath();g.moveTo(W/2-126,H*y);g.lineTo(W/2+126,H*y);g.stroke();for(const x of [-105,-39,39,105]){g.beginPath();g.moveTo(W/2+x-8,H*y-9);g.lineTo(W/2+x+8,H*y+9);g.moveTo(W/2+x+8,H*y-9);g.lineTo(W/2+x-8,H*y+9);g.stroke()}}
}
export function placeProps(scene){
 const steel=new T.MeshStandardMaterial({color:0x8b9087,roughness:.55,metalness:.6}),wood=new T.MeshStandardMaterial({color:0x6d4b30,roughness:.85}),stone=new T.MeshStandardMaterial({color:0x8d8776,roughness:.9});
 const cloth=d=>new T.MeshStandardMaterial({map:paint(d),roughness:.9,side:T.DoubleSide}),mine=cloth(ours),foreign=cloth(theirs),ring=new T.MeshBasicMaterial({color:0xffe9b0,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false});
 const sheet=new T.PlaneGeometry(1.95,1.22,14,3);sheet.translate(.975,0,0);
 const items=places.map((p,n)=>{const g=new T.Group();g.position.set(p.x,0,p.z);
  const add=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
  add(new T.CylinderGeometry(.42,.5,.22,10),stone,0,.11,0);add(new T.CylinderGeometry(.035,.06,8,8),steel,0,4.1,0);add(new T.SphereGeometry(.08,8,6),steel,0,8.14,0);
  const flag=new T.Group();g.add(flag);const parts=[new T.Mesh(sheet.clone(),foreign)];parts[0].castShadow=true;flag.add(parts[0]);
  const desk=new T.Group();g.add(desk);for(const [w,h,d,x,y,z] of [[1.5,.07,.7,0,.8,1.1],[.08,.78,.6,-.66,.39,1.1],[.08,.78,.6,.66,.39,1.1],[.4,.3,.34,-.4,.98,1.1]]){const o=new T.Mesh(softBox(w,h,d),wood);o.position.set(x,y,z);o.castShadow=true;desk.add(o)}
  const mark=new T.Mesh(new T.RingGeometry(.86,.93,48),ring);mark.rotation.x=-Math.PI/2;mark.position.y=.08;g.add(mark);scene.add(g);return {p,g,flag,parts,desk,mark,n}});
 return (world,raise,time,at,raised)=>{for(const i of items){
  i.g.visible=!!world;if(!world)continue;const own=world.places[i.p.id].free,cloth=mastAt(own?0:raised?.[i.p.id]);
  i.desk.visible=own;i.mark.visible=raise?.id===i.p.id&&raise.ready;
  i.flag.position.y=cloth.height;i.parts[0].material=own||cloth.ours?mine:foreign;
  if(Math.hypot(at.x-i.p.x,at.z-i.p.z)>130)continue;
  for(const o of i.parts){const a=o.geometry.attributes.position;for(let v=0;v<a.count;v++){const x=a.getX(v);a.setZ(v,Math.sin(x*3.1-time*4.2+i.n)*.11*x)}a.needsUpdate=true;o.geometry.computeVertexNormals()}
 }};
}
