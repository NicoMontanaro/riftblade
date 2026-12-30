import assert from 'node:assert/strict';
import {mapData,createActor,tickActor,blocked,hurdleHeight} from '../dist/extraction/world.js';
import {swordPose} from '../dist/extraction/sword-motion.js';
import {rememberPose,visualPose} from '../dist/extraction/presentation.js';
// A lone road barrier.
const solids=[{x:4.9,y:.54,z:-25.8,w:.65,h:.88,d:2.3,solid:true}],dt=1/60;
for(const side of [-1,1])for(let i=0;i<=20;i++){
 const p=createActor(4.9-side*(.7+i*.05),-25.8);
 p.vx=6.5*side;
 assert.equal(hurdleHeight(p,solids,side,0),.98);
 for(let j=0;j<47;j++){
  tickActor(p,dt,solids,{jump:j===0,x:side});
  assert.ok(!blocked(solids,p.x,p.z,p.y));
  assert.ok(p.y<1.21);
 }
 assert.ok((p.x-4.9)*side>.69&&p.grounded);
}
const p=createActor(0,0);
const low={x:1,y:.5,z:0,w:.55,d:3,h:1};
assert.equal(hurdleHeight(p,[low],1,0),1);
assert.equal(hurdleHeight(p,[low,{...low,y:2.4}],1,0),0);
assert.equal(hurdleHeight(p,[{...low,h:4,y:2}],1,0),0);
p.grounded=false;p.y=.055;p.vy=-6;
tickActor(p,dt,[],{dash:true,x:1});
assert.equal(p.evasion,'dive');
for(let i=0;i<8;i++)tickActor(p,dt,[],{x:1});
assert.ok(p.grounded&&!p.dash&&!p.airDashed&&p.vx<=7.5);
for(const plunge of [true,false])for(const slashSide of [1,-1]){
 const a={attack:'slash',attackAge:.466,followThrough:.95,plunge,slashSide};
 const finish=swordPose(a);
 const start=swordPose({...a,linkSlash:finish,attackAge:0,slashSide:-slashSide});
 for(const key of ['dir','hand','off'])for(let i=0;i<3;i++)assert.ok(Math.abs(start[key][i]-finish[key][i])<1e-6);
}
p.attackAge=.14;p.dash=.2;rememberPose(p);p.attackAge=.156;p.dash=.184;
const v=visualPose(p,.5);
assert.ok(Math.abs(v.attackAge-.148)<1e-6&&Math.abs(v.dash-.192)<1e-6);
