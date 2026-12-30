// Style chain. Hits score more when different movements led into them, so
// wall + kick + slash beats repeating one safe cut. Pure state, no rendering.
export const RANKS=[{name:'D',at:0},{name:'C',at:35},{name:'B',at:85},{name:'A',at:155},{name:'S',at:245}];
export const HOLD=3.4,MOVE_WINDOW=1.7,CAP=300;
const labels={wall:'PARED',kick:'REBOTE',dive:'IMPULSO AÉREO',dash:'RODADA',cancel:'CANCELACIÓN',jump:'SALTO',parry:'PARADA',climb:'TREPADA',hang:'COLGADO',lift:'LANZAMIENTO',slam:'DEMOLICIÓN',swap:'CAMBIO',breach:'PUERTA',finish:'REMATE',shield:'ESCUDO HUMANO'};
const worth={wall:9,kick:9,dive:8,dash:3,cancel:8,jump:4,parry:12,climb:7,hang:7,lift:10,slam:10,swap:7,breach:14,finish:16,shield:13};
export const freshCombo=()=>({hits:0,style:0,time:0,moves:[],recent:[],label:'',rank:0,best:0,pulse:0});
const rankAt=style=>RANKS.reduce((n,r,i)=>style>=r.at?i:n,0);
export const styleBonus=c=>.04*(c?.rank||0);
export const energyRefund=c=>2*(c?.rank||0);
export function addMove(c,name,time=0){
 c.moves=c.moves.filter(m=>m.name!==name&&time-m.time<MOVE_WINDOW);c.moves.push({name,time});
}
// Compare one simulation step with the previous state of the same actor.
export function observe(c,p,old,time){
 if(p.wall>0&&!old.wall)addMove(c,p.climbing?'climb':'wall',time);
 if(p.hang>0&&!old.hang)addMove(c,'hang',time);
 if(p.kick>0&&!old.kick)addMove(c,'kick',time);
 if(p.dash>0&&!old.dash)addMove(c,p.dashCancel?'cancel':p.dashGround?'dash':'dive',time);
 if(p.jumps>old.jumps&&!p.wall&&!p.kick&&!p.grounded)addMove(c,'jump',time);
}
// Returns true when this hit raises the rank.
export function landHit(c,p,{kill=false,melee=false,time=0}={}){
 const moves=c.moves.filter(m=>time-m.time<MOVE_WINDOW).map(m=>m.name);
 const signature=(melee?(p.plunge?'plunge':'cut'):'shot')+(p.grounded?'':'^')+':'+[...moves].sort().join('+');
 const repeats=c.recent.filter(s=>s===signature).length;
 let gain=(melee?11:5)+(p.grounded?0:6)+(melee&&p.plunge?8:0)+(kill?14:0)+moves.reduce((n,m)=>n+worth[m],0);
 gain/=1+repeats;
 c.recent=[...c.recent,signature].slice(-4);c.moves=[];
 c.hits++;c.time=HOLD;c.style=Math.min(CAP,c.style+gain);
 c.label=[...moves.map(m=>labels[m]),melee?(p.plunge?'CAÍDA':'CORTE'):'DISPARO'].slice(-3).join(' + ');
 const before=c.rank;c.rank=rankAt(c.style);c.best=Math.max(c.best,c.rank);
 c.pulse=.22;return c.rank>before;
}
export function landParry(c,time){addMove(c,'parry',time);if(c.hits)c.time=HOLD}
// An unblocked hit costs one rank, never the whole chain.
export function takeHit(c){
 if(!c.hits)return;
 c.style=c.rank?RANKS[c.rank-1].at:0;c.rank=rankAt(c.style);
}
export function tickCombo(c,dt){
 c.pulse=Math.max(0,c.pulse-dt);
 if(!c.hits)return;
 c.time=Math.max(0,c.time-dt);
 if(!c.time)Object.assign(c,{hits:0,style:0,rank:0,label:'',recent:[],moves:[]});
}
