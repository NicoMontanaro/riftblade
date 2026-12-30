// The weight of a blow on the screen: time holds for an instant when steel meets
// a body, and the camera takes the push and swings back. The rules, the aim and
// the inputs never pass through here.
export const freshWeight=()=>({hold:0,live:false,x:0,y:0,roll:0,age:9,power:0,side:0,up:0});
export function land(w,{hold=0,power=0,side=0,up=1}={}){
 w.hold=Math.max(w.hold,Math.min(.10,hold));
 if(power>=w.power*Math.exp(-w.age*13)){w.age=0;w.power=Math.min(1.4,power);w.side=Math.max(-1,Math.min(1,side));w.up=up}
}
// Returns how fast the simulation runs during this frame.
export function tickWeight(w,dt){
 const slow=w.hold>0;w.hold=Math.max(0,w.hold-dt);w.age+=dt;
 const k=w.power*Math.exp(-w.age*13);w.live=k>.004;
 if(w.live){const s=Math.sin(w.age*44+.5);w.x=.017*k*s*w.up;w.y=.012*k*s*w.side;w.roll=-.019*k*Math.sin(w.age*36+.7)*(w.side||.4)}else w.x=w.y=w.roll=0;
 return slow?.05:1;
}
