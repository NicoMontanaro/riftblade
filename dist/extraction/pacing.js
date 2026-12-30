// The rhythm of an outing: it climbs, peaks, and lets go for a moment. Nobody
// is spared: patrols that do not come during the pause are owed, and arrive
// together afterwards. Rules only.
export const PEAK=.72,REST=75,SHORT=35,CALM=240,OWED=2;
// Nothing new begins until the last thing has had time to settle: "still" is
// the time since the last fight or the last piece of news.
export const ROOM=60,BREATH=50;
export const room=d=>!d||d.still>=ROOM;
export const tell=d=>{if(d)d.still=0};
export const freshPace=()=>({tension:0,phase:'calm',left:0,quiet:0,still:0,owed:0,health:1});
export function tickPace(d,dt,{alert=0,close=0,health=1,kills=0,level=0}={}){
 const fight=alert>=3,hurt=Math.max(0,d.health-health);d.health=health;
 d.quiet=fight||close?0:d.quiet+dt;
 d.still=fight||close?0:(d.still||0)+dt;
 d.tension=Math.max(0,Math.min(1,d.tension+hurt*.9+kills*.07+(fight?dt*(.008+.006*Math.min(5,close)):-dt*.035)));
 if(d.phase==='rest'){
  // Somebody found the player anyway: the pause is over, not the debt.
  if(fight){d.phase='fight';d.tension=Math.min(d.tension,.35)}else if((d.left-=dt)<=0){d.phase='calm';d.tension=Math.min(d.tension,.25);return 'ready'}
  return null;
 }
 if(d.tension>=PEAK&&d.phase!=='peak'){d.phase='peak';d.loose=0;return 'peak'}
 if(d.phase==='peak'){
  d.loose=fight?0:(d.loose||0)+dt;
  if(d.loose>3){d.phase='rest';d.left=level>=3?SHORT:REST;return 'rest'}
  return null;
 }
 d.phase=fight?'fight':'calm';return null;
}
export const resting=d=>d?.phase==='rest';
// Patrols owed for this step of pause, counted in whole squads.
export function owe(d,dt,every){d.owed=Math.min(OWED,d.owed+dt/Math.max(1,every));return d.owed}
export const owing=(d,most=2)=>Math.min(most,Math.floor(d.owed*3+1e-9))>0;
// How many more men the next squad brings; paying clears that part.
export function collect(d,most=2){const n=Math.min(most,Math.floor(d.owed*3+1e-9));d.owed=Math.max(0,d.owed-n/3);return n}
// Long silence with nothing to do: time for something to happen.
export const idle=d=>d.phase==='calm'&&d.quiet>CALM;
