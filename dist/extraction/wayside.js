// People met on the way. Nobody announces them: they call out when the player
// passes, and he may stop or go on. What he decides is remembered and comes
// back later. Pure rules: game.js gives them bodies, sound and the panel.
import {depthAt} from './relief.js?v=150';
import {blocked,lineClear} from './world.js?v=150';
import {bounds} from './frontier.js?v=150';
import {sheltered,zones,roads} from './expanse.js?v=150';
import {groundUnder} from './ground.js?v=150';
import {campSites} from './camps.js?v=150';
export const FIRST=90,GAP=330,NEAR=26,GONE=130,GUARD=34,GUARD_REACH=22,STILL=13;
export const order=['carro','mercachifle','auxilio','despedida','rendido','pasajero'];
const men=['Rogelio','Tito','Marcial','Abel','Quique','Hilario'],women=['Mabel','Irma','Zulma','Delia','Carmen','Lidia'];
const she={slim:true,look:{body:'mujer',beard:'sin',head:'pelo',hair:'colita',cara:'rosa',piel:'madura',top:'chomba',topColor:'bordo'}};
// The first cry for help is honest: whoever learns to trust can be fooled later.
const traps=[false,true,false,false,true,true];
export const freshWayside=()=>({next:0,turn:0,seen:{},tip:false,debts:[]});
const int=(v,hi)=>Math.max(0,Math.min(hi,Math.floor(Number(v)||0)));
const debtKinds=['familia','recuerdo','carro-no','auxilio-no','viajero'];
export function normalizeWayside(save){
 const o=save.wayside&&typeof save.wayside==='object'?save.wayside:{},now=save.world?.clock||0;
 save.wayside={next:Number.isFinite(o.next)?Math.max(0,Math.min(o.next,now+GAP)):now+FIRST,turn:int(o.turn,1e6),seen:Object.fromEntries(order.map(k=>[k,int(o.seen?.[k],9999)])),tip:o.tip===true,
  debts:(Array.isArray(o.debts)?o.debts:[]).filter(d=>d&&debtKinds.includes(d.kind)&&Number.isFinite(d.at)).slice(0,8).map(d=>({kind:d.kind,at:Math.min(d.at,now+2400),who:String(d.who||'').slice(0,20)}))};return save;
}
const owe=(save,kind,wait,who)=>{const l=save.wayside.debts;l.push({kind,at:save.world.clock+wait,who});if(l.length>8)l.shift()};
// How far from the nearest road, so that they are met on the way somewhere.
export const roadGap=(x,z)=>{let g=Infinity;for(const [a,b,w,d] of roads)g=Math.min(g,Math.hypot(Math.max(0,Math.abs(x-a)-w/2),Math.max(0,Math.abs(z-b)-d/2)));return g};
// Open dry ground ahead of him, off the towns, the camps and the troops, and
// where nobody sees them appear. "reach" confirms that he can walk there.
export function spot(solids,p,foes,reach,r=Math.random,items=solids){
 const found=[],heading=Math.hypot(p.vx||0,p.vz||0)>.8?Math.atan2(p.vz,p.vx):Math.atan2(-Math.cos(p.yaw||0),Math.sin(p.yaw||0));
 for(let i=0;i<140;i++){
  const a=heading+(r()+r()-1)*1.9,d=56+r()*42,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
  if(x<bounds.minX+12||x>bounds.maxX-12||z<bounds.minZ+12||z>bounds.maxZ-12||sheltered(x,z)||zones.some(s=>x>s.minX-12&&x<s.maxX+12&&z>s.minZ-12&&z<s.maxZ+12))continue;
  if(foes.some(e=>e.health>0&&Math.hypot(e.x-x,e.z-z)<36)||campSites.some(c=>Math.hypot(c.x-x,c.z-z)<34))continue;
  const g=roadGap(x,z);if(g<2.2||[[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].some(([u,v])=>!['grass','mud'].includes(groundUnder(items,{x:x+u,y:0,z:z+v}))))continue;let ok=true;
  for(let u=-3;u<=3&&ok;u+=1.5)for(let v=-3;v<=3;v+=1.5)if(blocked(solids,x+u,z+v,.1,.6)||depthAt(x+u,z+v)>.05){ok=false;break}
  if(!ok||d<76&&lineClear(solids,p.x,p.y+1.5,p.z,x,1.3,z))continue;
  found.push([Math.min(30,g)+d*.08,x,z]);
 }
 found.sort((a,b)=>a[0]-b[0]);for(const [,x,z] of found.slice(0,3))if(!reach||reach(x,z))return [x,z];return null;
}
export const ready=(save,calm)=>calm&&save.world.clock>=save.wayside.next;
// "home": the nearest place of ours at a distance worth walking.
export function next(save,home){
 const w=save.wayside;for(let i=0;i<order.length;i++){const kind=order[(w.turn+i)%order.length];if(kind==='pasajero'&&!home)continue;return kind}return null;
}
const person=(x,z,extra={})=>({x,z,...extra});
export function open(save,kind,[x,z],yaw=0,home=null){
 const w=save.wayside,n=w.seen[kind],c=Math.cos(yaw),s=Math.sin(yaw),at=(a,b)=>[x+a*c-b*s,z+a*s+b*c],m=men[(w.turn+n)%men.length],f=women[(w.turn*5+n)%women.length],q={kind,x,z,yaw,n,stage:'open',t:0,called:false,people:[],home};
 const put=(a,b,face,extra)=>q.people.push(person(...at(a,b),{yaw:yaw+face,...extra}));
 if(kind==='carro'){put(-1.75,.5,Math.PI/2,{title:m,act:'fix'});put(1.2,1.9,Math.PI,{title:f,act:'arms_loop',...she});q.box=[x,z,yaw]}
 if(kind==='mercachifle')put(0,.9,Math.PI,{title:'Nicanor',act:'wait_loop',look:{cara:'viejo',piel:'mayor',top:'camisa',topColor:'bordo',head:'gorra',hairColor:'canoso',beard:'bigote'}});
 if(kind==='auxilio'){q.trap=traps[n%traps.length];put(0,0,0,{title:n%2?f:m,rest:'sit',...(n%2?she:{})})}
 if(kind==='despedida')put(0,1.5,Math.PI*0,{title:f,act:'wait_loop',...she});
 if(kind==='rendido')put(0,0,0,{title:'Soldado',rest:'sit',uniform:true});
 if(kind==='pasajero')put(0,0,0,{title:n%2?f:m,act:'wait_loop',...(n%2?she:{})});
 w.turn=(order.indexOf(kind)+1)%order.length;w.seen[kind]++;return q;
}
export const call={carro:'¡Eh! ¡Acá! ¿Nos das una mano?',mercachifle:'¡Buenas! ¿Algo para cambiar?',auxilio:'¡Ayuda! ¡Por favor, acá!',despedida:'…',rendido:'¡No tires! ¡No tengo nada!',pasajero:'¡Amigo! ¿Para dónde vas?'};
// What the panel shows. ctx: {meds, afford(cost), fish, dato}
export const cost={carro:{metal:4},balas:{metal:3},dato:{supplies:3}},FISH=3;
export function view(save,q,ctx){
 const who=q.people[0].title,row=(id,name,text,label='ELEGIR',ok=true)=>({id,name,text,label,ok}),bye=row('no','Seguir de largo','Ahora no podés.','SEGUIR');
 if(q.kind==='carro')return {title:who.toUpperCase(),say:q.n?'Se nos salió la rueda de nuevo, con todo lo que tenemos arriba. Si nos agarra una patrulla, nos sacan hasta el carro.':'Nos echaron de la casa esta mañana. Cargamos lo que entró y a la hora se partió el eje. Por acá pasan ellos a cada rato.',rows:[
  row('dar','Darles hierro para el eje','4 de metal. Salen enseguida.','DAR',ctx.afford(cost.carro)),row('cuidar','Quedarte mientras lo arreglan','Medio minuto. Alguien puede venir por el ruido.','QUEDARSE'),bye]};
 if(q.kind==='mercachifle')return {title:'NICANOR · MERCACHIFLE',say:save.wayside.seen.mercachifle>1?'¡Otra vez vos! Mirá que me va a empezar a gustar esta esquina.':'Camino de un lado al otro desde antes de que llegaran éstos. No les vendo ni agua. A vos sí.',rows:[
  row('vendas','Dos vendas',FISH+' pescados crudos · tenés '+ctx.fish,'CAMBIAR',ctx.fish>=FISH),row('balas','Treinta cartuchos','3 de metal','CAMBIAR',ctx.afford(cost.balas)),
  row('dato','Un dato','3 suministros. Te cuenta dónde guardan lo bueno en el lugar ocupado más cercano.','CAMBIAR',ctx.dato&&ctx.afford(cost.dato)),row('chau','Hasta la próxima','','SEGUIR')]};
 // The bandage gives the trap away to whoever reads before deciding.
 if(q.kind==='auxilio')return {title:'ALGUIEN PIDE AYUDA',say:q.stage==='doubt'?'¿Qué manos? ¡Me estoy yendo en sangre!':q.trap?'Me pegaron en la pierna… Vení, acercate más. Acá, al lado mío.':'Me pegaron en la pierna. Hace una hora que estoy acá. No siento el pie.',hint:q.trap?'Tiene la venda limpia, y mira por encima de tu hombro.':'La venda está empapada y le tiemblan las manos.',rows:[
  row('ayudar','Agacharte y vendarle la pierna','1 venda · te quedan '+ctx.meds,'AYUDAR',ctx.meds>0),...(q.stage==='doubt'?[]:[row('dudar','«Mostrame las manos»','Desconfiar. Si es honesto, se va a acordar.','DUDAR')]),bye]};
 if(q.kind==='despedida')return {title:who.toUpperCase(),say:'Era mi hermano. Salió a buscar leña. No hace falta que digas nada.',rows:[row('quedar','Quedarte un momento','Quieto, a su lado.','QUEDARSE'),row('no','Dejarla tranquila','','SEGUIR')]};
 if(q.kind==='rendido')return {title:'UN SOLDADO DE ELLOS',say:q.n%2?'Me dejaron tirado. Los míos. Dijeron que después volvían.':'Yo manejaba un camión, nada más. No sé ni para qué vinimos. Me estoy muriendo, ¿no?',hint:'No tiene arma. Le sangra el costado.',rows:[
  row('curar','Vendarlo y dejarlo ir','1 venda · te quedan '+ctx.meds,'VENDAR',ctx.meds>0),row('hablar','Que cuente qué cuidan','No lo curás, pero habla.','PREGUNTAR',ctx.dato),row('no','Dejarlo ahí','','SEGUIR')]};
 return {title:who.toUpperCase(),say:'Voy para '+q.home.label+'. Solo no llego: hay que cruzar por donde andan ellos. No corro mucho, pero no me quejo.',rows:[row('llevar','«Vení conmigo»','Te sigue a pie. Son '+q.home.far+' m.','LLEVARLO'),bye]};
}
// Applies a decision to the save and returns what has to happen out there:
// a list of [what, value]. "said" is the answer of the other person.
export function choose(save,q,id){
 const out=[],who=q.people[0].title,say=t=>out.push(['say',t]),xp=n=>out.push(['xp',n]),end=(stage='done')=>{q.stage=stage;q.t=0};
 if(id==='no'){refuse(save,q);end('left');say({carro:'Está bien. Todos tienen su apuro.',auxilio:'¡No me dejes acá!',rendido:'…',despedida:'',pasajero:'Que te vaya bien, entonces.'}[q.kind]||'');return out}
 if(q.kind==='carro'){
  if(id==='dar'){q.fixed=true;out.push(['pay',cost.carro],['fixed']);xp(40);say('Con esto aguanta. No nos vamos a olvidar de tu cara.');owe(save,'familia',700,who);end('leave')}
  if(id==='cuidar'){say('Dos minutos y salimos. Mirá para el camino.');end('guard')}}
 if(q.kind==='mercachifle'){if(id==='vendas')out.push(['fish',FISH],['meds',2]);if(id==='balas')out.push(['pay',cost.balas],['ammo',30]);if(id==='dato')out.push(['pay',cost.dato],['dato']);if(id==='chau'){say('Cuidate del agua mansa.');end('leave')}else out.push(['stay'])}
 if(q.kind==='auxilio'){
  if(q.trap){out.push(['spring',id==='dudar']);say(id==='dudar'?'¡Se avivó! ¡Ahora!':'Perdoname. Me obligaron.');end('leave');if(id==='dudar')xp(35)}
  else if(id==='dudar'){q.stage='doubt';q.doubted=true;out.push(['stay'])}
  else{out.push(['meds',-1]);xp(45);if(q.doubted)say('Gracias. Igual, qué manera de saludar.');else{say('Me salvaste la pierna. ¿Tenés lugar para uno más, donde vivís?');out.push(['join'])}end('leave')}}
 if(q.kind==='despedida'&&id==='quedar'){end('still');say('')}
 if(q.kind==='rendido'){if(id==='curar'){out.push(['meds',-1]);xp(40);save.wayside.tip=true;say('No te voy a olvidar. Si me entero de algo, te aviso.');end('leave')}if(id==='hablar'){out.push(['dato']);say('Ahí guardan lo bueno. Es todo lo que sé.');end('stays')}}
 if(q.kind==='pasajero'&&id==='llevar'){say('Vos adelante. Yo piso donde pisás.');end('walk')}
 return out;
}
// Turned down, or seen and left behind: somebody will mention it.
export function refuse(save,q){if(q.stage!=='open'&&q.stage!=='doubt')return;if(q.kind==='carro')owe(save,'carro-no',600,q.people[0].title);if(q.kind==='auxilio'&&!q.trap)owe(save,'auxilio-no',500,q.people[0].title)}
export function close(save){save.wayside.next=save.world.clock+GAP}
// One step of what was accepted. s: {near, still, foes, at} -> event or null.
export function tick(save,q,dt,s){
 if(q.stage==='guard'){
  q.t+=dt;q.away=s.near>GUARD_REACH+12?(q.away||0)+dt:0;if(q.away>7){q.stage='open';refuse(save,q);q.stage='left';return 'abandoned'}
  if(!q.raided&&q.t>9){q.raided=true;return 'patrol'}
  if(q.t>=GUARD&&!s.foes){q.stage='leave';q.fixed=true;owe(save,'familia',700,q.people[0].title);return 'fixed'}}
 if(q.stage==='still'){if(s.near>6){q.stage='left';return null}q.t=s.still?q.t+dt:Math.max(0,q.t-dt);if(!q.half&&q.t>STILL*.45){q.half=true;return 'half'}if(q.t>=STILL){q.stage='stays';owe(save,'recuerdo',800,q.people[0].title);return 'stayed'}}
 if(q.stage==='walk'){if(s.near>90){q.stage='left';return 'lost'}if(s.at){q.stage='leave';owe(save,'viajero',500,q.people[0].title);return 'arrived'}}
 return null;
}
// Something decided a while ago comes back. One at a time, in a quiet moment.
export function due(save){const l=save.wayside.debts,i=l.findIndex(d=>d.at<=save.world.clock);return i<0?null:l.splice(i,1)[0]}
export const news={
 familia:w=>'Llegó un carro con gente. '+w+' dice que en el camino les diste una mano.',
 recuerdo:w=>w+' pasó por la capilla. Dejó un paquete para el que se quedó callado con ella.',
 viajero:w=>w+' anda contando que lo cruzaste entero. Mandaron unas cosas para vos.',
 'carro-no':()=>'Pasé por donde estaba el carro roto. Ya no había nadie. El carro tampoco.',
 'auxilio-no':w=>'Encontramos a '+w+' tirado en el camino. Va a caminar. Preguntó por el que pasó de largo.',
 aviso:()=>'Vino un muchacho con uniforme de ellos, sin arma. Dijo por dónde vienen y se fue. ¿Vos lo conocés?'
};
