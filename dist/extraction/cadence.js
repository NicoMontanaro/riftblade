// Rate of fire, trigger and reload of every firearm, in one place.
// rpm: rounds a minute · spare: magazines that fit on the vest · semi: one round per pull · load: seconds with a round
// still chambered, and with the weapon empty.
export const arms={
 standard:{rpm:600,spare:4,load:[1.55,2.0]},
 vanguard:{rpm:750,spare:3,load:[1.60,2.05]},
 deed:{rpm:650,spare:4,load:[1.60,2.05]},
 sentinel:{rpm:300,spare:5,semi:true,load:[1.75,2.25]},
 bellringer:{rpm:240,spare:5,semi:true,load:[1.85,2.4]},
 sower:{rpm:700,spare:3,load:[1.65,2.10]},
 caulker:{rpm:240,spare:13,semi:true,twin:true,load:[1.95,2.30]},
 smg:{rpm:800,spare:3,load:[1.40,1.80]},
 dockhand:{rpm:900,spare:2,load:[1.50,1.90]},
 heiress:{rpm:720,spare:3,load:[1.40,1.80]},
 twins:{rpm:450,spare:2,semi:true,load:[1.70,2.10]},
 duet:{rpm:450,spare:2,semi:true,load:[1.70,2.10]},
 revolver:{rpm:150,spare:5,semi:true,load:[2.10,2.50]},
 // Two barrels: both at once if need be, and then it has to be broken open.
 carpincho:{rpm:210,spare:14,semi:true,twin:true,load:[1.95,2.30]},
 // Worked by hand after every shot.
 yaguarete:{rpm:46,spare:5,semi:true,cycle:'bolt',load:[2.40,2.90]}
};
const byKind={shotgun:'carpincho',bolt:'yaguarete'};
// Whoever carries no listed weapon uses the common one of that kind.
export const armOf=p=>arms[!p.enemy&&p.rifleId]||arms[byKind[p.gun]||p.gun]||arms.standard;
export const gapOf=a=>60/a.rpm;
export const HELD=1.7,TICK=1/60;
export const text=a=>a.rpm+' tiros/min · '+(a.twin?'dos caños':a.cycle==='bolt'?'a cerrojo':a.semi?'tiro a tiro':'automática');
// `wait` runs below zero while the trigger rests. A held trigger works a
// single-shot weapon too, only slower than pulling it each time.
export function mayFire(p,pulled=true){
 const a=armOf(p),w=p.shotWait||0;return w<=1e-6&&(!a.semi||pulled||w<=-gapOf(a)*(HELD-1)+1e-6);
}
// The remainder of a tick is carried over, so the average rate is exact.
export function fired(p){const w=p.shotWait||0;p.shotWait=gapOf(armOf(p))+(w>-TICK?Math.min(0,w):0)}
export const cool=(p,dt)=>{p.shotWait=Math.max(-1,(p.shotWait||0)-dt)};
export const reloadTime=p=>armOf(p).load[p.ammo>0?0:1];
// Rounds outside the weapon: whole magazines, plus what a perk or the camp adds.
export const carryOf=p=>(p.mag||18)*armOf(p).spare+(p.moreAmmo||0);
export function stow(p,n){const got=Math.max(0,Math.min(n,carryOf(p)-(p.reserve||0)));p.reserve=(p.reserve||0)+got;return got}
