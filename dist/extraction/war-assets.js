// War props, original geometry built once and instanced.
import * as T from 'three';
import {builder} from './marsh-assets.js?v=164';
import {kit,lorry,burntCar,carrier} from './vehicles.js?v=164';
export function warAssets(mats,statue,sack){
 const mat=(color,roughness=.95,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o});
 const burnt=mat(0x4a3b32,.95,.25),soot=mat(0x23211f,1),rust=mat(0x7d5238,.95,.2),olive=mat(0x5c6248,.8,.2),steel=mat(0x6b6d69,.6,.6),rubber=mat(0x1d1e1e,1),glass=mat(0x2a3334,.35,.4),net=mat(0x5f6a44,1,0,{side:T.DoubleSide}),rope=mat(0xa4926d),dirt=mat(0x7c6a4e),rock=mats.rubble||mat(0x9c917f),wood=mats.wood,bags=sack||mat(0x9a8a68);
 let s=4409;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296,out={},B=(k,f)=>{const b=builder();f(b);out[k]=b.done()};
 const bag=(b,x,y,z,ry,i)=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let k=0;k<p.count;k++){const a=p.getX(k),c=p.getY(k),d=p.getZ(k),q=v=>Math.sign(v)*Math.abs(v)**.55,f=1+.045*Math.sin(a*7+i)*Math.cos(d*6-i);p.setXYZ(k,q(a)*.28*f,q(c)*.125,q(d)*.18*f)}g.computeVertexNormals();g.rotateY(ry);g.translate(x,y,z);b.add(bags,g)};
 const row=(b,x0,z0,x1,z1,layers)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/.5),a=Math.atan2(-(z1-z0),x1-x0);for(let k=0;k<layers;k++)for(let i=0;i<n+(k%2?-1:0);i++){const t=(i+.5+(k%2)*.5)/n;bag(b,x0+(x1-x0)*t,.115+k*.205,z0+(z1-z0)*t+.015*Math.sin(i*3+k),a+.08*Math.sin(i*4+k),k*9+i)}};
 const wheel=(b,x,y,z,q=.48,flat=false)=>{const g=new T.CylinderGeometry(q,q,.28,14);g.rotateZ(Math.PI/2);if(flat)g.scale(1,.8,1.05);g.translate(x,y,z);b.add(flat?rust:rubber,g);const c=new T.CylinderGeometry(q*.55,q*.55,.30,10);c.rotateZ(Math.PI/2);c.translate(x,y,z);b.add(rust,c)};
 // Wire-and-cloth baskets filled with earth.
 B('War_Gavion',b=>{for(let i=-1;i<=1;i++){b.box(bags,1.44,1.28,1.08,i*1.5,.64,0);b.lump(dirt,1.35,.4,1.0,i*1.5,1.28,0,i,.1);for(const q of [-1,1]){for(let k=0;k<5;k++)b.box(steel,.014,1.3,.014,i*1.5-.7+k*.35,.65,q*.555);for(let k=0;k<4;k++)b.box(steel,1.46,.014,.014,i*1.5,.1+k*.39,q*.555)}}});
 B('War_Nido',b=>{row(b,-1.45,-.75,1.45,-.75,5);row(b,-1.45,-.44,1.45,-.44,2);row(b,-1.32,-.4,-1.32,1.0,4);row(b,1.32,-.4,1.32,1.0,4);b.box(wood,.5,.32,.35,.7,.16,.5,0,.3);b.box(olive,.36,.2,.18,-.6,.1,.35,0,-.4)});
 B('War_Bolsas',b=>{row(b,-.95,0,.95,0,1)});
 B('War_Erizo',b=>{for(const [x,y,z] of [[1,1,1],[-1,1,1],[1,1,-1]]){const k=.60;b.rod(rust,[-x*k,.52-y*.5,-z*k],[x*k,.52+y*.5,z*k],.055,.055,4)}});
 B('War_Alambre',b=>{for(let i=0;i<9;i++){const g=new T.TorusGeometry(.36,.009,4,16);g.rotateY(Math.PI/2+.35*(i%2?1:-1));g.translate(-1.9+i*.475,.36,0);b.add(steel,g)}for(let i=0;i<34;i++){const a=i*1.3;b.box(steel,.05,.012,.012,-1.9+i*.115,.36+.36*Math.sin(a),.36*Math.cos(a),0,a,.6)}for(const x of [-1.9,0,1.9])b.rod(rust,[x,0,0],[x,.95,0],.018)});
 const V=(k,f)=>{const b=kit();f(b);out[k]=b.done()};
 V('War_Camion',b=>{lorry(b,{wreck:true});for(let i=0;i<4;i++){const z=-.6+i*1.15;for(const q of [-1,1])b.rod(rust,[q*1.12,1.4,z],[q*1.02,2.35-.1*i,z+.1*i],.025,.025,6);if(i<3)b.rod(rust,[-1.02,2.35-.1*i,z+.1*i],[1.02,2.3-.1*i,z+.1*i],.025,.025,6)}for(let i=0;i<6;i++)b.lump(soot,.5+r()*.5,.25,.5,r()*1.6-.8,1.12,r()*3.0-.3,i)});
 out.War_Auto=burntCar();
 out.War_Blindado=carrier();
 B('War_Escombro',b=>{b.lump(dirt,2.7,1.0,1.7,0,.12,0,3,.14);for(let i=0;i<26;i++){const a=r()*6.283,q=Math.sqrt(r()),x=Math.cos(a)*q*1.2,z=Math.sin(a)*q*.72,y=.62*(1-q*q)+.08;b.box(i%4?rock:mats.brick,.22+r()*.4,.14+r()*.22,.2+r()*.3,x,y,z,r()*.9-.45,r()*3,r()*.9-.45)}for(let i=0;i<4;i++){const x=r()*1.6-.8;b.rod(rust,[x,.4,r()*.6-.3],[x+r()*.6-.3,.95+r()*.3,r()*.8-.4],.012,.012,4)}b.box(wood,.12,.1,1.9,.5,.62,.1,.35,.8)});
 B('War_Muro',b=>{for(const [x,h] of [[-1.15,2.2],[0,1.45],[1.15,.8]]){b.box(rock,1.18,h,.34,x,h/2,0);for(let i=0;i<3;i++)b.box(i%2?mats.brick:rock,.32,.18+r()*.3,.32,x-.4+i*.4,h+.06,0,0,r()*.2)}for(let i=0;i<9;i++)b.box(rock,.2+r()*.2,.16,.2,r()*3.6-1.6,.08,.3+r()*.5,0,r()*3)});
 B('War_Cubiertas',b=>{for(const [x,z,n] of [[-.3,-.3,3],[.36,-.22,4],[.02,.38,3]])for(let i=0;i<n;i++){const g=new T.TorusGeometry(.23,.105,7,14);g.rotateX(Math.PI/2);g.translate(x+.02*Math.sin(i*4),.11+i*.205,z);b.add(rubber,g)}});
 // What people had at hand: doors, a cupboard, pallets, a bed frame.
 B('War_Barricada',b=>{b.box(wood,1.1,1.0,.5,-1.0,.5,0,0,.12);b.box(mats.siding||wood,.95,1.95,.07,.05,.62,.12,1.12,.15);b.box(wood,1.2,.12,1.0,1.05,.5,0,1.25,-.1);b.box(wood,1.2,.12,1.0,.95,.52,-.25,1.05,.3);for(let i=0;i<5;i++)b.rod(wood,[-1.6+i*.75,.05,-.4],[-1.2+i*.7,1.2+.1*(i%2),.25],.04,.04,5);for(let i=0;i<3;i++)bag(b,-.5+i*.55,.13,-.45,.1*i,i);b.box(steel,.6,.75,.55,.35,.38,-.1,0,.4);for(let i=0;i<7;i++)b.rod(steel,[.4+i*.17,.3,.45],[.4+i*.17,1.2,.4],.012,.012,4)});
 // Camouflage net over four poles, frayed at the edges.
 // The net is cut out of a painted sheet: scraps of cloth tied to the mesh, with
 // the light coming through between them.
 {const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.strokeStyle='#4a4a34';g.lineWidth=2.2;for(let i=0;i<=16;i++)for(const v of [0,1]){g.beginPath();g.moveTo(v?0:i*32,v?i*32:0);g.lineTo(v?512:i*32,v?i*32:512);g.stroke()}
  const tones=['#5d6340','#6f7049','#4b5136','#7f7650','#565a3c','#8a7d58'];for(let i=0;i<430;i++){const x=r()*512,y=r()*512,q=12+r()*19,a=r()*6.283,n=5;g.fillStyle=tones[Math.floor(r()*tones.length)];for(const u of [-512,0,512])for(const v of [-512,0,512]){if(x+u<-40||x+u>552||y+v<-40||y+v>552)continue;g.beginPath();for(let k=0;k<n*2;k++){const t=a+k*Math.PI/n,l=k%2?q*.42:q*(.75+.25*Math.sin(k*2+i));g.lineTo(x+u+Math.cos(t)*l,y+v+Math.sin(t)*l*.8)}g.fill()}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;net.map=t;net.color.set(0xffffff);net.alphaTest=.42}
 B('War_Red',b=>{const g=new T.PlaneGeometry(1,1,18,14),p=g.attributes.position,w=g.attributes.uv;for(let i=0;i<p.count;i++){const u=w.getX(i),v=w.getY(i),edge=u<.01||u>.99||v<.01||v>.99,k=edge?.12*Math.sin(u*37+v*29):0;p.setXYZ(i,(u-.5)*5.2+k,2.42-.32*16*u*(1-u)*v*(1-v)+.06*Math.sin(u*17+v*11)-(edge?.2+.1*Math.sin(u*41-v*23):0),(v-.5)*4.2+k);w.setXY(i,u*2.3,v*1.86)}g.computeVertexNormals();b.add(net,g);for(const x of [-2.3,2.3])for(const z of [-1.8,1.8]){b.rod(wood,[x,0,z],[x,2.42,z],.045,.035,6);b.rod(rope,[x,2.4,z],[x*1.3,.03,z*1.45],.007,.007,4)}});
 // Shell hole: scorched disc with a raised, broken rim.
 {const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),a=g.createRadialGradient(64,64,4,64,64,62);a.addColorStop(0,'rgba(18,15,12,.95)');a.addColorStop(.42,'rgba(38,31,24,.85)');a.addColorStop(.7,'rgba(60,49,37,.42)');a.addColorStop(1,'rgba(60,49,37,0)');g.fillStyle=a;g.fillRect(0,0,128,128);g.strokeStyle='rgba(20,16,12,.35)';for(let i=0;i<34;i++){const t=r()*6.283,q=28+r()*30;g.lineWidth=1+r()*2.5;g.beginPath();g.moveTo(64+Math.cos(t)*20,64+Math.sin(t)*20);g.lineTo(64+Math.cos(t)*q,64+Math.sin(t)*q);g.stroke()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const burn=new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-3});
  B('War_Crater',b=>{const p=new T.PlaneGeometry(4.6,4.6);p.rotateX(-Math.PI/2);p.translate(0,.045,0);b.add(burn,p);for(let i=0;i<22;i++){const a=i*.2856+r()*.1,q=1.15+r()*.35;b.lump(i%5?dirt:rock,.25+r()*.35,.16+r()*.16,.25+r()*.3,Math.cos(a)*q,.05,Math.sin(a)*q,i,.18,1)}})}
 // The monument on its side, and another one leaving on a truck.
 // Town pyramid: a tapered plaster shaft on a stepped base.
 const lime=new T.MeshStandardMaterial({color:0xe4dcc8,roughness:.95});
 const shaft=()=>[new T.CylinderGeometry(.17,.36,2.3,4).rotateY(Math.PI/4).translate(0,1.72,0),new T.ConeGeometry(.17,.26,4).rotateY(Math.PI/4).translate(0,3,0)];
 const laid=(b,x,y,z,rx,ry)=>{for(const g of shaft()){g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);b.add(lime,g)}};
 B('Piramide',b=>{b.box(mats.stone,1.15,.22,1.15,0,.11,0);b.box(lime,.82,.38,.82,0,.4,0);laid(b,0,0,0,0,0);b.box(mats.stone,.6,.07,.6,0,.62,0)});
 B('War_Monumento_Caido',b=>{b.box(mats.stone,1.5,.5,1.5,0,.2,1.75,.22,.2);laid(b,0,.42,1.15,-1.5,.12);for(const q of [-1,1])b.rod(rope,[q*.2,.75,-.6],[q*1.6,.03,-2.4],.014,.014,4);for(let i=0;i<8;i++)b.box(mats.stone,.2+r()*.2,.15,.2,r()*2.2-1.1,.08,r()*3-1.2,0,r()*3)});
 V('War_Saqueo',b=>{lorry(b);laid(b,0,1.42,2.75,-1.5,.08);for(const z of [.4,1.5,2.4]){b.rod(rope,[-1.12,1.45,z],[0,2.05,z],.014,.014,4);b.rod(rope,[0,2.05,z],[1.12,1.45,z],.014,.014,4)}});
 // The supply truck of the occupier: canvas over hoops, crates showing at the back.
 V('Convoy_Camion',b=>lorry(b,{cover:true}));
 return out;
}
