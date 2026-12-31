// Occupied camps: authored scenes where the invaders live, rest and work.
// Pure data and rules; camp-assets.js draws them and enemies.js runs routines.
// A camp follows from what it is for. Each kind is laid out once, with its way
// in towards +z, and turned a number of quarters so that it faces its road.
// props: [model, dx, dz, yaw]. kit: [piece of yards.js, dx, dz, yaw].
// posts: [dx, dz, look, act, role, weapon, gun]. "look" is a point relative to
// the centre that the body faces.
const Q=Math.PI/2,P=Math.PI;
// Sandbags are there because somebody stands behind them: one in front of the
// guard and one at each side; he comes and goes from the back.
const nest=(x,z)=>[['Camp_Sandbags',x,z+1.2,0],['Camp_Sandbags',x-1.4,z+.2,Q],['Camp_Sandbags',x+1.4,z+.2,Q]];
// A low fence of stakes and branches, by its middle points.
const fence=l=>l.map(([x,z,t=0])=>['Camp_Cerca',x,z,t]);
const back=fence([[-4.0,-6.3],[-1.5,-6.3],[1.0,-6.3],[-6.3,-3.7,Q],[6.3,-3.7,Q]]);
const slots=[[5.3,-.8,-Q],[-5.3,-.6,Q],[5.3,1.7,-Q],[-5.3,2.0,Q]];
const fit=(kinds,at=slots)=>kinds.map((k,i)=>[k,...at[i]]);
const R=(o)=>({rifle:['patrol','rifle','carbine'],smg:['scout','rifle','smg'],best:['elite','rifle','carbine'],blade:['patrol','katana'],eyes:['scout','rifle','carbine']})[o];
const kinds={
 // Fire in the middle, tents in a row behind it, the stores at the sides and
 // one man awake at the way in.
 vivac:(o={})=>({fire:[0,.4],
  props:[['Camp_Fire',0,.4,0],['Camp_Log',0,-1.65,0],['Camp_Log',-2.05,.4,Q],['Camp_Tent',-3.5,-4.3,0],...(o.tents===2?[]:[['Camp_Tent',0,-4.6,0]]),['Camp_Tent',3.5,-4.3,0],['Camp_Pack',-1.9,-3.4,.4],['Camp_Pack',5.0,-3.3,1.9],['Camp_Barrel',-1.4,5.0,0],...nest(2.6,4.4),...back],
  kit:fit(o.kit||['lenera','cajonada']),
  posts:[[-.5,-1.55,[0,.4],'sit',...R('rifle')],[.65,-1.6,[0,.4],'sit',...R(o.second||'blade')],[-1.95,.5,[0,.4],'sit',...R('smg')],[2.6,4.4,[2.6,14],'guard',...R('best')]],chest:[1.75,-4.7]}),
 // Those who sleep lie side by side under the canvas; the fire is kept low.
 descanso:(o={})=>({fire:[0,1.2],
  props:[['Camp_Fire',0,1.2,0],['Camp_Tarp',-2.4,-3.6,0],['Camp_Tarp',1.9,-3.6,0],['Camp_Bedroll',-3.1,-3.5,P],['Camp_Bedroll',-1.8,-3.5,P],['Camp_Bedroll',1.2,-3.5,P],['Camp_Bedroll',2.5,-3.5,P],['Camp_Pack',-3.1,-1.9,.8],['Camp_Pack',2.6,-1.9,.2],['Camp_Log',-2.05,1.2,Q],...nest(2.7,4.5),...back],
  kit:fit(o.kit||['lenera','letrina']),
  posts:[[-3.1,-3.5,[-3.1,4],'sleep',...R('rifle')],[-1.8,-3.5,[-1.8,4],'sleep',...R('smg')],[1.2,-3.5,[1.2,4],'sleep',...R(o.third||'blade')],[2.7,4.5,[2.7,14],'guard',...R(o.guard||'eyes')]],chest:[-.3,-4.6]}),
 // A line across the way with a gap to go through, the sentry box beside the
 // gap and a table under the canvas where papers are looked at.
 control:(o={})=>({fire:null,
  props:[['Camp_Sandbags',-4.3,3.6,0],['Camp_Sandbags',-2.1,3.6,0],['Camp_Sandbags',2.1,3.6,0],['Camp_Sandbags',4.3,3.6,0],['Camp_Sandbags',-5.5,2.5,Q],['Camp_Sandbags',5.5,2.5,Q],['Camp_Barrel',0,.3,0],['Camp_Tarp',-3.0,-2.4,0],['Camp_Table',-3.0,-1.9,0],['Camp_Tent',3.6,-3.9,0],['Camp_Pack',1.9,-3.4,.5],...fence([[-4.0,-6.3],[4.0,-6.3],[-6.3,-3.4,Q],[6.3,-3.4,Q]])],
  kit:[['garita',4.4,.6,0],...fit(o.kit||['municion','letrina'],[[-5.4,-.4,Q],[1.0,-5.6,0],[5.4,-1.4,-Q]])],
  posts:[[-2.3,2.4,[-2.3,14],'guard',...R('rifle')],[2.2,2.4,[2.2,14],'guard',...R('best')],[-3.0,-3.1,[-3.0,-1.9],'guard',...R('smg')],[0,-4.6,[0,-14],'guard',...R('blade')]],chest:[-4.9,-4.4]}),
 // Targets against a bank of sandbags, a firing line and somebody in charge.
 tiro:(o={})=>({fire:null,
  props:[...[-3,-1,1,3].map(x=>['Camp_Target',x,-4.6,0]),...[-3.3,-1.1,1.1,3.3].map(x=>['Camp_Sandbags',x,-5.8,0]),...(o.blades?[]:[-2.3,2.3].map(x=>['Camp_Sandbags',x,.9,0])),['Camp_Tent',5.4,1.4,-Q],['Camp_Tent',-5.4,1.4,Q],['Camp_Pack',-3.6,3.2,1.1],['Camp_Log',-1.4,5.3,0],...fence([[-5.6,-4.2,Q],[5.6,-4.2,Q]])],
  kit:[['municion',2.6,4.6,P],...fit(o.kit||[],[[5.3,4.2,-Q]])],
  posts:o.blades?[[-3,-3.3,[-3,-4.6],'drill',...R('blade')],[-1,-3.3,[-1,-4.6],'drill','scout','katana'],[3,-3.3,[3,-4.6],'drill',...R('blade')],[.2,1.9,[0,-4],'guard',...R('best')]]
   :[[1,-3.3,[1,-4.6],'drill',...R('blade')],[-2.3,2.1,[-2.3,-4.6],'guard',...R('eyes')],[2.3,2.1,[2.3,-4.6],'guard',...R('smg')],[0,3.4,[0,-4],'guard',...R('best')]],chest:[-5.2,4.4]}),
 mando:()=>({fire:[3.9,1.6],
  props:[['Camp_Command',0,-2.4,0],['Camp_Table',0,-2.1,0],['Camp_Fire',3.9,1.6,0],['Camp_Log',3.9,-.4,0],['Camp_Tent',-5.2,-3.6,Q],['Camp_Tent',-5.2,-.9,Q],['Camp_Barrel',-1.0,2.8,0],...nest(-3.0,4.7),...fence([[-3.8,-6.6],[-1.3,-6.6],[3.7,-6.6],[7.0,-3.0,Q],[7.0,-.4,Q]])],
  kit:[['radio',1.6,-3.6,0],['municion',5.6,-3.4,-Q],['pallet',5.4,-5.4,-Q],['letrina',-6.0,-5.7,Q]],
  posts:[[0,-.95,[0,-2.1],'guard','elite','rifle','carbine','Capitán de ocupación'],[1.55,-2.1,[0,-2.1],'guard','patrol','rifle','smg'],[3.6,-.3,[3.9,1.6],'sit',...R('rifle')],[-3.0,4.7,[-3.0,14],'guard',...R('best')],[1.2,-6.0,[1.2,-15],'guard','scout','katana']],chest:[-1.8,-3.8]}),
 // No fire and no tents: a bank facing the way, and nothing to be seen by.
 emboscada:(o={})=>({fire:null,
  props:[['Camp_Sandbags',-3.0,3.3,.3],['Camp_Sandbags',-.8,3.7,0],['Camp_Sandbags',1.4,3.7,0],['Camp_Sandbags',3.6,3.3,-.3],['Camp_Sandbags',-4.6,2.0,Q],['Camp_Sandbags',5.2,2.0,Q],['Camp_Bedroll',1.6,-3.2,P],['Camp_Bedroll',2.9,-3.2,P],['Camp_Pack',.3,-3.0,.5],['Camp_Pack',4.0,-2.6,1.2],...fence([[-4.4,-2.6,Q],[2.2,-5.4]])],
  kit:fit(o.kit||['municion'],[[-2.6,-.6,Q],[4.6,-.6,-Q]]),
  posts:[[-.8,2.5,[-.8,14],'guard',...R('best')],[2.0,2.5,[2.0,14],'guard',...R('eyes')],[1.6,-3.2,[1.6,4],'sleep',...R('smg')],[-1.4,-5.0,[-4,-14],'guard',...R('blade')]],chest:[-2.8,-3.4]}),
 // Two ovens in line, the wood stacked by them, and those who feed them.
 carbon:()=>({fire:[0,1.4],
  props:[['Camp_Fire',0,1.4,0],['Camp_Log',-2.05,1.4,Q],['Camp_Log',0,3.4,0],['Camp_Tent',5.0,-1.6,-Q],['Camp_Tent',5.0,1.2,-Q],['Camp_Barrel',-.2,-4.4,0],['Camp_Barrel',-3.9,2.9,0],...nest(3.4,4.6),...fence([[-3.4,-6.4],[-.9,-6.4],[1.6,-6.4]])],
  kit:[['horno',-2.4,-4.4,0],['horno',2.0,-4.4,0],['lenera',-5.4,-3.2,Q],['lenera',-5.4,-.8,Q]],
  posts:[[-1.95,1.5,[0,1.4],'sit',...R('blade')],[.5,3.3,[0,1.4],'sit',...R('smg')],[3.4,4.6,[3.4,14],'guard',...R('best')],[-4.6,1.4,[-14,1.4],'guard',...R('eyes')]],chest:[4.4,-4.2]}),
 // What is being kept stands in rows under canvas, fenced, with one way in.
 deposito:()=>({fire:[-2.6,2.2],
  props:[['Camp_Fire',-2.6,2.2,0],['Camp_Log',-2.6,.15,0],['Camp_Tarp',-1.6,-3.0,0],['Camp_Tent',-5.4,-1.8,Q],['Camp_Barrel',-.2,4.6,0],...nest(2.6,4.4),...fence([[-3.9,-5.8],[1.1,-5.8],[3.6,-5.8],[6.2,-3.4,Q]])],
  kit:[['pallet',1.4,-3.8,0],['pallet',3.6,-3.8,0],['municion',4.8,-1.2,-Q],['cajonada',2.0,-1.0,P]],
  posts:[[-3.1,.25,[-2.6,2.2],'sit',...R('best')],[-2.0,.2,[-2.6,2.2],'sit',...R('blade')],[2.6,4.4,[2.6,14],'guard',...R('best')],[-5.6,1.2,[-14,1.2],'guard',...R('smg')]],chest:[-1.6,-3.6]})};
const spin=q=>{const c=Math.round(Math.cos(q*Q)),s=Math.round(Math.sin(q*Q));return ([x,z])=>[x*c+z*s,-x*s+z*c]};
const site=(id,name,scene,x,z,r,kind,q,o={})=>{
 const t=kinds[kind](o),go=spin(q),turn=([k,dx,dz,yaw])=>[k,...go([dx,dz]),yaw+q*Q];
 return {id,name,scene,x,z,r,kind,q,...(o.water?{water:true}:{}),fire:t.fire&&go(t.fire),props:t.props.map(turn),kit:t.kit.map(turn),posts:t.posts.map(([dx,dz,look,...rest])=>[...go([dx,dz]),go(look),...rest]),chest:go(t.chest)};
};
export const campSites=[
 site('fogon','CAMPAMENTO DEL FOGÓN','Descansan alrededor del fuego',-64,-28,7,'vivac',2,{kit:['lenera','cajonada','tendedero']}),
 site('descanso','VIVAC DEL VALLE','Duermen; queda un centinela',62,-27,6.5,'descanso',2),
 site('control','CONTROL DE RUTA','Controlan el paso del valle',92,-66,6.5,'control',1),
 site('instruccion','CAMPO DE INSTRUCCIÓN','Entrenan con hojas frente a los blancos',-37,-67,7,'tiro',0,{blades:true}),
 site('mando','PUESTO DE MANDO','El capitán planifica la próxima incursión',36,-67,8,'mando',0),
 site('aserradero','CAMPAMENTO DEL MONTE','Cocinan y vigilan el camino al cuartel',-74,-128,7,'vivac',2,{kit:['lenera','lenera','barriles'],tents:2,second:'eyes'}),
 site('loma','PUESTO DE LA LOMA','Bloquean el paso hacia el puerto',74,-128,7,'control',2,{kit:['municion','letrina','cajonada']}),
 site('cumbre','VIVAC DE LA CUMBRE','La guardia del fuerte duerme por turnos',-80,-228,7,'descanso',1,{kit:['lenera','municion','letrina'],guard:'best',third:'eyes'}),
 site('lomas','CAMPO DE TIRO','Practican antes del relevo',92,-224,6.5,'tiro',3,{kit:['cajonada']}),
 site('carpincheros','PUESTO DE LA COSTA','Le sacaron el lugar a unos pescadores',-239,-6,7,'vivac',2,{kit:['lenera','redes','cajonada','remos'],tents:2,second:'smg'}),
 site('isleta','EMBOSCADA DE LA ISLETA','Esperan ocultos junto al terraplén',185,-91,6.5,'emboscada',2),
 site('malezal','VIVAC DEL MALEZAL','Una columna descansa antes de seguir',-224,-212,7,'vivac',0,{kit:['lenera','cajonada','letrina'],second:'best'}),
 // South of the woods.
 site('picada','VIVAC DE LA PICADA','Abren una picada hacia el arroyo',-180,30,7,'vivac',1,{kit:['lenera','lenera','letrina','cajonada']}),
 site('carboneros','HORNOS DE CARBÓN','Queman el monte y vigilan el humo',-84,150,7,'carbon',3),
 site('desvio','PUESTO DEL DESVÍO','Controlan el camino a la arrocera',90,62,6.5,'control',1,{kit:['municion','letrina']}),
 site('canal','VIVAC DEL CANAL','Duermen la siesta junto al arroyo',216,122,6.5,'descanso',3,{kit:['lenera','tendedero'],third:'best'}),
 site('vado','CONTROL DEL VADO','Cobran el paso por el vado',-88,220,6.5,'control',3,{kit:['cajonada','letrina','tacho']}),
 site('costanera','CAMPAMENTO DE LA COSTA','Esperan la lancha con las provisiones',86,230,7,'vivac',1,{kit:['lenera','barriles','remos'],second:'eyes'}),
 site('cruce','PARADA DEL CRUCE','Una columna descansa al costado del camino',-40,282,7,'vivac',2,{kit:['carro','lenera'],tents:2,second:'best'}),
 site('bajo','EMBOSCADA DEL BAJO','Esperan ocultos al borde del bañado',206,276,6.5,'emboscada',3),
 // On islands: whoever wants them comes by water.
 site('isla','DEPÓSITO DE LA ISLA','Guardan lo que no quieren que nadie vea',-228,246,7.5,'deposito',1,{water:true}),
 {id:'juncal',name:'PUESTO DEL JUNCAL',scene:'Vigilan la laguna desde el agua',x:186,z:222.5,r:5,kind:'juncal',q:2,fire:null,water:true,
  props:[['Camp_Table',-.6,-1.4,0],['Camp_Barrel',-2.8,1.2,0],['Camp_Sandbags',-2.0,-3.2,0],['Camp_Pack',1.8,.8,.5]],kit:[['redes',3.2,1.8,-Q]],
  posts:[[-.6,-2.4,[-.6,-12],'guard','patrol','rifle','carbine'],[2.4,-2.6,[10,-10],'guard','elite','rifle','carbine'],[-3.8,-.6,[-14,0],'guard','scout','rifle','smg']],
  chest:[1.6,2.6]}
];
export const campClear=(x,z,pad=1)=>!campSites.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+pad);
export const campAt=(x,z)=>campSites.find(c=>Math.hypot(x-c.x,z-c.z)<c.r+2)||null;
// Collision for each prop: [dx, dz, w, h, d] in the prop's own frame.
const bodies={Camp_Tent:[[0,0,1.9,1.5,2.5]],Camp_Fire:[[0,0,.95,.36,.95]],Camp_Barrel:[[0,0,.62,.9,.62]],Camp_Sandbags:[[0,0,2.1,.92,.62]],Camp_Target:[[0,0,.55,1.75,.34]],Camp_Table:[[0,0,1.5,.84,.85]],Camp_Cerca:[[0,0,2.4,.92,.16]],Camp_Log:[],
 Camp_Tarp:[[-1.35,1.0,.12,1.2,.12],[1.35,1.0,.12,1.2,.12]],Camp_Command:[[-2.4,-1.9,.14,2.4,.14],[2.4,-1.9,.14,2.4,.14],[-2.4,1.9,.14,2.4,.14],[2.4,1.9,.14,2.4,.14]]};
export function populateCamps(B,decor){
 for(const c of campSites){
  decor.push(['Camp_Ground',c.x,.022,c.z,c.x,c.r/6,1,c.r/6]);
  for(const [model,dx,dz,yaw] of c.props){
   decor.push([model,c.x+dx,.02,c.z+dz,yaw]);
   const cs=Math.cos(yaw),sn=Math.sin(yaw);
   for(const [x,z,w,h,d] of bodies[model]||[])B(c.x+dx+x*cs+z*sn,h/2,c.z+dz-x*sn+z*cs,Math.abs(w*cs)+Math.abs(d*sn),h,Math.abs(w*sn)+Math.abs(d*cs),'wood',true).hidden=true;
  }
 }
}
// Which camps are in use changes with every raid; practice shows them all.
export const ACTIVE=13;
export function openCamps(run=0,all=false){return campSites.map((c,i)=>({id:c.id,occupied:all||((i*5-run)%campSites.length+campSites.length)%campSites.length<ACTIVE,cleared:false}))}
export function campCrew(site,level=0){
 return site.posts.map(([dx,dz,[lx,lz],act,role,weapon,gun,title],i)=>({camp:site.id,x:site.x+dx,z:site.z+dz,role,weapon,gun:gun||'carbine',title,level,post:{x:site.x+dx,z:site.z+dz,act,yaw:Math.atan2(lx-dx,-(lz-dz)),phase:i*1.7}}));
}
