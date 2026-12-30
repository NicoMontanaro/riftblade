// Occupied camps: authored scenes where the invaders live, rest and work.
// Pure data and rules; camp-assets.js draws them and enemies.js runs routines.
// props: [model, dx, dz, yaw]. posts: [dx, dz, look, act, role, weapon, gun].
// "look" is a point relative to the centre that the body faces.
const fire=[0,0];
export const campSites=[
 {id:'fogon',name:'CAMPAMENTO DEL FOGÓN',scene:'Descansan alrededor del fuego',x:-64,z:-28,r:7,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Log',0,2.05,0],['Camp_Log',-2.05,0,Math.PI/2],['Camp_Tent',4.7,-3.2,-.9],['Camp_Tent',-3.9,-4.4,.6],['Camp_Pack',2.4,-2.1,.4],['Camp_Pack',-2.7,2.3,1.9]],
  posts:[[-.5,1.95,fire,'sit','patrol','rifle','carbine'],[.65,2.0,fire,'sit','patrol','katana'],[-1.95,.1,fire,'sit','scout','rifle','smg'],[4.6,3.7,[9,8],'guard','patrol','rifle','carbine']],
  chest:[1.4,-4.7]},
 {id:'descanso',name:'VIVAC DEL VALLE',scene:'Duermen; queda un centinela',x:62,z:-27,r:6.5,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Tarp',-3.2,-1.6,Math.PI/2],['Camp_Bedroll',-3.3,-2.5,-Math.PI/2],['Camp_Bedroll',-3.3,-.7,-Math.PI/2],['Camp_Bedroll',1.5,-3.0,Math.PI],['Camp_Pack',-1.3,2.5,.8]],
  posts:[[-3.3,-2.5,[4,-2.5],'sleep','patrol','rifle','carbine'],[-3.3,-.7,[4,-.7],'sleep','scout','rifle','smg'],[1.5,-3.0,[1.5,4],'sleep','patrol','katana'],[2.4,2.7,[-6,10],'guard','scout','rifle','carbine']],
  chest:[3.6,-3.4]},
 {id:'control',name:'CONTROL DE RUTA',scene:'Controlan el paso del valle',x:92,z:-66,r:6.5,fire:null,
  props:[['Camp_Sandbags',-2.6,2.2,0],['Camp_Sandbags',2.8,2.2,0],['Camp_Sandbags',-4.4,.3,Math.PI/2],['Camp_Barrel',2.9,-1.0,0],['Camp_Tarp',-3.6,-2.6,0],['Camp_Pack',-3.0,-2.5,.5]],
  posts:[[-1.2,3.4,[-1.2,12],'guard','patrol','rifle','carbine'],[1.3,3.4,[1.3,12],'guard','patrol','rifle','smg'],[1.9,-1.2,[2.9,-1.0],'guard','scout','katana'],[0,-3.8,[0,-12],'guard','patrol','rifle','carbine']],
  chest:[-3.9,-3.2]},
 {id:'instruccion',name:'CAMPO DE INSTRUCCIÓN',scene:'Entrenan con hojas frente a los blancos',x:-37,z:-67,r:7,fire:null,
  props:[['Camp_Target',-2.2,-3.2,0],['Camp_Target',0,-3.2,0],['Camp_Target',2.2,-3.2,0],['Camp_Tent',5.0,1.6,-1.6],['Camp_Sandbags',-4.8,1.4,Math.PI/2],['Camp_Pack',3.3,3.0,1.1]],
  posts:[[-2.2,-1.9,[-2.2,-3.2],'drill','patrol','katana'],[0,-1.9,[0,-3.2],'drill','scout','katana'],[2.2,-1.9,[2.2,-3.2],'drill','patrol','katana'],[.2,1.9,[0,-3],'guard','elite','rifle','carbine']],
  chest:[4.4,3.9]},
 {id:'mando',name:'PUESTO DE MANDO',scene:'El capitán planifica la próxima incursión',x:36,z:-67,r:8,fire:[3.6,3.0],
  props:[['Camp_Command',0,-2.2,0],['Camp_Table',0,-1.9,0],['Camp_Fire',3.6,3.0,0],['Camp_Log',3.6,5.0,0],['Camp_Sandbags',-4.8,3.4,.5],['Camp_Tent',-5.4,-3.4,.9],['Camp_Barrel',4.7,-2.4,0]],
  posts:[[0,-.75,[0,-1.9],'guard','elite','rifle','carbine','Capitán de ocupación'],[1.55,-1.9,[0,-1.9],'guard','patrol','rifle','smg'],[3.6,4.9,[3.6,3.0],'sit','patrol','rifle','carbine'],[-4.0,4.7,[-9,12],'guard','elite','rifle','carbine'],[4.9,-5.0,[10,-10],'guard','scout','katana']],
  chest:[-1.7,-3.5]},
 {id:'aserradero',name:'CAMPAMENTO DEL MONTE',scene:'Cocinan y vigilan el camino al cuartel',x:-74,z:-128,r:7,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Log',0,-2.05,0],['Camp_Log',2.05,0,Math.PI/2],['Camp_Tent',-4.6,-2.6,.8],['Camp_Tent',3.6,-4.4,-.4],['Camp_Barrel',-3.2,2.9,0],['Camp_Pack',2.6,2.4,.7]],
  posts:[[.5,-1.95,fire,'sit','patrol','rifle','smg'],[1.95,.2,fire,'sit','scout','rifle','carbine'],[-4.4,3.8,[-10,8],'guard','elite','rifle','carbine'],[4.8,2.8,[10,4],'guard','patrol','katana']],
  chest:[-1.6,-4.8]},
 {id:'loma',name:'PUESTO DE LA LOMA',scene:'Bloquean el paso hacia el puerto',x:74,z:-128,r:7,fire:null,
  props:[['Camp_Sandbags',-2.4,2.6,0],['Camp_Sandbags',1.0,2.6,0],['Camp_Sandbags',4.4,.4,Math.PI/2],['Camp_Tarp',-3.0,-2.8,0],['Camp_Table',.4,-1.6,0],['Camp_Barrel',3.4,-2.8,0]],
  posts:[[-1.6,3.9,[-1.6,12],'guard','patrol','rifle','carbine'],[1.6,3.9,[1.6,12],'guard','elite','rifle','carbine'],[.4,-2.8,[.4,-1.6],'guard','scout','rifle','smg'],[-4.6,.2,[-12,0],'guard','patrol','katana']],
  chest:[-4.0,-4.0]},
 {id:'cumbre',name:'VIVAC DE LA CUMBRE',scene:'La guardia del fuerte duerme por turnos',x:-80,z:-228,r:7,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Bedroll',-3.2,-1.6,-Math.PI/2],['Camp_Bedroll',-3.2,.6,-Math.PI/2],['Camp_Bedroll',1.6,-3.2,Math.PI],['Camp_Tent',4.4,-3.0,-.8],['Camp_Log',2.05,.4,Math.PI/2],['Camp_Pack',-1.4,2.7,.8]],
  posts:[[-3.2,-1.6,[4,-1.6],'sleep','elite','rifle','carbine'],[-3.2,.6,[4,.6],'sleep','patrol','rifle','smg'],[1.95,.5,fire,'sit','scout','rifle','carbine'],[3.6,4.0,[12,8],'guard','elite','rifle','carbine']],
  chest:[-4.6,-4.0]},
 {id:'lomas',name:'CAMPO DE TIRO',scene:'Practican antes del relevo',x:92,z:-224,r:6.5,fire:null,
  props:[['Camp_Target',-2.4,-3.4,0],['Camp_Target',0,-3.4,0],['Camp_Target',2.4,-3.4,0],['Camp_Tent',-4.4,1.8,1.4],['Camp_Barrel',4.2,1.2,0],['Camp_Pack',3.3,3.0,1.1]],
  posts:[[-2.4,-2.1,[-2.4,-3.4],'drill','patrol','katana'],[0,.6,[0,-3.4],'guard','scout','rifle','carbine'],[2.4,.6,[2.4,-3.4],'guard','patrol','rifle','smg'],[.4,3.6,[0,-3],'guard','elite','rifle','carbine']],
  chest:[4.4,-2.4]},
 {id:'carpincheros',name:'PUESTO DE LA COSTA',scene:'Ocuparon un rancho de pescadores',x:-239,z:-6,r:7,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Log',0,2.05,0],['Camp_Tarp',-3.6,-2.4,0],['Camp_Tent',4.4,-3.0,-.7],['Camp_Barrel',3.4,2.9,0],['Camp_Pack',-2.6,2.2,.6]],
  posts:[[-.5,1.95,fire,'sit','patrol','rifle','carbine'],[.65,2.0,fire,'sit','scout','rifle','smg'],[-4.6,3.4,[-12,8],'guard','elite','rifle','carbine'],[5.0,1.0,[12,0],'guard','patrol','katana']],
  chest:[-1.4,-4.6]},
 {id:'isleta',name:'EMBOSCADA DE LA ISLETA',scene:'Esperan ocultos junto al terraplén',x:185,z:-91,r:6.5,fire:null,
  props:[['Camp_Sandbags',2.6,2.4,.3],['Camp_Sandbags',4.4,-.4,Math.PI/2],['Camp_Sandbags',-1.4,3.0,0],['Camp_Bedroll',-3.2,-1.6,-Math.PI/2],['Camp_Pack',-1.8,-2.8,.5]],
  posts:[[1.4,3.6,[12,8],'guard','elite','rifle','carbine'],[3.2,-1.6,[14,-2],'guard','scout','rifle','carbine'],[-3.2,-1.6,[4,-1.6],'sleep','patrol','rifle','smg'],[-2.6,4.4,[-4,14],'guard','patrol','katana']],
  chest:[-4.2,-3.4]},
 {id:'malezal',name:'VIVAC DEL MALEZAL',scene:'Una columna descansa antes de seguir',x:-224,z:-212,r:7,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Log',-2.05,0,Math.PI/2],['Camp_Tent',4.6,-3.0,-.8],['Camp_Tent',-4.2,-4.0,.7],['Camp_Bedroll',1.6,-3.2,Math.PI],['Camp_Barrel',-3.4,3.2,0]],
  posts:[[-1.95,.1,fire,'sit','patrol','rifle','carbine'],[1.6,-3.2,[1.6,4],'sleep','elite','rifle','carbine'],[4.4,3.6,[12,8],'guard','scout','rifle','smg'],[-4.8,1.0,[-12,0],'guard','patrol','katana']],
  chest:[1.2,-5.2]},
 // South of the woods.
 {id:'picada',name:'VIVAC DE LA PICADA',scene:'Abren una picada hacia el arroyo',x:-180,z:30,r:7,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Log',0,2.05,0],['Camp_Tent',4.6,-3.0,-.8],['Camp_Tarp',-3.6,-2.4,0],['Camp_Barrel',3.4,3.0,0],['Camp_Pack',-2.6,2.2,.6]],
  posts:[[-.5,1.95,fire,'sit','patrol','rifle','carbine'],[.65,2.0,fire,'sit','scout','katana'],[-4.6,3.4,[-12,8],'guard','elite','rifle','carbine'],[5.0,1.0,[12,0],'guard','patrol','rifle','smg']],
  chest:[-1.4,-4.6]},
 {id:'carboneros',name:'HORNOS DE CARBÓN',scene:'Queman el monte y vigilan el humo',x:-84,z:150,r:7,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Log',-2.05,0,Math.PI/2],['Camp_Log',0,-2.05,0],['Camp_Tent',4.4,-3.4,-.7],['Camp_Barrel',-3.4,3.2,0],['Camp_Barrel',-4.2,2.6,0]],
  posts:[[-1.95,.1,fire,'sit','patrol','katana'],[.5,-1.95,fire,'sit','patrol','rifle','smg'],[4.4,3.6,[12,8],'guard','elite','rifle','carbine'],[-4.8,-1.0,[-12,0],'guard','scout','rifle','carbine']],
  chest:[-1.8,-5.0]},
 {id:'desvio',name:'PUESTO DEL DESVÍO',scene:'Controlan el camino a la arrocera',x:90,z:62,r:6.5,fire:null,
  props:[['Camp_Sandbags',2.6,2.4,.3],['Camp_Sandbags',4.4,-.4,Math.PI/2],['Camp_Tarp',-3.0,-2.8,0],['Camp_Table',.4,-1.6,0],['Camp_Pack',-2.6,2.8,1.1]],
  posts:[[1.4,3.6,[12,8],'guard','patrol','rifle','carbine'],[3.2,-1.6,[14,-2],'guard','elite','rifle','carbine'],[.4,-2.8,[.4,-1.6],'guard','scout','rifle','smg'],[-4.4,1.8,[-12,4],'guard','patrol','katana']],
  chest:[-4.0,-4.0]},
 {id:'canal',name:'VIVAC DEL CANAL',scene:'Duermen la siesta junto al arroyo',x:216,z:122,r:6.5,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Tarp',-3.2,-1.6,Math.PI/2],['Camp_Bedroll',-3.3,-2.5,-Math.PI/2],['Camp_Bedroll',-3.3,-.7,-Math.PI/2],['Camp_Bedroll',1.5,-3.0,Math.PI],['Camp_Pack',-1.3,2.5,.8]],
  posts:[[-3.3,-2.5,[4,-2.5],'sleep','patrol','rifle','carbine'],[-3.3,-.7,[4,-.7],'sleep','scout','rifle','smg'],[1.5,-3.0,[1.5,4],'sleep','elite','katana'],[2.4,2.7,[-6,10],'guard','scout','rifle','carbine']],
  chest:[3.6,-3.4]},
 {id:'vado',name:'CONTROL DEL VADO',scene:'Cobran el paso por el vado',x:-88,z:220,r:6.5,fire:null,
  props:[['Camp_Sandbags',-2.6,-2.2,0],['Camp_Sandbags',2.8,-2.2,0],['Camp_Sandbags',-4.4,.3,Math.PI/2],['Camp_Barrel',2.9,1.4,0],['Camp_Tarp',-3.2,2.9,0]],
  posts:[[-1.2,-3.5,[-1.2,-14],'guard','patrol','rifle','carbine'],[1.4,-3.5,[1.4,-14],'guard','elite','rifle','carbine'],[1.9,1.4,[2.9,1.4],'guard','scout','katana'],[-5.4,-1.6,[-14,-3],'guard','patrol','rifle','smg']],
  chest:[3.4,4.0]},
 {id:'costanera',name:'CAMPAMENTO DE LA COSTA',scene:'Esperan la lancha con las provisiones',x:86,z:230,r:7,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Log',0,2.05,0],['Camp_Log',2.05,0,Math.PI/2],['Camp_Tent',-4.6,-2.6,.8],['Camp_Tent',3.6,-4.4,-.4],['Camp_Pack',2.6,2.8,.7]],
  posts:[[-.5,1.95,fire,'sit','patrol','rifle','smg'],[1.95,.2,fire,'sit','scout','rifle','carbine'],[-4.4,3.8,[-10,8],'guard','elite','rifle','carbine'],[4.8,2.8,[10,4],'guard','patrol','katana']],
  chest:[-1.6,-4.8]},
 {id:'cruce',name:'PARADA DEL CRUCE',scene:'Una columna descansa al costado del camino',x:-40,z:282,r:7,fire,
  props:[['Camp_Fire',0,0,0],['Camp_Log',-2.05,0,Math.PI/2],['Camp_Tent',4.6,3.0,.8],['Camp_Bedroll',1.6,3.2,0],['Camp_Barrel',-3.4,3.2,0],['Camp_Sandbags',-.4,-4.4,0]],
  posts:[[-1.95,.1,fire,'sit','patrol','rifle','carbine'],[1.6,3.2,[1.6,-4],'sleep','elite','rifle','carbine'],[1.6,-5.0,[4,-14],'guard','scout','rifle','smg'],[-4.8,1.0,[-12,0],'guard','patrol','katana']],
  chest:[-1.2,5.0]},
 {id:'bajo',name:'EMBOSCADA DEL BAJO',scene:'Esperan ocultos al borde del bañado',x:206,z:276,r:6.5,fire:null,
  props:[['Camp_Sandbags',-2.6,-2.4,.3],['Camp_Sandbags',-4.4,.4,Math.PI/2],['Camp_Sandbags',1.4,-3.0,0],['Camp_Bedroll',3.2,1.6,Math.PI/2],['Camp_Pack',1.8,2.8,.5]],
  posts:[[-1.4,-3.8,[-12,-8],'guard','elite','rifle','carbine'],[-3.2,1.6,[-14,2],'guard','scout','rifle','carbine'],[3.2,1.6,[-4,1.6],'sleep','patrol','rifle','smg'],[2.6,-4.4,[4,-14],'guard','patrol','katana']],
  chest:[4.2,3.4]},
 // On islands: whoever wants them comes by water.
 {id:'isla',name:'DEPÓSITO DE LA ISLA',scene:'Guardan lo que no quieren que nadie vea',x:-228,z:246,r:7.5,fire,water:true,
  props:[['Camp_Fire',0,0,0],['Camp_Log',0,2.05,0],['Camp_Tent',4.8,-3.2,-.9],['Camp_Tarp',-3.8,-2.6,0],['Camp_Barrel',3.2,3.4,0],['Camp_Barrel',4.0,2.8,0],['Camp_Sandbags',-4.6,3.4,.6]],
  posts:[[-.5,1.95,fire,'sit','elite','rifle','carbine'],[.65,2.0,fire,'sit','patrol','katana'],[5.4,1.0,[14,2],'guard','elite','rifle','carbine'],[-5.4,1.0,[-14,0],'guard','scout','rifle','smg']],
  chest:[-1.4,-5.0]},
 {id:'juncal',name:'PUESTO DEL JUNCAL',scene:'Vigilan la laguna desde el agua',x:186,z:222.5,r:5,fire:null,water:true,
  props:[['Camp_Table',-.6,-1.4,0],['Camp_Barrel',-2.8,1.2,0],['Camp_Sandbags',-2.0,-3.2,0],['Camp_Pack',1.8,.8,.5]],
  posts:[[-.6,-2.4,[-.6,-12],'guard','patrol','rifle','carbine'],[2.4,-2.6,[10,-10],'guard','elite','rifle','carbine'],[-3.8,-.6,[-14,0],'guard','scout','rifle','smg']],
  chest:[1.6,2.6]}
];
export const campClear=(x,z,pad=1)=>!campSites.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+pad);
export const campAt=(x,z)=>campSites.find(c=>Math.hypot(x-c.x,z-c.z)<c.r+2)||null;
// Collision for each prop: [dx, dz, w, h, d] in the prop's own frame.
const bodies={Camp_Tent:[[0,0,1.9,1.5,2.5]],Camp_Fire:[[0,0,.95,.36,.95]],Camp_Barrel:[[0,0,.62,.9,.62]],Camp_Sandbags:[[0,0,2.1,.92,.62]],Camp_Target:[[0,0,.55,1.75,.34]],Camp_Table:[[0,0,1.5,.84,.85]],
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
