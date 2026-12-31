// Teaching by situation: one short tip when it is useful, with the button in
// use, gone as soon as it is done. Done twice, it is known and never told
// again; ignored three times, it is dropped too. Rules only.
export const KNOWN=2,TRIES=3,SHOW=8,PAUSE=16,AGAIN=75,LINGER=1.2;
// In order of importance: the first that fits is the one told.
export const lessons=[
 {id:'heal',act:'med',title:'Curate',text:'Un vendaje te devuelve vida. No esperes a estar grave.',when:c=>c.health<=.5&&c.meds>0},
 {id:'finish',act:'loot',title:'Rematalo',text:'Quedó sin defensa: acercate de frente y no gastás balas.',when:c=>c.open>0&&c.open<7},
 {id:'machete',act:'blade',title:'Sacá el machete',text:'De cerca corta más rápido que recargar.',when:c=>c.gun&&c.near<4&&c.alert>=3&&c.ammo===0},
 {id:'guard',act:'guard',title:'Bloqueá',text:'Frena el golpe y lo deja aturdido un instante.',when:c=>!c.gun&&c.cutter<4.5&&c.alert>=3},
 {id:'cancel',act:'dash',title:'Cortá y esquivá',text:'Al acertar, esquivar corta el movimiento y podés volver a pegar.',when:c=>!c.gun&&c.hits>0&&c.near<5},
 {id:'roll',act:'dash',title:'Rodá',text:'Te saca de la línea de tiro. Gasta energía.',when:c=>c.hit&&c.alert>=3&&c.energy>=16},
 {id:'cover',act:'aim',title:'Usá la pared',text:'Caminá contra una pared para apoyarte y apuntá para asomarte.',when:c=>c.gun&&c.alert>=3&&c.near>8&&c.near<34&&c.wall&&!c.cover},
 {id:'guns',act:'swap',title:'Llevás dos armas de fuego',text:'Una vez cambia entre la larga y la corta. Dos veces rápido: el machete.',when:c=>c.spare&&c.gun&&c.alert<2&&!c.crouched},
 {id:'grenade',act:'grenade',title:'Están juntos',text:'Sostené para ver dónde cae la granada. Soltá para lanzarla.',when:c=>c.grenades>0&&c.alert>=3&&c.bunch},
 {id:'hide',act:'grab',title:'Escondé el cuerpo',text:'Agarralo y llevalo al pasto alto. Si lo ven, dan la alarma.',when:c=>c.alert<2&&c.body},
 {id:'grass',act:'crouch',title:'Metete en el pasto alto',text:'Agachado ahí no te ven. Esperá a que uno pase cerca y agarralo.',when:c=>c.alert<1&&c.bed&&!c.grass&&c.blind>7&&c.blind<30},
 {id:'throat',act:'crouch',title:'No te vio',text:'Agachate, llegá por la espalda y usá el botón de acción.',when:c=>c.alert<1&&c.blind<17&&!c.crouched},
 {id:'torch',act:'torch',title:'Apagá la linterna',text:'De noche te ven de lejos por la luz.',when:c=>c.night&&c.beam&&c.alert<3&&c.blind<42},
 {id:'scope',act:'aim',title:'Mirá por el telescopio',text:'Quieto se calma el pulso. Conteniendo el aire, no tiembla.',when:c=>c.glass&&c.alert<3},
 {id:'instinct',act:'instinct',title:'Usá el instinto',text:'Por unos segundos sabés dónde está cada uno.',when:c=>c.alert<2&&c.charge>=1&&c.blind<34},
 {id:'prone',act:'crouch',hold:true,title:'Cuerpo a tierra',text:'Mantené apretado: de lejos casi no te ven ni te aciertan.',when:c=>c.gun&&c.crouched&&!c.prone&&c.alert>0&&c.near>17&&c.near<40}
];
const byId=Object.fromEntries(lessons.map(l=>[l.id,l]));
export function normalizeLessons(save){
 const src=save.lessons&&typeof save.lessons==='object'?save.lessons:{},n=(v,hi)=>Math.max(0,Math.min(hi,Math.floor(Number(v)||0)));
 save.lessons=Object.fromEntries(lessons.map(l=>[l.id,{done:n(src[l.id]?.done,KNOWN),told:n(src[l.id]?.told,TRIES)}]));return save;
}
export const known=(save,id)=>save.lessons[id].done>=KNOWN;
export const freshCoach=()=>({now:null,rest:4,clock:0,last:{},was:{}});
// Things the player does count wherever they happen, told or not.
export function practised(k,save,acts){
 const out=[];for(const id in byId){const on=!!acts[id];if(on&&!k.was[id]){const l=save.lessons[id];if(l.done<KNOWN){l.done++;out.push(id)}if(k.now?.id===id&&!k.now.ok){k.now.ok=true;k.now.left=1.1}}k.was[id]=on}return out;
}
export function tickCoach(k,save,c,dt,on=true){
 k.clock+=dt;const n=k.now;
 if(n){
  n.left-=dt;n.off=n.ok||byId[n.id].when(c)?0:n.off+dt;
  if(!on||n.left<=0||n.off>LINGER){k.now=null;k.rest=PAUSE}return k.now;
 }
 if(!on||(k.rest-=dt)>0)return null;
 const l=lessons.find(l=>{const s=save.lessons[l.id];return s.done<KNOWN&&s.told<TRIES&&k.clock-(k.last[l.id]??-1e9)>AGAIN&&l.when(c)});if(!l)return null;
 save.lessons[l.id].told++;k.last[l.id]=k.clock;return k.now={id:l.id,act:l.act,hold:!!l.hold,title:l.title,text:l.text,left:SHOW,off:0,ok:false};
}
export const learned=save=>lessons.filter(l=>known(save,l.id)).length;
export const restart=save=>{save.lessons={};return normalizeLessons(save)};
