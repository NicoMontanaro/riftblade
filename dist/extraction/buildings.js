// Building kit. Openings are real: every window and door can be crossed by a
// shot, floors are joined by walkable stairs and pitched roofs hold a body.
import {addLadder,RUNG,RAIL} from './ladders.js?v=164';
export const STEP=.30,TREAD=.46;
// Every inside stair, so that others than the player can use them.
export const stairs=new Map();
// Windows with bars, that nobody can climb through (windows.js).
export const barred=new Map();
// Every open window: [x, z, sill height, wall runs along x].
export const openings=new Map();
// Every whole building, with what is needed to furnish it (rooms.js).
export const built=[],crates=[];
// Stairs and railings are drawn from these; their boxes only hold a body up.
export const runs=[],rails=[];
// Where smoke comes out: [x, y, z, x and z of the house].
export const chimneys=[];
export function kit(B,spot=(x,z)=>[x,z]){
 // One straight wall with holes. axis 'x' runs along x at a fixed z.
 function wall(axis,fixed,a,b,y,h,th,mat,holes=[],trim='cream'){
  const hor=axis==='x',box=(s,e,lo,hi,m,solid=true,t=th,off=0)=>{if(e-s<.03||hi-lo<.03)return null;return B(hor?(s+e)/2:fixed+off,(lo+hi)/2,hor?fixed+off:(s+e)/2,hor?e-s:t,hi-lo,hor?t:e-s,m,solid)};
  // Holes that share a centre are stacked, such as a window above a door.
  const columns=[];for(const o of [...holes].sort((p,q)=>p.c-q.c||(p.lo||0)-(q.lo||0))){const last=columns.at(-1);if(last&&last[0].c===o.c)last.push(o);else columns.push([o])}
  let at=a;for(const column of columns){
   const W=Math.max(...column.map(o=>o.w)),L=column[0].c-W/2,R=L+W;box(at,L,y,y+h,mat);at=R;let from=y;
   for(const o of column){const bottom=y+(o.lo||0),top=y+o.hi;box(L,R,from,bottom,mat);box(L,o.c-o.w/2,bottom,top,mat);box(o.c+o.w/2,R,bottom,top,mat);from=top}
   box(L,R,from,y+h,mat);
  }
  for(const o of holes){
   if(o.lo>.5&&!o.bars){const [ox,oz]=hor?spot(o.c,fixed):spot(fixed,o.c);openings.set([ox,oz,y].join(),[ox,oz,y+o.lo,hor])}
   const lo=o.c-o.w/2,hi=o.c+o.w/2,bottom=y+(o.lo||0),top=y+o.hi;
   if(o.leaf){const r=box(lo+.02,hi-.02,bottom+.08,top-.02,'wood',true,.09);r.hidden=true;r.leaf={hor,w:o.w-.04,open:false,age:0}}
   if(o.plain)continue;
   const head=box(lo-.10,hi+.10,top-.005,top+.15,trim,false,th+.10);
   // Masonry closes in an arch; wood and iron take a straight lintel.
   if(head&&/^(cream|stone)$/.test(trim)&&!o.bars&&hi-lo<2.6){head.shape='arch';head.along=hor}
   for(const s of [lo,hi])box(s-.05,s+.05,bottom,top,trim,false,th+.05);
   if(o.lo){box(lo-.12,hi+.12,bottom-.085,bottom+.02,trim,false,th+.18);
    if(o.shutter)for(const k of [-1,1]){const s=o.c+k*(o.w*.75+.06);box(s-o.w/4,s+o.w/4,bottom,top,o.shutter,false,.05,o.out*(th/2+.035))}
    else if(o.bars&&barred.set([hor?spot(o.c,fixed):spot(fixed,o.c),bottom].join(),(([bx,bz])=>[bx,(bottom+top)/2,bz])(hor?spot(o.c,fixed):spot(fixed,o.c))))for(const k of [-.25,0,.25])box(o.c+k*o.w-.018,o.c+k*o.w+.018,bottom,top,'metal',false,.05)}
  }
  box(at,b,y,y+h,mat);
 }
 // Evenly spaced windows between two corners, away from the doors.
 function windows(a,b,doors,o={}){
  const w=o.w||1.1,step=o.step||2.7,n=Math.max(0,Math.floor((b-a-.7)/step)),out=[];
  for(let i=0;i<n;i++){const c=(a+b)/2+(i-(n-1)/2)*step;if(doors.every(d=>Math.abs(d.c-c)>d.w/2+w/2+.3))out.push({c,w,lo:.98,hi:2.2,...o})}
  return out;
 }
 // Pitched roof: the visible slope plus low steps that a body can stand on.
 function gable(x,z,w,d,y,rise,mat='tile',ends='stucco',over=.45){
  const along=w>=d,half=(along?d:w)/2,length=along?w:d,n=Math.max(3,Math.round(rise/.3));
  for(const [shape,m,o] of [['slopes',mat,over],['ends',ends,0]]){const r=B(x,y+rise/2,z,w+2*(along?o*.8:o),rise,d+2*(along?o:o*.8),m);r.shape=shape;r.along=along;r.roof=true;r.eave=o*rise/half}
  for(let i=0;i<n;i++){const s=2*half*(1-(i+.72)/n),h=rise/n;if(s<.3)break;const r=B(x,y+(i+.5)*h,z,along?length:s,h,along?s:length,mat,true);r.hidden=true}
 }
 // Straight flight, climbing towards "dir" (-1 north / -1 west).
 function flight(axis,x,z,y,count,dir,width=1.2,mat='wood',filled=true){
  {const [rx,rz]=spot(x,z);runs.push({axis,x:rx,z:rz,y,count,dir,width,mat})}
  for(let i=0;i<count;i++){const top=(i+1)*STEP,k=dir*i*TREAD,h=filled?top:STEP;B(axis==='z'?x:x+k,y+top-h/2,axis==='z'?z+k:z,axis==='z'?width:TREAD+.02,h,axis==='z'?TREAD+.02:width,mat,true).hidden='prop'}
  return count*TREAD;
 }
 // A railing: a body leans on the box and sees posts and bars.
 const rail=(x,y,z,w,h,d,mat)=>{const r=B(x,y,z,w,h,d,mat,true);r.hidden='prop';rails.push(r);return r};
 const parapet=(x0,x1,z0,z1,y,mat,h=.8,t=.22)=>{for(const z of [z0,z1])B((x0+x1)/2,y+h/2,z,x1-x0+t,h,t,mat,true);for(const x of [x0,x1])B(x,y+h/2,(z0+z1)/2,t,h,z1-z0-t,mat,true)};
 // Complete building on axis-aligned walls; storeys share a 3 m module.
 function building({x,z,w,d,floors=1,mat='stucco',trim='cream',roof='gable',rise=1.9,tiles='tile',front=1,back=true,side=false,shutter='siding',step=2.7,inner='wood',balcony=false,bars=false,access=false,rooms=false,doorAt=0,leaf=true}){
  // No two fronts alike: painted shutters or bare ones, masonry or timber round
  // the openings. Barracks and offices of the occupier stay plain.
  const own=Math.abs(Math.round(x*3+z*7+w*5)),handrail=trim==='cream'?'wood':'metal';
  if(shutter==='siding')shutter=['siding','postigoVerde','postigoAzul','siding','postigoRojo'][own%5];
  if(trim==='cream'&&!/rubble|stone/.test(mat))trim=['cream','stone','cream','wood'][own%4];
  const H=3,th=.28,x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,flights=floors-1+(roof==='flat'&&access?1:0);{const [mx,mz]=spot(x,z);built.push({x:mx,z:mz,w,d,floors,rooms,front,back,side,doorAt,balcony,roof,mat})}const S={x0,x1,z0,z1,top:floors*H};
  B(x,.035,z,w-th,.07,d-th,inner);B(x,.10,z1+th/2+.03,w+.2,.2,.06,'stone');B(x,.10,z0-th/2-.03,w+.2,.2,.06,'stone');
  for(let f=0;f<floors;f++){
   const y=f*H,door={c:x+doorAt,w:1.35,lo:0,hi:2.3},look={shutter,bars,step};
   for(const s of [1,-1]){const holes=f===0&&(s===front||back)?[s===front?door:{...door,leaf}]:[];
    if(balcony&&f&&s===front)for(const c of [x-w*.3,x,x+w*.3])holes.push({c,w:1.2,lo:0,hi:2.2});
    wall('x',s>0?z1:z0,x0-th/2,x1+th/2,y,H,th,mat,[...holes,...windows(x0,x1,holes,{...look,out:s})],trim);
    if(balcony&&f&&s===front)for(const c of [x-w*.3,x,x+w*.3]){const zz=(s>0?z1:z0)+s*.75;B(c,y-.09,zz,2.5,.18,1.4,'concrete',true);rail(c,y+.5,zz+s*.66,2.5,1,.08,'metal');for(const k of [-1,1])rail(c+k*1.21,y+.5,zz,.08,1,1.4,'metal')}}
   for(const s of [-1,1]){const holes=side&&f===0&&s===1?[{c:z,w:1.35,lo:0,hi:2.3}]:[];
    // The stair climbs along this wall: keep its windows out of the flight.
    const stair=(f%2?1:-1)===s&&f<flights;
    wall('z',s>0?x1:x0,z0+th/2,z1-th/2,y,H,th,mat,[...holes,...(stair?[]:windows(z0,z1,holes,{...look,out:s}))],trim)}
   if(rooms){const k=f%2?-1:1,xx=x+k*w*.17;wall('z',xx,z0+th/2,z1-th/2,y+(f?0:.07),H-.2-(f?0:.07),.16,mat,[{c:z+d*.12,w:1.3,lo:0,hi:2.25,plain:true}]);}
  }
  for(let f=1;f<=floors;f++){
   const y=f*H-.1,s=(f-1)%2?1:-1,m=f===floors?(roof==='flat'||trim==='metal'?'concrete':/siding/.test(mat)?'siding':'stucco'):inner,ax0=x0+th/2,ax1=x1-th/2,az0=z0+th/2,az1=z1-th/2;
   if(f-1<flights){
    const edge=s<0?ax0+1.3:ax1-1.3,sx=s<0?ax0+.62:ax1-.62,from=az1-1.15;
    flight('z',sx,from,f>1?(f-1)*H:0,10,-1,1.22,inner==='wood'?'wood':'concrete');
    const land=from-9.5*TREAD-.02;{const [mx,mz]=spot(x,z),a=mx-x,b=mz-z;stairs.set([sx+a,from+b,f].join(),{x:sx+a,foot:from+.6+b,top:land-.5+b,y0:(f-1)*H,y1:f*H,box:[x0+a,x1+a,z0+b,z1+b]})}
    B((s<0?edge+ax1:ax0+edge)/2,y,z,s<0?ax1-edge:edge-ax0,.2,az1-az0,m,true);
    B(s<0?(ax0+edge)/2:(edge+ax1)/2,y,(az0+land)/2,1.3,.2,land-az0,m,true);
    rail(edge,y+.55,(land+az1)/2,.08,.9,az1-land,handrail);
   }else B(x,y,z,w-th,.2,d-th,m,true);
  }
  dress({x,z,w,d,x0,x1,z0,z1,th,floors,H,mat,trim,roof,rise,front,back,side,doorAt,balcony});
  if(roof==='gable')gable(x,z,w+th,d+th,floors*H,rise,tiles,mat);
  else{parapet(x0,x1,z0,z1,floors*H,mat);B(x,floors*H+.83,z1,w+.42,.08,.36,trim);B(x,floors*H+.83,z0,w+.42,.08,.36,trim);for(const k of [x0,x1])B(k,floors*H+.83,z,.36,.08,d-.2,trim)}
  return S;
 }
 // What the outside of a house shows: a stone foot, corners, a band at every
 // storey, gutters with their pipes, a chimney and a small roof at the door.
 function dress({x,z,w,d,x0,x1,z0,z1,th,floors,H,mat,trim,roof,rise,front,back,side,doorAt,balcony}){
  const rough=/rubble|stone/.test(mat),post=/siding|plank/.test(mat)?'wood':trim==='metal'?'stone':trim,t=th+.10,top=floors*H,c=x+doorAt;
  // Dressed blocks tie the corners of a rubble house, long and short by turns.
  if(rough)for(const kx of [x0,x1])for(const kz of [z0,z1]){const n=Math.round(top/.38),h=top/n;for(let i=0;i<n;i++){const L=i%2?.74:.46,W=i%2?.46:.74,sx=kx===x0?1:-1,sz=kz===z0?1:-1;B(kx+sx*(L/2-th/2-.045),(i+.5)*h,kz+sz*(W/2-th/2-.045),L,h-.018,W,'cream')}}
  if(!rough){
   for(const s of [-1,1]){const zz=s>0?z1:z0,gap=s===front||back?.8:0,span=(a,b)=>b-a>.05&&B((a+b)/2,.26,zz,b-a,.52,t,'stone');if(gap){span(x0-t/2,c-gap);span(c+gap,x1+t/2)}else span(x0-t/2,x1+t/2);
    const xx=s>0?x1:x0,run=(a,b)=>b-a>.05&&B(xx,.26,(a+b)/2,t,.52,b-a,'stone');if(side&&s>0){run(z0,z-.8);run(z+.8,z1)}else run(z0,z1);
    for(const k of [z0,z1])B(xx,top/2,k,th+.07,top,th+.07,post);
    for(let f=1;f<floors;f++){B(x,f*H-.03,zz,w+th,.17,th+.08,post);B(xx,f*H-.03,z,th+.08,.17,d+th,post)}}
   if(!balcony&&/gable/.test(roof)){const zz=front>0?z1:z0;const l=[B(c,2.92,zz+front*(th/2+.42),2.0,.07,.84,'wood')];for(const k of [-.86,.86])l.push(B(c+k,2.62,zz+front*(th/2+.04),.07,.62,.07,'wood'),B(c+k,2.84,zz+front*(th/2+.36),.07,.07,.66,'wood'));l[0].awning=l}
  }
  if(roof==='gable'){
   gutters(x,z,w+th,d+th,top,rise,.45);
   if(!/corrug/.test(mat)){const along=w>=d,cx=x+(along?w*.3:d*0+w*.2),cz=z-(along?d*.2:d*.3),h=rise*.62+.75;B(cx,top+h/2+.1,cz,.62,h,.62,rough?'rubble':'brick',true);B(cx,top+h+.14,cz,.78,.1,.78,'stone');const [mx,mz]=spot(x,z);chimneys.push([cx+mx-x,top+h+.25,cz+mz-z,mx,mz])}
  }else for(const k of [x0+.35,x1-.35]){const zz=(front>0?z0:z1)-front*(th/2+.06);B(k,top/2+.1,zz,.09,top+.2,.09,'metal')}
 }
 function gutters(x,z,w,d,y,rise,over){
  const along=w>=d,half=(along?d:w)/2,length=(along?w:d)+over*1.5,low=y-over*rise/half;
  for(const s of [-1,1]){const u=s*(half+over+.03),B2=(a,yy,b,l,h,q)=>along?B(x+a,yy,z+b,l,h,q,'metal'):B(x+b,yy,z+a,q,h,l,'metal');
   B2(0,low-.02,u,length,.09,.13);const a=(along?w:d)/2-.42;B2(a,low-.09,s*(half+(over+.08)/2),.07,.07,over);B2(a,(low-.05)/2,s*(half+.075),.075,low-.05,.075)}
 }
 // Large hall with vehicle gates in both ends, a gallery and a low roof.
 function hall({x,z,w,d,h=6.6,mat='corrug',base='concrete',roof='corrug',gallery=true,gate=4.4}){
  const th=.3,x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,G={c:x,w:gate,lo:0,hi:4.1};{const [mx,mz]=spot(x,z);built.push({x:mx,z:mz,w,d,floors:1,front:1,hall:true,gate,gallery,mat})}
  B(x,.03,z,w-th,.06,d-th,'concrete');
  for(const [zz,s] of [[z0,-1],[z1,1]]){wall('x',zz,x0-th/2,x1+th/2,0,1.1,th+.04,base,[{...G,hi:1.1,plain:true}]);wall('x',zz,x0-th/2,x1+th/2,1.1,h-1.1,th,mat,[{...G,lo:0,hi:3.0},...[-1,1].map(k=>({c:x+k*w*.36,w:2,lo:2.4,hi:3.7,bars:true}))],'metal')}
  for(const xx of [x0,x1]){const door=xx===x1?[{c:z+d*.27,w:1.4,lo:0,hi:1.1,plain:true}]:[];wall('z',xx,z0+th/2,z1-th/2,0,1.1,th+.04,base,door);
   wall('z',xx,z0+th/2,z1-th/2,1.1,h-1.1,th,mat,[...(door.length?[{...door[0],hi:1.25}]:[]),...windows(z0,z1,door,{w:1.9,step:4.2,lo:2.5,hi:3.8,bars:true})],'metal')}
  for(let k=z0+4;k<z1-2;k+=4.6)for(const s of [-1,1])B(x+s*(w/2-.34),h/2,k,.26,h,.26,'metal',true);
  gable(x,z,w+th,d+th,h,1.5,roof,mat,.3);gutters(x,z,w+th,d+th,h,1.5,.3);
  // The leaves of both gates stand open against the wall, hung from their rail.
  for(const [zz,s] of [[z0,-1],[z1,1]]){const o=zz+s*(th/2+.12),leaf=gate/2,m=/siding|plank/.test(mat)?'wood':'metal';
   B(x,3.16,o,gate*2+.5,.09,.10,'metal');for(const k of [-1,1]){const c=x+k*(gate/2+leaf/2+.12);B(c,1.55,o,leaf,3.0,.06,mat==='brick'?'siding':mat);for(const y of [.2,1.55,2.92])B(c,y,o+s*.045,leaf,.13,.04,m);for(const q of [-1,1])B(c+q*(leaf/2-.07),1.55,o+s*.045,.13,3.0,.04,m)}
   for(const k of [-1,1])B(x+k*(w/2+.02),h/2,zz+s*.02,.2,h,.2,'metal')}
  {const along=w>=d,L=(along?w:d)*.3;for(const k of [-1,0,1]){const a=k*L;B(x+(along?a:0),h+1.68,z+(along?0:a),.85,.5,.85,'metal',true);B(x+(along?a:0),h+1.97,z+(along?0:a),1.1,.08,1.1,'metal')}}
  if(gallery){const y=3,gx=x0+th/2+1.5;B(gx,y-.1,z-.5,3,.2,d-th-1,'wood',true);rail(gx,y+.5,z1-th/2-1.04,3,1,.07,'metal');for(const [a,b] of [[z0+th/2,z1-th/2-2.45]])rail(gx+1.46,y+.5,(a+b)/2,.07,1,b-a,'metal');
   flight('x',gx+1.5+9.5*TREAD,z1-th/2-1.75,0,10,-1,1.3,'metal')}
 }
 const colours=['contRed','contBlue','contGreen','contSand'];
 function container(x,z,axis='z',level=0,c=0,open=false){
  const L=6,W=2.4,H=2.6,y=level*H,w=axis==='x'?L:W,d=axis==='x'?W:L,m=colours[c%4];{const [mx,mz]=spot(x,z);crates.push({x:mx,y,z:mz,axis,open,n:Math.round(Math.abs(x*3+z))+level})}
  if(!open){B(x,y+H/2,z,w,H,d,m,true);return}
  B(x,y+.06,z,w,.12,d,'wood',true);B(x,y+H-.06,z,w,.12,d,m,true);
  for(const s of [-1,1])axis==='x'?B(x,y+H/2,z+s*(W/2-.05),L,H-.24,.1,m,true):B(x+s*(W/2-.05),y+H/2,z,.1,H-.24,L,m,true);
 }
 function watchtower(x,z,dir=1){
  const y=4.2;B(x,y-.1,z,3.4,.2,3.4,'wood',true);
  for(const a of [-1,1])for(const b of [-1,1])B(x+a*1.5,3.3,z+b*1.5,.22,6.6,.22,'wood',true);
  for(const s of [-1,1])B(x+s*1.66,y+.5,z,.1,1,3.4,'siding',true);B(x,y+.5,z-1.66*dir,3.4,1,.1,'siding',true);
  B(x-1.13,y+.5,z+1.66*dir,1.14,1,.1,'siding',true);B(x+1.13,y+.5,z+1.66*dir,1.14,1,.1,'siding',true);
  gable(x,z,3.8,3.8,6.6,.9,'corrug','siding',.2);
  // An upright ladder against the open side; its rails go on up as handholds.
  const lz=z+dir*1.80;for(const s of [-1,1]){B(x+s*.25,(y+RAIL)/2,lz,.05,y+RAIL,.075,'wood');B(x+s*.25,y-.10,lz-dir*.06,.05,.07,.14,'metal');B(x+s*.25,2.1,lz-dir*.15,.04,.04,.28,'metal')}
  for(let r=RUNG;r<y+.01;r+=RUNG)B(x,r-.018,lz,.46,.036,.045,'wood');B(x,2.1,z+dir*1.5,3,.10,.10,'wood');
  const [mx,mz]=spot(x,z),oz=mz-z;addLadder(mx,lz+oz,dir,y);const foot=mz+dir*2.25,back=mz-dir*1.7,front=foot+dir*1.1;
  stairs.set(['atalaya',mx,mz].join(),{x:mx,foot,top:mz+dir*1.05,y0:0,y1:y,ladder:true,box:[mx-1.7,mx+1.7,Math.min(back,front),Math.max(back,front)]});
 }
 function tower({x,z,w=5.4,h=9,mat='rubble',trim='cream',spire=4}){
  // Square stair tower: five flights and corner landings up to an open belfry.
  const th=.4,half=w/2,i=half-th/2,L=1.1,run=4;
  B(x,.035,z,w-th,.07,w-th,'cobble');
  wall('x',z+half,x-half-th/2,x+half+th/2,0,h,th,mat,[{c:x,w:1.3,lo:0,hi:2.3},{c:x,w:.5,lo:4.4,hi:5.6}],trim);wall('x',z-half,x-half-th/2,x+half+th/2,0,h,th,mat,[{c:x,w:.5,lo:5.8,hi:7}],trim);
  for(const s of [-1,1])wall('z',x+s*half,z-half+th/2,z+half-th/2,0,h,th,mat,[{c:z,w:.5,lo:6.4,hi:7.6}],trim);
  const c=i-L/2,corners=[[c,c],[c,-c],[-c,-c],[-c,c]],inner=2*(i-L),tread=inner/run;let y=0;
  for(let f=0;f<6;f++){
   const [ax,az]=corners[f%4],[bx,bz]=corners[(f+1)%4],dx=Math.sign(bx-ax),dz=Math.sign(bz-az);
   for(let k=0;k<run;k++){y+=STEP;const t=L/2+(k+.5)*tread;B(x+ax+dx*t,y-.15,z+az+dz*t,dx?tread+.02:L,.3,dz?tread+.02:L,'stone',true)}
   y+=STEP;B(x+bx,y-.15,z+bz,L,.3,L,'stone',true);
  }
  const top=y;
  // Belfry floor leaves the last flight open.
  B(x-L/2,top-.1,z+L/2,2*i-L,.2,2*i-L,'wood',true);B(x+i-L/2,top-.1,z+L/2+.75,L,.2,2*i-L-1.5,'wood',true);
  for(let yy=h;yy<top;yy=top)for(const s of [-1,1]){B(x,(h+top)/2,z+s*half,w+th,top-h,th,mat,true);B(x+s*half,(h+top)/2,z,th,top-h,w-th,mat,true)}
  const up=Math.max(top,h);
  for(const s of [-1,1]){wall('x',z+s*half,x-half-th/2,x+half+th/2,up,3.4,th,mat,[{c:x,w:2.6,lo:.95,hi:2.7}],trim);wall('z',x+s*half,z-half+th/2,z+half-th/2,up,3.4,th,mat,[{c:z,w:2.6,lo:.95,hi:2.7}],trim)}
  B(x,up+3.45,z,w+.9,.3,w+.9,trim,true).roof=true;const r=B(x,up+3.6+spire/2,z,w+.5,spire,w+.5,'tile');r.shape='pyramid';r.roof=true;
  return up;
 }
 return {rail,wall,windows,gable,flight,parapet,building,hall,container,watchtower,tower};
}
