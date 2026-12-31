// Crosses, altar and the image of the Virgin of the Marshes. Original pieces,
// smooth and carved by hand; no copy of any existing image.
import * as T from 'three';
import {softBox} from './forms.js?v=164';
import {builder} from './marsh-assets.js?v=164';
const V=(...a)=>new T.Vector3(...a),mat=(color,roughness=.85,o={})=>new T.MeshStandardMaterial({color,roughness,...o});
// A soft body along a path: [x, y, z, half width, half depth].
export function tube(path,{n=18,m=10,fold=null}={}){
 const P=new T.CatmullRomCurve3(path.map(p=>V(p[0],p[1],p[2])),false,'centripetal'),steps=(path.length-1)*m,pos=[],uv=[],idx=[],ref=V(0,0,1),lerp=(u,k)=>{const f=u*(path.length-1),i=Math.min(path.length-2,Math.floor(f)),t=f-i,s=t*t*(3-2*t);return path[i][k]*(1-s)+path[i+1][k]*s};
 for(let j=0;j<=steps;j++){const u=j/steps,c=P.getPoint(u),t=P.getTangent(u),side=V().crossVectors(t,ref).normalize(),out=V().crossVectors(side,t).normalize();
  for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,f=fold?fold(a,u):1,q=c.clone().addScaledVector(side,Math.cos(a)*lerp(u,3)*f).addScaledVector(out,Math.sin(a)*lerp(u,4)*f);pos.push(q.x,q.y,q.z);uv.push(i/n,u)}}
 for(let j=0;j<steps;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;idx.push(a,a+1,b,a+1,b+1,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 // Facing outwards whichever way the path runs, and no seam where it closes.
 g.computeVertexNormals();const p=g.attributes.position,nn=g.attributes.normal,c=P.getPoint(.5),mid=Math.floor(steps/2)*(n+1);if((p.getX(mid)-c.x)*nn.getX(mid)+(p.getY(mid)-c.y)*nn.getY(mid)+(p.getZ(mid)-c.z)*nn.getZ(mid)<0){for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];g.setIndex(idx);g.computeVertexNormals()}
 for(let j=0;j<=steps;j++){const a=j*(n+1),b=a+n,v=V(nn.getX(a)+nn.getX(b),nn.getY(a)+nn.getY(b),nn.getZ(a)+nn.getZ(b)).normalize();nn.setXYZ(a,v.x,v.y,v.z);nn.setXYZ(b,v.x,v.y,v.z)}
 return g;
}
const egg=(w,h,d,x,y,z,rx=0,rz=0)=>{const g=new T.SphereGeometry(1,22,16);g.scale(w,h,d);g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);return g};
// A Latin cross: the crossing at seven tenths, arms a little over half as wide
// as it is tall, and slightly flared ends.
export function cross(H,t=.05,d=.05,flare=1.25){
 const c=H*.70,A=H*.30,f=t*flare,s=new T.Shape(),pts=[[-f,0],[-t,H*.05],[-t,c-t],[-A+.05*H,c-t],[-A,c-f],[-A,c+f],[-A+.05*H,c+t],[-t,c+t],[-t,H*.95],[-f,H]];
 pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));for(const [x,y] of pts.slice().reverse())s.lineTo(-x,y);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:t*.16,bevelSize:t*.16,bevelSegments:2});g.translate(0,0,0);return g;
}
const grain=()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#d8c2a4';g.fillRect(0,0,128,256);for(let i=0;i<190;i++){const x=r()*128;g.strokeStyle=r()>.5?'rgba(70,42,20,.20)':'rgba(255,238,205,.18)';g.lineWidth=.6+r()*2;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+r()*7,85,x-r()*7,170,x+r()*4,256);g.stroke()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,1.4);return t};
let shared=null;const M=()=>shared??={wood:mat(0x6d472b,.72,{map:grain()}),pale:mat(0xa98459,.9,{map:grain()}),skin:mat(0xd3ab88,.62),hair:mat(0x4d3626,.8),linen:mat(0xeae2d0,.9),gold:mat(0xd2a849,.34,{metalness:.72}),iron:mat(0x33383a,.55,{metalness:.6}),wax:mat(0xf0e7cd,.6),flame:new T.MeshBasicMaterial({color:0xffd58a}),lime:mat(0xe9e2d0,.96),bronze:mat(0x8f7138,.42,{metalness:.62}),
 stoneA:mat(0x9b9484,.96),stoneB:mat(0x857f70,.97),stoneC:mat(0xada591,.95),sky:mat(0x9dbfd6,.95,{side:T.DoubleSide}),robe:mat(0xf3ede0,.72,{side:T.DoubleSide}),mantle:mat(0x5d9bd0,.68,{side:T.DoubleSide}),leaf:mat(0x5f8f49,.7,{side:T.DoubleSide}),petal:mat(0xf0c3d3,.7,{side:T.DoubleSide}),red:mat(0xc9483f,.8,{side:T.DoubleSide}),yellow:mat(0xe8bd4a,.8,{side:T.DoubleSide}),clay:mat(0xb06a45,.9),lip:mat(0xa85b4f,.7),ribbon:mat(0x8fc3e6,.85,{side:T.DoubleSide})};
const candle=(b,x,y,z,h=.16)=>{const m=M();b.add(m.wax,new T.CylinderGeometry(.017,.019,h,14).translate(x,y+h/2,z));b.add(m.flame,egg(.0085,.022,.0085,x,y+h+.024,z));b.add(m.gold,new T.CylinderGeometry(.034,.042,.018,16).translate(x,y+.009,z))};
const flowers=(b,x,y,z,k=1,seed=0)=>{const m=M(),kinds=[m.petal,m.red,m.yellow,m.linen];for(let i=0;i<11;i++){const a=i*2.4+seed,r=(.03+.075*Math.sqrt(i/11))*k,h=(.20+.10*Math.sin(i*1.7+seed))*k,X=x+Math.cos(a)*r*1.4,Z=z+Math.sin(a)*r*1.4;b.rod(m.leaf,[x+Math.cos(a)*r*.3,y,z+Math.sin(a)*r*.3],[X,y+h,Z],.004*k,.003*k,5);const c=kinds[(i+Math.floor(seed))%4];for(let q=0;q<5;q++){const t=q/5*6.283;b.add(c,egg(.019*k,.007*k,.013*k,0,0,0,0,.45).translate(.017*k,0,0).rotateY(t).translate(X,y+h,Z))}b.add(m.yellow,egg(.008*k,.008*k,.008*k,X,y+h+.005*k,Z))}};
// The crucified Christ: still, head bowed. Sizes follow a cross 1.5 m tall.
function corpus(b,c,z){
 const m=M(),S=m.skin,add=(k,g)=>b.add(k,g);
 add(S,tube([[0,c-.335,z+.028,.045,.034],[0,c-.27,z+.036,.054,.040],[0,c-.205,z+.034,.050,.036],[0,c-.135,z+.040,.066,.044],[0,c-.075,z+.034,.062,.036],[0,c-.045,z+.030,.030,.026]],{n:22}));
 add(S,tube([[0,c-.06,z+.030,.022,.022],[-.006,c-.015,z+.044,.019,.020]]));
 add(S,egg(.031,.043,.036,-.016,c+.022,z+.062,.42,.22));add(m.hair,egg(.037,.043,.034,-.012,c+.034,z+.047,.30,.22));add(m.hair,tube([[-.020,c+.000,z+.080,.024,.014],[-.022,c-.012,z+.080,.019,.013],[-.024,c-.028,z+.074,.004,.004]],{n:16,m:5}));
 // Face: brow, nose, closed eyes and a short beard.
 add(S,tube([[-.017,c+.034,z+.095,.004,.004],[-.019,c+.016,z+.1015,.0052,.006],[-.020,c+.011,z+.097,.005,.004]],{n:12,m:5}));for(const s of [-1,1]){add(m.hair,egg(.0085,.0016,.004,-.017+s*.0135,c+.025,z+.0915,.4));add(m.hair,egg(.0095,.0018,.004,-.016+s*.0135,c+.037,z+.0935,.4))}add(m.lip,egg(.0065,.0018,.003,-.0215,c+.001,z+.0935));add(m.hair,egg(.0098,.0021,.003,-.021,c+.0068,z+.0935));
 for(const s of [-1,1]){add(m.hair,tube([[s*.030-.012,c+.030,z+.052,.012,.012],[s*.036-.012,c-.012,z+.050,.013,.012],[s*.040-.010,c-.050,z+.046,.004,.004]],{n:10,m:5}));
  add(S,tube([[s*.052,c-.085,z+.032,.022,.024],[s*.085,c-.070,z+.030,.024,.023],[s*.165,c-.040,z+.026,.0165,.0165],[s*.255,c-.012,z+.020,.0155,.0145],[s*.345,c+.012,z+.016,.0105,.0100]],{n:14}));
  add(S,egg(.026,.013,.009,s*.368,c+.017,z+.014));add(m.iron,egg(.0042,.0042,.0035,s*.366,c+.018,z+.0225))}
 // Crown of thorns: a thin braid with points.
 {const g=new T.TorusGeometry(.036,.0045,8,30);g.rotateX(Math.PI/2-.30);g.rotateZ(.22);g.translate(-.014,c+.046,z+.052);add(m.wood,g)}
 // Cloth tied at the hip, with its folds.
 add(m.linen,tube([[0,c-.375,z+.032,.070,.046],[0,c-.335,z+.032,.066,.048],[0,c-.285,z+.034,.061,.048],[0,c-.268,z+.034,.055,.042]],{n:40,fold:(a,u)=>1+.05*Math.sin(a*9+u*3)}));add(m.linen,tube([[.060,c-.280,z+.055,.014,.014],[.074,c-.33,z+.056,.021,.010],[.070,c-.405,z+.050,.016,.006]],{n:16,fold:a=>1+.10*Math.sin(a*4)}));
 for(const s of [-1,1])add(S,tube([[s*.031,c-.345,z+.030,.032,.032],[s*.034-.004,c-.44,z+.056,.026,.027],[s*.028-.008,c-.515,z+.072,.021,.022],[s*.020-.010,c-.60,z+.050,.021,.022],[s*.010-.008,c-.70,z+.034+(s>0?.016:0),.0125,.013]],{n:16}));
 add(S,egg(.017,.034,.013,-.012,c-.735,z+.048,.35));add(S,egg(.017,.034,.013,0,c-.732,z+.032,.35));add(m.iron,egg(.007,.007,.008,-.007,c-.73,z+.066));add(m.wood,softBox(.075,.022,.05).translate(0,c-.775,z+.022));
}
function plaque(){const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='#efe4c8';g.fillRect(0,0,128,64);g.strokeStyle='#8a6a3f';g.lineWidth=5;g.strokeRect(3,3,122,58);g.fillStyle='#3a2a1c';g.font='700 38px Georgia,serif';g.textAlign='center';g.fillText('INRI',64,46);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,roughness:.9})}
// Our Lady of the Marshes, about a metre tall, on an irupé leaf: brown skin,
// sky mantle over a pale robe, hands together and eyes lowered. Looks to +z.
export function virgin(){
 const b=builder(),m=M(),add=(k,g)=>b.add(k,g);
 {const pts=[[0,.012],[.20,.010],[.265,.018],[.285,.045],[.292,.062],[.280,.060],[.268,.030],[.20,.022],[0,.024]].map(([x,y])=>new T.Vector2(Math.max(.001,x),y));add(m.leaf,new T.LatheGeometry(pts,46))}
 for(let i=0;i<16;i++){const a=i/16*6.283,o=i%2,g=egg(.030,.066,.010,0,.056,0);g.rotateX(o?.95:.60);g.rotateY(a);g.translate(Math.sin(a)*(o?.205:.170),.022,Math.cos(a)*(o?.205:.170));add(m.petal,g)}
 // Robe falling in folds that open towards the hem.
 const fold=(a,u)=>1+.055*(1-u)**1.4*Math.sin(a*13+1.2*Math.sin(a*2));
 add(m.robe,tube([[0,.035,0,.172,.150],[0,.20,.004,.142,.122],[0,.40,.008,.108,.090],[0,.52,.006,.088,.070],[0,.62,.008,.100,.076],[0,.70,.002,.092,.062],[0,.745,0,.036,.034]],{n:78,m:12,fold}));
 {const g=tube([[0,.036,0,.1755,.1535],[0,.056,0,.1735,.1515]],{n:78,m:2,fold});add(m.gold,g)}
 add(m.ribbon,tube([[0,.512,.006,.092,.074],[0,.528,.006,.092,.074]],{n:40,m:2}));add(m.ribbon,tube([[.012,.515,.078,.012,.006],[.020,.40,.100,.013,.005],[.016,.29,.118,.014,.004]],{n:14}));
 // Head: calm, eyes lowered.
 add(m.skin,tube([[0,.725,.004,.026,.027],[0,.785,.010,.024,.025]],{n:18,m:4}));add(m.skin,tube([[0,.768,.026,.010,.010],[0,.785,.021,.029,.032],[0,.815,.016,.0405,.043],[0,.850,.012,.0445,.047],[0,.888,.006,.036,.040],[0,.905,.004,.008,.010]],{n:28,m:8}));
 add(m.skin,tube([[0,.846,.056,.0035,.004],[0,.828,.0625,.0050,.0055],[0,.822,.059,.0060,.0045]],{n:12,m:5}));add(m.lip,egg(.0105,.0030,.004,0,.8050,.0575));add(m.lip,egg(.0085,.0030,.004,0,.8010,.0560));
 for(const s of [-1,1]){add(m.skin,egg(.0095,.0058,.0055,s*.0175,.8385,.0530,.25));{const g=new T.TorusGeometry(.0098,.0010,6,16,Math.PI*.86);g.rotateZ(Math.PI*1.07);g.scale(1,.55,1);g.translate(s*.0175,.8385,.0590);add(m.hair,g)}{const g=new T.TorusGeometry(.0135,.0011,6,14,Math.PI*.62);g.rotateZ(Math.PI*.19);g.scale(1,.5,1);g.translate(s*.0178,.8480,.0550);add(m.hair,g)}
  add(m.hair,tube([[s*.012,.897,.026,.018,.014],[s*.036,.872,.030,.014,.017],[s*.043,.830,.022,.010,.018],[s*.045,.775,.020,.012,.014],[s*.050,.720,.026,.006,.006]],{n:14,m:7}));
  // Sleeves and hands, palm to palm.
  add(m.robe,tube([[s*.088,.690,.004,.034,.036],[s*.108,.610,.034,.037,.038],[s*.082,.572,.082,.036,.036],[s*.036,.606,.112,.029,.031]],{n:24,m:8,fold:(a,u)=>1+.05*u*Math.sin(a*6)}));
  add(m.skin,tube([[s*.030,.608,.113,.013,.013],[s*.012,.636,.121,.0085,.014],[s*.0065,.672,.124,.0062,.0135],[s*.0040,.704,.121,.0040,.0085],[s*.0036,.716,.119,.0018,.003]],{n:14,m:6}))}
 // Mantle: from the head down the back, open in front, with a golden border.
 {const rows=[[.918,.018,.024,-.004],[.905,.046,.052,-.002],[.870,.060,.064,-.002],[.815,.064,.064,-.008],[.755,.082,.066,-.012],[.700,.122,.080,-.010],[.60,.150,.098,-.006],[.45,.168,.118,-.004],[.28,.192,.142,-.004],[.12,.218,.166,-.004],[.05,.228,.176,-.004]],seg=66,pos=[],idx=[],edge=[[],[]],R=48,curve=new T.CatmullRomCurve3(rows.map(r=>V(r[1],r[0],r[2]))),shift=k=>{const f=k*(rows.length-1),i=Math.min(rows.length-2,Math.floor(f));return rows[i][3]+(rows[i+1][3]-rows[i][3])*(f-i)};
  for(let j=0;j<=R;j++){const u=j/R,q=curve.getPoint(u),open=u<.12?.60:.60+.32*Math.min(1,(u-.12)/.3)-.18*Math.max(0,(u-.55)/.45);
   for(let i=0;i<=seg;i++){const a=open+(Math.PI*2-2*open)*i/seg,f=1+.050*Math.max(0,u-.30)*1.4*Math.sin(a*15+u*2),x=Math.sin(a)*q.x*f,z=Math.cos(a)*q.z*f+shift(u);pos.push(x,q.y,z);if(i===0||i===seg)edge[i?1:0].push(V(x,q.y,z))}}
  for(let j=0;j<R;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,c=a+seg+1;idx.push(a,c,a+1,a+1,c,c+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();add(m.mantle,g);for(const e of edge)add(m.gold,new T.TubeGeometry(new T.CatmullRomCurve3(e.filter((_,i)=>i%3===0||i===e.length-1)),70,.0036,8))}
 // Crown with its small cross, and twelve stars.
 {const y=.905,g=new T.CylinderGeometry(.050,.043,.026,34,1,true);g.translate(0,y+.013,-.001);add(m.gold,g);for(const k of [y,y+.026]){const t=new T.TorusGeometry(k===y?.043:.050,.0032,8,36);t.rotateX(Math.PI/2);t.translate(0,k,-.001);add(m.gold,t)}
  for(let i=0;i<8;i++){const a=i/8*6.283;add(m.gold,egg(.0058,.0095,.0058,Math.sin(a)*.050,y+.036,Math.cos(a)*.050-.001))}for(const a of [0,Math.PI/2]){const t=new T.TorusGeometry(.047,.0030,8,28,Math.PI);t.rotateY(a);t.translate(0,y+.024,-.001);add(m.gold,t)}
  add(m.gold,egg(.009,.009,.009,0,y+.078,-.001));add(m.gold,cross(.042,.0032,.004,1).translate(0,y+.084,-.003));
  const halo=new T.TorusGeometry(.128,.0022,8,64);halo.translate(0,.862,-.066);add(m.gold,halo);for(let i=0;i<12;i++){const a=i/12*6.283+.13,s=new T.Shape();for(let k=0;k<10;k++){const r=k%2?.0052:.0125,t=k/10*6.283+Math.PI/2;k?s.lineTo(Math.cos(t)*r,Math.sin(t)*r):s.moveTo(Math.cos(t)*r,Math.sin(t)*r)}const g=new T.ExtrudeGeometry(s,{depth:.003,bevelEnabled:false});g.translate(Math.cos(a)*.128,.862+Math.sin(a)*.128,-.067);add(m.gold,g)}}
 return b.done();
}
export function faithAssets(){
 const m=M(),out={};
 {const b=builder(),H=1.5;b.add(m.wood,cross(H,.042,.045));corpus(b,H*.70,.052);const g=softBox(.15,.075,.012);g.translate(0,H*.88,.060);b.add(plaque(),g);out.Fe_Crucifijo=b.done()}
 {const b=builder();b.add(m.pale,cross(1.15,.050,.075,1).translate(0,0,-.037));for(const [a,c] of [[[-.075,.745,.045],[.075,.865,.045]],[[.075,.745,.045],[-.075,.865,.045]]])b.rod(m.linen,a,c,.013,.013,10);out.Fe_Palo=b.done()}
 {const b=builder();b.add(m.iron,cross(1.05,.026,.030,1).translate(0,0,-.015));for(const [x,y] of [[0,1.07],[-.33,.735],[.33,.735]])b.add(m.iron,egg(.045,.045,.032,x,y,0));const r=new T.TorusGeometry(.115,.011,10,36);r.translate(0,.735,0);b.add(m.iron,r);b.add(m.iron,new T.SphereGeometry(.075,20,14));out.Fe_Hierro=b.done()}
 // What stands on the altar: cloth to the edge, book, candles and flowers.
 {const b=builder();b.add(m.linen,softBox(1.80,.018,.72).translate(0,.010,0));{const g=new T.PlaneGeometry(1.8,.30,72,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.5-(p.getY(i)+.15)/.30+.5;p.setZ(i,.012*k*Math.sin(p.getX(i)*31));p.setY(i,p.getY(i)-(k>.97?.014*Math.abs(Math.sin(p.getX(i)*16)):0))}g.computeVertexNormals();g.translate(0,-.132,.364);const mm=m.linen.clone();mm.side=T.DoubleSide;b.add(mm,g)}
  for(const s of [-1,1]){candle(b,s*.68,.02,0,.24);candle(b,s*.54,.02,.05,.17)}{const g=tube([[-.13,.045,.02,.11,.014],[0,.030,.02,.12,.012],[.13,.045,.02,.11,.014]],{n:12});g.scale(.8,1,1);b.add(m.linen,g)}b.add(m.red,softBox(.27,.014,.20).translate(0,.026,.02));
  b.add(m.gold,new T.CylinderGeometry(.036,.012,.055,22).translate(-.32,.115,.02));b.add(m.gold,new T.CylinderGeometry(.009,.030,.065,18).translate(-.32,.052,.02));out.Fe_Mesa=b.done()}
 {const b=builder(),v=[[.001,0],[.075,0],[.115,.10],[.120,.18],[.070,.27],[.062,.31],[.080,.33]].map(p=>new T.Vector2(...p));const q=m.clay.clone();q.side=T.DoubleSide;b.add(q,new T.LatheGeometry(v,30));flowers(b,0,.29,0,1.5,0);flowers(b,0,.27,0,1.3,1.3);out.Fe_Flores=b.done()}
 // Bell gable of the country chapel, from the ridge upwards.
 {const b=builder(),L=m.lime;for(const s of [-1,1])b.box(L,.34,1.35,.42,s*.55,.675,0);b.box(L,1.72,.16,.50,0,-.04,0);{const s=new T.Shape();s.moveTo(-.86,1.35);s.lineTo(.86,1.35);s.lineTo(.86,1.46);s.quadraticCurveTo(.40,1.52,.20,1.86);s.lineTo(-.20,1.86);s.quadraticCurveTo(-.40,1.52,-.86,1.46);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.42,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:14});g.translate(0,0,-.21);b.add(L,g)}
  b.rod(m.wood,[-.45,1.24,0],[.45,1.24,0],.035,.035,12);{const v=[[.001,.42],[.06,.42],[.115,.37],[.135,.24],[.165,.10],[.215,.01],[.222,0],[.205,.004],[.150,.10],[.120,.24],[.10,.35]].map(p=>new T.Vector2(...p));const q=m.bronze.clone();q.side=T.DoubleSide;b.add(q,new T.LatheGeometry(v,36).translate(0,.76,0))}b.add(m.iron,egg(.035,.045,.035,0,.755,0));b.rod(m.iron,[0,.76,0],[0,1.15,0],.010);b.rod(m.pale,[.03,.74,.02],[.06,-.55,.32],.007,.007,6);
  const c=out.Fe_Hierro.clone(true);c.traverse(o=>{if(o.isMesh)b.add(o.material,o.geometry.clone().translate(0,1.90,0))});out.Fe_Espadana=b.done()}
 // The shrine: field stone laid by hand, sky-blue niche, candles and ribbons.
 {const b=builder(),st=[m.stoneA,m.stoneB,m.stoneC];let s=31;const r=()=>(s=s*16807%2147483647)/2147483647,rock=(x,y,z,k=1)=>b.lump(st[Math.floor(r()*3)],(.36+r()*.12)*k,(.27+r()*.08)*k,(.38+r()*.12)*k,x,y,z,r()*9,.07,3,r()*3);
  for(let l=0;l<4;l++){const z=-1.32+l*.30;for(const e of [-1,1])for(let i=0;i<5;i++)rock(e*(1.18+.05*r()),.13+i*.25,z);for(let i=0;i<=12;i++){const a=i/12*Math.PI;rock(Math.cos(a)*1.18,1.30+Math.sin(a)*1.10,z)}}
  for(let i=0;i<78;i++){const x=(i%9-4)*.31+(Math.floor(i/9)%2?.12:0),y=.14+Math.floor(i/9)*.27;if(Math.hypot(x/1.3,Math.max(0,y-1.25)/1.25)<1)rock(x,y,-1.56,1.05)}
  // Second ring outside, so that it reads as a mound and not as a hoop.
  for(let l=0;l<3;l++){const z=-1.30+l*.34;for(const e of [-1,1])for(let i=0;i<3-l;i++)rock(e*(1.50+.10*r()),.13+i*.24,z,1.1)}
  {const g=new T.SphereGeometry(1,40,20,0,Math.PI,0,Math.PI/2);g.rotateY(Math.PI);g.scale(1.02,1.02,.92);g.translate(0,1.28,-.32);b.add(m.sky,g);const w=new T.CylinderGeometry(1.02,1.02,1.0,40,1,true,Math.PI/2,Math.PI);w.scale(1,1,.90);w.translate(0,.80,-.32);b.add(m.sky,w)}
  b.box(m.lime,1.86,.10,1.0,0,.72,-.60);for(let i=0;i<5;i++)for(let k=0;k<2;k++)rock((i-2)*.38,.15+k*.29,-.14,1.02);b.box(m.lime,.62,.16,.56,0,.84,-.72);
  for(const [x,z,h] of [[-.72,-.32,.18],[-.60,-.24,.11],[-.48,-.30,.15],[.70,-.30,.14],[.58,-.24,.19],[.46,-.32,.10]])candle(b,x,.77,z,h);
  const pot=x=>{const v=[[.001,0],[.06,0],[.085,.10],[.075,.15]].map(p=>new T.Vector2(...p)),q=m.clay;b.add(q,new T.LatheGeometry(v,24).translate(x,.77,-.62));flowers(b,x,.90,-.62,1.15,x*3+4);};pot(-.62);pot(.62);flowers(b,-.95,.02,.24,1.6,2);flowers(b,.98,.02,.20,1.5,5);
  // Ribbons left by those who asked for something.
  for(let i=0;i<9;i++){const x=-1.02+i*.05+(i>4?1.70:0),y=1.62+.05*Math.sin(i*2),l=.42+.16*Math.sin(i*1.9),g=new T.PlaneGeometry(.035,l,2,12),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,.018*Math.sin(p.getY(k)*13+i));g.computeVertexNormals();g.translate(x,y-l/2,-.18);b.add([m.ribbon,m.linen,m.ribbon,m.yellow][i%4],g)}
  // Kneeler.
  b.box(m.wood,1.2,.055,.30,0,.20,1.15);for(const e of [-1,1]){b.box(m.wood,.06,.19,.30,e*.55,.095,1.15);b.box(m.wood,.055,.74,.055,e*.55,.40,.96)}b.box(m.wood,1.25,.045,.17,0,.78,.95,.12);
  const c=out.Fe_Hierro.clone(true);c.traverse(o=>{if(o.isMesh)b.add(o.material,o.geometry.clone().scale(.72,.72,.72).translate(0,2.52,-.85))});out.Fe_Gruta=b.done()}
 return out;
}
