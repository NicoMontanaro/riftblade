// What the operation asks for, visible in the world: a field case with its
// aerial and lamp, a ring at working distance and a thin amber mast that can
// be picked out from the other side of a lagoon.
import * as T from 'three';
import {softBox} from './forms.js?v=165';
import {REACH} from './campaign.js?v=165';
export function operationProps(scene){
 const pool=[],steel=new T.MeshStandardMaterial({color:0x4b5140,roughness:.7,metalness:.25}),dark=new T.MeshStandardMaterial({color:0x23261f,roughness:.8});
 const amber=new T.MeshBasicMaterial({color:0xffd083}),beam=new T.MeshBasicMaterial({color:0xffd083,transparent:true,opacity:.34,depthWrite:false}),line=new T.MeshBasicMaterial({color:0xffd083,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false});
 const part=(g,geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=mat===steel;g.add(m);return m};
 const make=()=>{const g=new T.Group();
  part(g,softBox(.72,.42,.46),steel,0,.21,0);part(g,softBox(.76,.05,.50),dark,0,.30,0);part(g,softBox(.44,.20,.30),dark,-.08,.52,0);
  part(g,new T.CylinderGeometry(.012,.018,1.3,6),dark,.26,1.05,-.12);g.lamp=part(g,new T.SphereGeometry(.05,8,6),amber,.26,1.72,-.12);
  part(g,new T.CylinderGeometry(.05,.05,9,8),beam,0,6.4,0);part(g,new T.RingGeometry(REACH-.12,REACH,40),line,0,.07,0).rotation.x=-Math.PI/2;
  scene.add(g);return g};
 return (goals,time)=>{while(pool.length<goals.length)pool.push(make());
  pool.forEach((g,i)=>{const o=goals[i];g.visible=!!o;if(!o)return;g.position.set(o.x,o.y||0,o.z);g.lamp.visible=time%1<.55})};
}
