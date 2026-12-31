// Provincial alert: the noise one operator makes adds up. More heat brings
// larger and better squads, then hunters who know where he is, and pays more
// on the way out. It never falls more than one step below its peak.
export const steps=[0,18,42,72,105],names=['CALMA','PATRULLAS','BÚSQUEDA','CACERÍA','ASEDIO'];
export const heatFor={kill:3,silent:1,chief:12,camp:9,blast:2,mission:6,objective:13,extraction:8};
export const freshPressure=()=>({heat:0,level:0,max:0,quiet:0,hunt:20});
export const levelOf=heat=>steps.findLastIndex(v=>heat>=v);
export function addHeat(h,kind){h.heat=Math.min(130,h.heat+(heatFor[kind]||0));if(kind!=='silent')h.quiet=0;return h}
export function tickPressure(h,dt,alert){
 h.quiet=alert?0:h.quiet+dt;
 if(h.quiet>25)h.heat=Math.max(steps[Math.max(0,h.max-1)],h.heat-dt*.35);
 const before=h.level;h.level=levelOf(h.heat);h.max=Math.max(h.max,h.level);
 if(h.level>=3)h.hunt-=dt;return h.level>before?'up':h.level<before?'down':null;
}
// Hunters arrive in waves with a pause long enough to break contact.
export function huntDue(h,near){if(h.level<3||h.hunt>0||near>=20)return false;h.hunt=h.level>3?120:160;return true}
const roles=[['patrol','scout','patrol'],['patrol','scout','patrol'],['elite','scout','patrol'],['elite','elite','scout'],['elite','elite','elite']];
export const squadPlan=h=>({every:[150,125,100,80,60][h.level],crowd:7+h.level*2,roles:roles[h.level],level:Math.max(0,h.level-1)});
export const riskReward=h=>({metal:2*h.max,circuits:h.max,supplies:h.max}),riskXP=h=>25*h.max;
