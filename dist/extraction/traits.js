// What a piece of equipment changes in the way of fighting, beyond its
// numbers. Pure tables and rules; game.js applies them where things happen.
import {effect} from './excellence.js?v=165';
export const ways={
 monte:{name:'MONTE',how:'sigilo',bonus:['−12 % de ruido','−25 % de ruido y te ven de más cerca']},
 filo:{name:'FILO',how:'machete',bonus:['+8 % de daño de machete','+16 % de daño de machete y cada corte devuelve energía']},
 plomo:{name:'PLOMO',how:'armas de fuego',bonus:['+6 % de daño de bala','+12 % de daño de bala y recarga más rápida']}
};
export const traits={
 // Blades
 ashblade:{way:'filo',name:'Temple',text:'La parada perfecta devuelve 40 de energía',parryEnergy:40},
 umbral:{way:'filo',name:'Sed',text:'Derrotar con el machete cura 12 de vida',killHeal:12},
 foreman:{way:'filo',name:'Revancha',text:'Tras una parada perfecta, el próximo corte pega casi el doble',counter:.8},
 ferryman:{way:'monte',name:'Hoja de río',text:'Con los pies en el agua, +35 % de daño',water:.35},
 logger:{way:'filo',name:'Desmonte',text:'Cada corte devuelve 6 de energía',cutEnergy:6},
 // Firearms
 sower:{way:'plomo',name:'Siembra',text:'Cada derrota devuelve 10 balas al cargador',killLoad:10},
 caulker:{way:'filo',name:'A quemarropa',text:'Esquivar mete un cartucho en el caño',dodgeLoad:1},
 twins:{way:'filo',name:'Mano suelta',text:'Esquivar mete 4 balas en el cargador',dodgeLoad:4},
 duet:{way:'filo',name:'Baile',text:'Esquivar mete 9 balas en el cargador',dodgeLoad:9},
 revolver:{way:'plomo',name:'La última',text:'La sexta bala pega el doble',last:1},
 carpincho:{way:'plomo',name:'Plomo junto',text:'De cerca, el impacto lo deja aturdido un instante',ring:.32},
 yaguarete:{way:'monte',name:'Pulso',text:'+40 % de daño agachado o cuerpo a tierra, sin moverte',pulse:.40},
 vanguard:{way:'plomo',name:'Envión',text:'Cada derrota devuelve 6 balas al cargador',killLoad:6},
 sentinel:{way:'monte',name:'Bala elegida',text:'La primera bala del cargador lleno pega +70 %',first:.7},
 dockhand:{way:'plomo',name:'Apuro',text:'Recarga un 40 % más rápido',reload:.4},
 bellringer:{way:'plomo',name:'Campanazo',text:'Cada acierto deja aturdido un instante',ring:.38},
 deed:{way:'monte',name:'Letra chica',text:'+45 % de daño a quien no te vio',unseen:.45},
 heiress:{way:'plomo',name:'Insistencia',text:'Cada acierto seguido suma daño, hasta +30 %',streak:.03},
 // Protection
 fieldvest:{way:'plomo',name:'Botiquín a mano',text:'Los vendajes curan 15 más',med:15},
 plated:{way:'plomo',name:'Placas',text:'Las explosiones te hacen la mitad, pero hace ruido al andar',blast:.5,noise:1.25},
 garrison:{way:'plomo',name:'Coraza',text:'Las explosiones te hacen la mitad, pero hace ruido al andar',blast:.5,noise:1.25},
 poncho:{way:'monte',name:'Entre los pastos',text:'Hacés casi la mitad de ruido y te ven de más cerca',noise:.55,faint:.78},
 coleto:{way:'filo',name:'Cuero curtido',text:'+12 % de daño de machete y cada corte devuelve 5 de energía',blade:.12,cutEnergy:5},
 canana:{way:'plomo',name:'Siempre cargado',text:'Recarga un 30 % más rápido y llevás 30 balas más',reload:.3,reserve:30},
 // Packs
 morral:{way:'monte',name:'Paso liviano',text:'Tus huellas se borran el doble de rápido',tracks:.5},
 ranger:{way:'filo',name:'Correas firmes',text:'La carga no se mueve: +10 de energía',energy:10}
};
export const traitOf=id=>traits[id]||null;
export const traitText=id=>traits[id]?traits[id].name+': '+traits[id].text:'';
const add=['parryEnergy','killHeal','counter','water','dodgeLoad','killLoad','first','last','pulse','ring','unseen','streak','med','blade','gun','cutEnergy','reserve','energy','reload'],times=['noise','faint','blast','tracks'];
// Everything worn, added up. Two or more pieces of the same way pull together.
export function kitOf(equipped={},marks={}){
 const k={count:{monte:0,filo:0,plomo:0}};for(const n of add)k[n]=0;for(const n of times)k[n]=1;
 for(const id of Object.values(equipped)){const t=traits[id];if(!t)continue;k.count[t.way]++;for(const n of add)k[n]+=t[n]||0;for(const n of times)k[n]*=t[n]??1}
 const tier=w=>k.count[w]>=3?2:k.count[w]>=2?1:0,m=tier('monte'),f=tier('filo'),g=tier('plomo');
 k.noise*=[1,.88,.75][m];if(m>1)k.faint*=.88;
 k.blade+=[0,.08,.16][f];if(f>1)k.cutEnergy+=4;
 k.gun+=[0,.06,.12][g];if(g>1)k.reload+=.2;
 // The properties of an excellent weapon only count with that weapon in hand,
 // save those that act on its own reload, cut or parry.
 k.ex={rifle:effect(marks[equipped.rifle]),blade:effect(marks[equipped.blade])};
 k.gun+=k.ex.rifle.power;k.blade+=k.ex.blade.power;k.reload+=k.ex.rifle.reload;k.cutEnergy+=k.ex.blade.breath;k.parryEnergy+=k.ex.blade.parry;
 k.tier={monte:m,filo:f,plomo:g};return k;
}
export function wayLine(k){
 const on=Object.keys(ways).filter(w=>k.tier[w]);if(on.length)return on.map(w=>'Estilo '+ways[w].name+' '+'●'.repeat(k.count[w])+': '+ways[w].bonus[k.tier[w]-1]).join(' · ');
 return 'Dos piezas del mismo estilo se potencian; con tres, más todavía';
}
// Extra damage of this round, as a fraction. "full" is a magazine untouched.
export const shotBonus=(k,{full=false,unseen=false,streak=0,last=false,still=false}={})=>k?(full?k.first:0)+(last?k.last||0:0)+(still?k.pulse||0:0)+(unseen?k.unseen:0)+Math.min(.30,k.streak*streak):0;
export const cutBonus=(k,{wet=false,counter=false}={})=>k?k.blade+(wet?k.water:0)+(counter?k.counter:0):0;
// Rounds go from the reserve to the magazine; never out of nowhere.
export function load(p,n){const m=Math.max(0,Math.min(n,(p.mag||0)-p.ammo,p.reserve));p.ammo+=m;p.reserve-=m;return m}
