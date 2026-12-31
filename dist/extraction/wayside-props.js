// What travels with the people met on the road, and the names of whoever keeps
// the pot in each place of ours.
import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {plate,mark} from './folk-props.js?v=164';
export function waysideProps(scene){
 const std=(color,roughness=.92,o={})=>new T.MeshStandardMaterial({color,roughness,...o});
 const wood=std(0x74563a),dark=std(0x4d3826),iron=std(0x43474a,.55,{metalness:.6}),sack=std(0xb29f78),cloth=std(0x8c3f35),blue=std(0x4d6a7d),wool=std(0xc9bda2,.98,{side:T.DoubleSide}),earth=std(0x5b4331,1),clay=std(0x9a5a3c),petals=[std(0xd8b23c,.8),std(0xc2503f,.8),std(0xe6e0cf,.8)],leaf=std(0x55703a,.9);
 const put=(g,geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const box=(w,h,d)=>softBox(w,h,d),rod=(r,l)=>new T.CylinderGeometry(r,r,l,14),ball=r=>new T.SphereGeometry(r,24,16);
 const v2=(x,y)=>new T.Vector2(x,y);
 // Cloth bag tied at the neck, sagging on the ground.
 const pouch=(g,m,x,z,k=1,y=0)=>{const b=new T.LatheGeometry(new T.SplineCurve([v2(.001,0),v2(.17,.01),v2(.235,.09),v2(.22,.22),v2(.13,.33),v2(.05,.385),v2(.07,.43),v2(.1,.475)]).getPoints(26),28),p=b.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),h=p.getY(i),f=1+.05*Math.sin(a*3+h*9)+(h>.28?.09:.025)*Math.sin(a*9);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f)}b.computeVertexNormals();const o=put(g,b,m,x,y,z,0,x*5,.06);o.scale.setScalar(k);const t=put(g,new T.TorusGeometry(.055*k,.014*k,8,20),dark,x-.02*k,y+.385*k,z,Math.PI/2);return t};
 // Rolled blanket: open ends that show the turns, and two straps.
 const roll=(g,m,r,l,x,y,z,ry=0)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;g.add(o);put(o,new T.CylinderGeometry(r,r,l,32),m,0,0,0,0,0,Math.PI/2);for(const s of [-1,1]){for(const k of [.35,.62,.9])put(o,new T.TorusGeometry(r*k,r*.09,8,28),m===wool?sack:wool,s*l/2,0,0,0,Math.PI/2);put(o,new T.TorusGeometry(r*1.01,.012,8,32),dark,s*l*.28,0,0,0,Math.PI/2)}return o};
 const wheel=()=>{const g=new T.Group();put(g,new T.TorusGeometry(.56,.045,12,48),dark,0,0,0);put(g,new T.TorusGeometry(.595,.018,8,48),iron,0,0,0);put(g,rod(.085,.2),dark,0,0,0,Math.PI/2);for(let i=0;i<5;i++)put(g,rod(.022,1.1),wood,0,0,0,0,0,i*Math.PI/5);return g};
 const cart=()=>{const g=new T.Group(),body=new T.Group();g.add(body);
  for(let i=0;i<6;i++)put(body,box(.21,.05,2.3),i%2?wood:dark,-.55+i*.22,.72,0);for(const s of [-1,1]){for(let k=0;k<2;k++)put(body,box(.04,.16,2.3),wood,s*.66,.86+k*.21,0);for(const z of [-1.05,0,1.05])put(body,box(.06,.55,.07),dark,s*.64,.94,z);put(body,rod(.04,1.7),dark,s*.42,.66,-1.9,Math.PI/2)}
  put(body,box(1.3,.36,.04),wood,0,.94,1.14);put(body,rod(.045,1.62),iron,0,.56,.1,0,0,Math.PI/2);
  pouch(body,sack,-.32,.78,1.25,.74);pouch(body,cloth,.3,.72,1.15,.74);pouch(body,blue,.02,.28,1,.74);roll(body,wool,.17,1.1,0,1.36,.52,.08);put(body,box(.62,.42,.44),dark,-.1,.96,-.45,0,.15);put(body,new T.CylinderGeometry(.2,.15,.26,24),iron,.42,.9,-.7);
  // A chair on top of everything: what one takes when there is no time to choose.
  for(const x of [-.17,.17])for(const z of [-.17,.17])put(body,rod(.018,.42),wood,x-.1,1.38,z-.45);put(body,box(.42,.03,.42),sack,-.1,1.58,-.45);for(const x of [-.17,.17])put(body,rod(.018,.46),wood,x-.1,1.8,-.27);put(body,box(.36,.1,.025),wood,-.1,1.92,-.27);
  const a=wheel(),b=wheel();a.position.set(.8,.6,.1);a.rotation.y=Math.PI/2;g.add(a,b);return {g,body,b}};
 const peddler=()=>{const g=new T.Group(),rug=new T.PlaneGeometry(1.9,1.2,16,8),p=rug.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012+.012*Math.sin(p.getX(i)*7)*Math.sin(p.getY(i)*5));rug.computeVertexNormals();put(g,rug,wool,0,.01,0,-Math.PI/2);put(g,box(1.9,.006,.12),cloth,0,.035,-.42);put(g,box(1.9,.006,.12),blue,0,.035,.42);
  put(g,new T.CylinderGeometry(.17,.13,.2,28),iron,-.6,.13,-.1);put(g,ball(.12),clay,-.25,.13,.15).scale.y=1.15;put(g,new T.CylinderGeometry(.05,.07,.12,20),clay,-.25,.3,.15);for(let i=0;i<4;i++)put(g,rod(.045,.2),i%2?blue:leaf,.08+i*.12,.13,-.15);put(g,box(.34,.16,.22),dark,.62,.11,.12,0,.3);for(let i=0;i<3;i++)put(g,rod(.05,.03),wool,.1+i*.13,.05,.22);
  pouch(g,sack,1.35,.75,1.75);roll(g,cloth,.1,.7,1.3,.1,.2,.5);put(g,rod(.022,1.5),wood,1.68,.72,.6,.12,0,-.12);return {g}};
 const grave=()=>{const g=new T.Group(),soil=ball(1),sp=soil.attributes.position,m=put(g,soil,earth,0,.02,0);for(let i=0;i<sp.count;i++){const a=sp.getX(i),b=sp.getY(i),c=sp.getZ(i),k=1+.05*Math.sin(a*11+c*7)*Math.sin(c*17+b*5)+.03*Math.sin(a*23-c*29);sp.setXYZ(i,a*k,b*k,c*k)}soil.computeVertexNormals();m.scale.set(.5,.2,1.05);for(let i=0;i<9;i++){const s=put(g,ball(.06+.02*(i%3)),earth,Math.cos(i*.7)*(.55+.05*(i%2)),.03,Math.sin(i*.7)*1.1);s.scale.y=.6}
  put(g,box(.42,.62,.045),wood,0,.36,-1.08,-.06);put(g,box(.3,.03,.05),dark,0,.46,-1.055,-.06);put(g,box(.24,.03,.05),dark,0,.38,-1.05,-.06);
  for(let i=0;i<7;i++){const x=-.12+(i%3)*.12,z=-.35+(i%4)*.07;put(g,rod(.007,.3),leaf,x,.24,z,.9,0,(i-3)*.12);for(let k=0;k<5;k++)put(g,ball(.022),petals[i%3],x+Math.cos(k*1.26)*.03,.33+.01*(i%2),z+.12+Math.sin(k*1.26)*.03)}
  put(g,rod(.02,1.35),wood,.95,.05,.2,Math.PI/2,0,.4);put(g,box(.2,.02,.26),iron,1.2,.05,.86,.1,.4);return {g}};
 const hurt=()=>{const g=new T.Group();pouch(g,sack,.62,.2,.85);put(g,new T.CylinderGeometry(.05,.05,.2,18),iron,.45,.06,-.32,Math.PI/2,0,.8);return {g}};
 const bag=()=>{const g=new T.Group();pouch(g,cloth,.62,.1);return {g}};
 const make={carro:cart,mercachifle:peddler,despedida:grave,auxilio:hurt,rendido:hurt,pasajero:bag},made=new Map(),names=new Map();let shown=null;
 return (q,friends,status,time,at,dt)=>{
  for(const [k,o] of made)if(k!==q?.kind)o.g.visible=false;
  if(q){let o=made.get(q.kind);if(!o){made.set(q.kind,o=make[q.kind]());scene.add(o.g)}o.g.visible=!(q.kind==='pasajero'&&q.stage!=='open');o.g.position.set(q.x,0,q.z);o.g.rotation.y=-q.yaw;
   if(q.kind==='carro'){if(shown!==q)o.k=0;o.k+=((q.fixed?1:0)-o.k)*(1-Math.exp(-dt*2.2));const k=o.k;o.body.rotation.z=.17*(1-k);o.body.position.y=-.11*(1-k);o.b.position.set(-.8-.55*(1-k),.6*k+.07*(1-k),.1+.5*(1-k));o.b.rotation.set(Math.PI/2*(1-k),Math.PI/2*k,0)}
  }shown=q;
  const seen=new Set();for(const e of friends){const id=e.asker||e.saved||e.keeper;if(!id)continue;seen.add(id);let i=names.get(id);if(!i){i={root:new T.Group(),name:plate({name:e.title,trade:e.trade}),offer:mark('!','#f3c98b'),ready:mark('✓','#8fe39a')};i.root.add(i.name,i.offer,i.ready);scene.add(i.root);names.set(id,i)}
   const d=Math.hypot(e.x-at.x,e.z-at.z),s=status(id);i.root.visible=d<60;i.root.position.set(e.x,e.y,e.z);i.name.visible=d<13;i.name.position.y=2.12;for(const [m,on] of [[i.offer,s==='offer'],[i.ready,s==='ready']]){m.visible=on;m.position.y=(d<13?2.58:2.2)+.05*Math.sin(time*2.6)}}
  for(const [id,i] of names)if(!seen.has(id))i.root.visible=false;
 };
}
