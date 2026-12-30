// A machete de monte: 60 cm of thin blade, straight spine, a belly that widens
// before the point and a short riveted handle for a single hand. In its own
// frame the blade runs along +Z and the edge looks to -Y, where the knuckles
// of the closed fist look: hand and edge always agree.
import * as T from 'three';
export const TIP=[0,.0375,.809],HEEL=[0,.016,.345];
const Y=.012,Z0=.330;
// The outline of the real blade (armas.glb): the sheath and the glow follow it.
//            z    lomo   filo
const profile=[[Z0,.029,-.006],[.343,.0307,-.0078],[.368,.0338,-.0120],[.398,.0362,-.0151],[.438,.0372,-.0163],[.478,.0382,-.0176],[.518,.0392,-.0188],[.558,.0401,-.0201],[.598,.0411,-.0214],[.638,.0416,-.0218],[.678,.0416,-.0195],[.718,.0416,-.0129],[.748,.0416,-.0061],[.773,.0416,.0042],[.793,.0413,.0205],[.809,.0400,.0360]];
export const outline=()=>[...profile.map(([z,s])=>[z,s]),...profile.toReversed().map(([z,,e])=>[z,e])];
export const macheteStyles={
 blade:{steel:0xa3aaa6,edge:0xdfe6e1,wood:0x6e4427,tint:0xffffff},
 ashblade:{steel:0x34312f,edge:0xe0a077,wood:0x2c2624,tint:0x8c7f78},
 foreman:{steel:0xa9a48f,edge:0xf0e6c4,wood:0x3d2415,tint:0xf2d9a4},
 ferryman:{steel:0x6d7f78,edge:0xcfe6dc,wood:0x4b5a45,tint:0xa9ccc0},
 logger:{steel:0x7c8088,edge:0xe6e2d2,wood:0x5a3018,tint:0xd6b08e},
 umbral:{steel:0x3b3547,edge:0xcbb8ff,wood:0x231c2b,tint:0x9d8fc4}
};
// Rare blades glow along the cutting edge only, never as a tube around it.
export function edgeGlow(width=1){return strip(profile.slice(1).map(([z,,e])=>[[0,e-.007*width,z],[.004,e+.010*width,z],[-.004,e+.010*width,z],[0,e-.007*width,z]]))}
const cache=new Map();
function strip(rows){const p=[],put=(a,b,c)=>p.push(...a,...b,...c);for(let i=0;i<rows.length-1;i++)for(let j=0;j<rows[i].length-1;j++){const [a,b]=[rows[i][j],rows[i][j+1]],[c,d]=[rows[i+1][j],rows[i+1][j+1]];put(a,c,b);put(b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();return g}
function build(kind){
 const s=macheteStyles[kind]||macheteStyles.blade,mat=(name,color,roughness,metalness)=>new T.MeshStandardMaterial({name:'machete '+name,color,roughness,metalness,side:T.DoubleSide});
 const steel=mat('acero',s.steel,.44,.30),edge=mat('filo',s.edge,.26,.40),wood=mat('cabo',s.wood,.74,.02),parts=[],add=(g,m)=>parts.push([g,m]);
 const body=[],bevelA=[],bevelB=[];
 profile.forEach(([z,spine,cut],i)=>{
  const h=.0021*(1-.35*i/profile.length),mid=cut+(spine-cut)*.24;
  body.push([[h,mid,z],[h,spine,z],[-h,spine,z],[-h,mid,z]]);bevelA.push([[0,cut,z],[h,mid,z]]);bevelB.push([[-h,mid,z],[0,cut,z]]);
 });
 add(strip(body),steel);add(strip(bevelA),edge);add(strip(bevelB),edge);
 // Plain wooden handle; the finished one comes with the real model.
 const rings=[[.145,.010,.012],[.151,.0165,.022],[.170,.0175,.0225],[.210,.0155,.0190],[.250,.0155,.0185],[.310,.0165,.0205],[.334,.0145,.0190],[.338,.006,.012]],oval=rings.map(([z,x,y])=>Array.from({length:13},(_,i)=>{const a=-i/12*Math.PI*2;return [Math.cos(a)*x,Y+Math.sin(a)*y,z]}));
 add(strip(oval),wood);
 return parts;
}
export function machete(kind){if(!cache.has(kind))cache.set(kind,build(kind));const g=new T.Group();for(const [geo,m] of cache.get(kind)){const o=new T.Mesh(geo,m);o.castShadow=true;g.add(o)}return g}
