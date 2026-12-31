// Neighbours with a name, a trade and something to ask. Each one lives in a
// place and appears once it is free; if it falls again, whoever you already met
// takes shelter in the camp. Three favours in a row per person: every one
// finished makes the service better. Pure rules over the save.
import {at as onMap} from './layout.js?v=157';
import {placeOf,places,freed} from './territory.js?v=157';
import {CAMP} from './safehouse.js?v=157';
import {zones,zoneAt} from './expanse.js?v=157';
import {plusPrice,plusOf,workshopFor,upgradable,strike} from './upgrades.js?v=157';
import {gear,afford,spend} from './inventory.js?v=157';
const base={bottom:'jean',bottomColor:'gastado',vest:'sin',vestColor:'coyote',kit:'sin',head:'pelo',hair:'corto',hairColor:'negro',beard:'sin',beardColor:'igual',face:'sin',shoes:'trekking'};
const find=(title,text,item,x,z,water=false)=>onMap({kind:'find',n:1,title,text,item,x,z,...(water&&{water})}),task=(kind,n,title,text,extra={})=>({kind,n,title,text,...extra});
export const folk=[
 {id:'silvio',home:'',name:'Silvio Maidana',trade:'Baqueano',look:{cara:'viejo',piel:'mayor',top:'camisa',topColor:'bordo',bottom:'cargo',bottomColor:'caqui',head:'gorra',hairColor:'canoso',beard:'bigote'},
  story:'Guié gente por el Iberá toda la vida. Después alambraron las sendas y me dijeron que el agua tenía dueño. La capilla no la conocen: acá estás a salvo.',
  bye:'Ya no queda senda que no podamos pisar. Gracias a vos.',service:'marks',
  quests:[task('kill',5,'Los del camino','Hay patrullas en los caminos de la estación. Sacame a cinco de encima.',{reward:{metal:6,supplies:4}}),
   task('camp',1,'Un fogón ajeno','Acampan donde yo llevaba a los chicos a pescar. Despejá uno de sus campamentos.',{reward:{metal:6,circuits:4}}),
   task('free',1,'La Estancia','En La Estancia tienen encerrado a Ramón, el herrero. Echalos y levantá la bandera.',{place:'estancia',reward:{metal:10,supplies:8},gear:'ranger'})]},
 {id:'ramon',home:'estancia',name:'Ramón Acuña',trade:'Herrero',look:{cara:'ancho',piel:'moreno',top:'remera',topColor:'gris',hair:'rapado',beard:'completa'},
  story:'Me hacían herrar sus caballos y afilar sus alambres. Con la fragua prendida puedo hacer algo mejor: que tu machete corte de verdad.',
  bye:'Mientras haya brasa, tu filo no se gasta.',service:'forge',
  quests:[task('give',1,'Prender la fragua','Me vaciaron el galpón. Traeme metal y la pongo a andar.',{cost:{metal:10},reward:{supplies:6,circuits:4}}),
   find('Las tenazas del viejo','Eran de mi padre. Se las llevaron al Barrio Este, a un galpón del sur.','Tenazas de Ramón',94.8,-62.6),
   task('chief',1,'El que da las órdenes','Cada zona tiene un jefe. Bajá a uno y yo te forjo una hoja como la gente.',{reward:{metal:12,circuits:4},gear:'ashblade'})]},
 {id:'nelida',home:'barrio',name:'Nélida Sosa',trade:'Enfermera',slim:true,look:{cara:'elena',piel:'mayor',body:'mujer',top:'chomba',topColor:'hueso',hair:'colita',hairColor:'canoso',shoes:'tenis'},
  story:'La salita fue lo primero que cerraron. Atendí en cocinas, en galpones, donde se pudo. Si me traés con qué, no se me muere nadie más.',
  bye:'La salita volvió a abrir. Pasá cuando quieras, y con menos agujeros.',service:'heal',
  quests:[task('give',1,'Abrir la salita','Vendas, alcohol, lo que haya.',{cost:{supplies:10},reward:{metal:6,circuits:4}}),
   task('mission',2,'Los que faltan','Hay vecinos en problemas por toda la provincia. Cumplí dos pedidos de los que salen por radio.',{reward:{metal:8,supplies:8}}),
   find('La heladera de vacunas','Quedó en el Puerto Seco, atrás de los galpones. Con eso vacuno a todo el barrio.','Heladera de vacunas',85,-174)]},
 {id:'cacho',home:'puerto',name:'Cacho Benítez',trade:'Armero',look:{cara:'duro',piel:'curtido',top:'buzo',topColor:'oliva',bottom:'cargo',bottomColor:'gris',head:'gorro',beard:'candado'},
  story:'Arreglaba motores hasta que me pusieron a arreglar fusiles. Los de ellos fallan bastante, qué casualidad.',
  bye:'Lo que salga de mi taller sale para vos.',service:'ammo',
  quests:[find('Percutores','Escondí una caja de percutores buenos cerca del alambrado sur de La Estancia.','Caja de percutores',-90,-60),
   task('camp',2,'Dejarlos sin techo','Dos campamentos menos y no tienen dónde reabastecerse.',{reward:{metal:12,circuits:6}}),
   task('kill',25,'Prueba de campo','Probá bien lo que te doy: veinticinco. Después hablamos de una protección en serio.',{reward:{metal:14,circuits:8},gear:'plated'})]},
 {id:'eusebio',home:'pueblo',name:'Eusebio Fretes',trade:'Carpintero',look:{cara:'flaco',piel:'mayor',top:'camisa',topColor:'azul',bottom:'cargo',bottomColor:'oliva',hair:'costado',hairColor:'blanco',beard:'larga'},
  story:'Hice los bancos de esa capilla donde dormís. Ahora hago barricadas. Uno trabaja con la madera que le toca.',
  bye:'Cuando esto termine, te hago una mesa. Larga, para todos.',service:'wall',
  quests:[task('give',1,'Tablas y clavos','Para cerrar las calles del pueblo antes de que vuelvan.',{cost:{metal:8,supplies:8},reward:{circuits:8}}),
   find('El badajo','Le sacaron el badajo a la campana para que no avisara. Está en el Cuartel Norte, al fondo.','Badajo de la campana',-104,-174),
   task('free',1,'El Paso','Por el Fuerte del Paso entran todos los refuerzos. Si lo tomamos, la campana suena de alegría.',{place:'fuerte',reward:{metal:16,circuits:10,supplies:10},gear:'courier'})]},
 {id:'elvira',home:'casco',name:'Elvira Romero',trade:'Maestra',slim:true,look:{cara:'clara',piel:'joven',body:'mujer',top:'camisa',topColor:'bordo',hair:'colita',hairColor:'castano',shoes:'running'},
  story:'Me pusieron a copiar sus papeles porque tengo buena letra. Buena letra y buena memoria: sé cómo se escribe un salvoconducto.',
  bye:'Mañana hay clases. Aunque sea abajo de un árbol.',service:'pass',
  quests:[find('El cuaderno de asistencia','Lo dejé caer cuando nos sacaron de la escuela, al oeste del casco. Ahí están los nombres de todos.','Cuaderno de asistencia',187,-44.6),
   find('Las mensuras','En el Cuartel Norte guardan los planos con que se repartieron la tierra. Los necesito para probar que es robada.','Planos de mensura',-116,-138.8),
   task('mission',3,'Pasar lista','Con el cuaderno sé a quién buscar. Cumplí tres pedidos de radio y los vamos juntando.',{reward:{metal:10,circuits:10,supplies:10}})]},
 {id:'tobias',home:'cuartel',name:'Tobías Ledesma',trade:'Instructor',look:{cara:'criollo',piel:'moreno',top:'remera',topColor:'oliva',bottom:'cargo',bottomColor:'oliva',vest:'chaleco',hair:'rapado',hairColor:'oscuro',beard:'dias'},
  story:'Serví en este cuartel cuando era nuestro. Me fui el día que quisieron que apuntara para el otro lado. Vos sabés cómo es eso.',
  bye:'No tengo más nada que enseñarte. Eso no se lo digo a cualquiera.',service:'train',
  quests:[task('silent',4,'Sin despertar a nadie','Cuatro, sin que suene la alarma. El que dispara primero no siempre gana.',{reward:{circuits:8,supplies:6}}),
   task('chief',2,'Cortar la cabeza','Sin jefes no saben ni para dónde correr. Dos.',{reward:{metal:14,circuits:8}}),
   task('kill',30,'Examen final','Treinta. Después de eso, lo que tengo guardado es tuyo.',{reward:{metal:10,circuits:10},gear:'sentinel'})]},
 {id:'anahi',home:'colonia',name:'Anahí Cabral',trade:'Pescadora',slim:true,look:{cara:'india',piel:'morena',body:'mujer',top:'chomba',topColor:'arena',bottom:'bermuda',bottomColor:'caqui',hair:'trenza',hairColor:'negro'},
  story:'El río da de comer si uno sabe esperar. Ellos no saben: tiran veneno y sacan todo junto. Sentate, que hay guiso.',
  bye:'Mientras el río esté limpio, acá hay un plato para vos.',service:'meal',
  quests:[find('La red grande','Quedó tirada al sur de la colonia, contra las casas. Sin red no hay guiso.','Red de pesca',-228,-117),
   task('give',1,'Remendar los botes','Metal para las cuadernas y lona para el resto.',{cost:{metal:12,supplies:6},reward:{circuits:10}}),
   task('free',1,'Río abajo','El Destacamento Fluvial larga el veneno. Sacalos del agua.',{place:'fluvial',reward:{metal:14,circuits:8,supplies:14}})]},
 {id:'juana',home:'fluvial',name:'Juana Aguirre',trade:'Lanchera',slim:true,look:{cara:'rosa',piel:'madura',body:'mujer',top:'buzo',topColor:'azul',bottom:'jean',bottomColor:'indigo',head:'gorra',hair:'colita',hairColor:'oscuro',vestColor:'oliva'},
  story:'Crucé gente de noche por un río que ellos creen que controlan. Decime dónde y te dejo del otro lado, sin luces.',
  bye:'La lancha es tuya. Bueno, manejo yo.',service:'boat',
  quests:[task('give',1,'Encendido','El motor está, le falta la electrónica.',{cost:{circuits:8},reward:{metal:8,supplies:8}}),
   find('La hélice','La sacaron para que no me fuera. Tiene que estar en el muelle del sur.','Hélice de la lancha',208.4,-172),
   task('silent',10,'Sin luces','Necesito la costa tranquila: diez, callados, y no nos ve nadie.',{reward:{metal:12,circuits:12}})]},
 {id:'aurelia',home:'fuerte',name:'Aurelia Godoy',trade:'Delegada vecinal',slim:true,look:{cara:'ana',piel:'joven',body:'mujer',top:'camisa',topColor:'oliva',bottom:'cargo',bottomColor:'negro',hair:'largo',hairColor:'colorado',kit:'cinto'},
  story:'Cada paraje eligió a alguien y yo hablo por todos. Echarlos es una cosa; que no quieran volver es otra. Para eso hay que organizarse.',
  bye:'La provincia está de pie. Que vengan a contarla.',service:'meeting',
  quests:[task('give',1,'La reserva','Una reserva común, para que ningún paraje aguante solo.',{cost:{metal:14,circuits:8,supplies:14},reward:{}}),
   task('chief',3,'Que se sepa','Tres jefes. Que se enteren de que acá no se manda nadie de afuera.',{reward:{metal:14,circuits:14,supplies:10}}),
   task('all',places.length,'Toda la provincia','Todos los lugares con nuestra bandera al mismo tiempo. Una sola vez alcanza para saber que se puede.',{reward:{metal:30,circuits:24,supplies:30}})]},
 {id:'isidro',home:'obraje',name:'Isidro Vallejos',trade:'Hachero',look:{cara:'ancho',piel:'curtido',top:'camisa',topColor:'oliva',bottom:'cargo',bottomColor:'caqui',head:'gorra',hairColor:'canoso',beard:'completa'},
  story:'Treinta años en el monte y nunca volteé un árbol de más. Estos lo pelan. De acá arriba se ve el humo de cada motor que tienen.',
  bye:'El monte vuelve a crecer solo. Hay que dejarlo, nomás.',service:'lookout',
  quests:[task('give',1,'El mangrullo','Con chapa y unos cables armo un puesto para mirar lejos.',{cost:{metal:8,circuits:4},reward:{supplies:8}}),
   find('El hacha del finado','Me la sacaron y la llevaron a La Arrocera, cerca de los silos. No es por el filo, es por quién la usó.','Hacha de Isidro',171,71.5),
   task('kill',20,'Que no tale nadie','Veinte menos y el monte respira.',{reward:{metal:14,circuits:6,supplies:6}})]},
 {id:'norma',home:'arrocera',name:'Norma Duarte',trade:'Molinera',slim:true,look:{cara:'ana',piel:'madura',body:'mujer',top:'chomba',topColor:'arena',bottom:'jean',bottomColor:'gastado',hair:'trenza',hairColor:'castano'},
  story:'El arroz lo plantamos nosotros y lo comen ellos. Si ponés a andar el molino, la bolsa sale para tu lado.',
  bye:'Arroz no te va a faltar. Ganas de comer, ya es cosa tuya.',service:'mill',
  quests:[task('give',1,'La correa del molino','Metal para el eje y algo de electrónica para el tablero.',{cost:{metal:10,circuits:4},reward:{supplies:14}}),
   find('El libro de pesadas','Anotaban lo que nos robaban. Quedó en el Astillero, por donde salían las bolsas.','Libro de pesadas',38,199.5),
   task('camp',2,'Los que cobran el paso','Dos campamentos viven de lo que sale de acá. Sacalos.',{reward:{metal:10,circuits:8,supplies:12}})]},
 {id:'ceferino',home:'astillero',name:'Ceferino Ojeda',trade:'Carpintero de ribera',look:{cara:'viejo',piel:'moreno',top:'remera',topColor:'hueso',bottom:'jean',bottomColor:'indigo',hair:'corto',hairColor:'blanco',beard:'bigote'},
  story:'Las canoas que viste en la costa las hice yo. Calan un palmo y no hacen ruido. Los otros tienen motor: se los oye desde el otro lado del riacho.',
  bye:'Esa canoa te va a durar más que a mí. Cuidala.',service:'hull',
  quests:[task('give',1,'Brea y estopa','Para que el astillero vuelva a oler a astillero.',{cost:{metal:6,supplies:8},reward:{metal:4,circuits:8}}),
   find('La plantilla','El molde de la primera canoa. Lo escondí en la isla grande, al reparo de los árboles. Se llega por agua.','Plantilla de la canoa',-200,248,true),
   task('silent',8,'Sin salpicar','Ocho, callados. Como se rema.',{reward:{metal:12,circuits:10,supplies:6}})]}
];
for(const f of folk){f.look={...base,...f.look};f.quests.forEach((q,i)=>{q.id=f.id+'-'+i;q.reward||={metal:8,circuits:6,supplies:6}})}
export const folkOf=id=>folk.find(f=>f.id===id);
// Beds for the camp: Silvio by the fire, the rest around it if they had to flee.
const beds=[[-1.9,3.6],[3.4,1.0],[1.2,-1.6],[-1.9,-3.4],[3.6,-3.4],[1.2,5.4],[-3.2,8.4],[5.0,-1.4],[-1.0,8.0],[3.2,5.6],[-5.5,4.5],[6,5.5],[-5,10]];
export const campBed=id=>{const [x,z]=beds[folk.findIndex(f=>f.id===id)];return [CAMP.x+x,CAMP.z+z]};
const int=(v,hi)=>Math.max(0,Math.min(hi,Math.floor(Number(v)||0)));
export function normalizeFolk(save){
 const old=save.folk&&typeof save.folk==='object'&&!Array.isArray(save.folk)?save.folk:{},out={};
 for(const f of folk){const v=old[f.id]&&typeof old[f.id]==='object'?old[f.id]:{},done=int(v.done,3);out[f.id]={met:v.met===true||done>0,done,active:v.active===true&&done<3,n:int(v.n,999)}}
 const now=save.world?.clock||0,h=save.help&&typeof save.help==='object'?save.help:{},t=(v,max)=>Number.isFinite(v)?Math.min(v,now+max):0;
 save.help={marks:zones.some(z=>z.id===h.marks)?h.marks:'',marksUntil:t(h.marksUntil,1800),meal:int(h.meal,60),mealUntil:t(h.mealUntil,1500),train:Number.isFinite(h.train)?Math.min(h.train,1+Math.floor(now/1800)):0,lookout:t(h.lookout,1800),hull:int(h.hull,3)};
 save.folk=out;return save;
}
// Where somebody can be found now: a place id, 'campamento', or nowhere yet.
export function whereIs(save,id){const f=folkOf(id);if(!f.home)return 'campamento';if(save.world.places[f.home]?.free)return f.home;return save.folk[id].met?'campamento':''}
export const bond=(save,id)=>save.folk[id].done;
export const questOf=(save,id)=>folkOf(id).quests[save.folk[id].done]||null;
export function amount(save,id){
 const q=questOf(save,id),v=save.folk[id];if(!q||!v.active)return 0;
 if(q.kind==='free')return save.world.places[q.place].free?1:0;if(q.kind==='all')return freed(save.world).length;
 if(q.kind==='give')return afford(save,q.cost)?1:0;return Math.min(q.n,v.n);
}
export function status(save,id){const q=questOf(save,id);return !q?'none':!save.folk[id].active?'offer':amount(save,id)>=q.n?'ready':'active'}
export function meet(save,id){const v=save.folk[id],first=!v.met;v.met=true;return first}
export function accept(save,id){if(status(save,id)!=='offer')return false;Object.assign(save.folk[id],{met:true,active:true,n:0});return true}
export function complete(save,id){
 if(status(save,id)!=='ready')return null;const q=questOf(save,id),v=save.folk[id];if(q.cost)spend(save,q.cost);
 for(const [k,n] of Object.entries(q.reward))save.stock[k]=(save.stock[k]||0)+n;if(q.gear)save.gear[q.gear]=Math.min(99,(save.gear[q.gear]||0)+1);
 const xp=60+40*v.done;save.xp=(save.xp||0)+xp;v.done++;v.active=false;v.n=0;return {quest:q,xp,reward:q.reward,gear:q.gear||null,last:v.done>=3};
}
// Something happened out there. Returns whoever just got what they asked for.
export function happen(save,kind,n=1,questId=''){
 const out=[];for(const f of folk){const v=save.folk[f.id],q=questOf(save,f.id);if(!v.active||q.kind!==kind||questId&&q.id!==questId)continue;const before=v.n;v.n=Math.min(q.n,v.n+n);if(before<q.n&&v.n>=q.n)out.push(f)}return out;
}
export const wanted=save=>folk.filter(f=>status(save,f.id)==='active'&&questOf(save,f.id).kind==='find').map(f=>{const q=questOf(save,f.id);return {id:'folk-'+q.id,quest:q.id,name:q.item,x:q.x,z:q.z,y:0,size:0,rarity:'intel',ammo:0,loot:{metal:0,circuits:0,supplies:0}}});
// Points worth drawing on the map and naming on the HUD.
export function goals(save,at){
 const out=[];for(const f of folk){const s=status(save,f.id),q=questOf(save,f.id);if(s==='active'&&q.kind==='find')out.push({x:q.x,z:q.z,label:q.item,who:f.name});if(s==='active'&&q.kind==='free'){const p=placeOf(q.place);out.push({x:p.x,z:p.z,label:'Liberar '+p.name,who:f.name})}if(s==='ready'){const p=at(f.id);if(p)out.push({x:p[0],z:p[1],label:'Volvé a hablarle',who:f.name})}}
 return out;
}
const count=q=>({kill:'derrotados',silent:'en silencio',camp:'campamentos',chief:'jefes',mission:'pedidos',all:'lugares libres'})[q.kind];
export function taskText(save,id){const q=questOf(save,id),s=status(save,id);if(!q||s==='offer')return '';if(s==='ready')return 'Listo';const c=count(q);return c?amount(save,id)+' de '+q.n+' '+c:q.kind==='find'?'Buscá: '+q.item:q.kind==='free'?'Liberá '+placeOf(q.place).name:'Juntá los materiales'}
export function label(save,at,p){
 const g=goals(save,at).map(v=>({...v,d:Math.hypot(v.x-p.x,v.z-p.z)})).sort((a,b)=>a.d-b.d)[0];if(g)return g.who.toUpperCase()+' · '+g.label.toUpperCase()+' · '+Math.round(g.d)+' m';
 const f=folk.find(f=>status(save,f.id)==='active');return f?f.name.toUpperCase()+' · '+taskText(save,f.id).toUpperCase():'';
}
// ---- Trades. They open with the first favour and grow with each one.
export const landings=[{id:'oeste',name:'Costa de la Colonia',x:-244,z:-14},{id:'este',name:'Estero del Este',x:222,z:-16},{id:'sur',name:'Costa del Destacamento',x:222,z:-160},{id:'paso',name:'Bosque del Paso',x:-42,z:-222}].map(onMap);
export const pay=spend;
export const services={
 marks:{name:'Leer los rastros',cost:{supplies:2}},forge:{name:'Afilar y ajustar'},heal:{name:'Curar y vendar',cost:{supplies:2},field:true},ammo:{name:'Cargar munición',cost:{metal:3},field:true},
 wall:{name:'Levantar barricadas',cost:{metal:6}},pass:{name:'Salvoconducto',cost:{circuits:3},field:true},train:{name:'Entrenar',cost:{supplies:5}},meal:{name:'Guiso de surubí',cost:{supplies:3}},boat:{name:'Cruzar en lancha',cost:{supplies:1},field:true},meeting:{name:'Asamblea',cost:{metal:12,circuits:8,supplies:12}},
 lookout:{name:'Vigía del monte',cost:{supplies:2}},mill:{name:'Moler arroz',cost:{metal:4}},hull:{name:'Agrandar la canoa',cost:{metal:8,supplies:4}}
};
export function serviceText(save,id){
 const b=bond(save,id);return {marks:'Marca en el mapa los mejores hallazgos de la zona ocupada más cercana'+(b>2?', por más tiempo':''),forge:'Mejora el arma que llevás sin volver al campamento, 25 % más barato',
  heal:'Vida completa y vendajes hasta '+(3+b),ammo:'+'+(30+20*b)+' cartuchos y granadas',wall:'Refuerza el lugar peor defendido: aguanta mejor si no estás',pass:'La alerta vuelve a cero',
  train:'+'+(30+15*b)+' de experiencia, una vez por día',meal:'+'+(10+10*b)+' de vida máxima por 25 minutos',boat:'Te deja en una costa, aunque esté ocupada',meeting:'La próxima ofensiva pierde un grado de fuerza',
  lookout:'Marca en el mapa por dónde anda la lancha, '+10*b+' minutos',mill:'Cambia el metal por '+(6+2*b)+' suministros',hull:'Tu canoa carga '+4*Math.max(1,Math.min(3,(save.help.hull||0)+1))+' espacios más'}[folkOf(id).service];
}
export const forgePrice=(save,weapon)=>{const c=plusPrice(save,weapon);return c&&Object.fromEntries(Object.entries(c).map(([k,n])=>[k,Math.ceil(n*.75)]))};
export function forge(save,weapon,r){
 const c=forgePrice(save,weapon);if(!c||!upgradable(weapon)||!canForge(save,weapon)||!pay(save,c))return false;return strike(save,weapon,r);
}
export const canForge=(save,weapon)=>{const c=forgePrice(save,weapon);return !!c&&workshopFor(plusOf(save,weapon)+1)<=Math.max(bond(save,'ramon')-1,save.levels?.workshop||0)&&afford(save,c)};
export function weakest(w){return freed(w).filter(p=>(w.places[p.id].guard||0)<2).sort((a,b)=>w.places[a.id].level+(w.places[a.id].guard||0)-w.places[b.id].level-(w.places[b.id].guard||0))[0]||null}
export const today=w=>1+Math.floor(w.clock/1800);
export function nearestTaken(w,p){return zones.filter(z=>w.places[z.id]&&!w.places[z.id].free).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]||null}
export const mealBonus=save=>save.help.mealUntil>save.world.clock?save.help.meal:0;
export function marked(save,loot){return save.help.marksUntil>save.world.clock?loot.filter(([x,z,,,tier])=>tier&&zoneAt(x,z)?.id===save.help.marks):[]}
// Effects that only touch the save. The rest is applied by game.js.
export function serve(save,id,p){
 const s=folkOf(id).service,b=bond(save,id),w=save.world;if(!b)return null;
 if(s==='marks'){const z=nearestTaken(w,p);if(!z||!pay(save,services.marks.cost))return null;save.help.marks=z.id;save.help.marksUntil=w.clock+600*b;return z.name}
 if(s==='wall'){const v=weakest(w);if(!v||!pay(save,services.wall.cost))return null;const q=w.places[v.id];q.guard=(q.guard||0)+1;return v.name}
 if(s==='train'){if(save.help.train>=today(w)||!pay(save,services.train.cost))return null;save.help.train=today(w);save.xp+=30+15*b;return 'xp'}
 if(s==='meal'){if(!pay(save,services.meal.cost))return null;save.help.meal=10+10*b;save.help.mealUntil=w.clock+1500;return 'meal'}
 if(s==='lookout'){if(!pay(save,services.lookout.cost))return null;save.help.lookout=w.clock+600*b;return 'lookout'}
 if(s==='mill'){if(!pay(save,services.mill.cost))return null;save.stock.supplies=(save.stock.supplies||0)+6+2*b;return 'mill'}
 if(s==='hull'){if((save.help.hull||0)>=b||!pay(save,services.hull.cost))return null;save.help.hull=(save.help.hull||0)+1;return 'hull'}
 if(s==='meeting'){if(!w.tide||!pay(save,services.meeting.cost))return null;w.tide--;return 'tide'}
 return pay(save,services[s].cost||{})?s:null;
}
