// Mouse capture is optional: drag-to-look remains available if it is denied.
export function mouseControls({canvas,doc=canvas.ownerDocument,active,look,fire,aim,pause,status=()=>{}}){
 let dragging=null,lastX=0,lastY=0,left=false,right=false,pending=false,failed=false;
 const locked=()=>doc.pointerLockElement===canvas;
 function release(){
  if(left){left=false;fire(false)}
  if(right){right=false;aim(false)}
  dragging=null;
 }
 function reset(){
  release();
  if(locked())doc.exitPointerLock?.();
 }
 function unavailable(){pending=false;failed=true;status('drag')}
 canvas.addEventListener('mousedown',e=>{
  if(e.sourceCapabilities?.firesTouchEvents||!active()||(e.button!==0&&e.button!==2))return;
  e.preventDefault();
  // The click that captures the camera must never spend ammunition.
  if(!locked()&&!failed&&canvas.requestPointerLock){
   if(pending)return;
   pending=true;
   try{canvas.requestPointerLock()?.catch(unavailable)}catch{unavailable()}
   return;
  }
  if(e.button===0){
   if(!left){left=true;fire(true)}
  }else if(!right){right=true;aim(true)}
  if(!locked()){
   dragging=true;lastX=e.clientX;lastY=e.clientY;
  }
 });
 doc.addEventListener('mousemove',e=>{
  if(!active())return;
  if(locked())look(e.movementX,e.movementY);
  else if(dragging){look(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY}
 });
 // Mouse events report each button independently. Pointer events report only
 // the first press and the final release when several mouse buttons are held.
 doc.addEventListener('mouseup',e=>{
  if(e.button===0&&left){left=false;fire(false)}
  if(e.button===2&&right){right=false;aim(false)}
  if(!left&&!right)dragging=null;
 });
 canvas.addEventListener('pointercancel',e=>{if(e.pointerType==='mouse')release()});
 canvas.addEventListener('contextmenu',e=>{if(active())e.preventDefault()});
 doc.addEventListener('pointerlockerror',unavailable);
 doc.addEventListener('pointerlockchange',()=>{
  pending=false;
  if(locked()){
   failed=false;status('locked');
   // A request may complete after the player has already paused.
   if(!active())reset();
  }else{
   release();status(failed?'drag':'free');
   if(active())pause();
  }
 });
 return {reset,get locked(){return locked()},get mode(){return locked()?'locked':failed||!canvas.requestPointerLock?'drag':'free'}};
}
