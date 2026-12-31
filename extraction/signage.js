// Diegetic signage: legible local wayfinding, not floating HUD labels. Each
// board looks like whoever put it up: the shopkeeper's brush, the enamel plate of
// an office, the stencil of the occupation, the board by the road.
const words={
 'PANADERÍA':['Panadería La Espiga','pan de campo y chipá','tienda'],'ALMACÉN GENERAL':['Almacén El Progreso','ramos generales','tienda'],'FONDA':['Fonda de Zulema','comidas · vino suelto','tienda'],
 'CARPINTERÍA ESTE':['Carpintería Acosta','muebles · remos','tienda'],'MODISTA':['Modista Elvira','costura fina y arreglos','tienda'],'COSTURA':['Costuras Ramona','arreglos en el día','tienda'],'TEJIDOS':['Tejidos del Agua','ponchos · mantas · redes','tienda'],'CARNADA':['Carnada y remos','se alquila canoa','madera'],'FONDA DEL AGUA':['Fonda del Agua','surubí con mandioca','tienda'],'ASERRADERO':['Aserradero El Obraje','tablas · postes · durmientes','madera'],'ASTILLERO':['Astillero Ferreyra','botes y calafate','madera'],
 'CARPINTERÍA':['Carpintería Benítez','puertas · canoas · cajones','tienda'],'MECÁNICO':['Taller Lo de Quique','motores y gomería','tienda'],'POSADA':['Posada del Estero','camas limpias','tienda'],'ALMACÉN':['Almacén Don Eusebio','yerba · tabaco · carnada','tienda'],
 'CORREO':['CORREO','Pueblo Viejo','placa'],'MUNICIPALIDAD':['MUNICIPALIDAD','Pueblo Viejo · 1911','placa'],'SALA DE AUXILIOS':['SALA DE AUXILIOS','guardia · vacunas','placa'],'ESCUELA RURAL':['ESCUELA RURAL N.º 214','Paso de los Esteros','placa'],'LA ESTACIÓN':['LA ESTACIÓN','altura 63 m · km 418','riel'],
 'ADMINISTRACIÓN':['ADMINISTRACIÓN','pagos: sábados','placa'],'CAPITANÍA':['CAPITANÍA','libro de embarques','placa'],'MOLINO':['Molino arrocero','cooperativa de colonos','tienda'],'COMEDOR':['Comedor de la cuadrilla','a las 12 y a las 20','madera'],
 'CUADRA 1':['CUADRA 1','2.ª COMPAÑÍA','tropa'],'CUADRA 2':['CUADRA 2','3.ª COMPAÑÍA','tropa'],'COMANDANCIA':['COMANDANCIA','PRESENTARSE EN GUARDIA','tropa'],'RANCHO DE TROPA':['RANCHO DE TROPA','POR TURNO Y EN FILA','tropa'],'TALLER':['TALLER DE MOTORES','NO FUMAR','tropa'],
 'DEPÓSITO 1':['DEPÓSITO 1','CARGA CONTROLADA','tropa'],'TALLER DE GRÚAS':['TALLER DE GRÚAS','CARGA SUSPENDIDA','tropa'],'REQUISA':['REQUISA','PROHIBIDO RETIRAR BULTOS','tropa'],'DEPÓSITO DE ARMAS':['DEPÓSITO DE ARMAS','SÓLO CON ORDEN ESCRITA','tropa'],
 'DESTACAMENTO':['DESTACAMENTO','PATRULLA DE RÍO','tropa'],'LANCHAS':['LANCHAS','AMARRE RESERVADO','tropa'],'DESTACAMENTO FLUVIAL':['DESTACAMENTO FLUVIAL','ZONA MILITAR','tropa'],'CUARTEL / 04':['CUARTEL NORTE','ZONA MILITAR · NO DETENERSE','tropa'],'CUARTEL NORTE':['CUARTEL NORTE','ZONA MILITAR · NO DETENERSE','tropa'],'FUERTE DEL PASO':['FUERTE DEL PASO','ZONA MILITAR · NO DETENERSE','tropa'],
 'ALTO · CONTROL':['ALTO','CONTROL DE PASO · PAPELES EN MANO','alto'],'CABALLERIZA':['Caballeriza','','madera'],'DEPÓSITO':['Depósito de fardos','','madera'],'VALLE / DEPÓSITO':['Depósito del Valle','acopio y fletes','madera'],'PUESTO DEL CAMINO':['Puesto del Camino','agua · sombra · descanso','madera'],
 'BOMBEO / 04':['BOMBA DE AGUA','consorcio de riego','placa'],'RADIO / 07':['REPETIDORA','radio de los esteros','placa'],
 'PUEBLO VIEJO':['PUEBLO VIEJO','fundado en 1868','ruta'],'PUERTO SECO':['PUERTO SECO','cargas · balanza','ruta'],'LA ESTANCIA':['LA ESTANCIA','hacienda y monta','ruta'],'BARRIO ESTE':['BARRIO ESTE','despacio, hay chicos','ruta'],'COLONIA DEL AGUA':['COLONIA DEL AGUA','pescadores y tejedoras','ruta'],'CASCO DEL ESTERO':['CASCO DEL ESTERO','estancia de 1840','ruta'],
 'EL OBRAJE':['EL OBRAJE','madera de monte','ruta'],'LA ARROCERA':['LA ARROCERA','cooperativa','ruta'],'ASTILLERO VIEJO':['ASTILLERO VIEJO','botes y calafate','ruta'],'RIACHO GUAZÚ':['RIACHO GUAZÚ','prohibido pescar con red','ruta']};
export const wording=text=>words[text]||[text,'',''];
export function signStyle(text,x,y,z){
 const [title,sub,kind]=wording(text),free=/UMBRAL|RUINAS VIEJAS/.test(text),type=kind||(/SALIDA NORTE/.test(text)?'exit':'madera');
 const long=Math.max(title.length,sub.length*.62),width=type==='ruta'?2.5:type==='alto'?1.7:Math.max(1.5,Math.min(3.3,.75+long*(/tropa|placa/.test(type)?.135:.118))),height=type==='exit'?.46:type==='tienda'&&y<2.55?.40:.55;
 return {type,width,height,mounted:!free,centerY:free?Math.min(y,1.65):y,postCount:free?2:0};
}
// The hand of each one: ground, letters, second line, border.
const shops=[['#2f5a45','#f1e3bd','#e0b85c','#e0b85c'],['#d9a441','#5c1f17','#3c2a1a','#5c1f17'],['#2f5673','#f3ead2','#e9c46a','#f3ead2'],['#7a2f28','#f4e4c1','#e8c27a','#e8c27a'],['#ead9b0','#23455c','#8c2f22','#23455c']];
const themes={placa:['#ece9dd','#1f3550','#3b5068','#1f3550'],riel:['#1f2c36','#f0ead8','#d8c79a','#f0ead8'],tropa:['#565b3f','#e4dfc6','#d3b04c','#e4dfc6'],alto:['#ece8dc','#a3241c','#2a2826','#a3241c'],ruta:['#2d5a46','#f1efe2','#e2ddc4','#f1efe2'],madera:['#6b4a2e','#f0dcb0','#e0c691','#3c2716'],exit:['#304d40','#e1ead4','#a1b7a3','#a1b7a3']};
const hands={tienda:'italic 700 # Georgia,"Times New Roman",serif',madera:'700 # Georgia,serif',placa:'700 # "Gill Sans","Trebuchet MS",sans-serif',riel:'700 # "Gill Sans","Trebuchet MS",sans-serif',tropa:'900 # "Arial Black","Arial Narrow",Arial,sans-serif',alto:'900 # "Arial Black",Arial,sans-serif',ruta:'700 # "Arial Narrow",Arial,sans-serif',exit:'700 # Arial,sans-serif'};
export function paintSign(g,text,type,W=512,H=128){
 let seed=5381;for(let c of text)seed=(seed*33+c.charCodeAt(0))|0;const own=Math.abs(seed),rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const [title,sub]=wording(text),[base,ink,second,edge]=type==='tienda'?shops[own%shops.length]:themes[type]||themes.madera,u=H/128,font=n=>(hands[type]||hands.madera).replace('#',Math.round(n)+'px');
 g.fillStyle=base;g.fillRect(0,0,W,H);
 if(/madera|ruta|tienda/.test(type))for(let i=0;i<(type==='madera'?46:16);i++){g.fillStyle=rnd()<.6?'rgba(20,10,4,.13)':'rgba(255,235,200,.07)';g.fillRect(0,rnd()*H,W,.6+rnd()*1.8*u)}
 if(type==='madera')for(const k of [1,2]){g.fillStyle='rgba(15,8,3,.55)';g.fillRect(0,H*k/3,W,1.6*u)}
 if(type==='alto'){g.fillStyle='#a3241c';for(let x=-H;x<W+H;x+=34*u)for(const y of [0,H-15*u]){g.beginPath();g.moveTo(x,y+15*u);g.lineTo(x+15*u,y);g.lineTo(x+32*u,y);g.lineTo(x+17*u,y+15*u);g.fill()}}
 else if(type==='tropa'){g.fillStyle=second;for(let x=-10;x<W;x+=26*u){g.beginPath();g.moveTo(x,H);g.lineTo(x+9*u,H-9*u);g.lineTo(x+22*u,H-9*u);g.lineTo(x+13*u,H);g.fill()}}
 else{g.strokeStyle=edge;g.lineWidth=(type==='ruta'?4:2.4)*u;g.strokeRect(6*u,6*u,W-12*u,H-12*u);
  // A brush does not leave the corners bare.
  if(type==='tienda'){g.lineWidth=1.4*u;g.strokeRect(11*u,11*u,W-22*u,H-22*u);for(const sx of [1,-1])for(const sy of [1,-1]){const cx=sx>0?19*u:W-19*u,cy=sy>0?19*u:H-19*u;g.beginPath();g.arc(cx,cy,5*u,0,Math.PI*2);g.stroke();g.beginPath();g.arc(cx+sx*11*u,cy,3*u,0,Math.PI*2);g.fillStyle=edge;g.fill()}}}
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;const mid=sub?H*(type==='alto'?.43:.42):H*.52,room=W-(type==='tienda'?74:44)*u;
 let size=(sub?type==='alto'?62:60:74)*u;do{g.font=font(size);size-=1.5}while(g.measureText(title).width>room&&size>14*u);
 if(type==='tienda'||type==='madera'){g.fillStyle='rgba(15,8,4,.45)';g.fillText(title,W/2+2*u,mid+2.4*u);g.fillStyle=ink}g.fillText(title,W/2,mid);
 if(sub){let n=26*u;do{g.font=font(n);n-=1}while(g.measureText(sub).width>room&&n>9*u);g.fillStyle=second;g.fillText(sub,W/2,H*(type==='alto'?.74:.765))}
 // Stencils leave bridges in the letters.
 if(type==='tropa'){g.fillStyle=base;for(let x=20*u;x<W;x+=19*u)g.fillRect(x+(own%7),mid-size*.6,1.5*u,size*1.25)}
 // Sun, rain and years; nails at the corners; a few shots by the road.
 let grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'rgba(255,255,255,.12)');grad.addColorStop(.3,'rgba(255,255,255,0)');grad.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=grad;g.fillRect(0,0,W,H);
 for(let i=0;i<520;i++){g.fillStyle=rnd()<.5?'rgba(235,225,200,.09)':'rgba(25,20,14,.13)';g.fillRect(rnd()*W,rnd()*H,.5+rnd()*5*u,.5+rnd()*2*u)}
 for(let i=0;i<7;i++){const x=rnd()*W,l=(18+rnd()*40)*u;g.fillStyle='rgba(96,52,24,.16)';g.fillRect(x,rnd()<.5?0:H-l,1+rnd()*3*u,l)}
 for(let x of [9*u,W-9*u])for(let y of [9*u,H-9*u]){g.beginPath();g.fillStyle='#2a2a26';g.arc(x,y,2.6*u,0,Math.PI*2);g.fill()}
 if(type==='ruta')for(let i=0;i<1+own%3;i++){const x=W*(.15+rnd()*.7),y=H*(.2+rnd()*.6);g.beginPath();g.fillStyle='rgba(205,200,185,.8)';g.arc(x,y,6*u,0,Math.PI*2);g.fill();g.beginPath();g.fillStyle='#171512';g.arc(x,y,3.2*u,0,Math.PI*2);g.fill()}
}

// A world sign is allowed only if its complete back fits a visible,
// axis-aligned facade. Never draw freestanding labels over empty land.
export function mountedSign(args,items){
 let [text,x,y,z,ry=0]=args,d=signStyle(text,x,y,z);
 if(!d.mounted||/^PARCELA/.test(text))return null;
 let nx=Math.sin(ry),nz=Math.cos(ry),horizontal=Math.abs(nx)>.9;
 if(!horizontal&&Math.abs(nz)<.9)return null;
 let candidates=[];
 for(let b of items){
  if(b.hidden||b.roof||b.ry||b.h<.24||b.assetFallback)continue;
  let half=horizontal?b.d/2:b.w/2;
  let across=(horizontal?z-b.z:x-b.x);
  let face=horizontal?b.x+Math.sign(nx)*b.w/2:b.z+Math.sign(nz)*b.d/2;
  let normalDistance=Math.abs((horizontal?x:z)-face);
  let maxW=Math.min(d.width,(half-Math.abs(across))*2-.04),maxH=Math.min(d.height,(b.h/2-Math.abs(d.centerY-b.y))*2-.035);
  if(normalDistance>.48||maxW<.95||maxH<.26)continue;
  candidates.push({normalDistance,x:horizontal?face+nx*.039:x,y:d.centerY,z:horizontal?z:face+nz*.039,width:maxW,height:maxH});
 }
 candidates.sort((a,b)=>a.normalDistance-b.normalDistance);
 if(!candidates.length)return null;
 let c=candidates[0];return {...d,...c,postCount:0};
}
