// Nothing in the hands: the gun on the back or in the belt, the machete in its
// sheath. "bare" remembers what he put away and rules until he draws. No imports.
export const canStow=p=>!p.bare&&!p.holding&&!p.drag&&!p.deed&&!p.passing&&!p.ladder&&!p.boat&&!p.horse&&!p.seat&&!(p.swapTime>0)&&!p.attack&&!(p.dash>0)&&!p.down;
export function stow(p){
 if(!canStow(p))return false;p.bare=p.weapon==='katana'?'katana':'rifle';
 Object.assign(p,{weapon:'none',unarmed:true,aiming:false,reload:0,fireBuffer:0,combatLock:0,swapTime:.15});return true;
}
export function draw(p,to=p.bare){
 if(!p.bare)return false;p.weapon=to==='katana'?'katana':'rifle';p.bare='';p.unarmed=false;p.swapTime=.15;return true;
}
// Every step: whatever else sets a weapon, the hands stay empty. Astride or in
// the canoe the gun is already put away, and raising it there counts as drawing.
export function hold(p){
 if(!p.bare)return;const under=p.boat||p.horse;
 if(under){p.unarmed=false;if(under.gun>0||p.weapon==='katana')p.bare='';return}
 p.weapon='none';p.unarmed=true;p.aiming=false;p.reload=0;
}
// What asks for a weapon brings out the right one.
export function wants(p,queue,firing,raid){
 if(!p.bare||p.boat||p.horse)return '';
 if(['gun3','blade'].some(k=>queue.has(k))||raid&&['slash','guard'].some(k=>queue.has(k)))return 'katana';
 if(queue.has('gun1')||queue.has('gun2'))return 'gun';
 if(['swap','other'].some(k=>queue.has(k))||raid&&(firing||queue.has('fire'))||p.holding)return p.holding?'rifle':p.bare;
 return '';
}
