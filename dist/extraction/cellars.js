// What there is to do in two of the cellars. Under the estate's barn the
// occupiers lock up whoever talks too much; under the boat shed they keep the
// fuel of the launch. Pure rules: game.js gives them bodies and noise.
import {idOf} from './returned.js?v=165';
const holds=([a,b,c,d],x,z)=>x>a&&x<b&&z>c&&z<d,gap=(p,x,z)=>Math.hypot(p.x-x,p.z-z);
export const JAIL={place:'casco',x:221,z:-51,near:46,cell:[215,221,-55,-49],gate:{x:221,z:-51.2,w:1.2},lock:[221.05,-1.62,-50.72],spot:[217.4,-51.9],back:3600,xp:140,free:30};
export const FUEL={place:'astillero',x:-3,z:184.5,drums:[[-4.95,182.3],[-4.95,183.15],[-4.95,184],[-4.2,182.75],[-4.2,183.6]],work:6,dry:2700,fuse:1.8,xp:100};
export const freshJail=()=>({open:false,key:false,keyAt:null,who:null,loose:false});
export const freshFuel=()=>({fuse:0,burnt:false});
export const prisoners=[
 {title:'Vicente Vallejos',slim:false,i:1,say:'Me agarraron por contar lanchas desde la orilla.'},
 {title:'Lidia Cabral',slim:true,i:2,say:'Me agarraron por esconder a dos pibes en casa.'},
 {title:'Tito Escalante',slim:false,i:0,say:'Me agarraron por no querer manejarles el camión.'},
 // Passing through: they go back to their own, far from here.
 {title:'Graciela Monzón',slim:true,i:3,say:'Me agarraron por llevar una carta.'},
 {title:'Fermín Alegre',slim:false,i:4,say:'Me agarraron por juntar leña donde no querían.'},
 {title:'Elsa Quiroz',slim:true,i:5,say:'Me agarraron por preguntar por mi marido.'}];
// Nobody who already has his life back is locked up again.
export function next(w){const own=prisoners.slice(0,3).find(v=>!w.saved?.[idOf(v.title)]);return own||prisoners[3+(w.jailed||0)%3]}
const down=p=>p.y<-1.2;
export const inCell=p=>down(p)&&holds(JAIL.cell,p.x,p.z);
export const fuelOut=(w,f)=>!!f?.burnt||(w.under?.nafta||0)>w.clock;
export const held=(w)=>!w.places[JAIL.place].free&&!((w.under?.preso||0)>w.clock);
// The one thing at hand, or null.
export function at(p,w,jail,fuel){
 const k=jail?.keyAt;if(k&&!jail.key&&!jail.open&&gap(p,k.x,k.z)<1.7&&Math.abs(p.y-k.y)<1.4)return {id:'llave',name:'SACARLE LA LLAVE DE LA CELDA'};
 if(!down(p))return null;
 if(jail&&!jail.open&&gap(p,JAIL.gate.x,JAIL.gate.z)<1.5)return {id:'celda',name:jail.key?'ABRIR LA CELDA':'CELDA CON CANDADO'};
 const c=jail?.who;if(c&&jail.open&&!jail.loose&&gap(p,c.x,c.z)<1.8)return {id:'preso',name:'SOLTAR A '+c.title.split(' ')[0].toUpperCase()};
 if(!fuelOut(w,fuel)&&!fuel?.fuse&&FUEL.drums.some(([x,z])=>gap(p,x,z)<1.6))return {id:'nafta',name:'VACIAR LOS TAMBORES DE NAFTA'};
 return null;
}
export const ids=['llave','celda','preso','nafta'];
const pass=(a,b,q)=>{const d=b.map((v,i)=>v-a[i]),L=d.reduce((n,v)=>n+v*v,0)||1,t=Math.max(0,Math.min(1,q.reduce((n,v,i)=>n+(v-a[i])*d[i],0)/L));return Math.hypot(...q.map((v,i)=>a[i]+d[i]*t-v))};
// What a round does down there: breaks the padlock, or sets the fuel alight.
export function struck(a,b,w,jail,fuel){
 if(b[1]>-.2)return '';if(jail&&!jail.open&&pass(a,b,JAIL.lock)<.17)return 'lock';
 if(!fuelOut(w,fuel)&&!fuel?.fuse&&FUEL.drums.some(([x,z])=>[-2.4,-2.1].some(y=>pass(a,b,[x,y,z])<.45)))return 'fuel';return '';
}
export const nearFuel=(g,reach=3.2)=>g.y<-1&&FUEL.drums.some(([x,z])=>gap(g,x,z)<reach);
export function release(w){(w.under??={}).preso=w.clock+JAIL.back;w.jailed=((w.jailed||0)+1)%99}
// Without fuel the launch stays at her mooring once she is back.
export function drain(w){(w.under??={}).nafta=w.clock+FUEL.dry;w.launch.next=Math.max(w.launch.next||0,w.clock+FUEL.dry)}
