// Diegetic signage: legible local wayfinding, not floating HUD labels.
export function signStyle(text,x,y,z){
 const extraction=/SALIDA NORTE/.test(text), station=/ESTACIÓN/.test(text), shelter=/PUESTO DEL CAMINO|VALLE \/ DEPÓSITO/.test(text);
 const free=/UMBRAL|RUINAS VIEJAS/.test(text);
 const village=/^(LA ESTACIÓN|ESCUELA RURAL|POSADA|ALMACÉN|DEPÓSITO)$/.test(text);
 let type=village?'village':extraction?'exit':station?'rail':shelter?'shelter':'industrial';
 let width=village?Math.min(3.4,1.3+text.length*.15):extraction?2.1:station?Math.min(3.4,1.3+text.length*.095):Math.min(3.0,1.1+text.length*.09);
 let height=village?.54:extraction?.46:station?.53:.47;
 let mounted=!free, centerY=free?Math.min(y,1.65):shelter?y-.32:y;
 return {type,width,height,mounted,centerY,postCount:mounted?0:2};
}
const themes={
 village:['#e6d9b8','#3a2a1c','#7a5a38'],
 plot:['#484b46','#cbd0bb','#949485'],exit:['#304d40','#e1ead4','#a1b7a3'],rail:['#2e3d47','#e9e1ce','#98a19e'],
 module:['#524b3a','#efdfb9','#ae9d76'],shelter:['#61584a','#f0e6cc','#b8a98d'],industrial:['#4c4b43','#e0d9bf','#a59f8b']
};
export function paintSign(g,text,type){
 const [base,ink,edge]=themes[type]||themes.industrial,W=512,H=128;
 let seed=5381;for(let c of text)seed=(seed*33+c.charCodeAt(0))|0;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 g.fillStyle=base;g.fillRect(0,0,W,H);
 let grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'rgba(255,255,255,.13)');grad.addColorStop(.28,'rgba(255,255,255,0)');grad.addColorStop(1,'rgba(0,0,0,.21)');g.fillStyle=grad;g.fillRect(0,0,W,H);
 g.strokeStyle=edge;g.lineWidth=2;g.strokeRect(5,5,W-10,H-10);
 // Painted metal, subtle scratches, oxidized edges and fasteners.
 for(let i=0;i<650;i++){let x=rnd()*W,y=rnd()*H;g.fillStyle=rnd()<.52?'rgba(225,218,196,.07)':'rgba(20,21,19,.12)';g.fillRect(x,y,.5+rnd()*5,.5+rnd()*2)}
 for(let x of [13,W-13])for(let y of [13,H-13]){g.beginPath();g.fillStyle='#20241f';g.arc(x,y,4,0,Math.PI*2);g.fill();g.strokeStyle='#aaa99c';g.lineWidth=1;g.beginPath();g.moveTo(x-2,y+1);g.lineTo(x+2,y-1);g.stroke()}
 const [primary,...parts]=text.split(' / '),secondary=parts.join(' / ');let y=secondary?55:65;
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
 let size=type==='plot'?37:type==='village'?84:42;do{g.font='700 '+size+'px "Arial Narrow",Arial,sans-serif';size--}while(g.measureText(primary).width>W-46&&size>18);
 g.fillText(primary,W/2,y);
 if(secondary){g.fillStyle=edge;g.font='700 23px Arial,sans-serif';g.fillText(secondary,W/2,96,W-42)}
 for(let i=0;i<32;i++){let x=rnd()*W,y=rnd()*H;g.fillStyle=base;g.globalAlpha=.25+rnd()*.25;g.fillRect(x,y,1+rnd()*7,1+rnd()*2)}g.globalAlpha=1;
}

// A world sign is allowed only if its complete back fits a visible,
// axis-aligned facade. Never draw freestanding labels over empty land.
export function mountedSign(args,items){
 let [text,x,y,z,ry=0]=args,d=signStyle(text,x,y,z);
 if(!d.mounted||/^PARCELA/.test(text))return null;
 let nx=Math.sin(ry),nz=Math.cos(ry),horizontal=Math.abs(nx)>.9;
 if(!horizontal&&Math.abs(nz)<.9)return null;
 let candidates=[];
 for(let b of items){
  if(b.hidden||b.roof||b.ry||b.h<.24||b.assetFallback)continue;
  let half=horizontal?b.d/2:b.w/2;
  let across=(horizontal?z-b.z:x-b.x);
  let face=horizontal?b.x+Math.sign(nx)*b.w/2:b.z+Math.sign(nz)*b.d/2;
  let normalDistance=Math.abs((horizontal?x:z)-face);
  let maxW=Math.min(d.width,(half-Math.abs(across))*2-.04),maxH=Math.min(d.height,(b.h/2-Math.abs(d.centerY-b.y))*2-.035);
  if(normalDistance>.48||maxW<.95||maxH<.26)continue;
  candidates.push({normalDistance,x:horizontal?face+nx*.039:x,y:d.centerY,z:horizontal?z:face+nz*.039,width:maxW,height:maxH});
 }
 candidates.sort((a,b)=>a.normalDistance-b.normalDistance);
 if(!candidates.length)return null;
 let c=candidates[0];return {...d,...c,postCount:0};
}
