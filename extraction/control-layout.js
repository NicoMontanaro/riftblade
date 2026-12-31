// Layout values are normalized to the usable screen, never absolute pixels.
// No gameplay events are fired by this editor; it operates only while paused.
export const controlDefs=[
 {id:'joy',name:'Movimiento'}, {id:'fire',name:'Ataque'}, {id:'stance',name:'Mira / bloqueo',nodes:['aimToggle','guard']},
 {id:'crouch',name:'Agacharse'}, {id:'jump',name:'Salto'}, {id:'dash',name:'Impulso'}, {id:'med',name:'Curación'}, {id:'grenade',name:'Granada'},
 {id:'loot',name:'Acción / recarga'}, {id:'grab',name:'Agarrar'}, {id:'swap',name:'Cambiar arma'},
 {id:'mapButton',name:'Minimapa'}, {id:'pause',name:'Pausa'}
];
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
export function normalizeLayout(layout){
 const out={};for(let {id} of controlDefs){let v=layout?.[id];if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.y))continue;out[id]={x:clamp(v.x,0,1),y:clamp(v.y,0,1),size:clamp(finite(v.size,1),.8,1.55),opacity:clamp(finite(v.opacity,1),.35,1)}}return out
}
export function fitControl(v,bounds,base){
 const w=Math.min(bounds.width,Math.max(40,base.width*v.size)),h=Math.min(bounds.height,Math.max(40,base.height*v.size));
 const cx=clamp(bounds.left+v.x*bounds.width,bounds.left+w/2,bounds.left+bounds.width-w/2);
 const cy=clamp(bounds.top+v.y*bounds.height,bounds.top+h/2,bounds.top+bounds.height-h/2);
 return {left:cx-w/2,top:cy-h/2,width:w,height:h,x:(cx-bounds.left)/bounds.width,y:(cy-bounds.top)/bounds.height}
}
export function toNormalized(cx,cy,bounds){return {x:clamp((cx-bounds.left)/bounds.width,0,1),y:clamp((cy-bounds.top)/bounds.height,0,1)}}
export function createLayoutEditor({load,save,onOpen,onClose}){
 const $=id=>document.getElementById(id),panel=$('layoutEditor'),boundsEl=$('layoutBounds'),selector=$('layoutSelect'),size=$('layoutSize'),opacity=$('layoutOpacity');
 let saved=normalizeLayout(load()),draft=null,selected='fire',base={},drag=null;
 const ids=def=>def.nodes||[def.id],def=id=>controlDefs.find(d=>d.id===id),node=id=>$(ids(def(id))[0]),bounds=()=>boundsEl.getBoundingClientRect();
 const props=['position','left','top','right','bottom','width','height','min-width','min-height','max-width','max-height','opacity','transform','z-index'];
 function clear(){for(let d of controlDefs)for(let id of ids(d)){let e=$(id);if(!e)continue;for(let p of props)e.style.removeProperty(p);e.classList.remove('custom-control')} $('leftZone').classList.remove('custom-joy')}
 function measure(){
  clear();let b=bounds();if(!b.width||!b.height)return;
  for(let d of controlDefs){let e=node(d.id),r=e.getBoundingClientRect();if(r.width>1&&r.height>1)base[d.id]={width:r.width,height:r.height,...toNormalized(r.left+r.width/2,r.top+r.height/2,b),size:1,opacity:1}}
 }
 function apply(layout=draft||saved){
  measure();let b=bounds();if(!b.width||!b.height)return;
  for(let d of controlDefs){let v=layout[d.id],original=base[d.id];if(!v||!original)continue;
   let r=fitControl(v,b,original);
   for(let id of ids(d)){let e=$(id);e.classList.add('custom-control');Object.assign(e.style,{position:'fixed',left:r.left+'px',top:r.top+'px',right:'auto',bottom:'auto',width:r.width+'px',height:r.height+'px',minWidth:'0',minHeight:'0',maxWidth:'none',maxHeight:'none',opacity:String(v.opacity),transform:'none'});}
   if(d.id==='joy')$('leftZone').classList.add('custom-joy')
  }
 }
 function select(id){
  selected=id;selector.value=id;
  for(let d of controlDefs)for(let n of ids(d))$(n).classList.toggle('layout-selected',d.id===selected);
  let v=draft?.[id]||base[id]||{size:1,opacity:1};
  size.value=Math.round(v.size*100);opacity.value=Math.round(v.opacity*100);$('layoutSizeValue').textContent=size.value+'%';$('layoutOpacityValue').textContent=opacity.value+'%';
 }
 function change(k,v){if(!draft)return;let old=draft[selected]||base[selected];if(!old)return;draft[selected]={x:old.x,y:old.y,size:old.size,opacity:old.opacity,[k]:v};apply();select(selected)}
 for(let d of controlDefs){
  let opt=document.createElement('option');opt.value=d.id;opt.textContent=d.name;selector.append(opt);
  for(let id of ids(d)){let e=$(id);e.dataset.layoutLabel=d.name;
   e.addEventListener('click',ev=>{if(draft){ev.preventDefault();ev.stopImmediatePropagation()}},true);
   e.addEventListener('pointerdown',ev=>{
    if(!draft||drag)return;ev.preventDefault();ev.stopImmediatePropagation();select(d.id);let r=e.getBoundingClientRect();let old=draft[d.id]||base[d.id];if(!old)return;drag={id:d.id,pointer:ev.pointerId,dx:ev.clientX-r.left-r.width/2,dy:ev.clientY-r.top-r.height/2,size:old.size,opacity:old.opacity};e.setPointerCapture(ev.pointerId);panel.classList.add('dragging');
   },true);
   e.addEventListener('pointermove',ev=>{
    if(!draft||drag?.pointer!==ev.pointerId||drag.id!==d.id)return;ev.preventDefault();ev.stopImmediatePropagation();
    let b=bounds();draft[d.id]={...toNormalized(ev.clientX-drag.dx,ev.clientY-drag.dy,b),size:drag.size,opacity:drag.opacity};apply();select(d.id)
   },true);
   const end=ev=>{if(drag?.pointer===ev.pointerId){drag=null;panel.classList.remove('dragging');ev.stopImmediatePropagation()}};
   for(let type of ['pointerup','pointercancel','lostpointercapture'])e.addEventListener(type,end,true)
  }
 }
 function open(){if(draft)return;draft=normalizeLayout(saved);onOpen();document.body.classList.add('layout-edit');panel.hidden=false;apply();select('fire')}
 function close(commit){if(!draft)return;if(commit){saved=normalizeLayout(draft);save(saved)}draft=null;drag=null;panel.classList.remove('dragging');document.body.classList.remove('layout-edit');panel.hidden=true;for(let d of controlDefs)for(let id of ids(d))$(id).classList.remove('layout-selected');onClose();apply(saved)}
 $('editLayout').onclick=open;$('layoutSave').onclick=()=>close(true);$('layoutCancel').onclick=()=>close(false);$('layoutReset').onclick=()=>{draft={};apply();select(selected)};
 $('layoutResetOne').onclick=()=>{delete draft[selected];apply();select(selected)};
 selector.onchange=()=>select(selector.value);size.oninput=()=>change('size',Number(size.value)/100);opacity.oninput=()=>change('opacity',Number(opacity.value)/100);
 addEventListener('resize',()=>{if(draft||$('hud').classList.contains('on'))apply()});
 return {apply,editing:()=>!!draft,customJoy:()=>!!saved.joy,close:()=>close(false)}
}
