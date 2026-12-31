// Standard Gamepad layout, close to the shooters people already play: X acts
// and reloads, B crouches, rolls or lies down, Y swaps (held: heals), L1 instinct,
// R1 grenade, down the backpack. Y goes between the long and the short gun; twice, quickly, or R3: the machete. No stick click is required on the original Nimbus.
export const defaultActions=['jump','crouch','loot','swap','instinct','grenade','aim','fire','map','pause','torch','blade','torch','bag','grab','map'];
// These have no button of their own unless somebody assigns one.
const names=new Set([...defaultActions,'dash','med','other','bare']);
export function actionMap(bindings={}){
 const out=[...defaultActions];
 // "reload" was a button of its own; mappings learned then join the action.
 const {reload,...rest}=bindings&&typeof bindings==='object'?bindings:{},own=reload===undefined?rest:{loot:2,...rest};
 if(reload!==undefined)own.loot=[own.loot,reload].flat();
 for(const [action,indices] of Object.entries(own)){
  if(!names.has(action))continue;
  const ids=(Array.isArray(indices)?indices:[indices]).filter(i=>Number.isInteger(i)&&i>=0&&i<32);
  if(!ids.length)continue;
  for(let i=0;i<out.length;i++)if(out[i]===action)out[i]='';
  for(const i of ids)out[i]=action;
 }
 return out;
}
// Layout of V121 and before. What was learned then says where each printed
// button reports on that pad, so the new action of that button inherits it.
const before={jump:0,crouch:1,grab:2,swap:3,loot:4,dash:5,aim:6,fire:7,torch:10,instinct:11,med:12,pause:13,grenade:14,map:15};
export function migrateBindings(old){
 const next={};if(!old||typeof old!=='object')return next;
 for(const [action,list] of Object.entries(old)){
  const at=before[action];if(at===undefined)continue;
  // A standard button moved by hand goes back: it has its own job now.
  const ids=[list].flat().filter(i=>Number.isInteger(i)&&i>=0&&i<32&&(i===at||i===9||i>15));
  if(!ids.some(i=>i!==at))continue;
  if(action==='pause'&&ids.includes(9)){const rest=ids.filter(i=>i!==9&&i!==at);if(rest.length)next.bag=rest;continue}
  const to=defaultActions[at];next[to]=[...new Set([...(next[to]||[]),...ids])];
 }
 return next;
}
// B while running rolls; still, aiming, against a wall or already low, it crouches.
// In the air it follows the stick too: with none, it is the slam.
export const evades=(p,pad)=>Math.hypot(pad.x,pad.z)>.5&&!p.aiming&&!p.cover&&!(p.grounded&&(p.crouched||p.prone))&&!p.seat;
const printed=['A','B','X','Y','L1','R1','L2','R2','','','L3','R3','↑','↓','←','→'];
export const buttonName=(bindings,action)=>{
 const map=actionMap(bindings),name=a=>{const all=map.flatMap((v,i)=>v===a?[i]:[]),i=all.find(i=>i<8||i>11)??all[0];return i===undefined?'':printed[i]||'BOTÓN '+i};

 // Not every pad has a stick that clicks: the machete is always two quick Y.
 if(action==='blade'&&name('swap'))return name('swap')+' '+name('swap');
 return name(action)||(action==='dash'?name('crouch'):action==='med'&&name('swap')?name('swap')+' SOSTENIDO':action==='bare'&&name('torch')?name('torch')+' SOSTENIDO':'');
};
export function bindButtons(bindings,action,indices){
 const next={...bindings};
 // A physical button owns one action, including previously learned mappings.
 for(const [name,list] of Object.entries(next)){
  const rest=(Array.isArray(list)?list:[list]).filter(i=>!indices.includes(i));
  if(rest.length)next[name]=rest;else delete next[name];
 }
 next[action]=indices;return next;
}
function stick(x=0,y=0,dead=.16,power=1){
 const length=Math.hypot(x,y);
 if(!Number.isFinite(length)||length<=dead)return [0,0];
 const gain=Math.pow((Math.min(1,length)-dead)/(1-dead),power)/length;
 return [x*gain,y*gain];
}
export function controller(){
 let previous=new Set(),identity='',blocked=new Set();
 return function sample(pads,playing,bindings={}){
  const pad=Array.from(pads||[]).find(p=>p&&p.connected!==false&&p.axes.length>=4&&p.buttons.length>=8);
  const id=pad?pad.index+'-'+pad.id:'';
  const changed=id!==identity;
  if(changed){previous=new Set();blocked=new Set();identity=id}
  const out={connected:!!pad,changed,x:0,z:0,h:0,v:0,pressed:new Set(),heldButtons:[],pressedButtons:[],id:pad?.id||'',mapping:pad?.mapping||'',fire:false,aim:false};
  if(!pad)return out;
  const actions=actionMap(bindings),held=new Set();
  for(let i=0;i<Math.min(32,pad.buttons.length);i++){
   const b=pad.buttons[i];
   if(b?.pressed||b?.value>(previous.has(i)?.18:.32))held.add(i);
  }
  out.heldButtons=[...held];out.pressedButtons=[...held].filter(i=>!previous.has(i));
  for(const i of blocked)if(!held.has(i))blocked.delete(i);
  // Release every gameplay button before resuming, including learned indices.
  if(!playing||changed)for(const i of held)if(!['pause','map','bag'].includes(actions[i]))blocked.add(i);
  for(const i of out.pressedButtons)if(actions[i]&&!blocked.has(i))out.pressed.add(actions[i]);
  previous=held;
  if(!playing){const [x=0,y=0]=pad.axes;out.menuX=Number.isFinite(x)?x:0;out.menuY=Number.isFinite(y)?y:0;[out.turnX,out.turnY]=stick(pad.axes[2],pad.axes[3],.14,1.65)}
  if(playing){
   [out.x,out.z]=stick(...pad.axes.slice(0,2));
   [out.h,out.v]=stick(pad.axes[2],pad.axes[3],.14,1.65);
   out.fire=[...held].some(i=>!blocked.has(i)&&actions[i]==='fire');
   out.aim=[...held].some(i=>!blocked.has(i)&&actions[i]==='aim');
  }
  return out;
 };
}
