// The gourd with its straw and the flask, held in the hands of whoever drinks.
import * as T from 'three';
let kit=null;
function build(){
 const M=(color,roughness,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness}),skin=M(0x6a3f22,.62),steel=M(0xc9ccca,.30,.85),herb=M(0x6f7d35,1),body=M(0x2f4a3a,.45,.35),blue=M(0x78b4dc,.6),white=M(0xf0f0ea,.6),hot=new T.MeshBasicMaterial({color:0xdfeef2,transparent:true,opacity:.55});
 const add=(g,m,geo,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
 // Origin of each: the middle of the hand around it.
 const mate=new T.Group();
 add(mate,skin,new T.LatheGeometry([[0,-.046],[.020,-.045],[.036,-.030],[.042,-.008],[.040,.014],[.031,.034],[.029,.044]].map(p=>new T.Vector2(...p)),20));
 add(mate,steel,new T.TorusGeometry(.0295,.0035,8,20),0,.044).rotation.x=Math.PI/2;add(mate,herb,new T.CircleGeometry(.028,16),0,.040).rotation.x=-Math.PI/2;
 const straw=new T.Group();add(straw,steel,new T.CylinderGeometry(.0032,.0032,.125,8),0,.062);const tip=add(straw,steel,new T.CylinderGeometry(.0042,.0032,.030,8),0,.134,-.006);tip.rotation.x=-.45;straw.position.set(0,.022,-.008);straw.rotation.x=-.38;mate.add(straw);mate.userData.tip=tip;
 const flask=new T.Group();add(flask,body,new T.CylinderGeometry(.041,.041,.225,20),0,-.01);
 add(flask,blue,new T.CylinderGeometry(.0418,.0418,.045,20),0,-.035);add(flask,white,new T.CylinderGeometry(.0422,.0422,.015,20),0,-.035);
 add(flask,steel,new T.CylinderGeometry(.030,.041,.028,20),0,.116);add(flask,steel,new T.CylinderGeometry(.021,.024,.038,16),0,.146);add(flask,steel,new T.CylinderGeometry(.006,.006,.022,8),.022,.156).rotation.z=-1.2;
 const water=add(flask,hot,new T.CylinderGeometry(.0028,.0016,1,6));water.castShadow=false;water.visible=false;
 return {mate,flask,water};
}
export const theKit=()=>kit?.owner?kit:null;
// Puts both in the hands of `o`, or takes them away.
export function holdKit(o,on){
 if(!on){if(kit&&kit.owner===o){kit.mate.removeFromParent();kit.flask.removeFromParent();kit.water.removeFromParent();kit.owner=null}return null}
 kit??=build();if(kit.owner!==o){o.torso.add(kit.mate,kit.flask,kit.water);kit.owner=o}
 return kit;
}
