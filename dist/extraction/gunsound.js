// Which sound belongs to which weapon, and when each part of a reload or of a
// worked action is heard. Rules only: audio.js plays what this names.
import {arms,armOf,gapOf} from './cadence.js?v=151';
const byKind={carbine:'standard',shotgun:'carpincho',bolt:'yaguarete'},heavy=new Set(['bellringer','sentinel','revolver','carpincho','caulker','yaguarete']);
export const voices=Object.keys(arms);
export const works=['grab','magout','magin','charge','gripin','rack','break','snap','shell','bolt','open','cases','loader','close','dry','lock','case','hull','paddle0','paddle1','paddle2','paddle3','paddle4','paddle5','paddle6','paddle7','neigh','whinny','snort','nicker'];
export function voiceOf(p){const own=!p.enemy&&p.rifleId;if(own&&arms[own])return own;const k=byKind[p.gun]||p.gun;return arms[k]?k:'standard'}
export const isHeavy=voice=>heavy.has(voice);
// Moments follow the hands of operator-motion.js: the magazine leaves between
// .21 and .42 of the reload and is home again by .78.
const steps={
 long:[[.03,'grab'],[.23,'magout'],[.73,'magin'],[.88,'charge',true]],
 pair:[[.03,'grab'],[.23,'magout'],[.32,'magout'],[.66,'gripin'],[.75,'gripin'],[.89,'rack',true]],
 wheel:[[.08,'open'],[.27,'cases'],[.66,'loader'],[.88,'close']],
 twin:[[.08,'break'],[.24,'hull'],[.50,'shell'],[.62,'shell'],[.88,'snap']],
 hand:[[.08,'open'],[.42,'shell'],[.60,'shell'],[.86,'close']]
};
export const stepsOf=p=>{const a=armOf(p),v=voiceOf(p);return a.twin?steps.twin:v==='revolver'?steps.wheel:a.cycle==='bolt'?steps.hand:p.gun==='twins'?steps.pair:steps.long};
const past=new WeakMap();
// Names what is heard since the last call. A cancelled reload falls silent.
export function working(p){
 const m=past.get(p)||{t:0,span:0,w:0,empty:false,reload:0},out=[],arm=armOf(p),now=p.reload||0;past.set(p,m);
 if(p.weapon!=='rifle'){m.t=m.span=m.reload=m.w=0;return out}
 if(now>0){
  if(!m.reload||now>m.reload+.02){m.t=0;m.span=0;m.empty=(p.ammo||0)<=0}
  m.span=Math.max(m.span,p.reloadSpan>=now?p.reloadSpan:now);const t=1-now/m.span;
  for(const [at,name,bare] of stepsOf(p))if(at>m.t&&at<=t&&(!bare||m.empty))out.push(name);m.t=t;
 }
 m.reload=now;
 if(arm.cycle){const w=1-Math.max(0,Math.min(1,(p.shotWait||0)/gapOf(arm))),at=.28;if((p.shotWait||0)>0&&m.w<at&&w>=at)out.push(arm.cycle);m.w=(p.shotWait||0)>0?w:0}
 return out;
}
// A spent case rings on a hard floor and is lost in the grass.
export const caseOf=(p,ground)=>ground!=='stone'&&ground!=='wood'||['revolver','carpincho','caulker'].includes(voiceOf(p))?'':'case';
// How a shot reaches the ear: the near report, the rumble that takes its
// place far away, how dull it is and how late it comes.
export function carry(d){
 const near=d>=46?0:Math.min(1,(46-d)/16)/(1+d*.20),far=d<14||d>120?0:Math.min(1,(d-14)/22)*(1-(d-14)/106)**1.4*.34;
 return {near,far,cut:Math.max(900,16000*Math.exp(-d/17)),late:Math.min(.32,d/343)};
}
