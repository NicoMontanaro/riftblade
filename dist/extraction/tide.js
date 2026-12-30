// How high the water stands and how dry the grass is. Both come from the rain
// of the last while, read off the world clock: nothing is saved. Rules only.
import {SPELL,spell,kinds} from './weather.js?v=156';
import {tide} from './relief.js?v=156';
export const CREST=.085,HIGH=.045;
const STEP=25,SOAK=1100,DRY=240,SPAN=3000;
export function rainAt(clock){
 if(clock<=0)return 0;const i=Math.floor(clock/SPELL),t=Math.min(1,(clock-i*SPELL)/45),s=t*t*(3-2*t);
 return kinds[spell(i-1)].rain*(1-s)+kinds[spell(i)].rain*s;
}
function fallen(clock,memory){let n=0;for(let s=STEP/2;s<SPAN&&s<clock;s+=STEP)n+=rainAt(clock-s)*Math.exp(-s/memory)*STEP;return n}
export const riseAt=clock=>CREST*Math.min(1,fallen(clock,SOAK)/430);
export const drynessAt=clock=>Math.max(0,1-fallen(clock,DRY)/70);
// Slowly, so that nobody ever sees the lagoon jump.
export function follow(clock,dt){const to=riseAt(clock),d=to-tide.rise;tide.rise+=Math.max(-dt*.004,Math.min(dt*.004,d));return tide.rise}
export const setTide=clock=>tide.rise=riseAt(clock);
