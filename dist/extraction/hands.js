// Fingers of the player character. Every phalanx is a bone bound with the hand
// open; a pose lists how far each one closes, in radians:
// thumb [across, down, middle, tip] and then [knuckle, middle, tip] for the
// index, middle, ring and little fingers. Grips were closed against the real
// surface of each weapon by art/agent/fit_hands.mjs.
import * as T from 'three';
export const handPoses={
 open:[.10,.10,.10,.10, .12,.18,.10, .14,.20,.12, .18,.24,.14, .22,.28,.16],
 relaxed:[.15,.20,.18,.20, .30,.42,.22, .42,.55,.28, .52,.64,.32, .60,.68,.34],
 run:[.70,.30,.42,.35, .78,1.02,.50, .88,1.12,.55, .94,1.14,.55, 1.0,1.10,.52],
 fist:[.80,.35,.45,.30, .95,1.25,.65, .98,1.25,.65, 1.0,1.25,.65, 1.02,1.2,.65]
};
const q=new T.Quaternion(),q2=new T.Quaternion(),Z=new T.Vector3(0,0,1),Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
const gather=[0,0,.15,-.10,-.28,-.43];
// One phalanx of a pose, as a local rotation. The game's L hand is mirrored.
export function phalanx(side,finger,part,pose,out){
 const s=side==='L'?-1:1;
 if(finger>1){
  out.setFromAxisAngle(Z,-s*pose[4+(finger-2)*3+part-1]);
  // The model rests with its fingers apart; a working hand keeps them together.
  return part===1?out.multiply(q2.setFromAxisAngle(X,gather[finger])):out;
 }
 out.setFromAxisAngle(Y,-s*pose[part===1?0:part]);
 return part===1?out.premultiply(q2.setFromAxisAngle(X,pose[1])):out;
}
export function setFingers(o,side,pose,k=1){
 for(let f=1;f<6;f++)for(let n=1;n<4;n++){const b=o.joints['f'+f+n+side];if(b)b.quaternion.slerp(phalanx(side,f,n,pose,q),k)}
}
// Where each palm rests on a weapon and how it is turned, in the weapon's frame.
export const grips={
 carbine:{L:{at:[-0.0145,-0.0605,-0.0389],turn:[-0.5677,-0.0696,0.0942,0.8148],pose:[-0.35,-0.1,0.05,0.05,0.06,0.12,0.08,0.79,0.96,0.9,0.75,0.98,0.9,0.33,0.85,0.5]},
  R:{at:[0.0266,0.0389,0.2834],turn:[-0.1278,0.0942,-0.4215,0.8928],pose:[-0.25,-0.05,0.1,0.13,0.24,0.47,0.51,0.52,0.64,0.36,0.51,0.62,0.38,0.13,0.97,0.73]}},
 akm:{L:{at:[-0.0131,-0.0624,-0.0135],turn:[-0.6144,-0.0783,0.09,0.7799],pose:[-0.35,-0.1,0.05,0.05,0.06,0.12,0.08,0.79,1,0.72,0.75,0.94,0.9,0.2,0.93,0.57]},
  R:{at:[0.0356,0.0029,0.2308],turn:[-0.0889,0.1262,-0.5279,0.8352],pose:[-0.17,0,0.17,0.16,0.34,0.39,0.82,0.39,0.92,0.5,0.48,0.58,0.33,0.2,0.25,0.9]}},
 smg:{L:{at:[-0.0185,-0.0607,-0.0121],turn:[-0.4954,-0.0676,0.19,0.8449],pose:[-0.32,-0.09,0.09,0.09,0.06,0.12,0.08,0.73,0.84,0.9,0.14,1.06,0.9,0.13,1.21,0.9]},
  R:{at:[0.013,-0.0679,0.1161],turn:[-0.4899,0.1823,-0.0138,0.8524],pose:[0.23,0.22,0.44,0.75,1.35,1.6,0.9,0.86,1,0.72,0.65,0.82,0.9,0.4,0.97,0.9]}},
 shotgun:{L:{at:[-0.0138,-0.0164,-0.0431],turn:[-0.4167,0.042,-0.0128,0.908],pose:[0.43,0.33,0.59,0.75,0.06,0.12,0.08,0.56,0.68,0.63,0.38,0.5,0.58,0.13,0.17,0.1]},
  R:{at:[0.0361,0.017,0.2632],turn:[-0.1309,0.0449,-0.5308,0.8361],pose:[0.5,0.37,0.63,0.65,0.27,0.31,0.9,0.49,0.68,0.41,0.45,0.62,0.53,0.2,0.21,0.64]}},
 recortada:{L:{at:[-0.0127,-0.0237,-0.0646],turn:[-0.4638,0.0163,0.0115,0.8857],pose:[-0.05,0.06,0.33,0.75,0.06,0.12,0.08,0.66,0.76,0.9,0.61,0.7,0.65,0.27,0.37,0.57]},
  R:{at:[0.039,0.0125,0.279],turn:[-0.1398,-0.0147,-0.6153,0.7757],pose:[0.28,0.24,0.49,0.54,0.07,0.67,0.6,0.39,0.68,0.41,0.41,0.46,0.58,0.13,0.17,0.84]}},
 bolt:{L:{at:[-0.0128,-0.005,-0.0226],turn:[-0.3251,-0.0897,0.0666,0.9391],pose:[-0.32,-0.09,0.07,0.05,0.06,0.12,0.08,0.79,1,0.79,0.85,1.02,0.74,0.67,0.89,0.64]},
  R:{at:[0.032,0.0104,0.2943],turn:[-0.115,0.0472,-0.5766,0.8075],pose:[0.43,0.33,0.57,0.61,0.41,0.75,0.44,0.66,0.76,0.45,0.58,0.7,0.42,0.13,0.61,0.73]}},
 // Two hands on one grip: the left one wraps the fingers of the right.
 revolver:{L:{at:[-0.0048,-0.0413,0.0722],turn:[-0.5076,-0.0442,-0.0456,0.8592],pose:[-0.35,-0.1,0.05,0.42,0.06,0.12,0.08,0.83,0.96,0.9,0.41,0.54,0.9,0.3,0.45,0.9]},
  R:{at:[0.031,-0.059,0.096],turn:[-0.5076,0.0442,0.0456,0.8592],pose:[-0.1,0.05,0.12,0.12,0.42,0.8,0.45,0.46,0.82,0.45,0.5,0.84,0.45,0.52,0.8,0.45]}},
 twins:{L:{at:[-0.0034,-0.0674,0.0927],turn:[-0.5845,-0.0248,0.1182,0.8023],pose:[-0.35,-0.1,0.05,0.31,0.06,0.12,0.08,0.96,1.12,0.63,0.34,1.46,0.87,0.57,1.6,0.9]},
  R:{at:[0.3874,-0.0674,0.0927],turn:[-0.5845,0.0248,-0.1182,0.8023],pose:[-0.35,-0.1,0.05,0.31,0.06,0.12,0.08,0.96,1.12,0.63,0.34,1.46,0.87,0.57,1.6,0.9]}},
 katana:{L:{at:[-0.0091,0.0333,0.2356],turn:[-0.1464,-0.0056,-0.0223,0.989],pose:[0.78,0.52,0.7,0.75,0.48,0.55,0.9,0.73,0.92,0.75,0.68,0.78,0.9,0.44,0.53,0.41]}},
 foregrip:{R:{at:[-0.023,-0.0431,0.2976],turn:[-0.6689,0.0237,0.1995,0.7157],pose:[0.9,0.55,0.7,0.75,1.22,1.43,0.85,1.16,1.36,0.79,1.35,1.6,0.9,1.35,1.6,0.9]}}
};
for(const g of Object.values(grips))for(const h of Object.values(g)){h.at=new T.Vector3(...h.at);h.turn=new T.Quaternion(...h.turn).normalize()}
// The front hand around a magazine: palm on its side, fingers over the front edge.
export const onMagazine={turn:new T.Quaternion().setFromAxisAngle(X,-1.95),x:.010,z:-.012,pose:[.62,.20,.35,.30, .42,1.15,.70, .46,1.20,.72, .50,1.20,.72, .55,1.15,.70]};
// The trigger finger lies along the receiver until the weapon is up.
const firing=new Map();
export function onTrigger(pose){
 let f=firing.get(pose);if(!f){f=[...pose];f[4]=.38;f[5]=.80;f[6]=.42;firing.set(pose,f)}return f;
}
export const gripsFor=(kind,modKey)=>{const g=grips[kind]||grips.carbine;return kind==='carbine'&&modKey?.split('+').includes('grip')?{L:g.L,R:grips.foregrip.R}:g};
