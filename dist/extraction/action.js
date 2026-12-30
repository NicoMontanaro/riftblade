// One button for everything within reach: it uses what is in front of the
// player and otherwise reloads. The HUD shows the same choice before pressing.
export const canReload=p=>p.weapon==='rifle'&&p.reserve>0&&p.ammo<(p.mag||18)&&!p.reload;
export function chooseAction(p,context,{room=true,busy=false}={}){
 const reload=canReload(p);
 // A rod never gets in the way of reloading, unless the line is already out.
 if((context?.type==='fish'||context?.type==='seat'||context?.type==='crew'&&!context.lift&&!context.ride)&&reload&&!busy)return 'reload';
 if(!context)return reload?'reload':'';
 // An empty magazine comes before a door.
 if(context.type==='door'&&reload&&!p.ammo)return 'reload';
 // Loot waits when it does not fit, or when the magazine is empty.
 if(reload&&!context.type&&(!room||!p.ammo))return 'reload';
 return 'use';
}
