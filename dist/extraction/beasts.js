// The wild animals up close: one skin over bones for each, with coarse hair
// standing off it, feathers or horn plates. fauna-props.js moves them.
import * as T from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {loft,ball,fix} from './hound.js?v=153';
const C=h=>new T.Color(h),mix=(a,b,k)=>a.clone().lerp(b,Math.max(0,Math.min(1,k))),step=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},DARK=C(0x0c0a09);
let seed=17;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
// ---- Skins
const strokes=canvas(256,256,(g,w,h)=>{g.fillStyle='#dcd8d0';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const x=r()*w,y=r()*h,l=6+r()*13;g.strokeStyle=r()>.5?'rgba(255,252,244,.30)':'rgba(34,22,14,.27)';g.lineWidth=.7+r()*.9;for(const d of [0,h]){g.beginPath();g.moveTo(x,y-d+h*0);g.lineTo(x+(r()-.5)*5,y-d+l);g.stroke()}}});strokes.colorSpace=T.SRGBColorSpace;
// Height of every hair: a shell shows only the ones that reach it.
const hairs=canvas(128,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=Math.pow(r(),.8)*255;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}g.putImageData(d,0,0)});
const plates=canvas(256,256,(g,w,h)=>{g.fillStyle='#8c8c84';g.fillRect(0,0,w,h);const n=11,q=w/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*q+q/2,y=j*q+q/2,v=150+r()*70|0;const a=g.createRadialGradient(x-q*.12,y-q*.15,1,x,y,q*.62);a.addColorStop(0,`rgb(${v+30},${v+30},${v+20})`);a.addColorStop(.7,`rgb(${v-10},${v-10},${v-16})`);a.addColorStop(1,'#3a3a34');g.fillStyle=a;g.beginPath();g.roundRect(i*q+.8,j*q+.8,q-1.6,q-1.6,q*.28);g.fill()}});plates.colorSpace=T.SRGBColorSpace;
const std=(o)=>new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide,...o});
const furSkin=std({map:strokes,bumpMap:strokes,bumpScale:1.2}),scaleSkin=std({map:plates,bumpMap:plates,bumpScale:3,roughness:.62}),bare=std({roughness:.7});
export const SHELLS=9;
const shells=Array.from({length:SHELLS},(_,i)=>{const k=(i+1)/SHELLS,m=std({map:strokes});m.onBeforeCompile=s=>{s.uniforms.uK={value:k};s.uniforms.hairs={value:hairs};
 s.vertexShader='uniform float uK;attribute float hair;varying float vHair;varying vec2 vH;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHair=hair;vH=uv*vec2(4.2,4.2);{float q=hair*uK;transformed+=objectNormal*q+vec3(0.,-.30,.62)*q*uK;}');
 s.fragmentShader='uniform float uK;uniform sampler2D hairs;varying float vHair;varying vec2 vH;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(vHair<.0015||texture2D(hairs,vH).r<uK*.93+.05)discard;diffuseColor.rgb*=.62+.62*uK;')};m.customProgramCacheKey=()=>'pelo';return m});
const keep=g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','color','uv','skinIndex','skinWeight'].includes(k))g.deleteAttribute(k);return g};
const weld=(parts,hair)=>{const g=mergeGeometries(parts.map(keep)),p=g.attributes.position,n=p.count,h=new Float32Array(n);if(hair)for(let i=0;i<n;i++)h[i]=hair(p.getX(i),p.getY(i),p.getZ(i),g.attributes.color.getX(i));g.setAttribute('hair',new T.BufferAttribute(h,1));return g};
const tube=(c,b,pts,r0,r1,n=7,seg=14)=>{const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(curve,seg,1,n,false),p=g.attributes.position,o=new T.Vector3();for(let i=0;i<=seg;i++){curve.getPointAt(i/seg,o);const q=r0+(r1-r0)*i/seg;for(let j=0;j<=n;j++){const k=i*(n+1)+j;p.setXYZ(k,o.x+(p.getX(k)-o.x)*q,o.y+(p.getY(k)-o.y)*q,o.z+(p.getZ(k)-o.z)*q)}}g.computeVertexNormals();return fix(g,c,b)};
// A cupped ear: long axis up before turning; its two faces differ.
const ear=(out,inn,b,s,at,w,l,{ry=.5,rz=.4,rx=0}={})=>[[1,out,.004],[.80,inn,-.005]].map(([k,c,dz])=>{const p=[],id=[],uv=[],R=8,Q=6;for(let i=0;i<=R;i++)for(let j=0;j<=Q;j++){const t=i/R,v=(j/Q-.5)*2,e=w*k*Math.sin(Math.PI*Math.min(1,.18+t*.82))**.75;p.push(v*e,t*l*(.5+k/2),-.35*w*(1-v*v)*-1*(1-t*.6)+dz);uv.push(j/Q,t)}for(let i=0;i<R;i++)for(let j=0;j<Q;j++){const a=i*(Q+1)+j;id.push(a,a+1,a+Q+1,a+1,a+Q+2,a+Q+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();g.rotateX(rx);g.rotateY(-s*ry);g.rotateZ(-s*rz);g.translate(...at);return fix(g,c,b)});
const eye=(b,s,x,y,z,q,rim)=>[ball(rim,b,s*x*.97,y,z,q*1.45,q*1.25,q*1.6),ball(DARK,b,s*(x+q*.45),y,z-q*.1,q),ball(C(0xe8e4da),b,s*(x+q*1.22),y+q*.42,z-q*.42,q*.17)];
// ---- Four-legged: heights of the joints, and the dog's proportions between.
const FK=[0,.075,.30,.50,.64],BK=[0,.040,.165,.315,.51,.645];
const re=(k,v,y)=>{let i=0;while(i<k.length-2&&y>k[i+1])i++;return v[i]+(v[i+1]-v[i])*(y-k[i])/(k[i+1]-k[i])};
function legs(parts,bones,o,coat,hoof){
 const F=[0,...o.front],B=[0,...o.back],wide=(y,top)=>o.low+(o.thick-o.low)*step(top*.42,top*.95,y);
 for(const s of [-1,1]){
  const x=s*o.x,z=o.fz,b=bones.length,Y=y=>re(FK,F,y),dz=o.dz||1;bones.push(['f'+s,0,[x,F[3],z]],['f2'+s,b,[x,F[2],z+.04*dz]],['f3'+s,b+1,[x,F[1],z+.03*dz]]);
  const ring=(X,y,Z,w,h)=>({c:[X,Y(y),z+Z*dz],w:w*wide(Y(y),F[4]),h:h*wide(Y(y),F[4]),tilt:1.57});
  parts.push(loft([ring(x*.62,.640,.03,.030,.045),ring(x*.86,.575,.015,.052,.080),ring(x*1.02,.490,.010,.055,.078),ring(x,.390,.027,.043,.055),ring(x,.305,.039,.034,.040),ring(x,.215,.035,.0255,.029),ring(x,.125,.032,.0225,.0245),ring(x,.075,.029,.0255,.028),ring(x,.045,.020,.026,.031),ring(x,.020,.012,.026,.033)],coat,(u,X,y)=>y>(F[2]+F[3])/2?[0,b,step(F[4]*.97,F[3]*.93,y)]:y>(F[1]+F[2])/2?[b,b+1,step(F[2]*1.14,F[2]*.86,y)]:[b+1,b+2,step(F[1]*1.4,F[1]*.7,y)],{n:14,smooth:2}));foot(parts,x,z+.012*dz,b+2,o,hoof);
 }
 for(const s of [-1,1]){
  const x=s*o.x*(o.hind||1),z=o.bz,b=bones.length,Y=y=>re(BK,B,y),dz=o.dz||1;bones.push(['h'+s,0,[x,B[4],z]],['h2'+s,b,[x,B[3],z-.055*dz]],['h3'+s,b+1,[x,B[2],z+.050*dz]],['h4'+s,b+2,[x,B[1],z+.035*dz]]);
  const ring=(X,y,Z,w,h)=>({c:[X,Y(y),z+Z*dz],w:w*wide(Y(y),B[5]),h:h*wide(Y(y),B[5]),tilt:1.57});
  parts.push(loft([ring(x*.62,.645,.035,.032,.052),ring(x*.90,.575,.025,.058,.096),ring(x*1.05,.490,.0,.064,.106),ring(x*1.02,.400,-.032,.052,.080),ring(x,.320,-.050,.038,.050),ring(x,.245,-.008,.028,.035),ring(x,.185,.038,.022,.028),ring(x,.160,.052,.0225,.029),ring(x,.105,.046,.020,.0225),ring(x,.055,.036,.024,.027),ring(x,.022,.022,.025,.032)],coat,(u,X,y)=>y>(B[3]+B[4])/2?[0,b,step(B[5]*.96,B[4]*.93,y)]:y>(B[2]+B[3])/2?[b,b+1,step(B[3]*1.15,B[3]*.86,y)]:y>(B[1]+B[2])/2?[b+1,b+2,step(B[2]*1.18,B[2]*.84,y)]:[b+2,b+3,step(B[1]*1.6,B[1]*.8,y)],{n:14,smooth:2}));foot(parts,x,z+.022*dz,b+3,o,hoof);
 }
}
function foot(parts,x,z,b,o,c){
 const k=o.foot||1;if(o.toes){for(const t of [-1.3,-.45,.45,1.3])parts.push(ball(c,b,x+t*.021*k,.018*k,z-(.045-.012*Math.abs(t))*k,.014*k,.017*k,.034*k),ball(DARK,b,x+t*.021*k,.012*k,z-(.078-.014*Math.abs(t))*k,.009*k,.010*k,.016*k));return}
 // Cloven hoof: two tapering halves and the dew claws behind.
 for(const s of [-1,1]){const g=new T.CylinderGeometry(.016*k,.0215*k,.058*k,10,2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/(.058*k)+.5;p.setZ(i,p.getZ(i)*1.55-(1-y)*.018*k)}g.computeVertexNormals();g.translate(x+s*.0165*k,.028*k,z-.008*k);parts.push(fix(g,c,b),ball(c,b,x+s*.014*k,.075*k,z+.034*k,.0075*k,.012*k,.009*k))}
}
const noise=(x,y,z)=>.5+.22*Math.sin(x*23+z*17)+.17*Math.sin(y*31-z*13+2)+.11*Math.sin(z*47+x*39);
const makers={
 // Barrel body, no tail to speak of and a deep square muzzle.
 carpincho(){
  const FUR=C(0xa38a68),RED=C(0xac8457),DK=C(0x6f5b45),PALE=C(0xcdb994),SNOUT=C(0x4a3b2f),bones=[['body',-1,[0,0,0]],['neck',0,[0,.43,-.36]],['head',1,[0,.49,-.52]],['tail',0,[0,.38,.56]]],parts=[];
  const coat=(u,s,x,y,z)=>mix(mix(mix(FUR,RED,noise(x,y,z)*.9),DK,step(.45,.60,y)*.45+step(.16,.05,y)*.9),PALE,step(.30,.20,y)*step(.13,.2,y)*.6);
  parts.push(loft([{c:[0,.36,.575],w:.04,h:.05},{c:[0,.365,.55],w:.115,up:.12,down:.13},{c:[0,.38,.45],w:.185,up:.19,down:.20},{c:[0,.39,.27],w:.218,up:.215,down:.225},{c:[0,.39,.05],w:.224,up:.212,down:.235},{c:[0,.39,-.16],w:.210,up:.205,down:.225},{c:[0,.41,-.33],w:.180,up:.190,down:.200,tilt:.15},{c:[0,.445,-.45],w:.152,up:.168,down:.178,tilt:.25},{c:[0,.475,-.55],w:.130,up:.142,down:.155,tilt:.2},{c:[0,.49,-.62],w:.105,up:.11,down:.13}],coat,(u,x,y,z)=>z>-.45?[0,1,step(-.24,-.44,z)]:[1,2,step(-.46,-.60,z)],{n:30,smooth:3}));
  const M=(u,s,x,y,z)=>mix(mix(mix(FUR,RED,noise(x,y,z)),PALE,step(.0,-.8,s)*.35),SNOUT,step(-.78,-.90,z)*.85+step(.2,.9,s)*step(-.66,-.80,z)*.45);
  parts.push(loft([{c:[0,.505,-.50],w:.09,h:.10},{c:[0,.515,-.57],w:.117,up:.108,down:.128,sq:.86},{c:[0,.522,-.67],w:.106,up:.102,down:.128,sq:.76},{c:[0,.518,-.77],w:.092,up:.095,down:.120,sq:.70},{c:[0,.510,-.855],w:.086,up:.092,down:.106,sq:.66},{c:[0,.505,-.895],w:.074,up:.080,down:.086,sq:.70},{c:[0,.503,-.912],w:.045,up:.048,down:.050,sq:.8},{c:[0,.503,-.916],w:.01,h:.012}],M,()=>[2,2,0],{n:26,smooth:3}));
  for(const s of [-1,1]){parts.push(...eye(2,s,.098,.590,-.665,.0135,DK),...ear(DK,C(0x5d4632),2,s,[s*.078,.598,-.555],.030,.055,{ry:1.1,rz:.55,rx:.25}),ball(DARK,2,s*.034,.560,-.902,.016,.011,.010));parts.push(tube(DARK,2,[[s*.004,.452,-.908],[s*.045,.446,-.885],[s*.080,.440,-.83],[s*.093,.452,-.76]],.004,.0025,6,10))}
  parts.push(tube(DARK,2,[[0,.535,-.914],[0,.49,-.917],[0,.455,-.910]],.0045,.004,6,6));
  legs(parts,bones,{front:[.045,.17,.30,.40],back:[.035,.125,.235,.33,.42],x:.125,hind:1.05,fz:-.27,bz:.33,thick:1.5,low:1.25,dz:.9,toes:true,foot:1.35},(u,s,x,y,z)=>coat(u,s,x,y,z),C(0x2b211a));
  return {geo:weld(parts,(x,y,z,c)=>z<-.80?.004:z<-.60?.013:y<.13?.004:y<.22?.014:.030),bones,skin:furSkin,shells:true,lie:.21,graze:[-.62,-.55],pace:7.4};
 },
 // Grizzled bristles, a pale collar, high shoulders and a disc of a nose.
 chancho(){
  const GR=C(0x7d766b),BK=C(0x3a3530),WH=C(0xefe6d2),TAN=C(0x9c8b72),bones=[['body',-1,[0,0,0]],['neck',0,[0,.44,-.30]],['head',1,[0,.455,-.44]],['tail',0,[0,.42,.46]]],parts=[];
  const coat=(u,s,x,y,z)=>{const col=1-Math.min(1,Math.abs(z+.30+.35*(y-.40))/.045);return mix(mix(mix(GR,TAN,noise(x,y,z)*.7),BK,step(.50,.60,y)*.85+step(.22,.08,y)*.9),WH,step(.0,.5,col)*step(.60,.52,y)*.8)};
  parts.push(loft([{c:[0,.42,.49],w:.03,h:.035},{c:[0,.42,.465],w:.085,up:.095,down:.105},{c:[0,.415,.36],w:.132,up:.150,down:.150},{c:[0,.41,.17],w:.152,up:.165,down:.175},{c:[0,.42,-.05],w:.162,up:.188,down:.188},{c:[0,.44,-.22],w:.158,up:.200,down:.200},{c:[0,.45,-.35],w:.136,up:.180,down:.180,tilt:.05},{c:[0,.452,-.45],w:.112,up:.142,down:.146},{c:[0,.445,-.53],w:.090,up:.10,down:.11}],coat,(u,x,y,z)=>z>-.38?[0,1,step(-.18,-.36,z)]:[1,2,step(-.38,-.50,z)],{n:28,smooth:3}));
  const M=(u,s,x,y,z)=>mix(mix(mix(GR,TAN,noise(x,y,z)),BK,step(.2,.9,s)*.6),C(0x5a4640),step(-.835,-.850,z));
  parts.push(loft([{c:[0,.452,-.42],w:.085,h:.095},{c:[0,.448,-.50],w:.103,up:.102,down:.108},{c:[0,.435,-.58],w:.086,up:.082,down:.092,sq:.9},{c:[0,.412,-.68],w:.060,up:.056,down:.062,sq:.88},{c:[0,.392,-.77],w:.048,up:.045,down:.046,sq:.9},{c:[0,.384,-.825],w:.044,up:.043,down:.040},{c:[0,.384,-.840],w:.049,up:.048,down:.044},{c:[0,.384,-.856],w:.049,up:.048,down:.044},{c:[0,.384,-.861],w:.012,h:.012}],M,()=>[2,2,0],{n:24,smooth:3}));
  for(const s of [-1,1]){parts.push(...eye(2,s,.080,.485,-.585,.0105,BK),...ear(BK,C(0x6f5f52),2,s,[s*.068,.520,-.475],.034,.088,{ry:.9,rz:.35,rx:.15}),ball(DARK,2,s*.018,.386,-.860,.009,.013,.006));
   parts.push(tube(C(0xe2d8be),2,[[s*.040,.362,-.735],[s*.060,.372,-.752],[s*.066,.398,-.762]],.0085,.002,7,8),tube(DARK,2,[[s*.030,.350,-.82],[s*.046,.356,-.74],[s*.064,.380,-.65]],.0035,.002,6,8))}
  parts.push(tube(BK,3,[[0,.44,.475],[0,.41,.51],[0,.36,.515]],.012,.004));
  legs(parts,bones,{front:[.05,.20,.33,.44],back:[.042,.165,.275,.37,.46],x:.088,fz:-.21,bz:.32,thick:1.05,low:.72,dz:.85,foot:.80},(u,s,x,y,z)=>mix(coat(u,s,x,y,z),BK,step(.26,.10,y)),DARK);
  for(const g of parts){const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),y=p.getY(i);if(z<-.55&&y>.3){const k=step(-.55,-.80,z);p.setXYZ(i,p.getX(i)*(1+.16*k),y+(y-.40)*.12*k,-.55+(z+.55)*.66)}}}
  return {geo:weld(parts,(x,y,z)=>z<-.62?.006:z<-.52?.016:y<.16?.004:y<.26?.014:.026+.034*step(.50,.62,y)),bones,skin:furSkin,shells:true,lie:.16,graze:[-.50,-.35],pace:7.6};
 },
 // Marsh deer: russet, black stockings, wide pale ears; the male has antlers.
 ciervo(male=true){
  const RED=C(0xba8252),LT=C(0xdcb88c),BK=C(0x241d1a),WH=C(0xe6dccb),bones=[['body',-1,[0,0,0]],['neck',0,[0,.95,-.46]],['head',1,[0,1.345,-.79]],['tail',0,[0,.93,.60]]],parts=[];
  const coat=(u,s,x,y,z)=>mix(mix(mix(RED,C(0xa06c40),noise(x,y,z)*.8),LT,step(.80,.68,y)*step(.62,.70,y)*.8+step(-.52,-.62,z)*step(.2,-.7,s)*.6),BK,step(.50,.40,y)*.97);
  parts.push(loft([{c:[0,.90,.63],w:.03,h:.04},{c:[0,.895,.595],w:.095,up:.095,down:.125},{c:[0,.88,.47],w:.160,up:.160,down:.185},{c:[0,.865,.27],w:.166,up:.152,down:.165},{c:[0,.855,.02],w:.182,up:.155,down:.195},{c:[0,.855,-.22],w:.176,up:.172,down:.220},{c:[0,.88,-.40],w:.150,up:.180,down:.225,tilt:.2},{c:[0,.955,-.525],w:.112,up:.145,down:.170,tilt:.62},{c:[0,1.07,-.625],w:.084,up:.108,down:.125,tilt:.85},{c:[0,1.20,-.705],w:.070,up:.090,down:.098,tilt:.92},{c:[0,1.30,-.765],w:.064,up:.080,down:.085,tilt:.75},{c:[0,1.35,-.81],w:.055,up:.055,down:.065,tilt:.3}],coat,(u,x,y,z)=>y<1.2||z>-.55?[0,1,step(-.34,-.56,z)]:[1,2,step(1.24,1.34,y)],{n:28,smooth:3}));
  const M=(u,s,x,y,z)=>mix(mix(mix(RED,LT,.25-s*.35),BK,step(-1.09,-1.13,z)*.95+step(.72,.98,s)*step(-.92,-.99,z)*.5),WH,Math.max(step(-.35,-.8,s)*.75,(1-step(.02,.036,Math.hypot(y-1.378,z+.915)))*.75,step(-1.035,-1.06,z)*step(-1.11,-1.085,z)*.85));
  parts.push(loft([{c:[0,1.345,-.775],w:.045,h:.05},{c:[0,1.362,-.83],w:.072,up:.066,down:.072},{c:[0,1.358,-.90],w:.072,up:.062,down:.080},{c:[0,1.338,-.98],w:.056,up:.050,down:.068,sq:.93},{c:[0,1.314,-1.06],w:.042,up:.040,down:.050,sq:.9},{c:[0,1.298,-1.12],w:.038,up:.037,down:.042,sq:.88},{c:[0,1.292,-1.152],w:.032,up:.031,down:.034},{c:[0,1.291,-1.166],w:.010,h:.010}],M,()=>[2,2,0],{n:24,smooth:3}));
  for(const s of [-1,1]){parts.push(...eye(2,s,.066,1.380,-.912,.0135,BK),...ear(mix(RED,BK,.25),WH,2,s,[s*.058,1.405,-.815],.055,.205,{ry:.55,rz:.98,rx:.12}),ball(DARK,2,s*.018,1.305,-1.160,.009,.007,.007),tube(DARK,2,[[s*.006,1.268,-1.158],[s*.030,1.272,-1.125],[s*.040,1.285,-1.075]],.003,.002,6,8));
   if(male){const H=C(0x7b6245),TIP=C(0xd6c5a0),q=[s*.034,1.415,-.84],P=(x,y,z)=>[s*x,y,z],lim=(a,r0,r1)=>parts.push(tube(H,2,a,r0,r1,8,16)),tip=p=>parts.push(ball(TIP,2,...p,.007,.013,.007));
    lim([q,P(.075,1.52,-.80),P(.150,1.66,-.76),P(.170,1.78,-.80)],.019,.012);lim([P(.085,1.54,-.80),P(.105,1.60,-.92),P(.100,1.69,-1.00)],.013,.005);tip(P(.100,1.69,-1.00));
    lim([P(.170,1.76,-.79),P(.160,1.88,-.88),P(.135,1.97,-.92)],.012,.005);tip(P(.135,1.97,-.92));lim([P(.168,1.75,-.79),P(.225,1.87,-.74),P(.235,1.99,-.74)],.012,.005);tip(P(.235,1.99,-.74));lim([P(.215,1.86,-.745),P(.275,1.93,-.78)],.009,.004);parts.push(ball(H,2,...q,.024,.014,.024))}}
  parts.push(loft([{c:[0,.945,.585],w:.022,h:.026},{c:[0,.905,.635],w:.034,h:.030,tilt:-.9},{c:[0,.83,.660],w:.030,h:.026,tilt:-1.3},{c:[0,.765,.665],w:.010,h:.010,tilt:-1.4}],(u,s)=>s<0?WH:mix(RED,BK,u*.6),u=>[0,3,step(0,.25,u)],{n:12,smooth:2}));
  legs(parts,bones,{front:[.10,.43,.74,.93],back:[.10,.41,.66,.84,.98],x:.105,fz:-.32,bz:.44,thick:1.55,low:.80,dz:1.5,foot:1.02},coat,DARK);
  return {geo:weld(parts,(x,y,z)=>y>1.42||z<-1.0?0:y<.5?.003:y<.7?.007:z<-.5?.013:.010),bones,skin:furSkin,shells:true,lie:.17,graze:[-1.45,-.50],pace:4.6};
 }
};
// Feathers: a painted vane, hung in rows that fall over one another.
const vane=canvas(64,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<620;i++){const t=i/620,y=h*(.03+.95*t),e=w*.47*Math.pow(Math.sin(Math.PI*Math.min(.99,.10+t*.86)),.6);for(const s of [-1,1]){const v=170+r()*80|0;g.strokeStyle=`rgba(${v},${v},${v-6},.95)`;g.lineWidth=1.1;g.beginPath();g.moveTo(w/2,y-9);g.quadraticCurveTo(w/2+s*e*.55,y-2,w/2+s*e*(.72+.28*r()),y+10*(1-t));g.stroke()}}g.strokeStyle='#cfc8b8';g.lineWidth=2;g.beginPath();g.moveTo(w/2,h*.02);g.lineTo(w/2,h*.9);g.stroke()});vane.colorSpace=T.SRGBColorSpace;
const featherSkin=std({map:vane,alphaTest:.42,roughness:1});
function feather(c,b,at,l,w,yaw,fall,roll=0,bend=.5){const g=new T.PlaneGeometry(w,l,2,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=.5-p.getY(i)/l,x=p.getX(i);p.setXYZ(i,x,-.18*Math.abs(x)-bend*l*t*t*.5,t*l)}g.computeVertexNormals();g.rotateZ(roll);g.rotateX(fall);g.rotateY(yaw);g.translate(...at);const q=c.clone().multiplyScalar(.82+.34*r());return fix(g,q,b)}
makers.nandu=()=>{
 const GR=C(0xbab3a8),BR=C(0x8c8173),PALE=C(0xe9e3d6),BK=C(0x3a332e),LEG=C(0xb5aa94),bones=[['body',-1,[0,0,0]],['neck',0,[0,1.10,-.30]],['neck2',1,[0,1.42,-.44]],['head',2,[0,1.735,-.43]]],parts=[],plume=[];
 const coat=(u,s,x,y,z)=>mix(mix(GR,BR,step(-.1,.8,s)*.8),PALE,step(-.1,-.8,s)*.8),neck=(u,s,x,y,z)=>mix(mix(PALE,GR,.35+.4*s),BK,step(1.24,1.12,y)*.9);
 parts.push(loft([{c:[0,1.0,.46],w:.04,h:.05},{c:[0,1.0,.40],w:.13,up:.13,down:.14},{c:[0,1.0,.22],w:.205,up:.185,down:.205},{c:[0,.995,.0],w:.215,up:.195,down:.220},{c:[0,1.01,-.18],w:.170,up:.165,down:.185},{c:[0,1.06,-.29],w:.110,up:.115,down:.130,tilt:.5},{c:[0,1.15,-.36],w:.068,up:.075,down:.080,tilt:1.0},{c:[0,1.27,-.41],w:.048,h:.052,tilt:1.25},{c:[0,1.42,-.445],w:.038,h:.040,tilt:1.45},{c:[0,1.58,-.44],w:.033,h:.034,tilt:1.6},{c:[0,1.70,-.43],w:.032,h:.033,tilt:1.45},{c:[0,1.755,-.45],w:.026,h:.026,tilt:.8}],(u,s,x,y,z)=>y>1.1&&z<-.25?neck(u,s,x,y,z):coat(u,s,x,y,z),(u,x,y,z)=>y<1.30?[0,1,step(-.20,-.36,z)]:y<1.60?[1,2,step(1.34,1.50,y)]:[2,3,step(1.66,1.74,y)],{n:20,smooth:3}));
 parts.push(loft([{c:[0,1.745,-.405],w:.022,h:.024},{c:[0,1.762,-.44],w:.038,up:.036,down:.034},{c:[0,1.764,-.485],w:.038,up:.034,down:.034},{c:[0,1.752,-.53],w:.028,up:.022,down:.024},{c:[0,1.743,-.575],w:.021,up:.013,down:.014},{c:[0,1.737,-.625],w:.015,up:.009,down:.009},{c:[0,1.730,-.648],w:.005,h:.004}],(u,s,x,y,z)=>mix(mix(GR,BR,step(0,.8,s)),C(0x857a66),step(-.525,-.55,z)),()=>[3,3,0],{n:16,smooth:3}));
 for(const s of [-1,1]){parts.push(...eye(3,s,.034,1.772,-.495,.0095,BK),tube(DARK,3,[[s*.002,1.731,-.645],[s*.018,1.735,-.58],[s*.030,1.742,-.525]],.0025,.0015,6,8));
  const b=bones.length,x=s*.115;bones.push(['l'+s,0,[x,.92,.04]],['l2'+s,b,[x,.70,-.02]],['l3'+s,b+1,[x,.38,.075]],['l4'+s,b+2,[x,.055,.03]]);
  const w=(u,X,y)=>y>.80?[0,b,step(.98,.86,y)]:y>.54?[b,b+1,step(.76,.64,y)]:y>.2?[b+1,b+2,step(.43,.33,y)]:[b+2,b+3,step(.09,.04,y)];
  parts.push(loft([{c:[x*.8,.98,.06],w:.07,h:.10,tilt:1.57},{c:[x,.88,.045],w:.085,h:.125,tilt:1.57},{c:[x,.76,.0],w:.066,h:.092,tilt:1.57},{c:[x,.66,-.010],w:.042,h:.052,tilt:1.57},{c:[x,.54,.028],w:.026,h:.031,tilt:1.57},{c:[x,.42,.066],w:.023,h:.027,tilt:1.57},{c:[x,.375,.076],w:.026,h:.030,tilt:1.57},{c:[x,.32,.070],w:.020,h:.023,tilt:1.57},{c:[x,.18,.048],w:.017,h:.021,tilt:1.57},{c:[x,.06,.032],w:.021,h:.025,tilt:1.57},{c:[x,.022,.028],w:.020,h:.024,tilt:1.57}],(u,q,X,y)=>mix(mix(LEG,C(0x6e6350),.5+.5*Math.sin(y*150)),mix(PALE,GR,.5),step(.56,.68,y)),w,{n:14,smooth:2}));
  for(const [a,l] of [[-.42,.105],[0,.150],[.42,.105]]){const X=x+Math.sin(a)*l,Z=.028-Math.cos(a)*l;parts.push(tube(LEG,b+3,[[x,.028,.026],[(x+X)/2,.030,(.028+Z)/2],[X,.012,Z]],.015,.008,8,8),ball(DARK,b+3,X,.010,Z-.012,.006,.006,.014))}
  // Wing: long loose plumes from the shoulder to past the rump.
  for(let j=0;j<5;j++)for(let i=0;i<9;i++){const t=i/8,z=-.17+t*.47,k=Math.sqrt(Math.max(0,1-((z-.05)/.42)**2)),y=1.14-j*.052+.01*r();plume.push(feather(j<1?BR:mix(BR,GR,.3+.5*r()),0,[s*(.10+.115*k+.012*j)*(.98+.04*r()),y,z],.27+.12*t+.04*r(),.095,s*(.16-.10*t),.26+.20*j*.5,-s*(.95+.16*j),.5))}
  for(let i=0;i<12;i++){const a=i*2.4;plume.push(feather(mix(PALE,GR,.5*r()),b,[x+.075*Math.cos(a)*(s*Math.cos(a)>0?1:.6),.93-.018*i,.045+.09*Math.sin(a)],.15,.075,Math.atan2(Math.cos(a),Math.sin(a)),1.15,0,.3))}
 }
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){const a=(i/7-.5)*2.3;plume.push(feather(mix(j%2?GR:BR,PALE,.35*r()+.1*j),0,[Math.sin(a)*(.10+.012*j),1.13-.055*j-.05*Math.abs(a),.26+.055*j],.31,.105,a*.42,.42+.16*j,-a*.7,.6))}
 for(let i=0;i<40;i++){const z=-.20+i/40*.46,q=(r()-.5)*.17;plume.push(feather(mix(BR,GR,r()*.6),0,[q,1.165+.032*Math.sin((z+.2)*6)-q*q*2.2,z],.20,.095,(r()-.5)*.35,.16,-q*3.4,.4))}
 for(let i=0;i<26;i++){const a=i*2.4,t=i/26;plume.push(feather(mix(BK,GR,t<.5?.15:.6),1,[Math.sin(a)*(.075-.028*t),1.12+.15*t,-.33-.06*t+Math.cos(a)*.06],.13,.06,a,1.15,0,.2))}
 return {geo:weld(parts,(x,y,z)=>y>1.2&&y<1.72?.010:y>.7?.012:0),bones,skin:furSkin,shells:true,plume:mergeGeometries(plume.map(keep)),lie:.18,bird:true,graze:[-1.15,-1.05],pace:4.2};
};
makers.yacare=()=>{
 const OL=C(0x7f7c5e),DK=C(0x45453a),YL=C(0xdcd3a8),bones=[['body',-1,[0,0,0]],['neck',0,[0,.20,-.50]],['jaw',1,[0,.185,-.74]],['t1',0,[0,.18,.42]],['t2',3,[0,.17,.70]],['t3',4,[0,.15,.98]],['t4',5,[0,.13,1.24]]],parts=[];
 const band=z=>step(.25,.8,Math.sin(z*17+1)),coat=(u,s,x,y,z)=>mix(mix(mix(OL,C(0x96906f),noise(x,y,z)*.6),DK,band(z)*.65*step(-.35,.1,s)+step(.5,1,s)*.25),YL,step(-.30,-.62,s));
 parts.push(loft([{c:[0,.215,-.72],w:.085,up:.055,down:.07},{c:[0,.21,-.62],w:.125,up:.070,down:.085},{c:[0,.205,-.50],w:.132,up:.080,down:.095},{c:[0,.20,-.36],w:.165,up:.100,down:.115,sq:.92},{c:[0,.20,-.15],w:.215,up:.118,down:.130,sq:.86},{c:[0,.20,.08],w:.228,up:.122,down:.135,sq:.85},{c:[0,.195,.28],w:.195,up:.112,down:.122,sq:.88},{c:[0,.185,.44],w:.140,up:.098,down:.100,sq:.92},{c:[0,.175,.62],w:.105,up:.088,down:.085},{c:[0,.16,.84],w:.075,up:.078,down:.070},{c:[0,.145,1.06],w:.048,up:.066,down:.055},{c:[0,.130,1.28],w:.027,up:.050,down:.040},{c:[0,.118,1.46],w:.012,up:.028,down:.022},{c:[0,.112,1.54],w:.004,h:.006}],coat,(u,x,y,z)=>z<.2?[0,1,step(-.36,-.56,z)]:z<.56?[0,3,step(.30,.54,z)]:z<.84?[3,4,step(.60,.82,z)]:z<1.11?[4,5,step(.88,1.08,z)]:[5,6,step(1.14,1.34,z)],{n:28,smooth:4}));
 // Skull: flat table, eyes and nostrils standing proud; the jaw on its own bone.
 parts.push(loft([{c:[0,.225,-.62],w:.09,up:.05,down:.03},{c:[0,.232,-.70],w:.118,up:.056,down:.040,sq:.8},{c:[0,.228,-.79],w:.106,up:.046,down:.040,sq:.78},{c:[0,.218,-.90],w:.086,up:.030,down:.034,sq:.76},{c:[0,.213,-1.02],w:.074,up:.026,down:.030,sq:.74},{c:[0,.213,-1.11],w:.070,up:.029,down:.030,sq:.78},{c:[0,.212,-1.165],w:.050,up:.025,down:.025},{c:[0,.210,-1.185],w:.015,h:.012}],(u,s,x,y,z)=>mix(mix(OL,DK,.35+.3*noise(x,y,z)),YL,step(-.2,-.8,s)),()=>[1,1,0],{n:24,smooth:3}));
 parts.push(loft([{c:[0,.170,-.66],w:.095,up:.03,down:.045},{c:[0,.168,-.78],w:.104,up:.024,down:.040,sq:.82},{c:[0,.168,-.92],w:.079,up:.018,down:.030,sq:.8},{c:[0,.170,-1.06],w:.064,up:.016,down:.026,sq:.8},{c:[0,.172,-1.145],w:.046,up:.015,down:.022},{c:[0,.173,-1.172],w:.012,h:.010}],(u,s)=>mix(YL,OL,.35+.35*s),()=>[2,2,0],{n:20,smooth:3}));
 const cone=(c,b,x,y,z,q,h,dir=-1)=>{const g=new T.ConeGeometry(q,h,7);if(dir<0)g.rotateX(Math.PI);g.translate(x,y+dir*h/2,z);return fix(g,c,b)},IV=C(0xe5dcc0);
 for(const s of [-1,1]){for(let i=0;i<15;i++){const t=i/14,z=-.80-.355*t,w=.1015-.034*t-(t>.9?.012:0);parts.push(cone(IV,1,s*w,.197,z,.0055+.002*(i%3===1),.022+.012*(i%3===1)));if(i%2)parts.push(cone(IV,2,s*(w-.012),.178,z-.012,.005,.020,1))}
  parts.push(ball(DK,1,s*.058,.282,-.745,.026,.021,.032),ball(C(0xb39a35),1,s*.074,.286,-.752,.014),ball(DARK,1,s*.0835,.287,-.756,.005,.011,.005),ball(DK,1,s*.020,.243,-1.135,.014,.011,.016),ball(DARK,1,s*.021,.252,-1.142,.006,.004,.007));
  // Legs: out from the body, down at the elbow, toes spread.
  for(const [z,q] of [[-.30,1],[.30,1.2]]){const b=bones.length;bones.push(['p'+s+z,0,[s*.17,.18,z]],['p2'+s+z,b,[s*.29,.13,z+.03]]);
   parts.push(loft([{c:[s*.12,.185,z],w:.055*q,h:.055},{c:[s*.20,.175,z+.01],w:.055*q,h:.052},{c:[s*.27,.145,z+.025],w:.042*q,h:.042},{c:[s*.305,.085,z+.01],w:.034*q,h:.032},{c:[s*.315,.030,z-.02],w:.036*q,h:.022},{c:[s*.318,.015,z-.045],w:.02,h:.010}].map(o=>({...o,tilt:0})),(u,S,x,y,z)=>mix(mix(OL,DK,.3+.4*noise(x,y,z)),YL,step(-.4,-.9,S)*.6),(u,x)=>[b,b+1,step(.23,.30,Math.abs(x))],{n:14,smooth:3}));
   for(let i=0;i<5;i++){const a=(i-2)*.36+s*.25,l=.085*q;parts.push(tube(OL,b+1,[[s*.315,.020,z-.03],[s*.315+Math.sin(a)*l*.6,.018,z-.03-Math.cos(a)*l*.6],[s*.315+Math.sin(a)*l,.008,z-.03-Math.cos(a)*l]],.011,.006,6,5),ball(DARK,b+1,s*.315+Math.sin(a)*(l+.008),.008,z-.03-Math.cos(a)*(l+.008),.004,.004,.010))}}
 }
 // Horn plates in rows along the back, joining into one crest on the tail.
 const scute=(b,x,y,z,w,h,l,tilt=0)=>{const g=new T.ConeGeometry(1,1,4,1);g.rotateY(Math.PI/4);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setZ(i,p.getZ(i)+.45)}g.scale(w,h,l);g.rotateZ(tilt);g.translate(x,y+h/2-.004,z);g.computeVertexNormals();return fix(g,mix(DK,OL,.25+.5*r()),b)};
 const top=(z,X)=>{const k=z<.08?step(-.62,-.1,z):1-step(.2,.62,z)*.55,W=.225*k+.02,H=.075+.047*k;return .20+H*Math.sqrt(Math.max(.05,1-(X/W)**2))-(z>.3?(z-.3)*.04:0)};
 for(let i=0;i<17;i++){const z=-.50+i*.062,b=z<-.42?1:z>.42?3:0;for(const X of [-.125,-.075,-.026,.026,.075,.125]){const k=z<-.34||z>.34?.62:1;if(Math.abs(X)>.1&&k<1)continue;parts.push(scute(b,X*k,top(z,X*k)-.004,z,.024,.022+.008*(Math.abs(X)<.05),.034,-X*2.4))}}
 for(let i=0;i<8;i++){const z=.56+i*.058,b=z<.70?3:4;for(const s of [-1,1])parts.push(scute(b,s*(.045-.005*i),.258-.012*i,z,.012,.044,.032,-s*.25))}
 for(let i=0;i<9;i++){const z=1.02+i*.056;parts.push(scute(z<1.24?5:6,0,.205-.0095*i,z,.009,.048-.003*i,.032))}
 return {geo:weld(parts),bones,skin:scaleSkin,lie:.14,croc:true,pace:9};
};
const made=new Map();
export function makeBeast(kind,male=true){
 const key=kind+(kind==='ciervo'&&!male?'-h':'');let d=made.get(key);if(!d)made.set(key,d=makers[kind](male));
 const root=new T.Group(),body=new T.Group(),bones=d.bones.map(([n])=>{const b=new T.Bone();b.name=n;return b});
 d.bones.forEach(([,p,at],i)=>{const o=p<0?[0,0,0]:d.bones[p][2];bones[i].position.set(at[0]-o[0],at[1]-o[1],at[2]-o[2]);if(p>=0)bones[p].add(bones[i])});
 bones[0].updateMatrixWorld(true);const skeleton=new T.Skeleton(bones),hair=[],put=(g,m,shadow)=>{const s=new T.SkinnedMesh(g,m);s.frustumCulled=false;s.castShadow=shadow;s.receiveShadow=true;if(!body.children.length)s.add(bones[0]);body.add(s);return s},all=[put(d.geo,d.skin,true)];
 if(d.plume)all.push(put(d.plume,featherSkin,true));if(d.shells)for(const m of shells)hair.push(put(d.geo,m,false));root.add(body);root.updateMatrixWorld(true);for(const s of [...all,...hair])s.bind(skeleton,new T.Matrix4());
 const by=n=>bones[d.bones.findIndex(b=>b[0]===n)],quad=s=>({hip:by('f'+s),knee:by('f2'+s),hock:null,paw:by('f3'+s),back:0}),rear=s=>({hip:by('h'+s),knee:by('h2'+s),hock:by('h3'+s),paw:by('h4'+s),back:1});
 return {root,body,by,hair,d,legs:d.croc||d.bird?[]:[quad(-1),quad(1),rear(-1),rear(1)]};
}
