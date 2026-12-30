export const talents={agility:{name:'Atleta',desc:'+8 energía por punto'},guardian:{name:'Guardián',desc:'+5 armadura por punto'},scavenger:{name:'Explorador',desc:'+1 espacio de mochila por punto'}};
export const levelAt=xp=>1+Math.floor(Math.sqrt(Math.max(0,xp||0)/100));
export const threshold=level=>100*(level-1)**2;
export function normalizeProfile(s){s.xp=Math.max(0,Math.floor(Number(s.xp)||0));s.talents={...s.talents};let left=levelAt(s.xp)-1;for(let k of Object.keys(talents)){let v=Math.max(0,Math.min(5,left,Math.floor(Number(s.talents[k])||0)));s.talents[k]=v;left-=v}return s}
export function available(s){return Math.max(0,levelAt(s.xp)-1-Object.values(s.talents||{}).reduce((n,v)=>n+v,0))}
export function invest(s,key){if(!talents[key]||!available(s)||s.talents[key]>=5)return false;s.talents[key]++;return true}
export function perks(s){return {energy:8*(s.talents?.agility||0),armor:5*(s.talents?.guardian||0),capacity:s.talents?.scavenger||0}}
export function earnXP(s,report){if(!report)return {gain:0,level:levelAt(s.xp),leveled:false};let before=levelAt(s.xp),base=report.kills>0||report.used>0?60:0,gain=report.success?base+report.kills*20+report.used*5+50*(report.missions||0)+80*(report.chiefs?.length||0)+10*(report.style||0)+(report.riskXP||0)+(report.operation?.xp||0):report.kills*8;s.xp+=gain;return {gain,level:levelAt(s.xp),leveled:levelAt(s.xp)>before}}
