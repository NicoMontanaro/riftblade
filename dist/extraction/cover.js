// A short press toggles ADS. A long press from a crouch rises over whatever
// low thing is in the way; in the open, or lying down, the player stays down. Store the previous ADS state so release is reversible.
export function beginAim(p){
 if(p.weapon!=='rifle'||p.aimPress)return;
 if(!p.crouched||!p.grounded){p.aiming=!p.aiming;return}
 p.aimPress={prior:!!p.aiming,age:0,held:false};
 p.aiming=true;
}
export function endAim(p,cancel=false){
 const press=p.aimPress;
 if(press)p.aiming=p.weapon==='rifle'&&(cancel||press.held?press.prior:!press.prior);
 p.aimPress=null;p.peeking=false;
}
export function advanceAim(p,dt,confined,mustRise=()=>true){
 const press=p.aimPress;
 if(!press)return;
 if(!p.crouched||!p.grounded||p.weapon!=='rifle'||p.stun||p.dash){
  endAim(p,true);return;
 }
 press.age+=dt;
 if(press.age>=.22)press.held=true;
 p.peeking=press.held&&!confined&&!p.reload&&!p.prone&&!(p.low>.2)&&mustRise();
 if(!p.peeking)press.trigger=false;
}

// Pointer capture stays on the aim control even over the fire button.
// Use its actual layout, including custom position and scale.
export function slideTrigger(p,x,y,rect){
 if(!p.aimPress)return;
 const inset=Math.min(rect.width,rect.height)*.10;
 p.aimPress.trigger=p.peeking&&x>=rect.left+inset&&x<=rect.right-inset&&
  y>=rect.top+inset&&y<=rect.bottom-inset;
}
export function peekFire(p){
 return !!(p.peeking&&p.aimPress?.trigger&&!p.reload&&p.weapon==='rifle'&&p.duck<.08);
}
