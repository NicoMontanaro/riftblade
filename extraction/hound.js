// The tracking dog: a single skin over bones, from muzzle to tail, so that no
// joint shows a seam. Black saddle over tan, short coat painted in strokes.
import * as T from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
const TAN=new T.Color(0x94704a),BLACK=new T.Color(0x211b18),PALE=new T.Color(0xb1946c),DARK=new T.Color(0x0d0b0a),_T=TAN,_B=BLACK,_P=PALE,_D=DARK;
const mix=(a,b,k)=>a.clone().lerp(b,Math.max(0,Math.min(1,k))),step=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// Bones, at rest: name, parent, place.
const BONES=[['body',-1,[0,0,0]],['head',0,[0,.60,-.32]],['tail',0,[0,.625,.47]],
 ['fL',0,[-.078,.50,-.265]],['fL2',3,[-.078,.300,-.225]],['fL3',4,[-.078,.075,-.235]],['fR',0,[.078,.50,-.265]],['fR2',6,[.078,.300,-.225]],['fR3',7,[.078,.075,-.235]],
 ['hL',0,[-.075,.51,.35]],['hL2',9,[-.075,.315,.295]],['hL3',10,[-.075,.165,.400]],['hL4',11,[-.075,.040,.385]],['hR',0,[.075,.51,.35]],['hR2',13,[.075,.315,.295]],['hR3',14,[.075,.165,.400]],['hR4',15,[.075,.040,.385]]];
export function loft(rings,paint,bone,{n=18,smooth=3}={}){
 const V=rings.map(r=>[...r.c,r.w,r.up??r.h,r.down??r.h,r.tilt||0,r.sq||1]),line=[],L=V.length,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let i=0;i<L-1;i++)for(let k=0;k<smooth;k++)line.push(V[0].map((_,j)=>cr(V[Math.max(0,i-1)][j],V[i][j],V[i+1][j],V[Math.min(L-1,i+2)][j],k/smooth)));line.push(V[L-1]);
 const pos=[],col=[],uv=[],si=[],sw=[],idx=[],N=n+1,put=(x,y,z,u,s,a)=>{pos.push(x,y,z);col.push(...paint(u,s,x,y,z).toArray());uv.push(a*3,u*L*.6);const [p,q,k]=bone(u,x,y,z);si.push(p,q,0,0);sw.push(1-k,k,0,0)};
 line.forEach(([x,y,z,w,up,down,tilt,sq],i)=>{const u=i/(line.length-1);for(let j=0;j<=n;j++){const a=j%n/n*Math.PI*2,s=Math.sin(a),k=v=>Math.sign(v)*Math.pow(Math.abs(v),sq),c=k(Math.cos(a)),v=k(s)*(s>0?up:down);put(x+c*w,y+v*Math.cos(tilt),z+v*Math.sin(tilt),u,s,j/n)}});
 for(let i=0;i<line.length-1;i++)for(let j=0;j<n;j++){const a=i*N+j,b=a+1;idx.push(a,a+N,b,b,a+N,b+N)}
 for(const [i,flip] of [[0,0],[line.length-1,1]]){const [x,y,z]=line[i],k=pos.length/3;put(x,y,z,i?1:0,0,0);for(let j=0;j<n;j++){const a=i*N+j,b=a+1;flip?idx.push(k,b,a):idx.push(k,a,b)}}
 const g=new T.BufferGeometry(),set=(k,a,m)=>g.setAttribute(k,new T.Float32BufferAttribute(a,m));set('position',pos,3);set('color',col,3);set('uv',uv,2);set('skinWeight',sw,4);g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setIndex(idx);g.computeVertexNormals();
 const p=g.attributes.position,i=Math.floor(line.length/2)*N,o=line[Math.floor(line.length/2)],dot=q=>(p.getX(i)-o[0])*q.getX(i)+(p.getY(i)-o[1])*q.getY(i)+(p.getZ(i)-o[2])*q.getZ(i);
 if(dot(g.attributes.normal)<0){for(let k=0;k<idx.length;k+=3)[idx[k],idx[k+1]]=[idx[k+1],idx[k]];g.setIndex(idx);g.computeVertexNormals()}
 // Close the seam of the strokes: first and last column share a normal.
 const q=g.attributes.normal;for(let r=0;r<line.length;r++){const a=r*N,b=a+n,v=[0,1,2].map(k=>q.array[a*3+k]+q.array[b*3+k]),l=Math.hypot(...v)||1;for(let k=0;k<3;k++)q.array[a*3+k]=q.array[b*3+k]=v[k]/l}
 return g;
}
// A stiff piece hung from one bone.
export function fix(g,c,b){const n=g.attributes.position.count;if(!g.index)g.setIndex([...Array(n).keys()]);const col=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){c.toArray(col,i*3);si[i*4]=b;sw[i*4]=1}g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return g}
export const ball=(c,b,x,y,z,a,h=a,d=a)=>fix(new T.SphereGeometry(1,10,8).scale(a,h,d).translate(x,y,z),c,b);
// Country dogs of no breed: folded ears, white where the mother had it.
const C=h=>new T.Color(h),breeds={
 bayo:{TAN:C(0xb98a52),BLACK:C(0x9a6d3c),PALE:C(0xe6d6b8),white:.50,fold:1},
 negro:{TAN:C(0x2b2622),BLACK:C(0x1b1816),PALE:C(0xdcd6cb),white:.36,fold:1},
 overo:{TAN:C(0xe2dacb),BLACK:C(0x5e3f28),PALE:C(0xf0eadf),white:.40,fold:1,patch:1}};
function skin(breed){
 const {TAN,BLACK,PALE,DARK}={TAN:_T,BLACK:_B,PALE:_P,DARK:_D,...breed};
 // The saddle follows height and wavers a little; legs and trunk agree on it.
 const coat=breed?(u,s,x,y,z)=>{if(breed.patch)return mix(TAN,BLACK,step(.05,.22,Math.sin(z*9.5+1.1)+.55*Math.sin(x*17+z*6)+.35*Math.sin(y*21)-.25-step(.42,.25,y)*2));const e=.60+.012*Math.sin(z*31+x*20),k=step(e,e+.05,y),chest=step(-.16,-.27,z)*step(.12,.02,Math.abs(x))*step(.60,.50,y);return mix(mix(TAN,BLACK,k*.8),PALE,Math.max(chest,step(.15,.07,y)*.9,step(-.55,-.95,s)*step(breed.white,breed.white+.06,y)*.8))}:(u,s,x,y,z)=>{const e=.575+.012*Math.sin(z*31+x*20)+.010*Math.sin(z*67),k=step(e,e+.045,y);return mix(mix(TAN,PALE,step(.50,.40,y)*.75),BLACK,k)};
 const H=[0,.60,-.32],h=(y,z)=>[0,H[1]+y,H[2]+z],parts=[];
 // Rump to throat to skull in one go: the neck bends between trunk and head.
 parts.push(loft([{c:[0,.602,.505],w:.040,h:.045},{c:[0,.592,.455],w:.085,up:.075,down:.095},{c:[0,.575,.35],w:.112,up:.098,down:.125},{c:[0,.575,.20],w:.104,up:.092,down:.100},{c:[0,.565,.05],w:.114,up:.098,down:.122},{c:[0,.553,-.10],w:.126,up:.112,down:.158},{c:[0,.556,-.21],w:.124,up:.118,down:.172,tilt:.05},{c:[0,.590,-.295],w:.110,up:.108,down:.160,tilt:.30},{c:[0,.645,-.350],w:.092,up:.095,down:.125,tilt:.55},{c:h(.115,-.075),w:.080,up:.084,down:.098,tilt:.62},{c:h(.165,-.115),w:.074,up:.072,down:.078,tilt:.45},{c:h(.192,-.155),w:.074,up:.062,down:.070,tilt:.15}],
  (u,s,x,y,z)=>u<.62?coat(u,s,x,y,z):mix(mix(TAN,PALE,-s*.6),BLACK,step(-.15,.45,s)),(u,x,y,z)=>[0,1,step(-.26,-.375,z)],{n:22,smooth:3}));
 // Head: broad skull, a clear stop, a deep square muzzle.
 const M=breed?(u,s,x,y,z)=>{const nose=step(-.318,-.332,z-H[2]),snout=step(-.20,-.235,z-H[2]),blaze=step(.022,.010,Math.abs(x))*step(-.13,-.18,z-H[2]);return mix(mix(mix(breed.patch?BLACK:TAN,TAN,breed.patch?blaze:0),PALE,Math.max(snout*.85,breed.patch||breed===breeds.negro?blaze:0,step(-.2,-.8,s)*.8)),DARK,nose)}:(u,s,x,y,z)=>{const m=step(-.205,-.235,z-H[2]);return mix(mix(mix(TAN,PALE,-s*.5),BLACK,step(.45,.85,s)*.8),mix(BLACK,DARK,.3),m)};
 parts.push(loft([{c:h(.190,-.075),w:.045,h:.045},{c:h(.196,-.105),w:.078,up:.062,down:.066},{c:h(.200,-.150),w:.084,up:.064,down:.070},{c:h(.194,-.190),w:.071,up:.057,down:.064},{c:h(.176,-.218),w:.050,up:.040,down:.050},{c:h(.168,-.255),w:.041,up:.034,down:.044},{c:h(.164,-.300),w:.037,up:.032,down:.039},{c:h(.163,-.328),w:.028,up:.026,down:.030},{c:h(.163,-.338),w:.014,up:.014,down:.016}],M,()=>[1,1,0],{n:18,smooth:3}));
 parts.push(ball(DARK,1,...h(.181,-.336),.019,.014,.014));
 for(const s of [-1,1]){
  parts.push(ball(DARK,1,s*.0475,H[1]+.214,H[2]-.203,.0115,.0110,.0110),ball(PALE,1,s*.0500,H[1]+.219,H[2]-.2125,.0026));
  // Ear: a cupped leaf, broad at the base, open to the front.
  const ear=(k,c,dz)=>{const p=[],id=[],R=6,C=6;for(let r=0;r<=R;r++)for(let q=0;q<=C;q++){const t=r/R,v=(q/C-.5)*2,w=.040*k*Math.pow(1-t,.62)*(1+.35*t);const f=breed?.fold?Math.max(0,t-.42):0;p.push(v*w*(breed?1.1:1),(t-f*1.75)*.105*k,.020*(1-t)*(v*v)*-1+dz-f*.075*k)}for(let r=0;r<R;r++)for(let q=0;q<C;q++){const a=r*(C+1)+q;id.push(a,a+1,a+C+1,a+1,a+C+2,a+C+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(id);g.computeVertexNormals();g.rotateY(-s*.45);g.rotateZ(-s*.22);g.rotateX(-.08);g.translate(s*.052,H[1]+.243,H[2]-.118);return fix(g,c,1)};
  parts.push(ear(1,BLACK,.004),ear(.72,new T.Color(0x6b4c3e),-.004));
 }
 parts.push(fix(new T.BoxGeometry(.070,.004,.070).translate(0,H[1]+.146,H[2]-.275),DARK,1));
 // Legs, each from inside the trunk down to the pastern.
 for(const [s,b] of [[-1,3],[1,6]]){const x=s*.078,w=(u,X,y)=>y>.39?[0,b,step(.60,.46,y)]:y>.19?[b,b+1,step(.345,.262,y)]:[b+1,b+2,step(.10,.055,y)];
  parts.push(loft([{c:[x*.80,.640,-.235],w:.030,h:.045,tilt:1.57},{c:[x*.93,.575,-.250],w:.050,h:.078,tilt:1.57},{c:[x*1.02,.490,-.255],w:.053,h:.076,tilt:1.57},{c:[x,.390,-.238],w:.041,h:.053,tilt:1.57},{c:[x,.305,-.226],w:.031,h:.037,tilt:1.57},{c:[x,.215,-.230],w:.0255,h:.029,tilt:1.57},{c:[x,.125,-.233],w:.0215,h:.0235,tilt:1.57},{c:[x,.075,-.236],w:.0235,h:.026,tilt:1.57},{c:[x,.040,-.246],w:.027,h:.033,tilt:1.57},{c:[x,.018,-.256],w:.030,h:.043,tilt:1.57},{c:[x,.004,-.258],w:.028,h:.041,tilt:1.57}],coat,w,{n:12,smooth:2}));toes(parts,x,-.290,b+2)}
 for(const [s,b] of [[-1,9],[1,13]]){const x=s*.075,w=(u,X,y,z)=>y>.40?[0,b,step(.61,.47,y)]:y>.235?[b,b+1,step(.365,.27,y)]:y>.105?[b+1,b+2,step(.195,.140,y)]:[b+2,b+3,step(.075,.035,y)];
  parts.push(loft([{c:[x*.72,.645,.385],w:.030,h:.050,tilt:1.57},{c:[x*.92,.575,.375],w:.054,h:.092,tilt:1.57},{c:[x*1.04,.490,.350],w:.060,h:.104,tilt:1.57},{c:[x*1.02,.400,.318],w:.050,h:.078,tilt:1.57},{c:[x,.320,.300],w:.036,h:.049,tilt:1.57},{c:[x,.245,.342],w:.026,h:.034,tilt:1.57},{c:[x,.185,.388],w:.0195,h:.026,tilt:1.57},{c:[x,.160,.402],w:.0205,h:.027,tilt:1.57},{c:[x,.105,.396],w:.0185,h:.0205,tilt:1.57},{c:[x,.055,.386],w:.0215,h:.025,tilt:1.57},{c:[x,.026,.372],w:.0275,h:.037,tilt:1.57},{c:[x,.004,.364],w:.027,h:.041,tilt:1.57}],coat,w,{n:12,smooth:2}));toes(parts,x,.330,b+3)}
 parts.push(loft([{c:[0,.625,.455],w:.030,h:.032},{c:[0,.590,.525],w:.036,h:.042,tilt:-.8},{c:[0,.500,.575],w:.044,h:.052,tilt:-1.15},{c:[0,.395,.605],w:.043,h:.050,tilt:-1.1},{c:[0,.300,.650],w:.027,h:.032,tilt:-.9},{c:[0,.268,.682],w:.008,h:.010,tilt:-.8}],(u,s)=>mix(TAN,BLACK,.45+.5*u+.35*s),(u)=>[0,2,step(0,.2,u)],{n:12,smooth:2}));
 return mergeGeometries(parts.map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','color','uv','skinIndex','skinWeight'].includes(k))g.deleteAttribute(k);return g}));
}
function toes(parts,x,z,b){for(const t of [-.0195,-.0065,.0065,.0195])parts.push(ball(TAN,b,x+t,.012,z-(Math.abs(t)<.01?.010:0),.0088,.012,.017),ball(DARK,b,x+t,.008,z-(Math.abs(t)<.01?.028:.018),.0032,.0036,.007))}
const geos={};let coat=null;
function hide(){
 if(coat)return coat;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let s=31;const r=()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;g.fillStyle='#e9e6e0';g.fillRect(0,0,256,256);
 for(let i=0;i<5200;i++){const x=r()*256,y=r()*256,l=5+r()*9;g.strokeStyle=r()>.5?'rgba(255,255,255,.34)':'rgba(40,28,20,.26)';g.lineWidth=.8+r()*.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*4,y+l);g.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return coat=new T.MeshStandardMaterial({vertexColors:true,map:t,roughness:.9,side:T.DoubleSide});
}
const red=new T.MeshStandardMaterial({color:0x8e2f22,roughness:.85}),strap=new T.MeshStandardMaterial({color:0x4a3222,roughness:.8});
export function makeHound(kind=''){
 const geo=geos[kind]??=skin(breeds[kind]);const root=new T.Group(),body=new T.Group(),bones=BONES.map(([n])=>{const b=new T.Bone();b.name=n;return b});
 BONES.forEach(([,p,at],i)=>{const o=p<0?[0,0,0]:BONES[p][2];bones[i].position.set(at[0]-o[0],at[1]-o[1],at[2]-o[2]);if(p>=0)bones[p].add(bones[i])});
 const m=new T.SkinnedMesh(geo,hide());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.add(bones[0]);body.add(m);root.add(body);root.updateMatrixWorld(true);m.bind(new T.Skeleton(bones));
 const c=new T.Mesh(new T.TorusGeometry(.088,.0085,6,24),strap);c.position.set(0,.078,-.050);c.rotation.x=Math.PI/2-.60;c.scale.set(.98,1.10,1.7);bones[1].add(c);if(kind){c.material=red;c.visible=false}
 const [,head,tail]=bones,leg=(i,back)=>({hip:bones[i],knee:bones[i+1],hock:back?bones[i+2]:null,paw:bones[i+(back?3:2)],back});
 return {root,body,head,tail,collar:c,legs:[leg(3,0),leg(6,0),leg(9,1),leg(13,1)]};
}
// One leg at a phase of its stride: "k" is how much it swings, "run" the gallop.
export function poseLeg(l,phase,k,run=0){
 const swing=Math.sin(phase),lift=Math.max(0,Math.cos(phase)),amp=k*(.42+.34*run);
 l.hip.rotation.x=swing*amp;
 if(l.back){l.knee.rotation.x=-lift*k*(.50+.35*run)-Math.max(0,-swing)*k*.12;l.hock.rotation.x=lift*k*(.55+.35*run)}
 else l.knee.rotation.x=-lift*k*(.70+.45*run);
 l.paw.rotation.x=-lift*k*.45-swing*amp*.55;
}
