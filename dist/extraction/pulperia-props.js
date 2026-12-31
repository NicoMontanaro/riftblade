// What stands on the shelves, the counter and the tables of the pulpería.
import * as T from 'three';
import {propKit} from './town-props.js?v=161';
import {X,Z,D,lamps} from './pulperia.js?v=161';
export function pulperiaProps(scene){
 const {kit,M,bulb,rnd}=propKit(),k=kit(),r=rnd(77),z=13.14;
 const bottle=(m,x,y,z,s=1)=>{k.rod(m,[x,y,z],[x,y+.18*s,z],.037);k.rod(m,[x,y+.18*s,z],[x,y+.28*s,z],.015,.012)};
 for(const [y,kind] of [[1.87,0],[1.37,1],[.87,2],[.37,3]])for(let i=0;i<14;i++){const x=X-1.55+i*.33+r()*.05;if(Math.abs(x-X-.6)<.06)continue;
  if(kind===0)bottle(i%4===1?M.amber:M.glass,x,y,z);else if(kind===1){if(i%3)bottle(i%2?M.amber:M.glass,x,y,z,.9);else k.rod(M.cream,[x,y,z],[x,y+.17,z],.055)}
  else if(kind===2)k.box(i%3===0?M.rust:i%3===1?M.green:M.cream,.2,.24-.05*(i%2),.16,x,y+.12-.025*(i%2),z,r()*.2);else if(i%2)k.ball(M.sack,.15,x,y+.14,z,.95)}
 // On the counter: scales, a loaf, glasses; above it, what cures in the air.
 k.box(M.iron,.24,.05,.2,X-1.1,1.115,14.95);k.rod(M.iron,[X-1.1,1.14,14.95],[X-1.1,1.38,14.95],.012);k.rod(M.iron,[X-1.26,1.36,14.95],[X-.94,1.36,14.95],.008);for(const s of [-1,1])k.rod(M.iron,[X-1.1+s*.16,1.22,14.95],[X-1.1+s*.16,1.235,14.95],.02,.075);
 k.ball(M.sack,.11,X+2.35,1.15,14.95,.6,1.7);for(let i=0;i<4;i++)k.rod(M.clear,[X+.3+i*.13,1.09,14.84],[X+.3+i*.13,1.18,14.84],.026,.032);
 k.rod(M.wood,[X-1.3,2.5,14.3],[X+2.5,2.5,14.3],.025);for(let i=0;i<7;i++){const x=X-1.05+i*.55;if(i%2)k.rod(M.meat,[x,2.46,14.3],[x+.02,2.14,14.3],.034,.028);else k.ball(M.rust,.085,x,2.28,14.3,1.25)}
 for(const x of [-60.9,-55.1]){bottle(M.glass,x+.1,.815,17.22);for(const s of [-1,1]){k.rod(M.cream,[x+s*.3,.815,17.22-s*.12],[x+s*.3,.835,17.22-s*.12],.10,.12);k.rod(M.clear,[x+s*.3+.2,.815,17.22-s*.12],[x+s*.3+.2,.90,17.22-s*.12],.026,.032)}}
 // A poncho and a horse collar on the wall, sacks in the corner, the lamps.
 k.box(M.red,.03,1.0,.62,X+4.52,1.55,14.2);for(const s of [-.2,0,.2])k.box(M.cream,.032,1.0,.04,X+4.52,1.55,14.2+s);
 for(const [a,b] of [[4.1,13.5],[3.6,13.45],[3.95,13.95]])k.ball(M.sack,.27,X+a,.33,b,1.05);
 for(const [x,y,zz] of lamps){k.rod(M.dark,[x,y+.08,zz],[x,y+.32,zz],.008);k.rod(M.iron,[x,y+.03,zz],[x,y+.12,zz],.13,.03)}
 // The board over the gallery, painted by hand.
 k.box(M.dark,3.5,.74,.06,X,2.98,21.72);for(const s of [-1.5,1.5])k.rod(M.dark,[X+s,2.6,21.68],[X+s,3.2,21.68],.03);
 const c=document.createElement('canvas');c.width=1024;c.height=208;const q=c.getContext('2d');q.fillStyle='#e3d3a8';q.fillRect(0,0,1024,208);q.strokeStyle='#7c2f26';q.lineWidth=10;q.strokeRect(14,14,996,180);q.fillStyle='#7c2f26';q.textAlign='center';q.textBaseline='middle';q.font='700 118px Georgia,serif';q.fillText('PULPERÍA',512,86);q.font='italic 600 42px Georgia,serif';q.fillText('comidas · vicios · guitarra',512,164);
 const face=new T.CanvasTexture(c);face.colorSpace=T.SRGBColorSpace;face.anisotropy=4;const board=new T.Mesh(new T.PlaneGeometry(3.36,.66),new T.MeshStandardMaterial({map:face,roughness:.9}));board.position.set(X,2.98,21.755);
 const g=k.done();g.add(board);for(const [x,y,zz] of lamps){const b=new T.Mesh(new T.SphereGeometry(.05,10,8),bulb);b.position.set(x,y,zz);g.add(b)}scene.add(g);
 return (p,dark)=>{g.visible=Math.hypot(p.x-X,p.z-Z)<75;bulb.emissiveIntensity=.5+2.2*Math.max(0,Math.min(1,(dark-.2)*2.5))};
}
