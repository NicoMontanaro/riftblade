// Where the body being dragged could be left: a soft ring on the grass and a
// small arrow over it, seen only while he is in tow.
import * as T from 'three';
export function hideProps(scene){
 const g=new T.Group(),m=new T.MeshBasicMaterial({color:0x9fe0a0,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}),ring=new T.Mesh(new T.RingGeometry(.72,.80,36),m),tip=new T.Mesh(new T.ConeGeometry(.12,.26,4),m);
 ring.rotation.x=-Math.PI/2;ring.position.y=.07;tip.rotation.x=Math.PI;g.add(ring,tip);g.visible=false;scene.add(g);
 return (at,time)=>{g.visible=!!at;if(!at)return;g.position.set(at.x,0,at.z);tip.position.y=1.75+.07*Math.sin(time*3.2);m.opacity=.42+.18*Math.sin(time*3.2)};
}
