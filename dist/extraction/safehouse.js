// The operator's camp: a small abandoned chapel in a clearing deep in the woods,
// south of everything, with a container, a tarp, a tent and a radio mast around
// it inside a wire fence. Upgrades add a corner of their own. Positions are relative
// to the middle of the clearing (x east, z south; the gate looks north).
import {addLadder,ladders} from './ladders.js?v=161';import {stairs} from './buildings.js?v=161';
export const CAMP={x:3,z:91,w:26,d:28};
export const refugeGate={x:CAMP.x,z:CAMP.z-CAMP.d/2};
export const refugeSpawn=[CAMP.x+.8,CAMP.z+6.2];
export function insideRefuge(x,z,pad=0){return Math.abs(x-CAMP.x)<CAMP.w/2-pad&&Math.abs(z-CAMP.z)<CAMP.d/2-pad}
const at=(x,z)=>({x:CAMP.x+x,z:CAMP.z+z});
export const refugeStations=[
 {id:'command',name:'RADIO',tag:'RADIO',pane:'missionPane',...at(7.6,-2.6)},
 {id:'equipment',name:'ARMERÍA',tag:'ARMERÍA',pane:'gunPane',...at(-3.9,.8)},
 {id:'storage',name:'CONTAINER',tag:'DEPÓSITO',pane:'basePane',...at(-8.2,-3.0)},
 {id:'fire',name:'FOGÓN',tag:'FOGÓN',pane:'cookPane',...at(1.4,1.6)}
];
export function refugeStationAt(x,z,y=0){return y<1.25?refugeStations.find(s=>Math.hypot(x-s.x,z-s.z)<1.45)||null:null}
export const modules={
 workshop:{name:'Taller',cost:{metal:8,circuits:2},effect:'+36 cartuchos por nivel'},
 clinic:{name:'Enfermería',cost:{metal:5,supplies:4},effect:'+25 vida por nivel'},
 bunker:{name:'Placas y blindaje',cost:{metal:10,circuits:3},effect:'+30 armadura por nivel'},
 generator:{name:'Generador',cost:{metal:7,circuits:3},effect:'+10 energía por nivel'},
 comms:{name:'Enlace de radio',cost:{metal:6,circuits:4},effect:'Avisa 30 s antes de cada ataque, por nivel'},
 storage:{name:'Acopio',cost:{metal:7,supplies:3},effect:'+2 espacios de mochila por nivel'},
 ranchos:{name:'Ranchos',cost:{metal:3,supplies:7},effect:'Techo para 2 vecinos más por nivel'},
 huerta:{name:'Huerta',cost:{metal:2,supplies:6},effect:'4 suministros por día y por nivel, si hay un vecino que la trabaje'},
 mangrullo:{name:'Mangrullo',cost:{metal:9,supplies:4},effect:'Avisa 1 minuto antes si viene una patrulla y adelanta los rumores. En los ataques, desde arriba marcás a los que ves, más lejos por nivel'},
 parapetos:{name:'Parapetos',defence:true,cost:{metal:1,supplies:6},effect:'Bolsas de arena para cubrirte agachado: otra posición por nivel'},
 tranquera:{name:'Tranquera reforzada',defence:true,cost:{metal:7,supplies:3},effect:'Se cierra y se abre parándote al lado. Aguanta más golpes por nivel'},
 latas:{name:'Latas en el alambre',defence:true,cost:{metal:4,supplies:1},effect:'Suenan y dicen de qué lado cortan el alambre. Tardan 5 s más por nivel'}
};
export function normalizeBase(s){
 s.built={...s.built};s.levels={...s.levels};delete s.baseLayout;
 for(let id of Object.keys(modules)){let level=Math.min(3,Math.max(0,Math.floor(Number(s.levels[id])||(s.built[id]?1:0))));s.levels[id]=level;s.built[id]=level>0}
 return s;
}
export function price(s,id){let level=s.levels?.[id]||(s.built?.[id]?1:0);if(!modules[id]||level>=3)return null;return Object.fromEntries(Object.entries(modules[id].cost).map(([k,n])=>[k,Math.ceil(n*(1+level*.7))]))}
export function canBuild(s,id){let c=price(s,id);return !!c&&Object.entries(c).every(([k,n])=>(s.stock[k]||0)>=n)}
export function build(s,id){normalizeBase(s);if(!canBuild(s,id))return false;for(let [k,n] of Object.entries(price(s,id)))s.stock[k]-=n;s.levels[id]++;s.built[id]=true;return true}
export function baseBonus(s){let l=id=>Math.max(0,Math.min(3,s.levels?.[id]||(s.built?.[id]?1:0)));return {ammo:36*l('workshop'),hp:25*l('clinic'),armor:30*l('bunker'),energy:10*l('generator'),seconds:30*l('comms'),capacity:2*l('storage')}}
// Where each upgrade stands: [model, x, z, yaw, width, height, depth].
export const corners={
 workshop:['Refuge_Taller',-3.9,5.6,Math.PI,2.1,1.9,.9],clinic:['Refuge_Enfermeria',2.6,9.0,Math.PI,2.0,.55,2.0],bunker:['Refuge_Armeria',-.9,9.3,Math.PI,2.3,.9,.9],
 generator:['Refuge_Generador',11.0,1.4,0,1.2,.85,.75],comms:['Refuge_Enlace',10.6,-7.6,.5,.4,1.9,.4],storage:['Refuge_Acopio',-9.0,7.3,0,1.9,1.0,1.2]
};
// What grows by stages: one more piece with every level.
export const stages={
 ranchos:[['Refuge_Rancho',5.0,-11.0,0,3.0,1.95,2.5],['Refuge_Rancho',-10.95,-10.9,0,2.8,1.95,2.5],['Refuge_Rancho',9.5,-11.2,0,2.8,1.95,2.4]],
 huerta:[['Refuge_Huerta1',-6.2,-10.9,0,4.4,.3,.9],['Refuge_Huerta2',-6.2,-9.6,0,4.4,.3,.9],['Refuge_Huerta3',-6.2,-12.2,0,4.4,.3,.9]],
 mangrullo:[['Refuge_Mangrullo',11.5,12.1,Math.PI/2],['Refuge_Mangrullo2',11.5,12.1,0],['Refuge_Mangrullo3',11.5,12.1,0]],
 workshop:[null,['Refuge_Taller2',-3.9,5.6,0],['Refuge_Taller3',-3.9,5.6,0]]
};
// The camp's own lookout: its ladder faces the camp, never the fence. "rung" is
// how far the ladder stands from the middle, before widening the model.
export const LOOK={x:11.5,z:12.1,deck:5.7,rung:.98,wide:1.25};
function populateLookout(hit,level){
 const {x,z,deck,rung,wide}=LOOK,mx=CAMP.x+x,mz=CAMP.z+z,lz=mz-rung*wide,top=deck+.025,id=[mx,lz].join();ladders.delete(id);stairs.delete('mangrullo');if(!level)return;
 const e=.86*wide,r=.70*wide;hit(x,top-.1,z,e*2,.2,e*2);
 for(const s of [-1,1]){for(const t of [-1,1])hit(x+s*.76*wide,top/2-.12,z+t*.76*wide,.18,top-.24,.18);hit(x+s*r,top+.5,z,.07,1,r*2);hit(x+s*.62*wide,top+.5,z-r,.22*wide,1,.07)}hit(x,top+.5,z+r,r*2,1,.07);hit(x,top+.48,z-r,1.02*wide,.94,.05).veil=true;
 Object.assign(addLadder(mx,lz,-1,top),{camp:true});
 stairs.set('mangrullo',{x:mx,foot:lz-.45,top:lz+.75,y0:0,y1:top,ladder:true,box:[mx-e,mx+e,lz-1.55,mz+e]});
}
// Sandbags waist high, always inside the fence and off the paths.
export const walls=[[[-2.7,-6.1,0],[2.7,-5.7,0]],[[8.9,1.3,Math.PI/2]],[[.9,11.75,0]]];
export const cuts=['este','oeste','sur'];
export const CHAPEL={x:7.4,z:8.4};
export const campFire={id:'base',x:CAMP.x+1.4,z:CAMP.z+1.6,props:[['Camp_Fire',0,0,0]]};
export function populateBase(B,decor,levels={}){
 const {x:cx,z:cz,w,d}=CAMP,D=(k,x,z,ry=0,s=1,y=0)=>decor.push([k,cx+x,y,cz+z,ry,s,s,s]);
 const hit=(x,y,z,a,h,b,roof=false)=>{const o=B(cx+x,y,cz+z,a,h,b,'metal',true);o.hidden=true;if(roof)o.roof=true;return o};
 // Fence, with the gate always open to the trail. Low enough to climb over.
 // Three panels can be cut, so they are kept apart from the still ones.
 const barriers=[],cans=levels.latas||0;let turn=0;
 const wire=(x,z,ry,len)=>{const flat=Math.abs(Math.sin(ry))<.5,box=hit(x,.68,z,flat?len:.12,1.36,flat?.12:len),id=x>w/2-.1&&Math.abs(z+3.1)<.2?'este':x<.1-w/2&&Math.abs(z-6.2)<.2?'oeste':z>d/2-.1&&Math.abs(x)<.2?'sur':'';
  if(cans&&(id||turn++%(4-cans)===0))decor.push(['Refuge_Latas',cx+x,0,cz+z,ry,len/3,1,1]);
  if(id)barriers.push({id,x:cx+x,z:cz+z,ry,len,box,out:id==='este'?[1,0]:id==='oeste'?[-1,0]:[0,1],lean:id==='este'||id==='sur'?1:-1,broken:false,closed:true,hp:5,max:5});else decor.push(['Refuge_Alambre',cx+x,0,cz+z,ry,len/3,1,1])};
 const nx=Math.round((w/2-2)/3),lx=(w/2-2)/nx,sx=Math.round(w/3),nz=Math.round(d/3);
 for(const s of [-1,1]){for(let i=0;i<nx;i++)wire(s*(2+lx*(i+.5)),-d/2,0,lx);for(let i=0;i<nz;i++)wire(s*w/2,-d/2+d/nz*(i+.5),Math.PI/2,d/nz)}for(let i=0;i<sx;i++)wire(-w/2+w/sx*(i+.5),d/2,0,w/sx);
 D('Refuge_Tranquera',0,-d/2);for(const s of [-1,1])hit(s*1.9,.95,-d/2,.2,1.9,.2);{const openBox=hit(1.82,.7,-d/2-1.85,.12,1.36,3.5),box={x:cx,y:.68,z:cz-d/2,w:3.7,h:1.36,d:.16,m:'wood',ry:0,solid:true,hidden:true};barriers.unshift({id:'gate',x:cx,z:cz-d/2,box,openBox,out:[0,-1],broken:false,closed:false,level:levels.tranquera||0,hp:0,max:0})}
 // Container: a real room. Tarp and bench lean on its east side.
 D('Refuge_Container',-8.2,.6);for(const s of [-1,1])hit(-8.2+s*1.17,1.3,.6,.12,2.5,6.0);hit(-8.2,1.3,3.57,2.4,2.5,.12);hit(-8.2,2.53,.6,2.44,.14,6.06,true);for(const s of [-1,1])hit(-8.2+s*.86,.95,1.55,.54,1.8,3.6);
 D('Refuge_Toldo',-6.95,.8);hit(-5.45,.48,.8,1.0,.94,2.5);for(const z of [-1.55,3.2])hit(-3.0,1.05,z,.14,2.1,.14);
 D('Refuge_Pad',-3.9,.8,Math.PI/2);D('Refuge_Pad',-8.2,-3.1);D('Refuge_Pad',7.6,-2.6);
 const tx=-8.6,tz=11.1;D('Refuge_Carpa',tx,tz);for(const s of [-1,1]){hit(tx+s*1.5,.4,tz,.35,.8,4.2);hit(tx+s*1.1,1.05,tz,.2,.5,4.2)}hit(tx,.8,tz+2.1,3.0,1.6,.12);hit(tx+.7,.25,tz+.1,.76,.5,1.95);
 // Chapel: walk-in nave, door to the north, part of the roof gone.
 const {x:hx,z:hz}=CHAPEL,wx=2.6,wz=3.7;D('Refuge_Capilla',hx,hz);
 for(const s of [-1,1]){hit(hx+s*wx,1.5,hz,.36,3.0,7.4);hit(hx+s*1.68,1.5,hz-wz,1.86,3.0,.36);hit(hx+s*1.35,3.35,hz-1.5,2.9,.16,4.4,true);hit(hx+s*1.35,.24,hz-.5,1.5,.48,.4);hit(hx+s*1.35,.24,hz-1.7,1.5,.48,.4)}
 hit(hx,1.5,hz+wz,5.5,3.0,.36);hit(hx,3.0,hz-wz,5.5,1.2,.36);hit(hx,4.7,hz-wz,1.9,2.2,.4);hit(hx,.5,hz+2.7,1.7,1.0,.7);hit(hx-1.6,.2,hz+1.5,.95,.4,1.95);
 D('Refuge_Antena',9.4,-4.6);hit(9.4,2.4,-4.6,.45,4.8,.45);D('Refuge_Radio',7.6,-4.0);hit(7.6,.48,-4.0,1.7,.94,.8);
 // Fire, logs to sit on, water, firewood and the washing.
 D('Camp_Fire',1.4,1.6);hit(1.4,.12,1.6,.7,.24,.7);D('Camp_Log',1.4,3.7);D('Camp_Log',-.7,1.6,Math.PI/2);D('Camp_Pack',4.3,4.1,.6);D('Camp_Stump',2.87,3.10,1);hit(2.87,.19,3.10,.34,.38,.34);hit(1.4,.2,3.7,1.8,.4,.4);hit(-.7,.2,1.6,.4,.4,1.8);
 D('Refuge_Agua',-11.4,-6.6);hit(-11.4,1.25,-6.6,1.1,2.5,1.0);D('Refuge_Soga',-3.6,12.6);D('Fuel_Drum',11.6,3.2,.4);D('Fuel_Drum',11.5,3.95,1.9);hit(11.55,.44,3.6,.6,.88,1.3);D('SimReady_Box',-6.2,-3.4,.3,1.2);D('SimReady_Box',10.9,-1.7,.8,1.1);
 for(const [id,[key,x,z,ry,a,h,b]] of Object.entries(corners)){
  const lv=levels[id]||0;if(!lv)continue;D(key,x,z,ry);hit(x,h/2,z,a,h,b);
  if(id!=='workshop')for(let k=1;k<lv;k++)D(id==='generator'?'Fuel_Can':'SimReady_Box',x+(x>0?-1:1)*(a/2+.35),z+(k-1.5)*.6,k*1.3,id==='generator'?1:.95);
 }
 for(const [x,z,ry] of walls.slice(0,levels.parapetos||0).flat()){D('Refuge_Bolsas',x,z,ry);hit(x,.46,z,ry?.62:2.1,.92,ry?2.1:.62)}
 for(const [id,list] of Object.entries(stages))list.slice(0,levels[id]||0).forEach(v=>{if(!v)return;const [key,x,z,ry,a,h,b]=v;if(id==='mangrullo')decor.push([key,cx+x,0,cz+z,ry,LOOK.wide,1,LOOK.wide]);else D(key,x,z,ry);if(a)hit(x,h/2,z,a,h,b)});
 populateLookout(hit,levels.mangrullo||0);
 return barriers;
}
