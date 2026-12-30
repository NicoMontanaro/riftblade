// "Liberar el Iberá": one long operation across many raids. Every objective is
// a place to reach and hold; it only counts when the operator gets out alive.
// When the last stage falls the occupiers return stronger and it starts over.
export const HOLD=6,REACH=2.3;
import {at as onMap} from './layout.js?v=151';
const at=(id,x,z,label,y=0)=>onMap({id,x,z,y,label});
export const stages=[
 {name:'Dejarlos sordos',text:'Saboteá las dos antenas que coordinan a los ocupantes.',goals:[at('radio-07',-62.6,-57,'Antena del puesto de radio'),at('radio-cuartel',-77.6,-118.5,'Antena del cuartel')],reward:{metal:8,circuits:6,supplies:4}},
 {name:'Cortar el río',text:'Dejalos sin lanchas ni combustible.',goals:[at('lancha',193.5,-192.2,'Lancha del destacamento'),at('combustible',104,-154,'Depósito del puerto seco')],reward:{metal:10,circuits:6,supplies:6}},
 {name:'Las escrituras',text:'Recuperá los registros con los que se repartieron la tierra.',goals:[at('libro-colonia',-249,-101,'Registro de la Colonia del Agua'),at('libro-casco',197,-56.5,'Registro del Casco del Estero'),at('libro-pueblo',0,-183.2,'Archivo de la iglesia')],reward:{metal:10,circuits:10,supplies:8}},
 {name:'Cortar los caminos',text:'Volá los pasos por donde llegan los refuerzos.',goals:[at('paso-norte',0,-109.5,'Control del camino norte'),at('paso-puente',-138.5,-90,'Cabecera del puente'),at('paso-este',165.4,-108,'Control del terraplén')],reward:{metal:14,circuits:8,supplies:10}},
 {name:'Las llaves del fuerte',text:'Derrotá a tres jefes de zona distintos.',chiefs:3,reward:{metal:14,circuits:12,supplies:12}},
 {name:'Recuperar el Paso',text:'Derrotá al Comandante en el Fuerte del Paso.',chief:'fuerte',reward:{metal:24,circuits:20,supplies:20}}
];
export function normalizeCampaign(save){
 const c=save.campaign&&typeof save.campaign==='object'?save.campaign:{},n=v=>Math.max(0,Math.floor(Number(v)||0));
 save.campaign={cycle:Math.min(99,n(c.cycle)),stage:Math.min(stages.length-1,n(c.stage)),done:Array.isArray(c.done)?[...new Set(c.done.filter(v=>typeof v==='string'))].slice(0,12):[]};return save;
}
const need=s=>s.goals?s.goals.length:s.chiefs||1;
// What this raid would add, on top of what earlier raids already secured.
function gained(save,run){
 const c=save.campaign,s=stages[c.stage],fresh=s.goals?(run?.ops||[]).filter(id=>s.goals.some(g=>g.id===id)):(run?.chiefs||[]).filter(id=>s.chief?id===s.chief:id!=='fuerte');
 return [...new Set(fresh)].filter(id=>!c.done.includes(id));
}
export function progress(save,run=null){const s=stages[save.campaign.stage],n=Math.min(need(s),save.campaign.done.length+gained(save,run).length);return {n,of:need(s),ready:n>=need(s),stage:s,index:save.campaign.stage,cycle:save.campaign.cycle}}
export function pending(save,run){const s=stages[save.campaign.stage];return (s.goals||[]).filter(g=>!save.campaign.done.includes(g.id)&&!(run?.ops||[]).includes(g.id))}
export function nearest(save,run,p){return pending(save,run).reduce((a,g)=>!a||Math.hypot(g.x-p.x,g.z-p.z)<Math.hypot(a.x-p.x,a.z-p.z)?g:a,null)}
// Stand next to the objective until the work is done. Leaving undoes it slowly.
export function tickCampaign(save,run,p,dt){
 if(!run)return null;const g=nearest(save,run,p),w=run.work||={id:'',time:0};if(!g)return null;
 if(w.id!==g.id){w.id=g.id;w.time=0}
 const near=p.health>0&&Math.hypot(g.x-p.x,g.z-p.z)<REACH&&Math.abs(p.y-g.y)<1.2,before=w.time;
 w.time=near?before+dt:Math.max(0,before-dt*.6);
 if(near&&!before)return {type:'start',goal:g};
 if(w.time>=HOLD){(run.ops||=[]).push(g.id);w.time=0;return {type:'done',goal:g}}
 return null;
}
export function settleCampaign(save,run,success){
 if(!run||run.settledOps)return null;run.settledOps=true;const fresh=gained(save,run);if(!fresh.length)return null;
 if(!success)return {lost:fresh.length};
 const c=save.campaign,s=stages[c.stage];c.done.push(...fresh);if(c.done.length<need(s))return {fresh:fresh.length,name:s.name,left:need(s)-c.done.length};
 for(const [k,v] of Object.entries(s.reward))save.stock[k]=(save.stock[k]||0)+v;c.done=[];c.stage++;
 const freed=c.stage>=stages.length;if(freed){c.stage=0;c.cycle++}
 return {fresh:fresh.length,name:s.name,completed:true,reward:s.reward,freed,xp:freed?400:120};
}
export function campaignLabel(save,run,p){
 const q=progress(save,run),g=nearest(save,run,p),w=run?.work;if(q.ready)return 'OPERACIÓN · VOLVÉ O PASÁ POR UN PUESTO';
 if(!g)return q.stage.name.toUpperCase()+' · '+q.n+'/'+q.of;
 return w?.time>0&&w.id===g.id?'SABOTEANDO · '+Math.round(w.time/HOLD*100)+' %':g.label.toUpperCase()+' · '+Math.round(Math.hypot(g.x-p.x,g.z-p.z))+' m';
}
// Each full liberation makes the next occupation tougher.
export function reinforce(e,cycle){if(!cycle)return e;const k=1+.14*Math.min(8,cycle);e.health=Math.round(e.health*k);e.maxHP=Math.round(e.maxHP*k);e.level=(e.level||1)+cycle;for(const v of ['bladeDamage','rifleDamage'])if(e[v])e[v]=Math.round(e[v]*(1+.07*Math.min(8,cycle)));if(e.ai)e.ai.oldHP=e.health;return e}
// About six of every ten outer caches are there on a given raid.
export function rotateCaches(caches,run){return caches.filter((c,i)=>i<12||((i*7919+run*104729)%97)/97<.62)}
