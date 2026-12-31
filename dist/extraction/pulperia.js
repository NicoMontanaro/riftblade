// The pulpería at the end of the road from La Estancia: a counter, two tables
// and somebody with a guitar at dusk. Both sides leave it alone, so it is open
// from the first day. Pure data and rules; pulperia-props.js dresses it.
import {kit} from './buildings.js?v=164';
import {hourAt} from './weather.js?v=164';
export const ID='pulperia',NAME='PULPERÍA DEL CAMINO',X=-58,Z=16,W=9.4,D=6.4,FLOOR=.07;
export const inside=(x,z)=>Math.abs(x-X)<8&&z>Z-6&&z<Z+11;
export const keeper={x:X+.6,z:14.15,yaw:Math.PI,title:'Braulio Acosta',trade:'Pulpero'};
// The first is the guitar's; the rest are at the tables, one side left free.
export const seats=[
 {x:-62.0,z:14.8,yaw:Math.PI/2,top:.48,strum:true},{x:-61.25,z:16.5,yaw:Math.PI,top:.48},{x:-60.55,z:17.95,yaw:0,top:.48},{x:-54.8,z:16.5,yaw:Math.PI,top:.48}];
export const lamps=[[X-2.6,2.35,16.4],[X+2.8,2.35,16.4],[X,2.3,20.4]];
export const open=clock=>{const h=hourAt(clock);return h>=7.5||h<1};
export const music=clock=>{const h=hourAt(clock);return h>=17||h<1};
export const guests=clock=>!open(clock)?[]:music(clock)?[0,1,2,3]:[1,3];
export const stall={name:'Pulpería',trade:'Pulpero',say:['Pase, pase. Acá se entra con hambre y sin apuro.','Los de la franja azul no vienen: les cobro el doble.','El guiso es de hoy. La yerba, de confianza.','Mi abuelo abrió con la reja puesta. Yo la saqué.'],deals:[
 {id:'guiso',name:'Plato de guiso',give:{supplies:2},get:{food:1}},{id:'vendas',name:'Vendas',give:{metal:3},get:{meds:1}},{id:'balas',name:'Balas sueltas',give:{metal:4},get:{ammo:30}},
 {id:'pescado',name:'Te compra 3 pescados',give:{fish:3},get:{supplies:4}},{id:'cuero',name:'Te compra 2 cueros',give:{hides:2},get:{metal:5}}]};
export const talk=['Mirá quién vino. Hacele lugar.','Antes acá paraban las carretas.','Tocate otra, dale.','Dicen que en el pajonal hay un yaguareté.','El que apura el guiso, come crudo.'];
export function populatePulperia(B,decor,signs){
 const K=kit(B),solid=(x,y,z,w,h,d,m)=>B(x,y,z,w,h,d,m,true),x0=X-W/2,x1=X+W/2,z0=Z-D/2,z1=Z+D/2,th=.3,H=2.9;
 for(let i=decor.length-1;i>=0;i--){const v=decor[i];if(Math.abs(v[1]-X)<7&&Math.abs(v[3]-Z-1)<6.4&&/Frontier|Palma|Pajonal|Juncal|Lapacho|Arbol|Reeds|Weeds|Camalote/.test(v[0]))decor.splice(i,1)}
 B(X,.035,Z,W-.2,.07,D-.2,'wood');B(X,.02,z1+1.2,W+.6,.05,2.4,'cobble');B(-65.4,.012,20.2,7.4,.025,3.4,'trail');
 const win=c=>({c,w:1.1,lo:.98,hi:2.15,shutter:'siding'});
 K.wall('x',z1,x0-th/2,x1+th/2,0,H,th,'stuccoRose',[{c:X,w:1.7,lo:0,hi:2.35},{...win(X-3),out:1},{...win(X+3),out:1}]);
 K.wall('x',z0,x0-th/2,x1+th/2,0,H,th,'stuccoRose');
 for(const s of [-1,1])K.wall('z',s>0?x1:x0,z0+th/2,z1-th/2,0,H,th,'stuccoRose',[{...win(Z+1.2),out:s}]);
 K.gable(X,Z,W+th,D+th,H,1.7,'corrug','stuccoRose',.4);for(const k of [-3,0,3])B(X+k,H-.12,Z,.18,.2,D-.3,'wood').roof=true;
 B(X,2.62,z1+1.2,W+.5,.09,2.4,'corrug').roof=true;for(const k of [-4.7,-1.7,1.7,4.7])solid(X+k,1.28,z1+2.25,.15,2.56,.15,'wood');
 // Counter and shelves; the bottles come with the props.
 solid(X+.6,.55,14.95,4.4,.96,.55,'wood');B(X+.6,1.06,14.95,4.6,.06,.68,'dark');
 for(const y of [.35,.85,1.35,1.85])B(X+.6,y,13.12,4.6,.04,.34,'wood');for(const k of [-2.3,0,2.3])B(X+.6+k,1.1,13.12,.05,2.0,.34,'wood');solid(X+.6,1.05,13.12,4.6,1.96,.34,'wood').hidden=true;
 for(const x of [-60.9,-55.1]){solid(x,.78,17.22,1.35,.07,.7,'wood');solid(x,.4,17.22,1.0,.66,.4,'wood').hidden=true;for(const a of [-.55,.55])for(const b of [-.25,.25])B(x+a,.4,17.22+b,.07,.7,.07,'wood');for(const z of [16.5,17.95]){solid(x,.44,z,1.5,.08,.42,'wood');solid(x,.22,z,1.3,.3,.3,'wood').hidden=true;for(const a of [-.6,.6])B(x+a,.23,z,.07,.34,.34,'wood')}}
 solid(-62.0,.44,14.8,.42,.08,1.5,'wood');for(const a of [-.6,.6])B(-62.0,.23,14.8+a,.34,.34,.07,'wood');
 // The rail to tie a horse, away from the way in.
 for(const x of [-54.6,-51.6])solid(x,.55,22.6,.14,1.1,.14,'wood');solid(-53.1,1.02,22.6,3.1,.1,.1,'wood');
}
