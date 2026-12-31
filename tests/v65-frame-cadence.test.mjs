import test from 'node:test';
import assert from 'node:assert/strict';
import {framePacer,profiles} from '../dist/extraction/graphics.js?v=165';
// A display refreshing at `hz`; drawing costs `cost`±`vary` ms and an overrun
// delays the next callback to a later refresh, as in a browser.
function play(hz,peak,cost,vary=0,frames=4000){
 let seed=3;const r=()=>(seed=(seed*16807)%2147483647)/2147483647,p=framePacer(peak),V=1000/hz;let v=0,last=0,shown=[];
 for(let i=0;i<frames;i++){const c=typeof cost==='function'?cost(i/frames):cost,e=p.frame(v*V+(r()-.5)*.6);let busy=.5;if(e){busy=c+(r()-.5)*2*vary;shown.push(v-last);last=v}v+=Math.max(1,Math.ceil(busy/V))}
 shown=shown.slice(150);return {changes:shown.slice(1).filter((n,i)=>n!==shown[i]).length/shown.length,mean:shown.reduce((a,b)=>a+b)/shown.length,shown};
}
test('a 120 Hz display is used fully when drawing fits',()=>{const a=play(120,120,4,1);assert.equal(a.mean,1);assert.equal(a.changes,0)});
test('a heavy scene settles on an even cadence instead of mixing rates',()=>{
 for(const [cost,vary] of [[7,1.5],[9,2],[12,3]]){const a=play(120,120,cost,vary);assert.ok(a.changes<.04,cost+' ms: '+a.changes);assert.ok(a.mean<2.1)}
});
test('the higher rate returns after a heavy area',()=>{const a=play(120,120,t=>t<.4?10:4,1,9000);assert.ok(a.shown.slice(-200).every(n=>n===1))});
test('60 Hz and battery mode keep their rate',()=>{
 assert.equal(play(60,120,6,1).mean,1);assert.equal(play(60,30,6,1).mean,2);assert.equal(play(120,profiles.battery.peak,6,1).mean,4);
});
