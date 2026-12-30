// Original points of interest, within the existing frontier. A clear belt
// prevents procedural trees/rocks from intersecting these authored spaces.
export const landmarkSites=[
 {id:'pump',name:'ESTACIÓN DE BOMBEO',x:56,z:-6,minX:48,maxX:65,minZ:-14,maxZ:4},
 {id:'radio',name:'PUESTO DE RADIO',x:-55,z:-54,minX:-65,maxX:-47,minZ:-63,maxZ:-46}
];
export const landmarkFoes=[[57,-1],[-52,-48]];
export const landmarkLoot=[[60,-7,0],[54,-1.9,1.8],[-53,-55,0],[-60,-49,0]];
export const pumpStair={x:54,startZ:2.6,top:1.8,landingZ:-1.9};
export function landmarkAt(x,z){return landmarkSites.find(s=>x>=s.minX&&x<=s.maxX&&z>=s.minZ&&z<=s.maxZ)||null}
export function landmarkClear(x,z,pad=2){return !landmarkSites.some(s=>x>s.minX-pad&&x<s.maxX+pad&&z>s.minZ-pad&&z<s.maxZ+pad)}
export function populateLandmarks(B,cover,decor,signs){
 const D=(...a)=>decor.push(a),S=(...a)=>signs.push(a);
 const platform=(x,y,z,w,d,mat='concrete')=>B(x,y-.045,z,w,.09,d,mat);
 const wall=(x,y,z,w,h,d,mat='concrete')=>B(x,y,z,w,h,d,mat,true);
 // Pump works approach from the existing eastern north-south track.
 platform(47.5,.036,-5,6,3.4,'trail');platform(56.5,.042,-6,16.7,15.7,'asphalt');
 for(let [x,z] of [[51.5,-10.4],[55.4,-10.4]]){
  platform(x,.08,z,3.2,3.2);
  D('Landmark_Tank',x,.08,z,0,1,1,1);
  // Crossed AABBs approximate the tank silhouette without blocking corners.
  wall(x,2.10,z,2.68,4.2,1.86,'metal').hidden=true;
  wall(x,2.10,z,1.86,4.2,2.68,'metal').hidden=true;
  B(x,2.1,z,2.7,4.2,2.7,'metal').assetKey='Landmark_Tank';
 }
 // A raised transfer pipe supported by two legs, no invisible wall under it.
 D('Landmark_PipeBridge',53.45,.08,-10.4);for(let x of [52.05,54.85])wall(x,1.5,-9,.17,3,.17,'metal').hidden=true;
 // Pump room, two real doorways, pressed-metal lintels and deep foundations.
 let x0=58,x1=64,z0=-10,z1=-3.7,cx=61,cz=-6.85,h=3.2;
 platform(cx,.065,cz,5.8,6.1,'paving');
 wall(cx,h/2,z0,6,h,.26);
 wall(x1,h/2,cz,.28,h,6.3);
 wall(x0,h/2,-9.15,.28,h,1.7);wall(x0,h/2,-4.7,.28,h,2.0);
 wall(x0,2.80,-7,.28,.8,2.6,'metal');
 wall(58.95,h/2,z1,1.9,h,.28);wall(63.1,h/2,z1,1.8,h,.28);
 wall(cx,2.8,z1,2.25,.8,.28,'metal');
 wall(cx,3.26,cz,6.45,.18,6.75,'metal').roof=true;
 B(cx,3.46,z0,6.5,.16,.21,'dark');B(cx,3.46,z1,6.5,.16,.21,'dark');
 for(let z of [-9.5,-4.2])for(let x of [58.17,63.82])B(x,1.63,z,.10,3.25,.13,'metal');
 for(let i=0;i<6;i++)B(58.6+i*.96,3.40,cz,.07,.12,6.7,'metal').roof=true;
 for(let z of [-8.8,-5.1]){D('Landmark_Control',63.16,.07,z,Math.PI/2);wall(63.18,.65,z,.75,1.3,.8,'metal').hidden=true;B(63.18,.65,z,.75,1.3,.8,'metal').assetKey='Landmark_Control'}
 D('SimReady_Counter',60.3,.06,-9.52,0,1.3,1,1);B(60.3,.46,-9.52,1.2,.92,.6,'wood',true).assetKey='SimReady_Counter';
 S('BOMBEO / 04',61,2.81,z0-.16,Math.PI);
 // Maintenance deck. Standard 0.30 m tread rise, with real solid top.
 for(let i=0;i<6;i++){let top=(i+1)*.30,z=pumpStair.startZ-i*.65;wall(54,top/2,z,1.8,top,.70,'concrete');B(54,top+.012,z,1.79,.024,.69,'metal')}
 wall(54,1.7,-1.9,4.2,.2,2.0,'concrete');
 for(let x of [52.07,55.93]){wall(x,2.06,-1.9,.12,.54,2.0,'metal');for(let z of [-2.8,-1.05])B(x,1.95,z,.16,.32,.16,'ochre')}
 wall(54,2.06,-2.91,4.2,.54,.10,'metal');
 for(let x of [52.2,55.8])wall(x,.85,-1.9,.16,1.7,.16,'metal');
 for(let [x,z] of [[49.5,-1.0],[61.9,.6]]){D('Urban_Barrier',x,.02,z,Math.PI/2);wall(x,.44,z,2.3,.88,.65,'concrete').hidden=true;B(x,.44,z,2.3,.88,.65,'concrete').assetKey='Urban_Barrier'}
 D('Weather_Rubble',63.9,.04,-12.1,1.3,.85,.65,1);
 // Communications station: a lattice tower, small accessible radio hut, 
 // service yard and open approaches rather than a perimeter fence.
 platform(-53,.029,-48,6.5,9,'trail');platform(-56,.043,-54.5,15.8,14.5,'trail');
 D('Landmark_RadioTower',-60,.06,-57);
 for(let dx of [-1.22,1.22])for(let dz of [-1.22,1.22]){wall(-60+dx,.20,-57+dz,.50,.40,.50,'concrete');wall(-60+dx,.95,-57+dz,.18,1.9,.18,'metal').hidden=true}
 B(-60,4.8,-57,2.9,9.6,2.9,'metal').assetKey='Landmark_RadioTower';
 x0=-56.5;x1=-49.5;z0=-58;z1=-52;cx=-53;cz=-55;h=2.85;
 platform(cx,.045,cz,6.75,5.75,'wood');
 wall(cx,h/2,z0,7,h,.28,'brick');wall(x1,h/2,cz,.28,h,6,'brick');
 wall(x0,h/2,-57.0,.28,h,2,'brick');wall(x0,h/2,-53,.28,h,2,'brick');wall(x0,2.57,-55,.28,.56,2,'brick');
 wall(-55.35,h/2,z1,2.3,h,.28,'brick');wall(-50.7,h/2,z1,2.4,h,.28,'brick');wall(-53,2.57,z1,2.35,.56,.28,'metal');
 wall(cx,2.96,cz,7.45,.22,6.45,'metal').roof=true;
 for(let i=0;i<8;i++)B(-56.25+i*.92,3.14,cz,.08,.13,6.46,'metal').roof=true;
 B(cx,2.98,z1+.35,7.7,.08,.44,'cream');
 D('Landmark_Control',-50.2,.045,-56.5,Math.PI/2);wall(-50.2,.65,-56.5,.75,1.3,.8,'metal').hidden=true;B(-50.2,.65,-56.5,.75,1.3,.8,'metal').assetKey='Landmark_Control';
 D('SimReady_Counter',-53,.045,-57.48,0,1.6,1.2,1);wall(-53,.53,-57.48,1.5,1.06,.60,'wood').assetKey='SimReady_Counter';
 S('RADIO / 07',-53,2.56,z1+.16,0);
 for(let [x,z] of [[-63.2,-60.8],[-57,-49.4]])cover(x,z);
 D('Weather_Rubble',-48.5,.04,-57.9,2,.8,.6,1);
}
