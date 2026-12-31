// What hides are good for: worked at the camp's bench into things that last.
export const TOP=40;
export const works=[
 {id:'bags',max:2,name:n=>n?'Alforjas grandes':'Alforjas de cuero',cost:n=>n?12:6,text:'+3 lugares en las alforjas de cualquier caballo que montes'},
 {id:'boots',max:1,name:()=>'Botas de cuero blando',cost:()=>4,text:'Tus pasos se oyen un 12 % menos'},
 {id:'coleto',max:99,gear:true,name:()=>'Coleto de cuero',cost:()=>5,text:'+30 armadura, sin gastar metal ni suministros'}
];
const int=(v,hi)=>Number.isFinite(Number(v))?Math.max(0,Math.min(hi,Math.floor(Number(v)))):0;
export function normalizeLeather(save){const o=save.leather&&typeof save.leather==='object'?save.leather:{};save.leather={hides:int(o.hides,TOP),bags:int(o.bags,2),boots:int(o.boots,1)};return save}
export const made=(save,w)=>w.gear?0:save.leather[w.id];
export const costOf=(save,w)=>w.cost(made(save,w));
export function flay(save,n,small=false){const got=Math.min(TOP-save.leather.hides,Math.max(1,small?n-1:n));save.leather.hides+=got;return got}
export const canWork=(save,w)=>(w.gear?(save.gear?.coleto||0)<99:made(save,w)<w.max)&&save.leather.hides>=costOf(save,w);
export function work(save,id){const w=works.find(w=>w.id===id);if(!w||!canWork(save,w))return false;save.leather.hides-=costOf(save,w);if(w.gear)save.gear.coleto=(save.gear.coleto||0)+1;else save.leather[id]++;return true}
export const bagsMore=save=>3*(save.leather?.bags||0),hush=save=>save.leather?.boots?.88:1;
