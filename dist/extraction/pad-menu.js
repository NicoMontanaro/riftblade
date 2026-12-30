// Menu navigation with a gamepad: spatial focus, held repeat and value changes.
import {actionMap} from './gamepad.js?v=153';
const FIRST=.38,NEXT=.12,DIRS=['up','down','left','right'];
const byAction={torch:'up',bag:'down',grab:'left',map:'right'};
export function padNav(){
 let dir='',wait=0,stickHeld=true;
 return function step(pad,bindings,dt){
  const out={dir:'',confirm:false,back:false,tab:0},actions=actionMap(bindings);
  // Learned buttons keep their printed meaning on pads without a standard map.
  const way=i=>pad.mapping==='standard'?DIRS[i-12]||'':byAction[actions[i]]||'';
  const x=pad.menuX||0,y=pad.menuY||0,far=Math.max(Math.abs(x),Math.abs(y));
  if(far<.35)stickHeld=false;
  const lean=far>.6?Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'down':'up':'';
  let fresh='';
  for(const i of pad.pressedButtons){
   const w=way(i),a=actions[i];
   if(w)fresh=w;
   else if(pad.mapping==='standard'?i===0:a==='jump')out.confirm=true;
   else if(pad.mapping==='standard'?i===1||i===9:a==='crouch'||a==='pause')out.back=true;
   else if(pad.mapping==='standard'?i===4:a==='instinct')out.tab=-1;
   else if(pad.mapping==='standard'?i===5:a==='grenade')out.tab=1;
  }
  if(lean&&!stickHeld){fresh=lean;stickHeld=true}
  if(fresh){dir=fresh;wait=FIRST;out.dir=dir}
  else if(dir){
   if(lean===dir||pad.heldButtons.some(i=>way(i)===dir)){wait-=dt;if(wait<=0){wait=NEXT;out.dir=dir}}
   else dir='';
  }
  return out;
 };
}
const gap=(a0,a1,b0,b1)=>Math.max(0,b0-a1,a0-b1);
// Up and down stay in a column; left and right may cross to the other one.
export function nextFocus(items,current,dir){
 const c=items[current];if(!c)return items.length?0:-1;
 const vertical=dir==='up'||dir==='down',sign=dir==='up'||dir==='left'?-1:1;let best=current,score=Infinity;
 items.forEach((r,i)=>{
  if(i===current)return;let along,side,skew;
  if(vertical){
   if(r.group!==c.group)return;along=((r.top+r.bottom)-(c.top+c.bottom))/2*sign;if(along<3)return;
   side=gap(c.left,c.right,r.left,r.right);skew=Math.abs(r.left+r.right-c.left-c.right)/2;
  }else{
   along=sign>0?r.left-c.right:c.left-r.right;if(along<-2)return;
   side=gap(c.top,c.bottom,r.top,r.bottom);if(r.group===c.group&&side>0)return;skew=Math.abs(r.top+r.bottom-c.top-c.bottom)/2;
  }
  const s=along+side*(vertical?.6:4)+skew*.15;if(s<score){score=s;best=i}
 });
 return best;
}
export function cycleOption(options,index,step){
 for(let n=1;n<options.length;n++){const i=(index+step*n+options.length*n)%options.length;if(!options[i].disabled)return i}
 return index;
}
const fire=(node,type)=>node.dispatchEvent(new Event(type,{bubbles:true}));
export function createPadMenu({root,hint,back,moved}){
 const step=padNav();let node=null,index=0,active=false;
 const group=e=>e.closest('section');
 const list=()=>[...root.querySelectorAll('button,select,input')].filter(e=>e.id!=='editLayout'&&e.getClientRects().length);
 function first(items){
  const pane=root.querySelector('#basecard:not([hidden]) > div[id$="Pane"]:not([hidden])');
  const inside=pane&&!pane.matches('#cargoPane')?pane.querySelector('.plot.selected')||items.find(e=>pane.contains(e)):null;
  return inside||items.find(e=>e.id==='resume')||items[0];
 }
 function show(e,items){
  if(node&&node!==e)node.classList.remove('padFocus');
  node=e;index=items.filter(i=>group(i)===group(e)).indexOf(e);e.classList.add('padFocus');e.scrollIntoView({block:'nearest'});
  hint.textContent=(e.disabled?'No disponible: faltan materiales, taller o puntos':e.matches('select,input[type=range]')?'← → Cambiar':'A Elegir')+' · L1 / R1 Pestañas · B Volver';hint.hidden=false;
 }
 function focus(items,home){
  if(node?.isConnected&&items.includes(node))return node;
  // Lists are rebuilt after each change: return to the same control.
  if(node&&!node.isConnected){
   const label=node.getAttribute('aria-label'),same=items.filter(e=>group(e)===home);
   return label&&same.find(e=>e.getAttribute('aria-label')===label)||same[Math.min(index,same.length-1)]||first(items);
  }
  return first(items);
 }
 let home=null;
 function change(e,way){
  if(e.disabled)return false;
  if(e.matches('select')){const i=cycleOption([...e.options],e.selectedIndex,way);if(i===e.selectedIndex)return false;e.selectedIndex=i;fire(e,'change');return true}
  if(e.matches('input[type=range]')){way>0?e.stepUp():e.stepDown();fire(e,'input');fire(e,'change');return true}
  return false;
 }
 return {
  reset(){node?.classList.remove('padFocus');node=null;home=null},
  hide(){this.reset();active=false;hint.hidden=true},
  update(pad,bindings,dt){
   const nav=step(pad,bindings,dt);
   if(!nav.dir&&!nav.confirm&&!nav.back&&!nav.tab&&!active)return;
   const wake=!active;active=true;let items=list();if(!items.length)return;
   let e=focus(items,home);show(e,items);home=group(e);
   if(nav.back){back();return}
   if(nav.tab){
    const tabs=items.filter(t=>t.dataset.pane),at=tabs.findIndex(t=>t.classList.contains('active'));
    if(tabs.length){tabs[(at+nav.tab+tabs.length)%tabs.length].click();this.reset();moved?.()}
   }else if(wake)return; // The first press only reveals the focus.
   else if(nav.confirm){if(!e.disabled){if(e.matches('select'))change(e,1);else if(!e.matches('input[type=range]'))e.click();moved?.()}}
   else if(nav.dir){
    const side=nav.dir==='left'?-1:nav.dir==='right'?1:0;
    if(!(side&&change(e,side))){const rects=items.map(i=>{const r=i.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,group:group(i)}});e=items[nextFocus(rects,items.indexOf(e),nav.dir)];show(e,items);home=group(e)}
    moved?.();
   }else return;
   if(root.classList.contains('hidden'))return;
   items=list();if(items.length){e=focus(items,home);show(e,items);home=group(e)}
  }
 };
}
// B goes back on any screen. While one is open the gameplay actions are held
// back, so this looks at the button itself.
export const backPressed=(pad,bindings)=>pad.pressedButtons.some(i=>pad.mapping==='standard'?i===1:actionMap(bindings)[i]==='crouch');
