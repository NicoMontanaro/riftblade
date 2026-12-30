// Places under the ground, and a shed whose lights can be cut. The province has
// one height per spot; here a few rooms lie below it, each covered by a slab.
// A place is here for a reason: neighbours hid in the cellar, smugglers dug the
// tunnel. Rules and building only; game.js moves the player and the people.
import {JAIL,FUEL} from './cellars.js?v=150';
export const DOWN=2.7,STAIRS=10;
// Rooms and mouths are [x0, x1, z0, z1] on whole metres. The stair of a mouth
// climbs towards "dir" along z.
export const places=[
 {id:'sotano',name:'SÓTANO DE PUEBLO VIEJO',gloom:.93,rooms:[[-16,-8,-127,-119]],mouths:[{x0:-15,x1:-13,z0:-132,z1:-127,dir:-1}]},
 {id:'tunel',name:'TÚNEL DEL CONTRABANDO',gloom:.97,rooms:[[-52,-44,-266,-263],[-44,-37,-268,-261],[-37,-16,-266,-263]],mouths:[{x0:-52,x1:-50,z0:-263,z1:-258,dir:1,plug:'tunel'},{x0:-18,x1:-16,z0:-263,z1:-258,dir:1}]},
 {id:'calabozo',name:'SÓTANO DEL CASCO · CALABOZO',gloom:.94,rooms:[[221,228,-55,-47],JAIL.cell],mouths:[{x0:225,x1:227,z0:-47,z1:-42,dir:1}]},
 {id:'bodega',name:'BODEGA DEL ASTILLERO',gloom:.94,rooms:[[-6,8,181,189]],mouths:[{x0:5,x1:7,z0:176,z1:181,dir:-1}]}
];
const holds=([a,b,c,d],x,z)=>x>=a&&x<=b&&z>=c&&z<=d;
for(const p of places){
 p.shafts=p.mouths.map(m=>{const x=(m.x0+m.x1)/2,up=m.dir>0?m.z1:m.z0,low=m.dir>0?m.z0:m.z1;return Object.assign(m,{x,edge:up,top:up+m.dir*.7,foot:low-m.dir*.7,y0:-DOWN,y1:0,deep:true,place:p.id,open:!m.plug,rect:[m.x0,m.x1,m.z0,m.z1]})});
 p.rects=[...p.rooms,...p.shafts.map(s=>s.rect)];p.box=[Math.min(...p.rects.map(r=>r[0])),Math.max(...p.rects.map(r=>r[1])),Math.min(...p.rects.map(r=>r[2])),Math.max(...p.rects.map(r=>r[3]))];
}
export const placeUnder=(x,z)=>places.find(p=>holds(p.box,x,z)&&p.rects.some(r=>holds(r,x,z)))||null;
export const pitAt=(x,z)=>placeUnder(x,z)?DOWN:0;
export const mouthAt=(x,z,pad=0)=>{for(const p of places)for(const s of p.shafts)if(x>s.x0-pad&&x<s.x1+pad&&z>s.z0-pad&&z<s.z1+pad)return s;return null};
export const below=o=>o.y<-1.2;
export const shaftOf=plug=>{for(const p of places)for(const s of p.shafts)if(s.plug===plug)return s;return null};
// Where somebody was last seen, as a storey: on a stair down counts as down.
export const storey=(x,y,z)=>y<-1.2||y<-.3&&mouthAt(x,z)?-DOWN:Math.max(0,y||0);
// The way to another level through an open mouth. undefined: same level.
export function delve(e,tx,ty,tz){
 const under=e.y<-.45&&!!placeUnder(e.x,e.z),want=ty<-1.2;if(under===want||e.y>1.2)return undefined;
 const p=under?placeUnder(e.x,e.z):placeUnder(tx,tz);if(!p)return under?null:undefined;
 let best=null,near=Infinity;for(const s of p.shafts){if(!s.open)continue;const a=under?s.foot:s.top,b=under?s.top:s.foot,d=Math.hypot(e.x-s.x,e.z-a)+Math.hypot(tx-s.x,tz-b);if(d<near){near=d;best=s}}
 if(!best||e.craft==='dog'||e.craft==='shield'||e.craft==='mortar')return null;
 const at=under?best.foot:best.top;
 if(Math.hypot(e.x-best.x,e.z-at)<.5){e.ai.climb={s:best,up:under};return {to:[best.x,under?best.top:best.foot],direct:true}}
 return {to:[best.x,at],direct:false};
}
// ------------------------------------------------------------------ the shed
export const SHED={name:'GALPÓN DEL PUERTO',place:'puerto',box:[108.3,127.7,-138.7,-121.3],board:{x:128.3,z:-128.4,stand:[129.1,-128.4]},gloom:.84,lamps:[[118,4.7,-134.5],[118,4.7,-125.5]]};
export const inShed=(x,z)=>holds(SHED.box,x,z);
export const freshPower=()=>({on:true,broken:[],who:null,t:0,tries:0,look:0});
export const POWER={wait:[5,9],near:34,most:3,again:20,fix:2.2,give:30};
const gap=(e,[x,z])=>Math.hypot(e.x-x,e.z-z);
export function cutPower(q,r=Math.random){q.on=!q.on;q.who=null;q.look=0;q.tries=0;q.t=POWER.wait[0]+(POWER.wait[1]-POWER.wait[0])*r();return q.on}
// In the dark somebody goes to the switch. "fit" tells who is calm enough.
export function tickPower(q,foes,dt,fit=()=>true){
 if(q.on)return [];const at=SHED.board.stand,e=q.who;
 if(!e){
  if(q.tries>=POWER.most||(q.t-=dt)>0)return [];
  const who=foes.filter(o=>fit(o)&&o.y>-1&&o.y<1&&gap(o,at)<POWER.near).sort((a,b)=>gap(a,at)-gap(b,at))[0];if(!who){q.t=3;return []}
  q.who=who;q.age=q.look=0;q.tries++;Object.assign(who.ai,{heardOnly:true,planned:true,flank:null,hunt:null,wait:.3,path:[],nextPath:0,last:[...at],lastY:0,memory:3});return [['goes',who]];
 }
 q.age+=dt;
 if(!foes.includes(e)||e.health<=0||e.held||e.down||e.ai.seen||e.ai.last?.[0]!==at[0]||q.age>POWER.give){q.who=null;q.t=POWER.again;return []}
 e.ai.memory=Math.max(e.ai.memory,2);if(gap(e,at)>1.7)return [];
 if((q.look+=dt)<POWER.fix)return [];q.on=true;q.who=null;e.ai.memory=0;return [['fixed',e]];
}
// ------------------------------------------------------------------ the light
export const lamps={tunel:[[-40.6,-.86,-264.4],[-20.6,-.80,-264.5]],calabozo:[[223.8,-.84,-51.6]],bodega:[[4,-.84,185],[-2.2,-.84,185.6]]};
export const low=Object.values(lamps).flat();
export const whole=(q,l)=>!q?.broken?.includes(l);
export const lampsOn=q=>[...low,...(q?.on===false?[]:SHED.lamps)].filter(l=>whole(q,l));
// A round that goes through a lamp puts it out for the rest of the outing.
export function shootLamp(q,a,b){
 const d=b.map((v,i)=>v-a[i]),L=d.reduce((n,v)=>n+v*v,0)||1;
 for(const l of [...low,...SHED.lamps]){if(!whole(q,l))continue;const t=Math.max(0,Math.min(1,l.reduce((n,v,i)=>n+(v-a[i])*d[i],0)/L));if(Math.hypot(...l.map((v,i)=>a[i]+d[i]*t-v))<.17){q.broken.push(l);return l}}
 return null;
}
export function gloomAt(p,q){
 const u=p.y<-.2&&placeUnder(p.x,p.z);if(u)return u.gloom*Math.max(0,Math.min(1,(-p.y-.35)/1.9));
 return inShed(p.x,p.z)&&p.y<6?(SHED.lamps.some(l=>lampsOn(q).includes(l))?.12:SHED.gloom):0;
}
export const litHere=(p,q)=>lampsOn(q).some(([x,y,z])=>y<0===p.y<-1.2&&Math.hypot(x-p.x,z-p.z)<(y<0?4.6:9)&&(y<0||inShed(p.x,p.z)));
// ------------------------------------------------------------------ people
export const crews=[
 {id:'tunel',place:'fuerte',x:-40.5,z:-264.5,near:46,posts:[{x:-39.15,z:-262.6,y:-DOWN,yaw:Math.PI,act:'sit'},{x:-42.9,z:-265.2,y:-DOWN,yaw:Math.PI/2,act:'guard'}]},
 {id:'galpon',place:'puerto',x:118,z:-130,near:58,posts:[{x:113.4,z:-128.5,y:0,yaw:Math.PI/2,act:'guard'},{x:123.6,z:-136.2,y:0,yaw:-Math.PI/2,act:'guard'}]},
 {id:'calabozo',place:JAIL.place,x:JAIL.x,z:JAIL.z,near:JAIL.near,posts:[{x:223.3,z:-49.5,y:-DOWN,yaw:-Math.PI/2,act:'sit',title:'Carcelero',key:true},{x:226.4,z:-53.4,y:-DOWN,yaw:Math.PI,act:'guard'}]},
 {id:'bodega',place:FUEL.place,x:1,z:185,near:46,posts:[{x:-1.2,z:187.6,y:-DOWN,yaw:0,act:'sit',title:'Pañolero'},{x:3.4,z:186.4,y:-DOWN,yaw:0,act:'guard'}]}
];
export const TOOL={x:-11.6,z:-122.2,y:-DOWN};
// What can be found down there: [x, z, y, size, rarity], after everybody else's.
export const loot=[[-8.95,-120.1,-DOWN],[-43.1,-261.9,-DOWN,,'rare'],[227.3,-54.1,-DOWN],[7.2,187.9,-DOWN,,'rare']];
// ------------------------------------------------------------------ building
// Flat paving that a mouth goes through is laid again around the hole.
function openPaving(items){
 for(const p of places)for(const s of p.shafts)for(let i=items.length-1;i>=0;i--){
  const b=items[i];if(b.solid||b.h>.12||b.y>.3||b.y<-.3||b.ry)continue;const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2;if(x0>=s.x1||x1<=s.x0||z0>=s.z1||z1<=s.z0)continue;
  const parts=[[x0,s.x0,z0,z1],[s.x1,x1,z0,z1],[Math.max(x0,s.x0),Math.min(x1,s.x1),z0,s.z0],[Math.max(x0,s.x0),Math.min(x1,s.x1),s.z1,z1]].filter(([a,c,d,e])=>c-a>.02&&e-d>.02);
  items.splice(i,1,...parts.map(([a,c,d,e])=>({...b,x:(a+c)/2,z:(d+e)/2,w:c-a,d:e-d})));
 }
}
const look={sotano:{wall:'rubble',floor:'cobble',roof:'wood'},tunel:{wall:'rubble',floor:'stone',roof:'wood'},calabozo:{wall:'brick',floor:'stone',roof:'wood'},bodega:{wall:'rubble',floor:'stone',roof:'wood'}};
export function populateUnder(B,decor,items){
 openPaving(items);
 for(let i=decor.length-1;i>=0;i--)if(decor[i][2]>-1&&mouthAt(decor[i][1],decor[i][3],1.3))decor.splice(i,1);
 const box=(x,y,z,w,h,d,m,solid=true)=>B(x,y,z,w,h,d,m,solid),rect=([a,b,c,d],y,h,m,solid)=>box((a+b)/2,y,(c+d)/2,b-a,h,d-c,m,solid);
 for(const p of places){
  const L=look[p.id],cells=new Set();for(const [a,b,c,d] of p.rects)for(let x=a;x<b;x++)for(let z=c;z<d;z++)cells.add(x+','+z);
  for(const r of p.rooms){rect(r,-.16,.28,L.roof).slab=true;rect(r,-DOWN-.03,.06,L.floor,false)}
  // Walls follow the outline, inside of it, and never close the way up.
  const wall=(x,z,w,d)=>box(x,-DOWN/2-.02,z,w,DOWN-.03,d,L.wall),T=.3,exits=p.shafts.map(s=>[s.x0,s.x1,s.edge]);
  const has=(x,z)=>cells.has(x+','+z),[X0,X1,Z0,Z1]=p.box;
  for(let z=Z0;z<Z1;z++)for(const s of [-1,1]){let from=null;for(let x=X0;x<=X1;x++){const edge=has(x,z)&&!has(x,z+s),at=s>0?z+1:z,way=edge&&exits.some(([a,b,e])=>e===at&&x>=a&&x<b),on=edge&&!way;if(on&&from===null)from=x;if(!on&&from!==null){wall((from+x)/2,at-s*T/2,x-from,T);from=null}}}
  for(let x=X0;x<X1;x++)for(const s of [-1,1]){let from=null;for(let z=Z0;z<=Z1;z++){const on=has(x,z)&&!has(x+s,z);if(on&&from===null)from=z;if(!on&&from!==null){wall((s>0?x+1:x)-s*T/2,(from+z)/2,T,z-from);from=null}}}
  for(const s of p.shafts){
   const run=(s.z1-s.z0)/STAIRS,rise=DOWN/STAIRS,first=s.dir>0?s.z0:s.z1;
   for(let i=0;i<STAIRS;i++){const h=(i+1)*rise;box(s.x,-DOWN+h/2,first+s.dir*(i+.5)*run,s.x1-s.x0,h,run+.01,L.floor)}
   // No grass over the hole, and a kerb round the three sides that drop.
   const bare=rect(s.rect,-.04,.08,'earth',false);bare.hidden=true;
   const K=p.id==='sotano'?'wood':'rubble',H=.5,mid=(s.z0+s.z1)/2,len=s.z1-s.z0;for(const k of [s.x0-.1,s.x1+.1])box(k,H/2,mid,.2,H,len,K);box(s.x,H/2,first-s.dir*.1,s.x1-s.x0+.4,H,.2,K);
   if(s.plug)Object.assign(rect(s.rect,-.02,.16,'wood'),{hidden:true,plug:s.plug});
  }
 }
 const hid=(...a)=>{box(...a).hidden=true},F=-DOWN,D=(k,x,z,r=0,y=F)=>decor.push([k,x,y,z,r]);
 const table=(x,z,w,d)=>{box(x,F+.74,z,w,.07,d,'wood',false);for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w/2-.08),F+.35,z+b*(d/2-.08),.08,.7,.08,'wood',false);hid(x,F+.39,z,w,.78,d,'wood')};
 const shelf=(x,z,w,d)=>{for(const h of [.12,.68,1.24,1.8])box(x,F+h,z,w,.05,d,'wood',false);for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w/2-.04),F+.92,z+b*(d/2-.04),.07,1.84,.07,'wood',false);hid(x,F+.92,z,w,1.84,d,'wood')};
 const cot=(x,z,w,d)=>{box(x,F+.22,z,w,.1,d,'wood',false);box(x,F+.33,z,w-.08,.13,d-.08,'contSand',false);hid(x,F+.2,z,w,.4,d,'wood')};
 const beams=(a,b,z0,z1,step)=>{for(let x=a;x<=b;x+=step){box(x,-.39,(z0+z1)/2,.2,.18,z1-z0-.6,'wood',false);for(const z of [z0+.38,z1-.38])box(x,F/2-.2,z,.17,-F-.5,.15,'wood',false)}};
 // The cellar: whoever waited for the patrols to go by slept, ate and drew here.
 shelf(-15.42,-122.6,.46,3.4);shelf(-11.2,-119.55,2.6,.42);cot(-8.85,-125.4,.95,2.1);cot(-8.85,-122.6,.95,2.1);table(-11.6,-122.2,1.6,.9);
 // Jars, tins and what was left of the food.
 const jars=(x,z,w,d)=>{for(const [i,h] of [.12,.68,1.24].entries())for(let k=0;k<5;k++){const t=(k+.5)/5-.5+(i%2?.05:-.03),big=(k*3+i)%4===0,s=big?.26:.13,H=big?.22:.19;box(x+(w>d?t*(w-.3):0),F+h+.025+H/2,z+(w>d?0:t*(d-.3)),s,H,s,big?'wood':['teal','ochre','cream'][(k+i)%3],false)}};
 jars(-15.42,-122.6,.46,3.4);jars(-11.2,-119.55,2.6,.42);jars(-41,-267.55,3,.42);
 D('Camp_Barrel',-15.3,-120.0);D('Camp_Bedroll',-12.6,-125.6,1.5);D('SimReady_Box',-14.3,-119.8,.3);D('Camp_Pack',-9.9,-119.8,.5);hid(-15.3,F+.45,-120,.6,.9,.6,'metal');
 for(const x of [-14.6,-12,-9.4])box(x,-.39,-123,.2,.18,7.4,'wood',false);
 // The tunnel: props every few metres and the smugglers' store half way.
 beams(-49,-45.5,-266,-263,3.4);beams(-35.4,-18.2,-266,-263,3.44);beams(-42.6,-38.4,-268,-261,2.1);
 table(-39.2,-263.4,1.3,.8);box(-39.2,F+.22,-262.5,.42,.44,.42,'wood',false);cot(-37.9,-266.4,.95,2.1);shelf(-41,-267.55,3,.42);
 for(const [x,z] of [[-43.1,-267.1],[-37.9,-261.9]]){D('SimReady_Crate',x,z,0);hid(x,F+.55,z,1.1,1.1,1.1,'wood')}D('Camp_Barrel',-41.9,-261.8);hid(-41.9,F+.45,-261.8,.6,.9,.6,'metal');
 // Somebody's hut stood over the outer mouth: that is why nobody looks there.
 D('War_Muro',-51,-261.9,0,.02);box(-51,.7,-263.9,3.2,1.4,.4,'rubble');D('Weather_Rubble',-48.6,-261,.6,.03);for(const [x,z] of [[-53.4,-261.5],[-53.2,-258.6],[-48.7,-257.6]])D('Frontier_Shrub',x,z,x,0);
 // Sacks of yerba nobody came back for: they narrow the way and stop a bullet.
 for(const [x,z] of [[-47.2,-265.2],[-33.2,-263.85],[-27.6,-265.2],[-22.4,-263.85]]){hid(x,F+.5,z,.72,1,1.0,'wood');for(let k=0;k<4;k++)for(const s of [-1,1])box(x+(k%2?.02:-.02),F+.125+k*.25,z+s*.25,.70,.23,.47,(k+s)%3?'contSand':'cream',false)}
 // The lock-up: bars from floor to ceiling, so one sees and is seen through them.
 {const {x,z,w}=JAIL.gate,[a,b,c,d]=JAIL.cell,H=-F-.36,bar=k=>box(x,F+H/2,k,.045,H,.045,'metal');for(let k=c+.36;k<d-.3;k+=.19)if(Math.abs(k-z)>w/2)bar(k);for(const s of [-1,1])box(x,F+H/2,z+s*(w/2+.03),.09,H,.09,'metal');
  for(const y of [F+.06,F+H-.04])for(const [k,l] of [[c+.3,z-w/2],[z+w/2,d-.3]])box(x,y,(k+l)/2,.06,.06,l-k,'metal',false);Object.assign(box(x,F+H/2,z,.08,H,w,'metal'),{hidden:true,plug:'celda'});
  cot(a+.85,c+1.4,.95,2.1);box(JAIL.spot[0]-.06,F+.22,JAIL.spot[1],.44,.44,.50,'wood',false);box(a+.55,F+.17,d-.6,.34,.34,.34,'wood');}
 table(222.9,-48,1.3,.8);box(223.4,F+.22,-49.5,.42,.44,.42,'wood',false);shelf(224.2,-54.45,2.6,.42);jars(224.2,-54.45,2.6,.42);
 D('SimReady_Crate',227.2,-51.2,0);hid(227.2,F+.55,-51.2,1.1,1.1,1.1,'wood');D('SimReady_Crate',224.7,-52.9,0);hid(224.7,F+.55,-52.9,1.1,1.1,1.1,'wood');
 for(const k of [-53.6,-51.2,-48.6])box(221.5,-.39,k,12.4,.18,.2,'wood',false);
 // The boat shed's store: fuel along one wall, gear and planks to hide behind.
 for(const [x,z] of FUEL.drums)hid(x,F+.45,z,.62,.9,.62,'metal');box(-1.2,F+.22,187.7,.42,.44,.42,'wood',false);shelf(2.6,188.5,3,.42);jars(2.6,188.5,3,.42);
 for(const [x,z] of [[1.2,184.6],[-1.3,185.7],[6.2,185.2]]){D('SimReady_Crate',x,z,0);hid(x,F+.55,z,1.1,1.1,1.1,'wood')}for(let k=0;k<5;k++)box(-3.4+k*.03,F+.05+k*.09,188.2,3.6,.08,.55-(k%2)*.06,'wood',false);hid(-3.4,F+.24,188.2,3.6,.48,.6,'wood');
 for(const k of [-4,-.6,2.8])box(k,-.39,185,.2,.18,7.4,'wood',false);
 // Racks in the shed: lanes to keep out of sight, once it is dark.
 for(const [x,z,d] of [[112.6,-133.4,5.4],[114.9,-134.2,3.6],[125.9,-131.4,4.6]]){for(const h of [.14,.95,1.76])box(x,h,z,.95,.06,d,'metal',false);for(const a of [-1,1])for(const b of [-1,0,1])box(x+a*.43,1.1,z+b*(d/2-.05),.07,2.2,.07,'metal',false);const s=box(x,1.1,z,.95,2.2,d,'metal');s.hidden=true;for(let k=0,y=.2;k<4;k++)D('SimReady_Box',x+(k%2?.12:-.1),z-d/2+.6+k*(d-1.2)/3,k,k%2?.98:.17)}
}
