// Barricades, wires with tins and the box of rounds, while they are going up
// and once they stand.
import * as T from 'three';
import {propKit} from './town-props.js?v=165';
export function worksProps(scene,models){
 const {M,kit}=propKit(),made=new Map();
 function pile(){const k=kit();for(let i=0;i<5;i++)k.box(i%2?M.wood:M.dark,1.9-.12*i,.06,.17,.04*(i%3),.04+.06*Math.floor(i/2),-.16+.19*(i%2)+.03*i,.06*(i-2));k.ball(M.sack,.22,-.75,.16,.35,.7,1.3);k.ball(M.sack,.21,-.35,.15,.42,.7,1.3);
  k.rod(M.wood,[.95,0,.3],[.95,1.55,.3],.02);k.shape(M.cream,[[0,0],[.34,-.04],[.31,-.2],[0,-.22]],.96,1.5,.3);return k.done()}
 function coil(){const k=kit();for(const s of [-1,1])k.rod(M.wood,[s*.3-.4,.03,.1*s],[s*.3+.4,.05,.1*s+.05],.025);for(let i=0;i<10;i++){const a=i*.628,b=a+.628;k.rod(M.iron,[Math.cos(a)*.18,.08,Math.sin(a)*.18],[Math.cos(b)*.18,.08,Math.sin(b)*.18],.012)}
  k.rod(M.wood,[.55,0,.2],[.55,1.35,.2],.018);k.shape(M.cream,[[0,0],[.28,-.04],[.26,-.17],[0,-.18]],.56,1.3,.2);return k.done()}
 function wall(){const k=kit();for(let r=0;r<4;r++)for(let i=0;i<7-(r%2);i++){const g=.47,x=-1.42+i*g+(r%2?.235:0);k.ball(M.sack,.27,x,.12+r*.2,(i*7%3-1)*.02,.46,1.0)}
  for(const s of [-1,1]){k.rod(M.wood,[s*1.2,0,-.42],[s*1.2,1.12,-.3],.05,.045);k.rod(M.wood,[s*1.25,0,.55],[s*1.2,1.0,-.28],.04)}for(let i=0;i<3;i++)k.box(i%2?M.wood:M.dark,3.1,.15,.035,.03*(i-1),.35+i*.3,-.36,0,-.08,.012*(i-1));return k.done()}
 function line(){const k=kit();for(const s of [-1,1]){k.rod(M.wood,[s*1.5,0,0],[s*1.52,.62,0],.032,.026);k.rod(M.wood,[s*1.5,.3,0],[s*1.8,0,0],.018)}
  k.sag(M.iron,[-1.5,.27,0],[1.5,.27,0],.02,.006);k.sag(M.iron,[-1.5,.45,0],[1.5,.45,0],.05,.006);for(let i=0;i<5;i++){const x=-1.05+i*.52;k.rod(M.iron,[x,.28,0],[x+.02,.40,0],.038);k.rod(M.rope,[x+.01,.40,0],[x+.01,.45,0],.005)}return k.done()}
 function box(){const k=kit();k.box(M.olive,.78,.36,.5,0,.18,0);k.box(M.olive,.78,.04,.5,0,.52,-.27,0,-1.15);for(let i=0;i<6;i++)k.rod(M.iron,[-.26+i*.1,.34,.02],[-.26+i*.1,.42,.02],.022,.012);k.box(M.white,.2,.1,.16,.22,.4,.12);k.box(M.iron,.1,.03,.02,0,.28,.26);return k.done()}
 return (list,p)=>{
  for(const w of list||[]){
   let g=made.get(w);if(!g){g=new T.Group();g.position.set(w.x,w.y,w.z);
    // Local −z looks where they come from.
    g.rotation.y=Math.atan2(-w.out[0],-w.out[1]);
    if(w.kind==='cajon')g.add(g.done=box());else{g.add(g.raw=w.kind==='muro'?pile():coil());g.add(g.done=w.kind==='muro'?wall():line())}scene.add(g);made.set(w,g)}
   g.visible=Math.hypot(w.x-p.x,w.z-p.z)<90;if(!g.raw)continue;const up=w.sprung?0:w.k;g.raw.visible=up<.98;g.done.visible=up>.04||!!w.sprung;g.done.scale.y=w.sprung?.12:Math.max(.05,up);
  }
  for(const [w,g] of made)if(!list?.includes(w)){scene.remove(g);g.traverse(n=>n.geometry?.dispose());made.delete(w)}
 };
}
