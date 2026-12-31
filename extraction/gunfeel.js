// How each firearm behaves when it fires. Every shot adds an impulse to a
// damped spring, so bursts build up and settle as a real shoulder does.
// push: metres back · rise/roll/side: radians · view: camera kick in radians
// flash: size · shell: casing radius and length
export const feel={
 carbine:{push:.034,rise:.050,roll:.020,side:.010,body:.050,view:.0105,sway:.004,stiff:260,damp:21,flash:.80,shell:[.021,.052],sound:'shot',gain:.85},
 smg:{push:.014,rise:.019,roll:.012,side:.012,body:.018,view:.0052,sway:.0036,stiff:420,damp:25,flash:.48,shell:[.016,.030],sound:'smg',gain:.72},
 twins:{push:.022,rise:.200,roll:.030,side:.020,body:.016,view:.0085,sway:.0028,stiff:230,damp:20,flash:.50,shell:[.016,.030],sound:'pistol',gain:.76},
 revolver:{push:.040,rise:.235,roll:.040,side:.018,body:.040,view:.0190,sway:.0040,stiff:170,damp:17,flash:.85,shell:null,sound:'pistol',rate:.74,gain:.95},
 shotgun:{push:.062,rise:.105,roll:.034,side:.014,body:.095,view:.0270,sway:.0055,stiff:150,damp:17,flash:1.15,shell:null,sound:'shot',rate:.70,gain:1},
 bolt:{push:.055,rise:.082,roll:.024,side:.010,body:.080,view:.0240,sway:.0040,stiff:170,damp:18,flash:.95,shell:[.022,.060],sound:'shot',rate:.84,gain:1}
};
export const feelOf=p=>feel[p.gun]||feel.carbine;
export const freshRecoil=()=>({push:0,rise:0,roll:0,side:0,body:0,vp:0,vr:0,vo:0,vs:0,vb:0,shots:0,hand:0});
const wave=n=>Math.sin(n*12.9898)*43758.5453%1;
// Impulse of one shot. Later rounds in a burst climb less and drift more.
export function kick(s,p){
 const f=feelOf(p),w=Math.sqrt(f.stiff)*1.65,n=++s.shots,soft=(p.gunKick&&p.modKey?.includes('grip')?.68:1)*(p.duck>.7?.8:1)*(p.aiming?.85:1),r=wave(n);
 s.vp+=f.push*w*soft;s.vr+=f.rise*w*soft*(.88+.24*Math.abs(r));s.vo+=f.roll*w*soft*(r>0?1:-1);s.vs+=f.side*w*soft*wave(n+7);s.vb+=f.body*w*soft;
 s.hand=p.gun==='twins'&&(p.muzzleSide||0)>0?1:0;s.since=0;
}
export function settle(s,p,dt){
 const f=feelOf(p);s.since=(s.since??9)+dt;
 for(let left=dt;left>1e-6;){const h=Math.min(left,1/240);left-=h;
  for(const [x,v] of [['push','vp'],['rise','vr'],['roll','vo'],['side','vs'],['body','vb']]){s[v]+=(-f.stiff*s[x]-f.damp*s[v])*h;s[x]+=s[v]*h}}
 return s;
}
// View kick applied to the player's aim: it climbs with the burst and most of
// it returns on its own once the trigger is released.
export function viewKick(p,rng=Math.random){const f=feelOf(p),soft=(p.modKey?.includes('grip')?.68:1)*(p.duck>.7?.8:1);return [f.view*soft*(.85+.3*rng()),f.sway*soft*(rng()*2-1)]}
// Raise the aim now and give most of the climb back after the burst, unless
// the player has already pulled the sight down.
export function climb(p,rng=Math.random){const [up,side]=viewKick(p,rng);p.pitch+=up;p.yaw+=side;p.climb=(p.climb||0)+up;p.climbWait=.12}
export function descend(p,dt){
 if(!(p.climb>0))return;if((p.climbWait-=dt)>0)return;
 const back=p.climb*(1-Math.exp(-dt*9));p.climb-=back;p.pitch-=back*.75;if(p.climb<1e-4)p.climb=0;
}
