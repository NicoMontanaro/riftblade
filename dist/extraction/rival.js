// The officer who runs the occupation. He finds out what the player does, says
// so on their own channel, and comes three times: on a visit, hunting, and
// shut in with his guard. He can always be beaten; what happens at the end is
// the player's decision. Then somebody else takes the command: the world goes
// on. Rules only: game.js gives him a body and a voice.
import {known} from './habits.js?v=156';
export const VOICE=540,MEET=[600,1500,1800],NEED=[1,2,4],LAST=1500,SHOW=2400,HEIR=5400;
export const names=['Sarmel','Ordax','Velkor','Tarrim'];
const kinds=['visita','caza','cerco'],clean=(v,lo,hi,d=lo)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d;
export const nameOf=r=>names[r.cycle%names.length],titleOf=r=>'Comandante '+nameOf(r);
export const freshRival=()=>({cycle:0,known:false,beaten:0,lost:0,talk:0,next:0,news:[],mark:null,said:'',mercy:0,held:false});
// How much each piece of news interests him. The rest is not worth his time.
const weight={libre:5,todo:9,jefe:4,campo:5,aguante:3,perdido:4,caido:6,soldado:3,falta:6,huida:7,golpe:8,costumbre:2};
export function normalizeRival(save){
 const o=save.rival&&typeof save.rival==='object'?save.rival:{},now=save.world?.clock||0,m=o.mark;
 save.rival={cycle:Math.floor(clean(o.cycle,0,999)),known:o.known==='new'?'new':o.known===true,beaten:Math.floor(clean(o.beaten,0,2)),lost:Math.floor(clean(o.lost,0,9)),talk:clean(o.talk,0,now+VOICE),next:clean(o.next,0,now+HEIR),said:String(o.said||'').slice(0,200),mercy:Math.floor(clean(o.mercy,0,3)),held:o.held===true,
  news:(Array.isArray(o.news)?o.news:[]).filter(n=>n&&weight[n.kind]&&Number.isFinite(n.at)).slice(-4).map(n=>({kind:n.kind,at:Math.min(n.at,now),what:String(n.what||'').slice(0,40)})),
  mark:m&&['visita','cerco'].includes(m.kind)&&[m.x,m.z,m.until].every(Number.isFinite)?{kind:m.kind,x:m.x,z:m.z,until:Math.min(m.until,now+SHOW),place:String(m.place||'').slice(0,40)}:null};return save;
}
export function hear(save,kind,what=''){
 const r=save.rival,now=save.world.clock;if(!r||!weight[kind])return;
 r.news=r.news.filter(n=>n.kind!==kind).concat({kind,what,at:now}).slice(-4);
 // The first real blow is what makes him learn that somebody is there.
 if(!r.known&&['libre','campo','jefe'].includes(kind)&&now>=r.next){r.known='new';r.talk=now+45}
}
const lines={
 hola:(r,n)=>`Acá ${titleOf(r)}. ${({libre:'Me dicen que '+n.what+' cambió de manos.',jefe:'Me dicen que '+n.what+' no contesta.',campo:'Mandé gente a un monte y no volvió.'})[n?.kind]||'Me dicen que hay alguien en el estero.'} Quería escuchar cómo suena tu silencio.`,
 heredero:r=>`Habla ${titleOf(r)}. ${names[(r.cycle+names.length-1)%names.length]} te subestimó. Yo leí todos sus informes.`,
 libre:(r,n)=>[`${n.what}. Bien. ¿Y cuántos tenés para cuidarla cuando te vayas?`,`Contá los días que te dura ${n.what}. Yo los estoy contando.`],
 todo:()=>['No queda un solo lugar mío en el mapa. Entonces voy a tener que dibujar otro.'],
 jefe:(r,n)=>[`${n.what} era un inútil. Pero era mi inútil.`,`Ya nombré a otro en lugar de ${n.what}. Siempre hay otro.`],
 campo:()=>['Así que ahí dormís. Lindo lugar. Mucha madera seca.','Aguantaste en tu campamento. Ahora sé cuántos son.'],
 aguante:(r,n)=>[`Los de ${n.what} pelean con palas. Eso me preocupa más que vos.`],
 perdido:(r,n)=>[`${n.what} vuelve a ser mía. ¿Dónde estabas?`],
 caido:()=>['Me dijeron que te vieron caer. No lo festejé: ya me lo dijeron otras veces.','Te levantaron del barro. ¿Cuántas veces más te van a levantar?'],
 soldado:()=>['Un hombre mío volvió con una venda tuya. Lo mandé a la cocina. No supe qué más hacer con eso.'],
 falta:()=>['Te esperé. Sabías dónde estaba y no viniste. Tomo nota.'],
 huida:()=>['Todavía me duele el costado. La próxima elijo yo el lugar.','Disfrutá mis cosas. Voy a volver a buscarlas.'],
 golpe:()=>['Mi arsenal. Mío. ¿Sabés cuánto tardé en traer eso por estos caminos?'],
 costumbre:(r,n)=>[n.what]
};
const habitWords={cabeza:'Mis hombres dicen que siempre tirás a la cabeza. Les di acero para la cara.',machete:'Un machete. En este siglo. Ya les enseñé a poner el brazo.',sigilo:'Te gusta llegar sin que te oigan. Les saqué las sillas a los guardias.',noche:'Salís de noche. Yo también duermo poco.',lejos:'Tirás de lejos. Ahora yo también tengo gente que mira de lejos.'};
// One thing at a time, the most interesting first, and never the same twice.
export function voice(save){
 const r=save.rival,now=save.world.clock;if(!r.known||now<r.talk)return null;r.news=r.news.filter(n=>now-n.at<1500);
 const first=r.known==='new',list=r.news.slice().sort((a,b)=>weight[b.kind]-weight[a.kind]);let n=list[0],text='';
 if(first){n=list.find(v=>['libre','campo','jefe'].includes(v.kind))||n;text=r.cycle?lines.heredero(r):lines.hola(r,n);r.known=true;r.next=Math.max(r.next,now+MEET[0])}
 else{if(!n){const h=known(save.world.habits||{level:{},v:{}})[0];if(!h||r.said.includes(h.kind))return null;n={kind:'costumbre',what:habitWords[h.kind]};r.said=(r.said+' '+h.kind).slice(-200)}
  const l=lines[n.kind](r,n);text=l[(r.beaten+r.cycle+Math.floor(now/VOICE))%l.length]}
 r.news=r.news.filter(o=>o.kind!==n?.kind);r.talk=now+VOICE;return {who:titleOf(r),text};
}
// Which meeting is ready, if any. "free" is how many places are ours.
export function due(save,free){const r=save.rival;return r.known===true&&!r.mark&&!r.held&&save.world.clock>=r.next&&free>=NEED[r.beaten]?kinds[r.beaten]:null}
export function announce(save,kind,at,place){const r=save.rival;r.mark={kind,x:at[0],z:at[1],place,until:save.world.clock+(kind==='cerco'?SHOW:LAST)};return r.mark}
export const wait=(save,s)=>{save.rival.next=save.world.clock+s};
export function expire(save){const r=save.rival;if(!r.mark||save.world.clock<r.mark.until)return false;r.mark=null;wait(save,1200);hear(save,'falta');return true}
export const goal=save=>{const r=save.rival,m=r?.mark;return m?{id:'rival',who:titleOf(r),label:(m.kind==='cerco'?'Encerrado en ':'De visita en ')+m.place,x:m.x,z:m.z,color:'#ff9a7a',text:''}:null};
export const words={visita:['¿Vos sos? Te imaginaba más alto.','¡Cúbranme, nos vamos!'],caza:['¡No lo pierdan! ¡Lo quiero yo!','¡Otra vez no!'],cerco:['Pasá. Ya no me queda adónde irme.','Basta. Bajen las armas. Basta.']};
export const radioNews={visita:(r,place)=>`${titleOf(r)} está en persona en ${place}, con poca escolta. No se va a quedar mucho.`,cerco:(r,place)=>`${titleOf(r)} se encerró en ${place} con lo que le queda. Esta vez no tiene por dónde salir.`};
export const hunt=['Ya sé por dónde andás. Esta vez no mando a nadie: voy yo.','Quedate donde estás. Estoy cerca.'];
// His guard for each meeting: what they carry, never more than five.
export const guard={visita:['shield','','medic'],caza:['dog','breacher',''],cerco:['shield','medic','sniper','','breacher']};
export function arm(e,save){
 const r=save.rival,n=r.beaten,h=save.world.habits?.level||{},c=Math.min(4,r.cycle),hp=[300,360,420][n]+30*c+12*Math.min(3,r.lost);
 Object.assign(e,{rival:n+1,chief:'rival',fight:'rival'+(n+1),role:'elite',title:titleOf(r),level:6+n,rank:7+n*2+c,health:hp,maxHP:hp,armor:[55,75,100][n]+10*c,weapon:'rifle',gun:n===1?'smg':'carbine',rifleDamage:[13,12,15][n]+c,bladeDamage:24,nades:n+1,outfit:'regular',craft:''});
 if(h.cabeza)e.visor=true;if(h.machete)e.bracer=true;
 if(e.ai)Object.assign(e.ai,{run:2.9,walk:1.25,oldHP:hp,home:[e.x,e.z]});return e;
}
// He goes down. Twice his men get him out; the third time nobody can.
export function fall(save){const r=save.rival;r.mark=null;if(r.beaten<2){const step=r.beaten++;wait(save,MEET[step+1]);hear(save,'huida');r.talk=save.world.clock+240;return 'escape'}r.held=true;return 'yields'}
export const trophy=['sentinel','umbral','yaguarete'],pay=[{metal:8,circuits:5,supplies:4},{metal:10,circuits:8,supplies:6},{metal:12,circuits:10,supplies:10}],xp=[120,160,260];
export function wins(save){save.rival.lost=Math.min(9,save.rival.lost+1);save.rival.mark=null;wait(save,900)}
// Beaten for good and left there undecided: he walks away in the end.
export function slips(save){Object.assign(save.rival,{held:false,beaten:2});wait(save,1500);hear(save,'huida')}
export function talk(save){
 const r=save.rival;return {title:titleOf(r).toUpperCase(),say:'Seis meses me dieron para ordenar esto. Seis meses. Vos no sabés lo que es contar muertos en un cuaderno. … ¿Y ahora qué?',hint:'No tiene arma. No le queda nadie.',rows:[
  {id:'pueblo',name:'Entregarlo a los vecinos',text:'Que responda acá, delante de todos. Por un buen tiempo nadie va a ordenar un ataque.',label:'ENTREGARLO'},
  {id:'ir',name:'Dejarlo ir a pie, sin arma',text:'Nadie se lo espera. Capaz que algún día lo devuelve.',label:'DEJARLO IR'},
  {id:'',name:'Pensarlo un momento',text:'No se va a mover.',label:'SALIR'}]};
}
export function decide(save,id){
 const r=save.rival,w=save.world;if(!r.held)return '';const before=nameOf(r);
 if(id==='pueblo'){w.next=Math.max(w.next||0,w.clock+2400);if(save.camp?.raid)save.camp.raid.next=Math.max(save.camp.raid.next||0,w.clock+2400)}
 Object.assign(r,freshRival(),{cycle:r.cycle+1,next:w.clock+HEIR,talk:w.clock+HEIR,mercy:id==='ir'?3:0});
 return id==='pueblo'?`Lo tienen en la escuela, con guardia. ${before} pidió papel y lápiz. Por ahora nadie da órdenes.`:`${before} pasó caminando por la ruta, solo. Nadie lo tocó. Me parece que entendió algo.`;
}
// Whoever was let go returns the favour, three times.
export function favour(save){if(!save.rival?.mercy)return 0;save.rival.mercy--;return 90}
