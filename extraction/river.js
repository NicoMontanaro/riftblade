// The riacho that crosses the south and the two arroyos that tie it to the old
// lagoons. Pure geometry: relief.js digs it, the canoe and the launch follow it.
// Too deep to stand from FLOAT on: there a boat is the only way.
export const FLOAT=1.45;
// Courses: how deep, and points [x, z, half width].
export const courses=[
 {id:'riacho',depth:1.9,pts:[[-300,196,9],[-250,186,9],[-205,160,9],[-160,172,8],[-118,196,8],[-70,182,8],[-34,150,8],[4,134,8],[44,142,8],[84,172,9],[128,190,9],[170,176,10],[214,188,10],[250,214,10],[282,222,10]]},
 {id:'laguna',depth:1.9,pts:[[-232,178,8],[-224,216,9]]},
 {id:'juncos',depth:1.9,pts:[[192,182,8],[188,206,9]]},
 {id:'varadero',depth:1.9,pts:[[22,140,7],[20,164,7]]},
 {id:'arroyo-oeste',depth:1.1,pts:[[-212,-24,6],[-218,10,5.5],[-206,45,5],[-214,80,5],[-200,115,5.5],[-207,158,6]]},
 {id:'arroyo-este',depth:1.1,pts:[[262,-196,6],[268,-165,5],[264,-112,6],[268,-75,5],[266,-46,5.5],[268,-10,5],[258,35,5],[246,90,5],[252,140,5.5],[236,205,6]]}
];
// Fords: a bar of sand that a lorry crosses and a canoe slides over. [x, z, half length along the water]
export const fords=[[-111,194,5],[111,183,5],[-210,62,4],[246,92,4]];
const ease=t=>t*t*(3-2*t),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Distance to a course less its half width there: negative inside.
function reach(c,x,z){
 let best=1e9;for(let i=1;i<c.pts.length;i++){const [a,b,r]=c.pts[i-1],[p,q,s]=c.pts[i];
  if(x<Math.min(a,p)-16||x>Math.max(a,p)+16||z<Math.min(b,q)-16||z>Math.max(b,q)+16)continue;
  const u=p-a,v=q-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);best=Math.min(best,Math.hypot(x-a-u*t,z-b-v*t)-r-(s-r)*t)}return best}
export const coursesAt=z=>courses.filter(c=>c.pts.some(p=>p[1]<z+30)&&c.pts.some(p=>p[1]>z-30));
export function riverDepth(x,z,wobble=0,near=courses){
 let d=0;for(const c of near){const q=reach(c,x,z)+wobble;if(q<0)d=Math.max(d,c.depth*ease(clamp(-q/(c.depth>1.5?5.2:3.4),0,1)))}
 if(!d)return 0;
 for(const [a,b,l] of fords){const q=Math.hypot(x-a,(z-b)*(l>4?.4:1.6));if(q<l+7)d=Math.min(d,.40+(2-.40)*ease(clamp((q-l)/7,0,1)))}
 return d;
}
export const midstream=(x,z)=>courses.some(c=>reach(c,x,z)<-4.4);
// Dry land in the middle of the water: [x, z, radius].
export const isles=[[-228,246,14],[-200,262,7],[190,224,12],[-250,226,5.5]];
export const islandAt=(x,z,pad=2)=>isles.find(([a,b,r])=>Math.hypot(x-a,z-b)<r+pad)||null;
// Where the launch goes up and down: middle of the riacho, with both ends inside the map.
export const patrolRoute=[[-284,192],[-250,186],[-205,160],[-160,172],[-118,196],[-70,182],[-34,150],[4,134],[44,142],[84,172],[128,190],[170,176],[214,188],[250,214],[264,218]];
